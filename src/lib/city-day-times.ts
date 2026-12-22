import { api } from "../../convex/_generated/api";
import { getServerConvex } from "@/lib/convex-server";
import { getMosqueDataFsDir } from "@/lib/mosque-data-path";
import { getIqamahTimesForDate, type loadRamadanCalendar } from "@/lib/prayer-times";
import { loadFromRepoJson, MONTH_FILES } from "@/lib/published-prayer-times";
import { getBaseUrl } from "@/lib/site";
import type { IqamahTimeRange, MonthlyPrayerTimes, PrayerTime } from "@/types/prayer-times";

/*
 * Database I/O is the scarce Convex resource (#192), and a city table needs one
 * month document per mosque. Those documents are read in one query per data
 * revision and month, kept in the Cloudflare cache, and reused by every render.
 * A normal render costs one getDataRevision call. Seeding bumps the revision.
 * A change to what the query returns needs a new key version: a deploy does not.
 */
const CACHE_CONTROL = "public, max-age=604800";
const MAX_MEMORY_ENTRIES = 20;

type Ramadan = NonNullable<Awaited<ReturnType<typeof loadRamadanCalendar>>>;
type Timetable = { monthly: MonthlyPrayerTimes | null; ramadan: Ramadan[] };
type Timetables = Record<string, Timetable>;

const memory = new Map<string, string>();

/** Undefined outside Workers, where only the in-memory copy applies. */
function edgeCache(): Cache | undefined {
  // SAFETY: Workers adds `default` to CacheStorage; other hosts leave it undefined.
  return (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;
}

function remember(key: string, body: string): void {
  if (memory.size >= MAX_MEMORY_ENTRIES) memory.clear();
  memory.set(key, body);
}

async function currentRevision(): Promise<number | null> {
  const convex = getServerConvex();
  if (!convex) return null;
  return convex.client
    .query(api.prayerTimes.getDataRevision, convex.readArgs)
    .then((result) => result.dataRevision)
    .catch(() => null);
}

async function loadTimetables(slugs: string[], date: string, revision: number | null): Promise<Timetables> {
  const [year, month] = date.split("-").map(Number);
  const ramadanSeason = month <= 4;
  const convex = getServerConvex();
  const key =
    revision === null ? null : new URL(`/__data-cache/v2/${year}-${month}/${revision}/${slugs.join(",")}`, getBaseUrl()).href;

  if (key) {
    const stored =
      memory.get(key) ??
      (await edgeCache()
        ?.match(key)
        .then((response) => response?.text())
        .catch(() => undefined));
    if (stored) {
      remember(key, stored);
      // SAFETY: Only this module writes these keys, always from a Timetables value.
      return JSON.parse(stored) as Timetables;
    }
  }

  // One request for all of them: a free plan Worker has 50 per page.
  const batch = convex
    ? await convex.client
        .query(api.prayerTimes.getCityMonth, {
          mosqueSlugs: slugs,
          month: MONTH_FILES[month - 1],
          year,
          includeRamadan: ramadanSeason,
          ...convex.readArgs,
        })
        .catch((error: Error) => {
          console.warn("Convex city month query failed:", error);
          return null;
        })
    : null;
  // The fallback reads repo files only, never Convex once per mosque, and is not
  // kept under a Convex revision.
  const complete = batch !== null;
  const timetables: Timetables = batch
    ? Object.fromEntries(batch.map(({ mosqueSlug, ...timetable }) => [mosqueSlug, timetable]))
    : Object.fromEntries(
        await Promise.all(
          slugs.map(async (slug): Promise<[string, Timetable]> => {
            const { monthly, ramadan } = await loadFromRepoJson(getMosqueDataFsDir(process.cwd(), slug), { year, month });
            return [slug, { monthly, ramadan: ramadan ? [ramadan] : [] }];
          }),
        ),
      );

  if (key && complete) {
    const body = JSON.stringify(timetables);
    remember(key, body);
    await edgeCache()
      ?.put(key, new Response(body, { headers: { "Cache-Control": CACHE_CONTROL, "Content-Type": "application/json" } }))
      .catch((error: Error) => console.warn("Data cache write failed:", error));
  }
  return timetables;
}

/**
 * One mosque's published day. Only that exact date counts, and blanks stay blank:
 * the app's display fallbacks (iqamah at the adhan) do not apply here.
 */
function publishedDay({ monthly, ramadan }: Timetable, date: string) {
  const day = Number(date.slice(8));
  const calendar = ramadan.find((item) => date >= item.gregorian_start && date <= item.gregorian_end);
  let adhan: PrayerTime | undefined;
  let ranges: IqamahTimeRange[];
  let monthJumuah: string;
  let rangeDay = day;

  if (calendar) {
    rangeDay = (Date.parse(date) - Date.parse(calendar.gregorian_start)) / 86_400_000 + 1;
    const row = calendar.prayer_times.find((item) => item.ramadan_day === rangeDay);
    adhan = row && { ...row, date: day };
    ranges = calendar.iqamah_times;
    monthJumuah = calendar.jummah_iqamah;
  } else {
    if (!monthly) return null;
    adhan = monthly.prayer_times.find((row) => row.date === day);
    ranges = monthly.iqamah_times;
    monthJumuah = monthly.jummah_iqamah;
  }

  // Jumu'ah can be published for a date that has no adhan row.
  let iqamah;
  try {
    iqamah = getIqamahTimesForDate(rangeDay, ranges, adhan);
  } catch {
    iqamah = null; // No iqamah published for this date.
  }
  return { adhan, iqamah, jumuah: iqamah?.jummah || monthJumuah };
}

export type PublishedDay = ReturnType<typeof publishedDay>;

/**
 * Published times for several mosques, one map by slug for each date
 * (YYYY-MM-DD). Dates in one month share the same month documents.
 */
export async function getPublishedDays(slugs: string[], dates: string[]): Promise<Map<string, PublishedDay>[]> {
  const revision = await currentRevision();
  const months = new Map<string, Promise<Timetables>>();
  return Promise.all(
    dates.map(async (date) => {
      const month = date.slice(0, 7);
      const load = months.get(month) ?? loadTimetables(slugs, date, revision);
      months.set(month, load);
      const timetables = await load;
      return new Map(slugs.map((slug) => [slug, publishedDay(timetables[slug], date)]));
    }),
  );
}
