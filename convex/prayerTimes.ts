import { query, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { checkOptionalReadSecret, requireReadSecret } from "./lib/readAccess";
import { remapRepeatedYearIqamah } from "./lib/repeatYearIqamah";

const MOSQUE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_MONTHS = new Set([
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
]);

function validateMosqueSlug(slug: string): string {
  const normalized = slug.trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 64 || !MOSQUE_SLUG_RE.test(normalized)) {
    throw new Error("Invalid mosqueSlug");
  }
  return normalized;
}

function validateMonth(month: string): string {
  const normalized = month.trim().toLowerCase();
  if (!VALID_MONTHS.has(normalized)) {
    throw new Error("Invalid month");
  }
  return normalized;
}

function validateYear(year: number): number {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error("Invalid year");
  }
  return year;
}

/**
 * The timetable repeats every year: a year with no row of its own uses the newest
 * earlier one. Nothing exists before the first seeded year.
 */
function findMonth(ctx: QueryCtx, mosqueSlug: string, month: string, year: number, exactYear = false) {
  return ctx.db
    .query("monthlyPrayerTimes")
    .withIndex("by_mosque_month_year", (q) => {
      const inMonth = q.eq("mosqueSlug", mosqueSlug).eq("month", month);
      return exactYear ? inMonth.eq("year", year) : inMonth.lte("year", year);
    })
    .order("desc")
    .first();
}

function parseOptionalDate(date?: string): Date | null {
  if (!date) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Invalid date format");
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid date");
  }
  return parsed;
}

/*
 * Read access
 * -----------
 * LEFT PUBLIC (optional readSecret): getMonthly, getRamadan, getDataRevision,
 * getDataVersions. The shipped Masjidly iOS and Android apps call these
 * directly with no secret (mwijanarko1/masjidly:
 * "Masjidly - Official Masjid Prayer Times/Data/Convex/ConvexPrayerRepository.swift"
 * and apps/android/.../data/convex/ConvexPrayerRepository.kt). Locking them
 * would break every installed app. The Next.js server sends readSecret anyway,
 * so these can switch to requireReadSecret once the apps read through a server
 * endpoint instead.
 *
 * LOCKED (readSecret required): getUkDstDates, listRamadanStarts, getCityMonth.
 * No external client calls them.
 */

/**
 * Get monthly prayer times for a mosque.
 * Returns data in the same shape as the static JSON for compatibility with lib/prayer-times.
 */
export const getMonthly = query({
  args: {
    mosqueSlug: v.string(),
    month: v.string(),
    year: v.optional(v.number()),
    /** Only the requested year's own row, never a repeated earlier one. */
    exactYear: v.optional(v.boolean()),
    readSecret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    checkOptionalReadSecret(args.readSecret);
    const mosqueSlug = validateMosqueSlug(args.mosqueSlug);
    const month = validateMonth(args.month);
    const year = validateYear(args.year ?? new Date().getFullYear());

    const doc = await findMonth(ctx, mosqueSlug, month, year, args.exactYear);

    if (!doc) return null;

    return {
      month: doc.monthDisplay,
      prayer_times: doc.prayerTimes,
      // A repeated year keeps source weekdays; remap Friday Dhuhr encoding.
      iqamah_times: remapRepeatedYearIqamah(
        doc.iqamahTimes,
        doc.jummahIqamah,
        doc.year,
        year,
        Array.from(VALID_MONTHS).indexOf(month) + 1,
      ),
      jummah_iqamah: doc.jummahIqamah,
    };
  },
});

/**
 * Get Ramadan timetable for a mosque.
 * Returns the most recent Ramadan (by gregorian start) that covers the given date, or latest if no date.
 * Returns data in the same shape as the static JSON for compatibility with lib/prayer-times.
 */
export const getRamadan = query({
  args: {
    mosqueSlug: v.string(),
    date: v.optional(v.string()), // ISO date string YYYY-MM-DD to find Ramadan covering this date
    readSecret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    checkOptionalReadSecret(args.readSecret);
    const mosqueSlug = validateMosqueSlug(args.mosqueSlug);
    const targetDate = parseOptionalDate(args.date);

    const docs = await ctx.db
      .query("ramadanTimetables")
      .withIndex("by_mosque", (q) => q.eq("mosqueSlug", mosqueSlug))
      .collect();

    if (docs.length === 0) return null;

    if (targetDate) {
      const covering = docs.find((d) => {
        const start = new Date(d.gregorianStart);
        const end = new Date(d.gregorianEnd);
        return targetDate >= start && targetDate <= end;
      });
      if (covering) {
        return {
          month: covering.month,
          gregorian_start: covering.gregorianStart,
          gregorian_end: covering.gregorianEnd,
          prayer_times: covering.prayerTimes,
          iqamah_times: covering.iqamahTimes,
          jummah_iqamah: covering.jummahIqamah,
        };
      }
    }

    // No date or not in range: return most recent (latest gregorian start)
    const latest = docs.sort(
      (a, b) =>
        new Date(b.gregorianStart).getTime() -
        new Date(a.gregorianStart).getTime()
    )[0];

    return {
      month: latest.month,
      gregorian_start: latest.gregorianStart,
      gregorian_end: latest.gregorianEnd,
      prayer_times: latest.prayerTimes,
      iqamah_times: latest.iqamahTimes,
      jummah_iqamah: latest.jummahIqamah,
    };
  },
});

/**
 * Every mosque with a published Ramadan timetable, so the sitemap and Ramadan hub
 * need one call instead of getRamadan per mosque. Published means what getRamadan
 * returns without a date (the latest timetable) has prayer time rows.
 */
export const listRamadanStarts = query({
  args: { readSecret: v.optional(v.string()) },
  handler: async (ctx, args) => {
    requireReadSecret(args.readSecret);
    const docs = await ctx.db.query("ramadanTimetables").collect();
    const latest = new Map<string, (typeof docs)[number]>();
    for (const doc of docs) {
      const current = latest.get(doc.mosqueSlug);
      if (!current || doc.gregorianStart > current.gregorianStart) latest.set(doc.mosqueSlug, doc);
    }
    return Array.from(latest.values())
      .filter((doc) => doc.prayerTimes.length > 0)
      .map(({ mosqueSlug, gregorianStart }) => ({ mosqueSlug, gregorianStart }));
  },
});

export const getDataRevision = query({
  args: { readSecret: v.optional(v.string()) },
  handler: async (ctx, args) => {
    checkOptionalReadSecret(args.readSecret);
    const doc = await ctx.db
      .query("dataRevisions")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .unique();

    return {
      dataRevision: doc?.dataRevision ?? 0,
      updatedAt: doc?.updatedAt ?? 0,
    };
  },
});

/**
 * UK DST calendar for prayer-time logic (same shape as public/docs/dst-start-end.json).
 * Returns null if not seeded yet, callers fall back to static JSON.
 */
export const getDataVersions = query({
  args: {
    mosqueSlug: v.string(),
    month: v.string(),
    year: v.optional(v.number()),
    readSecret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    checkOptionalReadSecret(args.readSecret);
    const mosqueSlug = validateMosqueSlug(args.mosqueSlug);
    const month = validateMonth(args.month);
    const year = validateYear(args.year ?? new Date().getFullYear());

    const [monthly, ramadanDocs, dst, latestMosque] = await Promise.all([
      findMonth(ctx, mosqueSlug, month, year),
      ctx.db.query("ramadanTimetables").withIndex("by_mosque", (q) => q.eq("mosqueSlug", mosqueSlug)).collect(),
      ctx.db.query("ukDstCalendar").withIndex("by_key", (q) => q.eq("key", "singleton")).unique(),
      // Prefer indexed max(updatedAt) over collecting every mosque row (#192).
      ctx.db.query("mosques").withIndex("by_updatedAt").order("desc").first(),
    ]);

    return {
      mosquesUpdatedAt: latestMosque?.updatedAt ?? 0,
      monthlyUpdatedAt: monthly?.updatedAt ?? 0,
      ramadanUpdatedAt: Math.max(0, ...ramadanDocs.map((r) => r.updatedAt ?? 0)),
      dstUpdatedAt: dst?.updatedAt ?? 0,
    };
  },
});

export const getUkDstDates = query({
  args: { readSecret: v.optional(v.string()) },
  handler: async (ctx, args) => {
    requireReadSecret(args.readSecret);
    const doc = await ctx.db
      .query("ukDstCalendar")
      .withIndex("by_key", (q) => q.eq("key", "singleton"))
      .unique();

    if (!doc || doc.ukDstDates.length === 0) {
      return null;
    }

    return { uk_dst_dates: doc.ukDstDates };
  },
});

/**
 * One month for several mosques in a single call, with every Ramadan calendar
 * that overlaps it, for the city comparison pages. A Worker on the free plan may
 * make only 50 outside requests per page, so it cannot ask one mosque at a time.
 */
export const getCityMonth = query({
  args: {
    mosqueSlugs: v.array(v.string()),
    month: v.string(),
    year: v.number(),
    includeRamadan: v.boolean(),
    readSecret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    requireReadSecret(args.readSecret);
    if (args.mosqueSlugs.length > 100) throw new Error("Too many mosques");
    const month = validateMonth(args.month);
    const year = validateYear(args.year);
    const monthIndex = Array.from(VALID_MONTHS).indexOf(month);
    const prefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    // A Ramadan lasts about 30 days, so an overlapping one starts no earlier than this.
    const earliestStart = new Date(Date.UTC(year, monthIndex - 2, 1)).toISOString().slice(0, 10);

    return Promise.all(
      args.mosqueSlugs.map(async (slug) => {
        const mosqueSlug = validateMosqueSlug(slug);
        const doc = await findMonth(ctx, mosqueSlug, month, year);
        const calendars = args.includeRamadan
          ? await ctx.db
              .query("ramadanTimetables")
              .withIndex("by_mosque_and_start", (q) =>
                q.eq("mosqueSlug", mosqueSlug).gte("gregorianStart", earliestStart).lte("gregorianStart", `${prefix}-31`),
              )
              .collect()
          : [];

        return {
          mosqueSlug,
          monthly: doc && {
            month: doc.monthDisplay,
            prayer_times: doc.prayerTimes,
            iqamah_times: remapRepeatedYearIqamah(
              doc.iqamahTimes,
              doc.jummahIqamah,
              doc.year,
              year,
              monthIndex + 1,
            ),
            jummah_iqamah: doc.jummahIqamah,
          },
          ramadan: calendars
            .filter((item) => item.gregorianEnd >= `${prefix}-01`)
            .map((item) => ({
              month: item.month,
              gregorian_start: item.gregorianStart,
              gregorian_end: item.gregorianEnd,
              prayer_times: item.prayerTimes,
              iqamah_times: item.iqamahTimes,
              jummah_iqamah: item.jummahIqamah,
            })),
        };
      }),
    );
  },
});
