// Guarded monthly-only seed path for the protected GitHub Actions workflow.
// The preflight is credential-free. Production only upserts exact-year files,
// never invokes the general seeder's fallback, deletion, DST or Ramadan paths.
import { readFileSync, existsSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { findSuspiciousMonthlyTimes } from "./lib/monthly-times-guard.ts";
import { checkedCityMonth, assertUniqueCityRegistryIdentity } from "../convex/lib/cloudSeedPolicy.ts";

const MONTHS = "january february march april may june july august september october november december".split(" ");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PROD = "https://zany-mockingbird-207.eu-west-1.convex.cloud";
const REPO = "mwijanarko1/Sheffield-Masjids";
const requiredAdhan = ["fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"];
const requiredIqamah = ["fajr", "dhuhr", "asr", "isha"];
const fail = (message) => { throw new Error(message); };
const canonical = (value) => Array.isArray(value) ? value.map(canonical)
  : value && typeof value === "object" ? Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])])) : value;
const equal = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
const digest = (value) => createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
const nonempty = x => typeof x === "string" && x.trim().length > 0;
function object(value, keys, required, label) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).some(k => !keys.includes(k)) || required.some(k => !(k in value))) {
    fail(`${label}: invalid object fields`);
  }
}
function csv(raw, pattern, max, label) {
  const values = (raw || "").split(",").map(s => s.trim());
  if (values.length > max || values.some(s => !pattern.test(s)) || new Set(values).size !== values.length) fail(`Invalid ${label}`);
  return values.sort();
}
function load(root, relative) {
  const filename = join(root, relative);
  if (!lstatSync(filename).isFile()) fail(`${relative}: not a regular file`);
  return JSON.parse(readFileSync(filename, "utf8"));
}
function registryEntry(m, slug, allowCities) {
  const required = ["id", "name", "address", "lat", "lng", "slug", "citySlug", "cityName", "countryCode", "countryName"];
  object(m, [...required, "timezone", "website", "isHidden", "kind"], required, slug);
  if (m.id !== slug || m.slug !== slug || !SLUG.test(m.citySlug) || !/^[A-Z]{2}$/.test(m.countryCode) ||
      ![m.name, m.address, m.cityName, m.countryName].every(nonempty) ||
      !Number.isFinite(m.lat) || Math.abs(m.lat) > 90 || !Number.isFinite(m.lng) || Math.abs(m.lng) > 180 ||
      (m.kind !== undefined && m.kind !== "mosque" && !(allowCities && m.kind === "city")) || m.isHidden === true ||
      (m.isHidden !== undefined && typeof m.isHidden !== "boolean") ||
      (m.website !== undefined && typeof m.website !== "string") ||
      (m.countryCode !== "GB" && !nonempty(m.timezone))) fail(`${slug}: invalid or hidden mosque registry entry`);
  new Intl.DateTimeFormat("en", { timeZone: m.timezone ?? "Europe/London" });
  return m;
}
function daySet(data, year, month, label) {
  const max = new Date(Date.UTC(year, MONTHS.indexOf(month) + 1, 0)).getUTCDate();
  const adhan = new Set(), iqamah = new Set();
  if (!Array.isArray(data.prayer_times) || !data.prayer_times.length || !Array.isArray(data.iqamah_times)) fail(`${label}: no prayer days`);
  for (const row of data.prayer_times) {
    object(row, ["date", ...requiredAdhan, "asr_mithl2"], ["date", ...requiredAdhan], label);
    if (!Number.isInteger(row.date) || row.date < 1 || row.date > max || adhan.has(row.date) ||
        !requiredAdhan.every(k => nonempty(row[k])) ||
        (row.asr_mithl2 !== undefined && !nonempty(row.asr_mithl2))) fail(`${label}: invalid or duplicate prayer day`);
    adhan.add(row.date);
  }
  for (const row of data.iqamah_times) {
    object(row, ["date_range", ...requiredIqamah, "maghrib", "jummah"], ["date_range", ...requiredIqamah], label);
    const range = /^(\d{1,2})(?:\s*-\s*(\d{1,2}))?$/.exec(row.date_range);
    if (!range || !requiredIqamah.every(k => nonempty(row[k])) ||
        ["maghrib", "jummah"].some(k => row[k] !== undefined && typeof row[k] !== "string")) fail(`${label}: invalid iqamah range`);
    const start = Number(range[1]), end = Number(range[2] ?? range[1]);
    if (start < 1 || end < start || end > max) fail(`${label}: invalid iqamah dates`);
    for (let d = start; d <= end; d++) {
      if (iqamah.has(d)) fail(`${label}: overlapping iqamah days`);
      iqamah.add(d);
    }
  }
  return { adhan: [...adhan].sort((a,b) => a-b), iqamah: [...iqamah].sort((a,b) => a-b) };
}
export function makePlan(root, { slugs, year, months, sha, allowCities = false }) {
  const selected = csv(slugs, SLUG, 10, "slugs (1 to 10)");
  if (selected.some(s => s.length > 64) || !/^202[6-8]$/.test(year) || !/^[a-f0-9]{40}$/.test(sha)) fail("Invalid slug, explicit year or commit SHA");
  const exactYear = Number(year);
  const chosen = months?.trim() ? csv(months, new RegExp(`^(?:${MONTHS.join("|")})$`), 12, "month names") : MONTHS;
  const registry = load(root, "public/data/mosques.json").mosques;
  const coverage = load(root, "public/data/timetable-coverage.json");
  const entries = selected.map(slug => {
    const matches = registry.filter(m => m.slug === slug);
    if (matches.length !== 1) fail(`${slug}: expected one registry entry`);
    const mosque = registryEntry(matches[0], slug, allowCities);
    const isCity = mosque.kind === "city";
    assertUniqueCityRegistryIdentity(mosque, registry);
    if (isCity && !months?.trim()) fail("City seed requires explicit month names");
    const base = `public/data/mosques/${mosque.countryCode.toLowerCase()}/${mosque.citySlug}/${slug}`;
    const files = [];
    for (const month of MONTHS.filter(m => chosen.includes(m))) {
      const dated = `${base}/${year}/${month}.json`;
      const yearless = `${base}/${month}.json`;
      const relative = existsSync(join(root, dated)) ? dated :
        !isCity && coverage.yearlessYears.length === 1 && coverage.yearlessYears[0] === exactYear && existsSync(join(root, yearless)) ? yearless : null;
      if (!relative) {
        if (months?.trim()) fail(`${slug}/${year}/${month}: exact-year file missing`);
        continue;
      }
      const data = load(root, relative);
      if (isCity) checkedCityMonth(data, exactYear, month);
      object(data, ["month", "prayer_times", "iqamah_times", "jummah_iqamah"], ["month", "prayer_times", "iqamah_times", "jummah_iqamah"], relative);
      if (data.month !== month.toUpperCase() || typeof data.jummah_iqamah !== "string") fail(`${relative}: incorrect month or Jumu'ah field`);
      const days = daySet(data, exactYear, month, relative);
      const suspicious = findSuspiciousMonthlyTimes(data);
      if (suspicious.length) fail(`${relative}: ${suspicious.join("; ")}`);
      files.push({ month, relative, days, data });
    }
    if (!files.length) fail(`${slug}: no exact-year months in ${year}`);
    return { mosque, files };
  });
  return { sha, year: exactYear, entries };
}
export function verifyExact(expected, actual) {
  if (!actual || !equal(expected, actual)) fail("Exact-year timetable missing or does not match approved file");
}
export function refuseCoverageLoss(expected, actual, year, month) {
  if (!actual) return;
  const old = daySet(actual, year, month, "existing exact-year timetable");
  if (old.adhan.some(d => !expected.adhan.includes(d)) || old.iqamah.some(d => !expected.iqamah.includes(d))) {
    fail("Refusing to replace a live month with fewer covered days; use separately reviewed removal");
  }
}
function planSummary(plan) {
  return { sha: plan.sha, year: plan.year, digest: digest(plan), mosques: plan.entries.map(({mosque, files}) =>
    ({ slug: mosque.slug, months: files.map(({month, relative, days}) => ({month, source: relative, ...days})) })) };
}
async function github(path) {
  const response = await fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    redirect: "error",
  });
  if (!response.ok) fail(`GitHub verification failed: HTTP ${response.status}`);
  return response.json();
}
export async function verifyMain(sha) {
  if (process.env.GITHUB_REPOSITORY !== REPO || process.env.GITHUB_REF !== "refs/heads/main" ||
      process.env.GITHUB_SHA !== sha || !process.env.GITHUB_TOKEN) fail("Only the canonical repository main branch may run this workflow");
  const branch = await github("branches/main");
  if (branch.commit.sha !== sha) fail("Main advanced; dispatch a fresh run against the deployed commit");
  const { workflow_runs } = await github(`actions/workflows/deploy.yml/runs?head_sha=${sha}&event=push&per_page=20`);
  if (!workflow_runs.some(r => r.head_sha === sha && r.head_branch === "main" && r.conclusion === "success")) fail("Wait for successful main CI/CD deployment for this exact commit");
}
async function publish(plan) {
  if (process.env.SEED_PRODUCTION_ENABLED !== "true" || process.env.GITHUB_ACTOR === "mwijanarko1" ||
      !nonempty(process.env.SEED_DISPATCH_ACTOR) || process.env.GITHUB_ACTOR !== process.env.SEED_DISPATCH_ACTOR ||
      process.env.GITHUB_TRIGGERING_ACTOR !== process.env.SEED_DISPATCH_ACTOR ||
      process.env.CONVEX_PROD_URL !== PROD || !nonempty(process.env.CONVEX_PROD_ADMIN_SECRET)) fail("Production environment is not enabled, correctly configured or independently dispatched");
  if (digest(plan) !== process.env.EXPECTED_PLAN_DIGEST) fail("Plan changed after approval");
  await verifyMain(plan.sha);
  const { ConvexHttpClient } = await import("convex/browser");
  const { makeFunctionReference } = await import("convex/server");
  const client = new ConvexHttpClient(PROD);
  const query = (name,args) => client.query(makeFunctionReference(name),args);
  const mutation = (name,args) => client.mutation(makeFunctionReference(name),{...args,adminSecret: process.env.CONVEX_PROD_ADMIN_SECRET});
  const exact = (slug,month,year) => query("prayerTimes:getMonthly",{mosqueSlug:slug,month,year,exactYear:true});
  const liveRegistry = await query("mosques:list",{});
  // Entire preflight before the first write. No removal or fallback.
  for (const {mosque,files} of plan.entries) {
    const existing = liveRegistry.find(m => m.slug === mosque.slug);
    if (existing && (existing.id !== mosque.id || existing.kind === "city")) fail(`${mosque.slug}: registry identity mismatch`);
    for (const {month,days} of files) {
      refuseCoverageLoss(days, await exact(mosque.slug, month, plan.year), plan.year, month);
      for (let y=plan.year+1;y<=2028;y++) {
        if (await exact(mosque.slug,month,y)) console.warn(`${mosque.slug}/${month}: newer ${y} row exists; left unchanged`);
      }
    }
  }
  // Check main again immediately before writes; repository rules protect the reviewed SHA.
  await verifyMain(plan.sha);
  for (const {mosque,files} of plan.entries) {
    await mutation("mosques:upsert",mosque);
    const publishEventId = `cloud-seed-${process.env.GITHUB_RUN_ID}-${mosque.slug}`;
    for (const {month,data} of files) {
      await mutation("seed:seedMonthly",{mosqueSlug:mosque.slug,month,year:plan.year,monthDisplay:data.month,
        prayerTimes:data.prayer_times,iqamahTimes:data.iqamah_times,jummahIqamah:data.jummah_iqamah,publishEventId});
      verifyExact(data,await exact(mosque.slug,month,plan.year));
      console.log(`Verified ${mosque.slug}/${plan.year}/${month}: ${data.prayer_times.length} days`);
    }
  }
  const finalRegistry = await query("mosques:list",{});
  for (const {mosque} of plan.entries) {
    const actual=finalRegistry.find(m=>m.slug===mosque.slug);
    if (!actual || actual.isHidden || Object.keys(mosque).some(k => !equal(mosque[k],actual[k]))) fail(`${mosque.slug}: registry verification failed`);
  }
}
async function main() {
  const sha = execFileSync("git", ["rev-parse","HEAD"], {encoding:"utf8"}).trim();
  const plan = makePlan(process.cwd(), {slugs:process.env.SEED_SLUGS, year:process.env.SEED_YEAR, months:process.env.SEED_MONTHS, sha});
  const summary=planSummary(plan);
  if (process.argv[2] === "preflight") {
    if (process.env.GITHUB_ACTIONS === "true") await verifyMain(sha);
    console.log(JSON.stringify(summary,null,2));
    if (process.env.GITHUB_OUTPUT) {
      const {appendFileSync} = await import("node:fs");
      appendFileSync(process.env.GITHUB_OUTPUT,`digest=${summary.digest}\n`);
      appendFileSync(process.env.GITHUB_STEP_SUMMARY,`## Approved seed target\n\n\`\`\`json\n${JSON.stringify(summary,null,2)}\n\`\`\`\n`);
    }
  } else if (process.argv[2] === "publish") {
    await publish(plan);
    console.log("All requested exact-year monthly records and registry entries verified in production.");
  } else fail("Use preflight or publish");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(error => {
  // Do not print mutation response bodies or stack traces with credentials.
  console.error(process.argv[2] === "publish" ? "Production write/verification failed. Review the last verified month; a partial seed may have occurred." : error.message);
  process.exitCode=1;
});
