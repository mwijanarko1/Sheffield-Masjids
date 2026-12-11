#!/usr/bin/env node
/**
 * Qatar prayer times from the Ministry of Awqaf and Islamic Affairs API.
 * One national timetable (Doha), matching the city-calendar pattern used for
 * Saudi Arabia / UAE. Adhan only: the API publishes no iqamah.
 *
 * Source: https://www.islam.gov.qa
 * API: https://meiaservicesext.islam.gov.qa/ServicesBrokerGatewayAPI/api/PrayerTimes?date=DD-MM-YYYY
 * (one day per call; Fridays list "Jummah" in place of Dhuhr)
 *
 * Run from repo root:
 *   node scripts/fetch-qatar-awqaf-times.mjs [--update-registry]
 * YEAR env var overrides the year (default: current year).
 */

import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const API_URL =
  "https://meiaservicesext.islam.gov.qa/ServicesBrokerGatewayAPI/api/PrayerTimes";
const USER_AGENT = "Sheffield-Masjids/1.0 (+https://github.com/)";

const CITY = {
  citySlug: "doha",
  cityName: "Doha",
  lat: 25.2854,
  lng: 51.531,
  mosqueSlug: "doha-mosques",
};

const MONTHS = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
];
const NAME_MAP = {
  Fajr: "fajr",
  Sunrise: "shurooq",
  Dhuhr: "dhuhr",
  Jummah: "dhuhr",
  Asr: "asr",
  Maghrib: "maghrib",
  Isha: "isha",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchDay(year, month, day) {
  const date = `${String(day).padStart(2, "0")}-${String(month).padStart(2, "0")}-${year}`;
  let res;
  for (let attempt = 0; attempt < 6; attempt++) {
    res = await fetch(`${API_URL}?date=${date}`, {
      headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    });
    if (res.ok) break;
    if (res.status !== 429 && res.status < 500) break;
    await sleep(2000 * 2 ** attempt);
  }
  if (!res.ok) throw new Error(`Qatar Awqaf API HTTP ${res.status} for ${date}`);
  const data = await res.json();
  const g = data.gregorianDate;
  if (g.year !== year || g.month !== month || g.day !== day) {
    throw new Error(`Qatar Awqaf API date mismatch: asked ${date}, got ${g.date}`);
  }
  const row = { date: day };
  for (const t of data.times) {
    const field = NAME_MAP[t.prayerTimeName];
    if (!field) continue;
    row[field] = `${String(t.time.hour).padStart(2, "0")}:${String(t.time.minutes).padStart(2, "0")}`;
  }
  for (const f of ["fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"]) {
    if (!row[f]) throw new Error(`Qatar Awqaf API missing ${f} for ${date}`);
  }
  return row;
}

function registryEntry(city) {
  return {
    id: city.mosqueSlug,
    name: `${city.cityName} Prayer Times`,
    address: `${city.cityName}, Qatar`,
    lat: city.lat,
    lng: city.lng,
    slug: city.mosqueSlug,
    citySlug: city.citySlug,
    cityName: city.cityName,
    countryCode: "QA",
    countryName: "Qatar",
    timezone: "Asia/Qatar",
    isHidden: false,
    kind: "city",
    website: "https://www.islam.gov.qa",
  };
}

function updateRegistry(entries) {
  const path = join(ROOT, "public", "data", "mosques.json");
  const registry = JSON.parse(readFileSync(path, "utf8"));
  for (const entry of entries) {
    const index = registry.mosques.findIndex((m) => m.id === entry.id);
    if (index >= 0) registry.mosques[index] = entry;
    else registry.mosques.push(entry);
  }
  const json = JSON.stringify(registry, null, 2).replace(
    /[\u0080-\uffff]/g,
    (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
  writeFileSync(path, `${json}\n`);
}

async function main() {
  const updateReg = process.argv.includes("--update-registry");
  const year = process.env.YEAR ? Number(process.env.YEAR) : new Date().getFullYear();
  if (!Number.isInteger(year)) throw new Error(`Invalid YEAR: ${process.env.YEAR}`);

  const outDir = join(ROOT, "public", "data", "mosques", "qa", CITY.citySlug, CITY.mosqueSlug);
  mkdirSync(outDir, { recursive: true });

  for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
    const days = new Date(year, monthIndex + 1, 0).getDate();
    const rows = [];
    for (let day = 1; day <= days; day++) {
      rows.push(await fetchDay(year, monthIndex + 1, day));
      await sleep(150);
    }
    const payload = {
      month: MONTHS[monthIndex],
      prayer_times: rows,
      iqamah_times: [],
      jummah_iqamah: "",
    };
    const file = join(outDir, `${MONTHS[monthIndex].toLowerCase()}.json`);
    writeFileSync(file, `${JSON.stringify(payload, null, 2)}\n`);
    process.stderr.write(`${CITY.cityName} ${MONTHS[monthIndex]}: ${rows.length} days\n`);
  }

  if (updateReg) updateRegistry([registryEntry(CITY)]);
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
