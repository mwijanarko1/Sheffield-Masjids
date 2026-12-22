/**
 * Seed Convex with prayer times from public/data/mosques JSON files.
 *
 * Prerequisites:
 *   1. npm install convex
 *   2. npx convex dev (in another terminal - keep it running for dev)
 *   3. NEXT_PUBLIC_CONVEX_URL in .env.local (added by convex dev)
 *
 * For production: add CONVEX_PROD_URL to .env.local (from Convex dashboard → Deployments → Production → URL)
 *
 * Authentication:
 *   ADMIN_SECRET, CONVEX_DEV_ADMIN_SECRET, or CONVEX_PROD_ADMIN_SECRET must be set in .env.local
 *   matching the value configured in the Convex dashboard for the target deployment.
 *   Dev (no --prod): prefers CONVEX_DEV_ADMIN_SECRET, falls back to ADMIN_SECRET.
 *   Prod (--prod):    prefers CONVEX_PROD_ADMIN_SECRET, falls back to ADMIN_SECRET.
 *   Without a matching secret the script will abort before attempting any writes.
 *
 * Run:
 *   bun scripts/seed-convex.ts                                   # full seed: all mosques, all months (dev)
 *   bun scripts/seed-convex.ts --prod                            # full seed (production URL)
 *   bun scripts/seed-convex.ts --changed                         # only JSON changed vs HEAD (+ untracked under mosques/)
 *   bun scripts/seed-convex.ts --slug <slug>                     # seed only one mosque (registry + monthly)
 *   bun scripts/seed-convex.ts --slug al-huda-preston,al-ansaar  # seed multiple mosques (comma-separated)
 *   bun scripts/seed-convex.ts --months 4,5                      # only those months, every mosque
 *   npm run seed:dev -- --changed --months april
 *   npm run seed:dev -- --slug south-essex-islamic-trust         # single mosque, dev
 *   npm run seed:dev -- --slug south-essex-islamic-trust --prod  # single mosque, prod
 */

import { ConvexHttpClient } from "convex/browser";
import { execFileSync } from "child_process";
import { makeFunctionReference } from "convex/server";
import { loadEnvConfig } from "@next/env";
import { z } from "zod";
import { api } from "../convex/_generated/api";
import * as fs from "fs";
import * as path from "path";
import { FIRST_TIMETABLE_YEAR, getMosqueDataFsDir, monthlyFolderYears } from "../src/lib/mosque-data-path";
import { findSuspiciousMonthlyTimes } from "./lib/monthly-times-guard";

loadEnvConfig(process.cwd());

/**
 * The newest repo file at or before `year`, with the year its Convex row belongs to.
 * Queries repeat that row into later years, so it is never copied to them.
 */
function resolveMonthlySeedSource(mosqueSlug: string, monthFile: string, year: number) {
  const directory = getMosqueDataFsDir(process.cwd(), mosqueSlug);
  for (const folder of monthlyFolderYears(year)) {
    const filePath = path.join(directory, String(folder ?? ""), `${monthFile}.json`);
    if (fs.existsSync(filePath)) return { filePath, year: folder ?? FIRST_TIMETABLE_YEAR };
  }
  return null;
}

const MONTH_FILES = new Map([
  [1, "january"],
  [2, "february"],
  [3, "march"],
  [4, "april"],
  [5, "may"],
  [6, "june"],
  [7, "july"],
  [8, "august"],
  [9, "september"],
  [10, "october"],
  [11, "november"],
  [12, "december"],
]);

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Bypass the plausibility guard (scripts/lib/monthly-times-guard.ts). Use only when the source truly publishes the flagged values. */
const ALLOW_SUSPICIOUS_TIMES = process.argv.includes("--allow-suspicious-times");
const MOSQUE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Resolve the admin secret based on target deployment.
 * Resolution order:
 *   Dev:  CONVEX_DEV_ADMIN_SECRET > DEV_SECRET > ADMIN_SECRET
 *   Prod: CONVEX_PROD_ADMIN_SECRET > PROD_SECRET > ADMIN_SECRET
 */
function resolveAdminSecret(isProd: boolean): string {
  const fallback = (process.env.ADMIN_SECRET || "").trim();
  if (isProd) {
    return (process.env.CONVEX_PROD_ADMIN_SECRET || process.env.PROD_SECRET || fallback || "").trim();
  }
  return (process.env.CONVEX_DEV_ADMIN_SECRET || process.env.DEV_SECRET || fallback || "").trim();
}

/** Lowercase English month file stem -> 1-12 */
const MONTH_NAME_TO_NUM: Record<string, number> = Object.fromEntries(
  Array.from(MONTH_FILES.entries()).map(([n, name]) => [name.toLowerCase(), Number(n)])
);

type ChangedPlan = {
  registryChanged: boolean;
  /** Only populated when registryChanged: slugs added/modified in mosques.json */
  changedRegistrySlugs: Set<string>;
  dstChanged: boolean;
  /** slug -> month numbers touched */
  monthlyBySlug: Map<string, Set<number>>;
  /** slug -> newest year folder touched (e.g. 2027 for 2027/january.json) */
  maxYearBySlug: Map<string, number>;
  ramadanSlugs: Set<string>;
};

function normalizeRepoPath(p: string): string {
  return p.replace(/\\/g, "/").replace(/^\.\//, "");
}

/** Paths differing from HEAD plus untracked JSON under public/data/mosques; `null` if git unavailable. */
function gitChangedAndUntrackedPaths(cwd: string): string[] | null {
  try {
    const diffOut = execFileSync("git", ["diff", "--name-only", "HEAD"], {
      encoding: "utf-8",
      cwd,
      maxBuffer: 10 * 1024 * 1024,
    });
    const untrackedOut = execFileSync(
      "git",
      ["ls-files", "--others", "--exclude-standard", "--", "public/data/mosques"],
      { encoding: "utf-8", cwd, maxBuffer: 10 * 1024 * 1024 }
    );
    const lines = [...diffOut.split("\n"), ...untrackedOut.split("\n")]
      .map((l) => l.trim())
      .filter(Boolean)
      .map(normalizeRepoPath);
    return [...new Set(lines)];
  } catch {
    return null;
  }
}

function parseMonthToken(t: string): number | null {
  const s = t.trim().toLowerCase();
  if (/^\d{1,2}$/.test(s)) {
    const n = parseInt(s, 10);
    return n >= 1 && n <= 12 ? n : null;
  }
  return MONTH_NAME_TO_NUM[s] ?? null;
}

function parseMonthsCsv(arg: string): Set<number> {
  const set = new Set<number>();
  for (const part of arg.split(",")) {
    const n = parseMonthToken(part);
    if (n === null) throw new Error(`Invalid month: "${part.trim()}"`);
    set.add(n);
  }
  return set;
}

/** Diff current mosques.json against HEAD to find slugs that were added or modified. */
function diffRegistrySlugs(cwd: string): Set<string> {
  try {
    const out = execFileSync("git", ["show", "HEAD:public/data/mosques.json"], {
      encoding: "utf-8",
      cwd,
      maxBuffer: 10 * 1024 * 1024,
    });
    const old: MosqueSeed[] = JSON.parse(out).mosques;
    const oldSlugs = new Set(old.map((m) => m.slug));

    const current = parseJsonFile<{ mosques: MosqueSeed[] }>(
      path.join(cwd, "public", "data", "mosques.json"),
      MosquesFileSchema
    );
    const changed = new Set<string>();
    for (const m of current.mosques) {
      if (!oldSlugs.has(m.slug)) {
        changed.add(m.slug); // added
      } else {
        const oldEntry = old.find((o) => o.slug === m.slug)!;
        if (
          oldEntry.lat !== m.lat ||
          oldEntry.lng !== m.lng ||
          oldEntry.isHidden !== m.isHidden ||
          oldEntry.name !== m.name ||
          oldEntry.address !== m.address ||
          oldEntry.citySlug !== m.citySlug ||
          oldEntry.cityName !== m.cityName ||
          oldEntry.countryCode !== m.countryCode ||
          oldEntry.countryName !== m.countryName ||
          oldEntry.timezone !== m.timezone ||
          oldEntry.website !== m.website ||
          oldEntry.kind !== m.kind
        ) {
          changed.add(m.slug); // modified
        }
      }
    }
    // Detect deletions: slugs in old but not in current
    const currentSlugs = new Set(current.mosques.map((m) => m.slug));
    for (const oldSlug of oldSlugs) {
      if (!currentSlugs.has(oldSlug)) {
        changed.add(oldSlug); // deleted
      }
    }

    return changed;
  } catch {
    // If git show fails (e.g. first commit), return empty
    return new Set();
  }
}

function parseChangedPaths(paths: string[]): ChangedPlan {
  const monthlyBySlug = new Map<string, Set<number>>();
  const maxYearBySlug = new Map<string, number>();
  const ramadanSlugs = new Set<string>();
  let registryChanged = false;
  let changedRegistrySlugs = new Set<string>();
  let dstChanged = false;

  for (const raw of paths) {
    const p = normalizeRepoPath(raw);
    if (p === "public/data/mosques.json") {
      registryChanged = true;
      // Lazy-populated later if needed (we need cwd which we don't have here)
    }
    if (p === "public/docs/dst-start-end.json") dstChanged = true;

    const monthly =
      /^public\/data\/mosques\/[^/]+\/[^/]+\/([^/]+)\/(?:(\d{4})\/)?(january|february|march|april|may|june|july|august|september|october|november|december)\.json$/i.exec(
        p
      );
    if (monthly) {
      const slug = monthly[1];
      const monthNum = MONTH_NAME_TO_NUM[monthly[3].toLowerCase()];
      if (monthNum) {
        if (!monthlyBySlug.has(slug)) monthlyBySlug.set(slug, new Set());
        monthlyBySlug.get(slug)!.add(monthNum);
        if (monthly[2]) {
          const folderYear = Number(monthly[2]);
          maxYearBySlug.set(slug, Math.max(folderYear, maxYearBySlug.get(slug) ?? folderYear));
        }
      }
    }

    const ram = /^public\/data\/mosques\/[^/]+\/[^/]+\/([^/]+)\/ramadan\.json$/i.exec(p);
    if (ram) ramadanSlugs.add(ram[1]);
  }

  return { registryChanged, changedRegistrySlugs, dstChanged, monthlyBySlug, maxYearBySlug, ramadanSlugs };
}

function intersectMonthSets(a: Set<number>, b: Set<number>): Set<number> {
  return new Set([...a].filter((x) => b.has(x)));
}

function parseCli(argv: string[]) {
  const isProd = argv.includes("--prod");
  const useChanged = argv.includes("--changed");
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(`Usage: tsx scripts/seed-convex.ts [options]

  (default)   Seed all mosques, all months, ramadan where present, DST calendar.
  --prod        Use CONVEX_PROD_URL instead of dev.
  --changed     Only seed files that differ from HEAD or are untracked under public/data/mosques
                (requires git). Skips unchanged months.
  --slug <ids>  Seed only the specified mosque(s) (registry + monthly). Comma-separated for multiple.
                Skips everything else. Use this after committing fixes to avoid full re-seeds.
  --year YYYY   Sync up to this Gregorian year (default: current calendar year).
                Uses public/.../{year}/{month}.json, then earlier years, then {month}.json
                (the month files repeat every year). The row is written under the
                file's own year. With --months or --changed, newer rows with no file
                are removed, up to this year.
  --allow-suspicious-times
                Seed months even when the plausibility guard flags them (Dhuhr adhan
                outside 10:00-15:00, or every adhan/jamaat in a row identical).
  --months A,B  Comma-separated month numbers or names (e.g. 4,5 or april,may).
                With --changed: only applies to changed monthly files (intersection), including with --slug.
                Without --changed: only those months for every mosque.

Examples:
  tsx scripts/seed-convex.ts --changed
  tsx scripts/seed-convex.ts --changed --months april
  tsx scripts/seed-convex.ts --slug south-essex-islamic-trust
  tsx scripts/seed-convex.ts --slug al-huda-preston,al-ansaar-preston --prod
  tsx scripts/seed-convex.ts --slug kajang-mosques --year 2027 --months january --prod
  tsx scripts/seed-convex.ts --months 6,7,8`);
    process.exit(0);
  }

  let monthsCsv: string | undefined;
  let slugArg: string | undefined;
  let yearArg: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--months=")) monthsCsv = a.slice("--months=".length);
    else if (a === "--months" || a === "-m") monthsCsv = argv[i + 1];
    else if (a.startsWith("--slug=")) slugArg = a.slice("--slug=".length);
    else if (a === "--slug") slugArg = argv[i + 1];
    else if (a.startsWith("--year=")) yearArg = a.slice("--year=".length);
    else if (a === "--year") yearArg = argv[i + 1];
  }
  let slugOnly: Set<string> | undefined;
  if (slugArg !== undefined) {
    slugOnly = new Set();
    for (const part of slugArg.split(",")) {
      const s = part.trim();
      if (!s) continue;
      if (!MOSQUE_SLUG_RE.test(s)) {
        throw new Error(`Invalid slug: "${s}". Must match ${MOSQUE_SLUG_RE}`);
      }
      slugOnly.add(s);
    }
    if (slugOnly.size === 0) {
      throw new Error(`--slug requires at least one valid slug.`);
    }
  }
  const monthsOnly = monthsCsv ? parseMonthsCsv(monthsCsv) : null;
  let year = new Date().getFullYear();
  if (yearArg !== undefined) {
    if (!/^\d{4}$/.test(yearArg)) {
      throw new Error(`Invalid --year "${yearArg}". Use YYYY.`);
    }
    year = Number(yearArg);
  }
  return { isProd, useChanged, slugOnly, monthsOnly, year };
}

const PrayerTimeSchema = z
  .object({
    date: z.number().int().min(1).max(31),
    fajr: z.string().min(1),
    shurooq: z.string().min(1),
    dhuhr: z.string().min(1),
    asr: z.string().min(1),
    asr_mithl2: z.string().min(1).optional(),
    maghrib: z.string().min(1),
    isha: z.string().min(1),
  })
  .passthrough();

const IqamahTimeRangeSchema = z
  .object({
    date_range: z.string().min(1),
    fajr: z.string().min(1),
    dhuhr: z.string().min(1),
    asr: z.string().min(1),
    isha: z.string().min(1),
    maghrib: z.string().optional(),
    jummah: z.string().optional(),
  })
  .passthrough();

const MosqueSeedSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    address: z.string().min(1),
    lat: z.number().finite(),
    lng: z.number().finite(),
    slug: z.string().regex(MOSQUE_SLUG_RE),
    citySlug: z.string().regex(MOSQUE_SLUG_RE).optional(),
    cityName: z.string().min(1).optional(),
    countryCode: z.string().min(2).optional(),
    countryName: z.string().min(1).optional(),
    timezone: z.string().min(1).optional(),
    website: z.string().optional(),
    isHidden: z.boolean().optional(),
    kind: z.enum(["mosque", "city"]).optional(),
  })
  .strict()
  .superRefine((m, ctx) => {
    // Convex stores Europe/London when timezone is omitted, so only UK mosques may omit it.
    if (!m.timezone) {
      if (m.countryCode && m.countryCode !== "GB") {
        ctx.addIssue({ code: "custom", path: ["timezone"], message: `${m.slug}: timezone is required outside GB` });
      }
      return;
    }
    try {
      new Intl.DateTimeFormat("en", { timeZone: m.timezone });
    } catch {
      ctx.addIssue({ code: "custom", path: ["timezone"], message: `${m.slug}: unknown IANA timezone ${m.timezone}` });
    }
  });

const MosquesFileSchema = z.object({
  mosques: z.array(MosqueSeedSchema),
});

const MonthlyFileSchema = z
  .object({
    month: z.string().min(1),
    prayer_times: z.array(PrayerTimeSchema),
    iqamah_times: z.array(IqamahTimeRangeSchema),
    jummah_iqamah: z.string(),
  })
  .strict();

const RamadanPrayerTimeSchema = z
  .object({
    ramadan_day: z.number().int().min(1).max(30),
    gregorian: z.string().min(1),
    fajr: z.string().min(1),
    shurooq: z.string().min(1),
    dhuhr: z.string().min(1),
    asr: z.string().min(1),
    maghrib: z.string().min(1),
    isha: z.string().min(1),
  })
  .passthrough();

const DstFileSchema = z.object({
  uk_dst_dates: z.array(z.object({
    year: z.number().int(),
    start_date: z.string().min(1),
    end_date: z.string().min(1),
  })),
});

const RamadanFileSchema = z
  .object({
    month: z.string().min(1),
    gregorian_start: z.string().min(1),
    gregorian_end: z.string().min(1),
    prayer_times: z.array(RamadanPrayerTimeSchema),
    iqamah_times: z.array(IqamahTimeRangeSchema),
    jummah_iqamah: z.string(),
  })
  .passthrough();

type MosqueSeed = z.infer<typeof MosqueSeedSchema>;
type MonthlyFile = z.infer<typeof MonthlyFileSchema>;
type RamadanFile = z.infer<typeof RamadanFileSchema>;

function parseJsonFile<T>(filePath: string, schema: z.ZodType<T>): T {
  const raw = fs.readFileSync(filePath, "utf-8");
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(
      `Invalid JSON in ${filePath}: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new Error(`Schema validation failed for ${filePath}: ${result.error.message}`);
  }

  return result.data;
}
const upsertMosqueMutation = makeFunctionReference<"mutation">("mosques:upsert");

async function seedMosques(client: ConvexHttpClient, forceUnhide = false, slugsOnly: Set<string> | undefined, adminSecret: string): Promise<MosqueSeed[]> {
  const mosquesFile = path.join(process.cwd(), "public", "data", "mosques.json");
  const parsed = parseJsonFile(mosquesFile, MosquesFileSchema);
  const mosques = slugsOnly
    ? parsed.mosques.filter((m) => slugsOnly.has(m.slug))
    : parsed.mosques;

  console.log("Seeding mosque registry...");
  const failures: string[] = [];
  for (const raw of mosques) {
    // Dev: unhide all mosques for testing
    const mosque = forceUnhide ? { ...raw, isHidden: false } : raw;
    try {
      await client.mutation(upsertMosqueMutation, { ...mosque, adminSecret });
      console.log(`  ✓ ${mosque.slug}`);
    } catch (err) {
      failures.push(mosque.slug);
      console.error(`  ✗ ${mosque.slug}:`, err instanceof Error ? err.message : err);
    }
    await delay(100);
  }

  if (failures.length > 0) {
    console.error(
      `\nRegistry seeding failed for ${failures.length} mosque(s): ${failures.join(", ")}. ` +
        "Deploy the matching Convex schema/functions first, then re-run.",
    );
    process.exit(1);
  }

  console.log("");
  return mosques;
}

/**
 * @param monthsOnly - if null, seed every month file that exists; otherwise only listed month numbers (1-12).
 */
// Shared across one mosque's seed run so monthly+ramadan/removals produce one alert.
function newPublishEventId(mosqueSlug: string): string {
  return `seed_${mosqueSlug}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * A month with no repo file is skipped, so an older Convex row for it stays live forever
 * (this is how stale November rows survived for several mosques). Surface it loudly.
 */
async function warnIfOrphanMonth(client: ConvexHttpClient, mosqueSlug: string, monthFile: string, year: number) {
  try {
    const existing = await client.query(api.prayerTimes.getMonthly, { mosqueSlug, month: monthFile, year });
    if (existing) {
      console.warn(
        `  ! ${monthFile}: Convex has data but the repo has no ${monthFile}.json. ` +
          `Remove it with --slug ${mosqueSlug} --months ${monthFile} --year ${year}${process.argv.includes("--prod") ? " --prod" : ""} ` +
          "after confirming the source does not publish this month."
      );
    }
  } catch (err) {
    console.warn(`  ! ${monthFile}: could not check for an orphan Convex month:`, err instanceof Error ? err.message : err);
  }
}

/**
 * A newer Convex row with no repo file of its own keeps overriding the file
 * just seeded. Full/slug seeds only warn (they do not delete); --months removes.
 */
async function warnIfStaleOverrideRows(
  client: ConvexHttpClient,
  mosqueSlug: string,
  monthFile: string,
  sourceYear: number,
  year: number,
  adminSecret: string,
) {
  // Check through next year even when the seed target year is the current one:
  // a stale override for next year is exactly the row serving next month.
  const endYear = Math.max(year, new Date().getUTCFullYear() + 1);
  for (let y = sourceYear + 1; y <= endYear; y++) {
    try {
      const hasRow = await client.query(api.seed.hasMonthlyRow, {
        mosqueSlug,
        month: monthFile,
        year: y,
        adminSecret,
      });
      if (hasRow) {
        console.warn(
          `  ! ${monthFile} ${y}: Convex has a ${y} row but the repo's newest file is ${sourceYear}. ` +
            `It keeps overriding newer repo files. Remove it with --slug ${mosqueSlug} --months ${monthFile} --year ${y}${process.argv.includes("--prod") ? " --prod" : ""} ` +
            `after confirming the source does not publish ${y}.`
        );
      }
    } catch (err) {
      console.warn(`  ! ${monthFile} ${y}: could not check for a stale Convex override:`, err instanceof Error ? err.message : err);
    }
  }
}

/** Delete this month's rows for `from`..`to`: the repo has no file for them. */
async function removeMonthlyRows(
  client: ConvexHttpClient,
  mosqueSlug: string,
  monthFile: string,
  from: number,
  to: number,
  adminSecret: string,
  publishEventId?: string,
) {
  for (let year = from; year <= to; year++) {
    try {
      const result = await client.mutation(api.seed.removeMonthly, {
        mosqueSlug,
        month: monthFile,
        year,
        adminSecret,
        publishEventId,
      });
      if (result?.deleted) console.log(`  ✓ ${monthFile} ${year} (removed)`);
    } catch (err) {
      console.error(`  ✗ ${monthFile} ${year} remove:`, err instanceof Error ? err.message : err);
    }
    await delay(200);
  }
}

async function seedMonthly(
  client: ConvexHttpClient,
  mosqueSlug: string,
  monthsOnly: Set<number> | null,
  adminSecret: string,
  year: number,
  publishEventId?: string,
  warnOrphans = false,
) {
  for (let monthNum = 1; monthNum <= 12; monthNum++) {
    if (monthsOnly && !monthsOnly.has(monthNum)) continue;

    const monthFile = MONTH_FILES.get(monthNum);
    if (!monthFile) continue;
    const source = resolveMonthlySeedSource(mosqueSlug, monthFile, year);
    if (!source) {
      // Full seed skips gaps. --changed / --months: missing file means delete that Convex month.
      if (!monthsOnly) {
        if (warnOrphans) await warnIfOrphanMonth(client, mosqueSlug, monthFile, year);
        continue;
      }
      console.log(`  · ${monthFile} (no file)`);
      await removeMonthlyRows(client, mosqueSlug, monthFile, Math.min(FIRST_TIMETABLE_YEAR, year), year, adminSecret, publishEventId);
      continue;
    }

    const data: MonthlyFile = parseJsonFile(source.filePath, MonthlyFileSchema);

    const suspicious = findSuspiciousMonthlyTimes(data);
    if (suspicious.length > 0 && !ALLOW_SUSPICIOUS_TIMES) {
      console.error(
        `  ✗ ${monthFile}: refused, ${suspicious.length} implausible time(s): ${suspicious.slice(0, 3).join("; ")}` +
          `${suspicious.length > 3 ? "; ..." : ""}\n` +
          "    Re-check the official source (12h AM/PM conversion, blank cells). " +
          "Pass --allow-suspicious-times only if the source really publishes these values."
      );
      process.exitCode = 1;
      continue;
    }

    try {
      await client.mutation(api.seed.seedMonthly, {
        mosqueSlug,
        month: monthFile,
        year: source.year,
        monthDisplay: data.month,
        prayerTimes: data.prayer_times,
        iqamahTimes: data.iqamah_times,
        jummahIqamah: data.jummah_iqamah,
        adminSecret,
        publishEventId,
      });
      console.log(`  ✓ ${monthFile} ${source.year}`);
      // A newer row with no file of its own would keep overriding the one just written.
      if (monthsOnly) {
        await removeMonthlyRows(client, mosqueSlug, monthFile, source.year + 1, year, adminSecret, publishEventId);
      } else if (warnOrphans) {
        await warnIfStaleOverrideRows(client, mosqueSlug, monthFile, source.year, year, adminSecret);
      }
    } catch (err) {
      console.error(`  ✗ ${monthFile}:`, err instanceof Error ? err.message : err);
    }
    await delay(200);
  }
}

async function seedRamadan(
  client: ConvexHttpClient,
  mosqueSlug: string,
  adminSecret: string,
  publishEventId?: string,
) {
  const filePath = path.join(getMosqueDataFsDir(process.cwd(), mosqueSlug), "ramadan.json");
  if (!fs.existsSync(filePath)) return;

  const data: RamadanFile = parseJsonFile(filePath, RamadanFileSchema);

  try {
    await client.mutation(api.seed.seedRamadan, {
      mosqueSlug,
      month: data.month,
      gregorianStart: data.gregorian_start,
      gregorianEnd: data.gregorian_end,
      prayerTimes: data.prayer_times,
      iqamahTimes: data.iqamah_times,
      jummahIqamah: data.jummah_iqamah,
      adminSecret,
      publishEventId,
    });
    console.log(`  ✓ ramadan`);
  } catch (err) {
    console.error(`  ✗ ramadan:`, err instanceof Error ? err.message : err);
  }
  await delay(200);
}

async function main() {
  const { isProd, useChanged, slugOnly, monthsOnly, year } = parseCli(process.argv.slice(2));
  const adminSecret = resolveAdminSecret(isProd);
  if (!adminSecret) {
    const hint = isProd
      ? "CONVEX_PROD_ADMIN_SECRET or ADMIN_SECRET"
      : "CONVEX_DEV_ADMIN_SECRET or ADMIN_SECRET";
    console.error(
      `✖ No admin secret found for ${isProd ? "production" : "development"}.\n` +
      `  Set ${hint} in .env.local matching the value configured in the Convex dashboard\n` +
      `  (Settings → Environment Variables) for the target deployment.\n`
    );
    process.exit(1);
  }

  const convexUrl = isProd
    ? process.env.CONVEX_PROD_URL
    : process.env.CONVEX_URL || process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!convexUrl) {
    if (isProd) {
      console.error(
        "Missing CONVEX_PROD_URL. Add it to .env.local (from Convex dashboard → Deployments → Production → URL)"
      );
    } else {
      console.error(
        "Missing CONVEX_URL or NEXT_PUBLIC_CONVEX_URL. Run 'npx convex dev' and add to .env.local"
      );
    }
    process.exit(1);
  }

  // ── ─slug mode: seed specific mosque(s) ──
  if (slugOnly) {
    const slugList = [...slugOnly].sort();
    console.log(
      `Slug seed (--slug ${slugList.join(",")}) year=${year} on ${isProd ? "PRODUCTION" : "DEV"} (${convexUrl})\n`,
    );
    const client = new ConvexHttpClient(convexUrl);
    const cwd = process.cwd();

    // Seed registry for just these slugs
    await seedMosques(client, !isProd, slugOnly, adminSecret);

    // Seed DST calendar always (it's a one-time thing)
    const dstPath = path.join(cwd, "public", "docs", "dst-start-end.json");
    if (fs.existsSync(dstPath)) {
      try {
        const dstRaw = parseJsonFile(dstPath, DstFileSchema);
        await client.mutation(api.seed.seedUkDstCalendar, {
          ukDstDates: dstRaw.uk_dst_dates,
          adminSecret,
        });
        console.log("UK DST calendar (BST start/end dates)\n  ✓ seeded\n");
      } catch (err) {
        console.error("  ✗ UK DST calendar:", err instanceof Error ? err.message : err);
      }
      await delay(200);
    }

    // --changed with --slug: only seed months changed vs HEAD (intersected with
    // --months). Without this, --changed is ignored here and --months could
    // seed or delete rows for months untouched in this change set.
    let slugChangedPlan: ChangedPlan | undefined;
    if (useChanged) {
      const paths = gitChangedAndUntrackedPaths(cwd);
      if (paths === null) {
        console.error("--changed requires git on PATH and a repository (failed to run git diff).");
        process.exit(1);
      }
      slugChangedPlan = parseChangedPaths(paths);
    }

    // Seed monthly files for each slug
    for (const slug of slugList) {
      console.log(`Mosque: ${slug}`);
      const publishEventId = newPublishEventId(slug);
      let effectiveMonths = monthsOnly;
      let effectiveYear = year;
      if (slugChangedPlan) {
        const changedMonths = slugChangedPlan.monthlyBySlug.get(slug) ?? new Set<number>();
        effectiveMonths = monthsOnly
          ? intersectMonthSets(monthsOnly, changedMonths)
          : changedMonths;
        // A changed year-folder file (2027/january.json) must seed its own year,
        // not be silently skipped under the default current-year target.
        effectiveYear = Math.max(year, slugChangedPlan.maxYearBySlug.get(slug) ?? year);
        if (effectiveMonths.size === 0)
          console.log("  · no changed months vs HEAD (skipping monthly seed)");
      }
      await seedMonthly(client, slug, effectiveMonths, adminSecret, effectiveYear, publishEventId, true);
      if (!slugChangedPlan || slugChangedPlan.ramadanSlugs.has(slug)) {
        await seedRamadan(client, slug, adminSecret, publishEventId);
      }
      console.log("");
    }
    console.log("Done.");
    return;
  }

  // ── normal / --changed mode ──
  let changedPlan: ChangedPlan | undefined;
  if (useChanged) {
    const paths = gitChangedAndUntrackedPaths(process.cwd());
    if (paths === null) {
      console.error("--changed requires git on PATH and a repository (failed to run git diff).");
      process.exit(1);
    }
    changedPlan = parseChangedPaths(paths);

    // If mosques.json changed, figure out which slugs actually changed
    if (changedPlan.registryChanged) {
      changedPlan.changedRegistrySlugs = diffRegistrySlugs(process.cwd());
    }

    const hasWork =
      changedPlan.registryChanged ||
      changedPlan.dstChanged ||
      changedPlan.monthlyBySlug.size > 0 ||
      changedPlan.ramadanSlugs.size > 0;
    if (!hasWork) {
      console.log(
        "No changed mosque data vs HEAD (and no untracked files under public/data/mosques). Nothing to seed."
      );
      process.exit(0);
    }
    console.log("Incremental seed (--changed):\n");
    if (changedPlan.registryChanged) {
      const registrySlugs = [...changedPlan.changedRegistrySlugs].sort();
      console.log(
        `  • public/data/mosques.json (${registrySlugs.length} changed: ${registrySlugs.join(", ")})`
      );
    }
    if (changedPlan.dstChanged) console.log("  • public/docs/dst-start-end.json");
    for (const [slug, nums] of [...changedPlan.monthlyBySlug.entries()].sort((a, b) =>
      a[0].localeCompare(b[0])
    )) {
      const m = [...nums].sort((x, y) => x - y);
      console.log(`  • ${slug}: ${m.map((n) => MONTH_FILES.get(n)).join(", ")}`);
    }
    for (const slug of [...changedPlan.ramadanSlugs].sort()) {
      console.log(`  • ${slug}: ramadan.json`);
    }
    console.log("");
  }

  console.log(`Seeding ${isProd ? "PRODUCTION" : "DEV"} (${convexUrl})\n`);
  const client = new ConvexHttpClient(convexUrl);

  let seededMosques: MosqueSeed[];
  const isDev = !isProd;
  if (!useChanged || changedPlan!.registryChanged) {
    // Only seed the slugs that actually changed in mosques.json
    const slugsOnly = changedPlan?.changedRegistrySlugs;
    if (slugsOnly && slugsOnly.size > 0) {
      console.log(`Seeding registry for ${slugsOnly.size} changed mosque(s)...`);
    }
    seededMosques = await seedMosques(client, isDev, slugsOnly && slugsOnly.size > 0 ? slugsOnly : undefined, adminSecret);
  } else {
    const mosquesFile = path.join(process.cwd(), "public", "data", "mosques.json");
    seededMosques = parseJsonFile(mosquesFile, MosquesFileSchema).mosques;
    console.log("Skipping mosque registry (mosques.json unchanged)\n");
  }

  function discoverFilesystemSlugs(): string[] {
    const base = path.join(process.cwd(), "public", "data", "mosques");
    const slugs: string[] = [];
    if (!fs.existsSync(base)) return slugs;

    for (const country of fs.readdirSync(base)) {
      const countryPath = path.join(base, country);
      if (!fs.statSync(countryPath).isDirectory()) continue;
      for (const city of fs.readdirSync(countryPath)) {
        const cityPath = path.join(countryPath, city);
        if (!fs.statSync(cityPath).isDirectory()) continue;
        for (const slug of fs.readdirSync(cityPath)) {
          const slugPath = path.join(cityPath, slug);
          if (fs.statSync(slugPath).isDirectory()) slugs.push(slug);
        }
      }
    }
    return slugs;
  }

  const filesystemSlugs = discoverFilesystemSlugs();
  const seededSlugs = seededMosques.map((m) => m.slug);
  const mosqueSlugs = Array.from(new Set([...filesystemSlugs, ...seededSlugs]));

  console.log("Seeding Convex with prayer times...\n");

  const dstPath = path.join(process.cwd(), "public", "docs", "dst-start-end.json");
  if (!useChanged || changedPlan!.dstChanged) {
    if (fs.existsSync(dstPath)) {
      try {
        const dstRaw = parseJsonFile(dstPath, DstFileSchema);
        await client.mutation(api.seed.seedUkDstCalendar, {
          ukDstDates: dstRaw.uk_dst_dates,
          adminSecret,
        });
        console.log("UK DST calendar (BST start/end dates)\n  ✓ seeded\n");
      } catch (err) {
        console.error("  ✗ UK DST calendar:", err instanceof Error ? err.message : err);
      }
      await delay(200);
    } else {
      console.warn("public/docs/dst-start-end.json not found - skip UK DST seed\n");
    }
  } else {
    console.log("Skipping UK DST calendar (dst-start-end.json unchanged)\n");
  }

  if (useChanged) {
    const plan = changedPlan!;
    const slugs = new Set([...plan.monthlyBySlug.keys(), ...plan.ramadanSlugs]);
    for (const slug of [...slugs].sort()) {
      console.log(`Mosque: ${slug}`);
      const publishEventId = newPublishEventId(slug);
      if (plan.monthlyBySlug.has(slug)) {
        let months = new Set(plan.monthlyBySlug.get(slug)!);
        if (monthsOnly) months = intersectMonthSets(months, monthsOnly);
        const effectiveYear = Math.max(year, plan.maxYearBySlug.get(slug) ?? year);
        if (months.size > 0) await seedMonthly(client, slug, months, adminSecret, effectiveYear, publishEventId);
        else
          console.log(
            "  (skip monthly: no overlap with changed files and --months, or empty after filter)\n"
          );
      }
      if (plan.ramadanSlugs.has(slug)) await seedRamadan(client, slug, adminSecret, publishEventId);
      console.log("");
    }
  } else {
    for (const slug of mosqueSlugs) {
      console.log(`Mosque: ${slug}`);
      const publishEventId = newPublishEventId(slug);
      await seedMonthly(client, slug, monthsOnly, adminSecret, year, publishEventId, true);
      await seedRamadan(client, slug, adminSecret, publishEventId);
      console.log("");
    }
  }

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
