/**
 * Which Ramadan timetables are published. The detail page, the hub and the
 * sitemap all ask here, so they agree: a timetable is published when it has
 * prayer time rows. Data path as in published-prayer-times.ts: Convex's answer
 * is final, repo JSON only when Convex is not configured or the call fails.
 */
import "server-only";

import { cache } from "react";
import { makeFunctionReference } from "convex/server";
import { getServerConvex } from "@/lib/convex-server";
import { isCityCalendar } from "@/lib/mosque-cities";
import { getMosqueDataFsDir } from "@/lib/mosque-data-path";
import { getMosques } from "@/lib/mosques";
import { getRamadanRef, readStaticRamadan, type RamadanData } from "@/lib/published-prayer-times";
import { RAMADAN_MOSQUE_SLUGS } from "@/lib/ramadan-keys";
import type { Mosque } from "@/types/prayer-times";

const listRamadanStartsRef = makeFunctionReference<
  "query",
  { readSecret?: string },
  Array<{ mosqueSlug: string; gregorianStart: string }>
>("prayerTimes:listRamadanStarts");

function readRepoRamadan(mosque: Mosque): Promise<RamadanData | null> {
  return readStaticRamadan(getMosqueDataFsDir(process.cwd(), mosque.slug, mosque));
}

function withRows(data: RamadanData | null): RamadanData | null {
  return data?.prayer_times.length ? data : null;
}

export const getPublishedRamadan = cache(async (mosque: Mosque): Promise<RamadanData | null> => {
  // City calendars publish no Ramadan timetable.
  if (isCityCalendar(mosque)) return null;

  const convex = getServerConvex();
  if (convex) {
    try {
      return withRows(
        await convex.client.query(getRamadanRef, { mosqueSlug: mosque.slug, ...convex.readArgs }),
      );
    } catch (error) {
      console.warn(`Convex Ramadan read failed for ${mosque.slug}; using repo JSON.`, error);
    }
  }
  return withRows(await readRepoRamadan(mosque));
});

/** Gregorian start date by mosque slug. One Convex query, never one per mosque. */
async function getRamadanStarts(mosques: Mosque[]): Promise<Map<string, string>> {
  const convex = getServerConvex();
  if (convex) {
    try {
      const rows = await convex.client.query(listRamadanStartsRef, { ...convex.readArgs });
      return new Map(rows.map((row) => [row.mosqueSlug, row.gregorianStart]));
    } catch (error) {
      console.warn("Convex Ramadan list failed; using repo JSON.", error);
    }
  }

  const inRepo = new Set(RAMADAN_MOSQUE_SLUGS);
  const starts = new Map<string, string>();
  await Promise.all(
    mosques
      .filter((mosque) => inRepo.has(mosque.slug))
      .map(async (mosque) => {
        try {
          const data = withRows(await readRepoRamadan(mosque));
          if (data) starts.set(mosque.slug, data.gregorian_start);
        } catch (error) {
          console.warn("Ramadan timetable unavailable for", mosque.slug, error);
        }
      }),
  );
  return starts;
}

export async function listPublishedRamadanTimetables(): Promise<Array<{ mosque: Mosque; year: string }>> {
  const mosques = (await getMosques()).filter((mosque) => !isCityCalendar(mosque));
  const starts = await getRamadanStarts(mosques);
  return mosques.flatMap((mosque) => {
    const start = starts.get(mosque.slug);
    return start ? [{ mosque, year: start.slice(0, 4) }] : [];
  });
}
