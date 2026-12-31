export const SEED_REPO = "mwijanarko1/Sheffield-Masjids";
export const SEED_REPO_ID = "1160211359";
export const SEED_OWNER_ID = "172283261";
export const SEED_ACTOR = "clara-masjidly-seeder[bot]";
export const SEED_ACTOR_ID = "375194544";
export const SEED_WORKFLOW = ".github/workflows/seed-autonomous.yml";
export const SEED_AUDIENCE = "https://masjidly.com/convex/seed-production";
export const SEED_PROD = "https://zany-mockingbird-207.eu-west-1.convex.cloud";
export const SEED_ISSUER = "https://token.actions.githubusercontent.com";
export const SEED_MONTHS = "january february march april may june july august september october november december".split(" ");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const shaPattern = /^[a-f0-9]{40}$/;
export function validSeedSlug(value: string): boolean {
  return value.length <= 64 && slugPattern.test(value);
}
export function validSeedSha(value: string): boolean {
  return shaPattern.test(value);
}
export function requireExpectedSeedSha(expected: string | undefined, actual: string): void {
  if (expected && (!validSeedSha(expected) || expected !== actual)) throw new Error("Expected seed commit mismatch");
}

// The Convex provider validates signature, audience, issuer and expiry before
// an identity is returned. These signed claims restrict the trusted workload.
// Never accept claims directly from an action's request arguments.
export function requireSeedIdentity(identity: Record<string, unknown> | null, sha: string, deployment: string | undefined): string {
  if (deployment !== SEED_PROD || !validSeedSha(sha) || !identity ||
      identity.issuer !== SEED_ISSUER ||
      identity.repository !== SEED_REPO ||
      String(identity.repository_id) !== SEED_REPO_ID ||
      String(identity.repository_owner_id) !== SEED_OWNER_ID ||
      identity.actor !== SEED_ACTOR ||
      String(identity.actor_id) !== SEED_ACTOR_ID ||
      identity.event_name !== "workflow_dispatch" ||
      identity.ref !== "refs/heads/main" ||
      identity.workflow_ref !== SEED_REPO + "/" + SEED_WORKFLOW + "@refs/heads/main" ||
      identity.sha !== sha || identity.workflow_sha !== sha ||
      !/^\d+$/.test(String(identity.run_id))) {
    throw new Error("Unauthorized seed identity");
  }
  return String(identity.run_id);
}

export type SeedTarget = { slug: string; months: string[] };
export function validateSeedTargets(year: number, targets: SeedTarget[]): void {
  if (![2026, 2027, 2028].includes(year) || targets.length < 1 || targets.length > 10) {
    throw new Error("Invalid seed year or batch size");
  }
  const seen = new Set<string>();
  for (const target of targets) {
    if (!validSeedSlug(target.slug) || seen.has(target.slug) || target.months.length < 1 ||
        target.months.length > 12 || new Set(target.months).size !== target.months.length ||
        !target.months.every(month => SEED_MONTHS.includes(month))) throw new Error("Invalid seed target");
    seen.add(target.slug);
  }
}

type PrayerRow = { date: number; fajr: string; shurooq: string; dhuhr: string; asr: string; maghrib: string; isha: string; asr_mithl2?: string };
type IqamahRow = { date_range: string; fajr: string; dhuhr: string; asr: string; maghrib?: string; isha: string; jummah?: string };
export type SeedMonth = { month: string; prayer_times: PrayerRow[]; iqamah_times: IqamahRow[]; jummah_iqamah: string };
export type SeedMosque = {
  id: string; slug: string; name: string; address: string; lat: number; lng: number;
  citySlug: string; cityName: string; countryCode: string; countryName: string;
  timezone?: string; website?: string; isHidden?: boolean; kind?: "mosque" | "city";
};

function nonempty(value: unknown): value is string { return typeof value === "string" && value.trim().length > 0; }
function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function checkFields(row: unknown, required: string[], optional: string[]): asserts row is Record<string, unknown> {
  if (!record(row) || required.some(k => !(k in row)) ||
      Object.keys(row).some(k => !required.includes(k) && !optional.includes(k))) throw new Error("Unexpected seed fields");
}
export function checkedMosque(value: unknown, slug: string, allowCities = false): SeedMosque {
  checkFields(value, ["id","slug","name","address","lat","lng","citySlug","cityName","countryCode","countryName"], ["timezone","website","isHidden","kind"]);
  if (value.id !== slug || value.slug !== slug || !validSeedSlug(slug) ||
      typeof value.citySlug !== "string" || !validSeedSlug(value.citySlug) ||
      typeof value.countryCode !== "string" || !/^[A-Z]{2}$/.test(value.countryCode) ||
      ![value.name,value.address,value.cityName,value.countryName].every(nonempty) ||
      typeof value.lat !== "number" || !Number.isFinite(value.lat) || Math.abs(value.lat) > 90 ||
      typeof value.lng !== "number" || !Number.isFinite(value.lng) || Math.abs(value.lng) > 180 ||
      (value.kind !== undefined && value.kind !== "mosque" && !(allowCities && value.kind === "city")) ||
      (value.isHidden !== undefined && value.isHidden !== false) ||
      (value.timezone !== undefined && !nonempty(value.timezone)) ||
      (value.countryCode !== "GB" && !nonempty(value.timezone)) ||
      (value.website !== undefined && typeof value.website !== "string")) throw new Error("Invalid or hidden mosque");
  new Intl.DateTimeFormat("en", { timeZone: typeof value.timezone === "string" ? value.timezone : "Europe/London" });
  // All required and optional fields have been individually checked above.
  return value as SeedMosque;
}
export function assertSeedRegistryIdentity(next: SeedMosque, old: Partial<SeedMosque> | null): void {
  if (next.kind === "city") {
    const fields = ["id","slug","name","address","lat","lng","citySlug","cityName",
      "countryCode","countryName","timezone","website"] as const;
    if (!old || old.kind !== "city" || old.isHidden ||
        fields.some(field => next[field] !== old[field])) throw new Error("Live city identity mismatch");
    return;
  }
  if (old && (old.id !== next.id || old.kind === "city" || old.isHidden)) {
    throw new Error("Live mosque identity mismatch");
  }
}
// Only call this for a city that is absent from the live slug index. The
// server obtains the collision flags inside the same transaction that writes
// the reviewed, deployed main registry row and exact yearly timetable.
export function assertNewCityIdentity(next: SeedMosque, collision: boolean, orphanMonth = false): void {
  checkedMosque(next, next.slug, true);
  if (next.kind !== "city" || next.isHidden !== false ||
      next.slug !== next.citySlug + "-mosques" || !nonempty(next.timezone) ||
      !nonempty(next.website) || collision || orphanMonth) {
    throw new Error("Invalid or conflicting new city identity");
  }
  const url = new URL(next.website);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Invalid new city source URL");
  }
}
export function assertUniqueCityRegistryIdentity(next: SeedMosque, registry: Partial<SeedMosque>[]): void {
  if (next.kind !== "city") return;
  if (registry.filter(row => row.id === next.id).length !== 1 ||
      registry.filter(row => row.kind === "city" && row.countryCode === next.countryCode &&
        row.citySlug === next.citySlug).length !== 1) {
    throw new Error("Duplicate city registry identity");
  }
}
const adhanFields = ["fajr","shurooq","dhuhr","asr","maghrib","isha"];
const iqamahFields = ["fajr","dhuhr","asr","isha"];
function dayBounds(year: number, month: string): number {
  if (!SEED_MONTHS.includes(month)) throw new Error("Invalid seed month");
  return new Date(Date.UTC(year, SEED_MONTHS.indexOf(month)+1, 0)).getUTCDate();
}
export function checkedMonth(value: unknown, year: number, month: string): SeedMonth {
  checkFields(value, ["month","prayer_times","iqamah_times","jummah_iqamah"], []);
  if (value.month !== month.toUpperCase() || typeof value.jummah_iqamah !== "string" ||
      !Array.isArray(value.prayer_times) || !value.prayer_times.length || value.prayer_times.length > 31 ||
      !Array.isArray(value.iqamah_times) || value.iqamah_times.length > 31) throw new Error("Invalid seed month shape");
  const max = dayBounds(year, month);
  const days = new Set<number>(); const iqdays = new Set<number>();
  for (const row of value.prayer_times) {
    checkFields(row, ["date", ...adhanFields], ["asr_mithl2"]);
    if (typeof row.date !== "number" || !Number.isInteger(row.date) || row.date < 1 || row.date > max ||
        days.has(row.date) || !adhanFields.every(k => nonempty(row[k])) ||
        (row.asr_mithl2 !== undefined && !nonempty(row.asr_mithl2))) throw new Error("Invalid seed prayer day");
    days.add(row.date);
  }
  for (const row of value.iqamah_times) {
    checkFields(row, ["date_range", ...iqamahFields], ["maghrib","jummah"]);
    if (typeof row.date_range !== "string" || !iqamahFields.every(k=>nonempty(row[k])) ||
        ["maghrib","jummah"].some(k=>row[k] !== undefined && typeof row[k] !== "string")) throw new Error("Invalid seed iqamah");
    const range = /^(\d{1,2})(?:\s*-\s*(\d{1,2}))?$/.exec(row.date_range);
    if (!range) throw new Error("Invalid iqamah dates");
    const start = Number(range[1]), end = Number(range[2] ?? range[1]);
    if (start < 1 || end < start || end > max) throw new Error("Invalid iqamah dates");
    for (let day=start;day<=end;day++) {
      if (iqdays.has(day)) throw new Error("Overlapping iqamah dates");
      iqdays.add(day);
    }
  }
  // All nested rows and fields have been validated, then typed by the internal
  // Convex argument validator before the transaction.
  return value as SeedMonth;
}
export function checkedCityMonth(value: unknown, year: number, month: string): SeedMonth {
  const data = checkedMonth(value, year, month);
  if (data.iqamah_times.length || data.jummah_iqamah !== "" ||
      data.prayer_times.length !== dayBounds(year, month)) {
    throw new Error("City seed requires a complete adhan-only month");
  }
  const hhmm = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  for (const row of data.prayer_times) {
    const times = [row.fajr, row.shurooq, row.dhuhr, row.asr, row.maghrib, row.isha];
    if (!times.every((time, index) => hhmm.test(time) && (index === 0 || times[index - 1] < time)) ||
        (row.asr_mithl2 !== undefined &&
          (!hhmm.test(row.asr_mithl2) || row.asr_mithl2 < row.asr || row.asr_mithl2 >= row.maghrib))) {
      throw new Error("Invalid city adhan times");
    }
  }
  return data;
}
function iqDays(rows: {date_range:string}[]): Set<number> {
  const out = new Set<number>();
  for (const {date_range} of rows) {
    const m = /^(\d{1,2})(?:\s*-\s*(\d{1,2}))?$/.exec(date_range);
    if (!m) throw new Error("Invalid existing iqamah coverage");
    for (let i=Number(m[1]);i<=Number(m[2] ?? m[1]);i++) out.add(i);
  }
  return out;
}
export function assertNoCoverageLoss(next: {prayerTimes: {date:number}[]; iqamahTimes:{date_range:string}[]},
  old: {prayerTimes:{date:number}[]; iqamahTimes:{date_range:string}[]} | null): void {
  if (!old) return;
  const days=new Set(next.prayerTimes.map(r=>r.date)), iq=iqDays(next.iqamahTimes);
  if (old.prayerTimes.some(r=>!days.has(r.date)) ||
      Array.from(iqDays(old.iqamahTimes)).some(d=>!iq.has(d))) throw new Error("Refusing loss of existing exact-year coverage");
}
