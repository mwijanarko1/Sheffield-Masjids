#!/usr/bin/env node
/**
 * Fetch BD5 Masjid prayer times (Amanahfy-hosted Next.js site + public API).
 *
 * The site's /prayer-times page only server-renders the *current* month, so the
 * month dropdown can never be backfilled from HTML. The same data is available per
 * month from the organisation API the page calls client-side:
 *
 *   https://api.amanahfy.com/api/prayer-times/today/5361?date=YYYY-MM-DD
 *
 * The response contains the whole month that `date` falls in (`monthOfYear` is
 * 0-indexed), so one request per month backfills the year. Values are the mosque's
 * own published times — nothing here is calculated.
 *
 * Column mapping (BD5 publishes a "Start" column only for Fajr, Sunrise and usually
 * Zuhr; the remaining prayers carry a single jamā`ah time):
 *   fajrStart  -> prayer_times.fajr
 *   sunrise    -> prayer_times.shurooq
 *   zuhrStart  -> prayer_times.dhuhr   (falls back to the jamā`ah when blank)
 *   asrStart   -> prayer_times.asr     (blank on this source -> jamā`ah)
 *   maghribStart -> prayer_times.maghrib (blank -> jamā`ah)
 *   ishaStart  -> prayer_times.isha    (blank -> jamā`ah)
 *   fajr/zuhr/asr/maghrib/isha          -> iqamah_times
 *   jummah[0]  -> jummah_iqamah
 *
 * DST: this publisher applies the UK clock change on the 1st of the following month,
 * so the last days of March stay on GMT and late October stays on BST. Every clock cell
 * on those rows is shifted by one hour to the real transition (AGENTS.md §5.4), the same
 * source-verified repair used for 60 mosques in PR #107. Evidence: within each affected
 * month the rows run continuously in the old clock and jump only on the 1st, while the
 * sunrise/Dhuhr/Maghrib columns sit 60 minutes away from the other Bradford mosques.
 *
 * Usage:
 *   node scripts/fetch-bd5-masjid-timetable.mjs [--year 2026]
 */
import { mkdirSync, writeFileSync } from 'fs';
import { mosqueDataFsDir } from './lib/mosque-data-path.mjs';

const MASJID_ID = 5361;
const API = `https://api.amanahfy.com/api/prayer-times/today/${MASJID_ID}`;
const ORIGIN = 'https://www.bd5masjid.com';

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];
const MONTH_FILES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
];

function normaliseTime(value) {
  const text = String(value ?? '').trim();
  if (!text) return '';
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) throw new Error(`Unexpected time value: "${text}"`);
  return `${String(Number(match[1])).padStart(2, '0')}:${match[2]}`;
}

function shiftTime(value, minutes) {
  if (!value) return value;
  const [hours, mins] = value.split(':').map(Number);
  const total = (((hours * 60 + mins + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** Last Sunday of a month, as a UTC date at midnight (UK clock changes are both Sundays). */
function lastSunday(year, month) {
  const lastDay = new Date(Date.UTC(year, month, 0));
  const offset = lastDay.getUTCDay();
  return new Date(Date.UTC(year, month - 1, lastDay.getUTCDate() - offset));
}

/** UK DST window for a year: [start, end) — both 01:00/02:00 local, treated as whole days here. */
function ukDstWindow(year) {
  return { start: lastSunday(year, 3), end: lastSunday(year, 10) };
}

/**
 * Minutes to add to a published row so it lands on the real UK clock.
 *
 * This publisher switches on the 1st of the month after each change, so the tail of
 * March is still on GMT and late October is still on BST. Only dates that differ
 * between the publisher's month-boundary rule and the real transition are shifted.
 */
function dstCorrection(dateIso, { start, end }) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  const publisherUsesBst = date.getUTCMonth() >= 3 && date.getUTCMonth() <= 9; // Apr–Oct
  const actuallyBst = date >= start && date < end;
  return (actuallyBst ? 60 : 0) - (publisherUsesBst ? 60 : 0);
}

async function fetchMonth(year, month) {
  const url = `${API}?date=${year}-${String(month).padStart(2, '0')}-15`;
  const res = await fetch(url, { headers: { Origin: ORIGIN } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const payload = await res.json();
  if (payload.code !== 200 || !payload.data?.times?.length) {
    throw new Error(`No timetable for ${year}-${month}: ${payload.message ?? 'empty payload'}`);
  }
  if (payload.data.monthOfYear !== month - 1) {
    throw new Error(`Month mismatch for ${year}-${month}: got monthOfYear ${payload.data.monthOfYear}`);
  }
  return payload.data;
}

function toMonthJson(data, year, month, monthName) {
  const dst = ukDstWindow(year);
  const rows = [...data.times].sort((a, b) => Number(a.date) - Number(b.date));

  const prayerTimes = rows.map((row) => {
    const day = Number(row.date);
    const shift = dstCorrection(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, dst);
    const at = (value) => shiftTime(normaliseTime(value), shift);
    return {
      date: day,
      fajr: at(row.fajrStart),
      shurooq: at(row.sunrise),
      dhuhr: at(row.zuhrStart || row.zuhr),
      asr: at(row.asrStart || row.asr),
      maghrib: at(row.maghribStart || row.maghrib),
      isha: at(row.ishaStart || row.isha)
    };
  });

  const iqamahTimes = rows.map((row) => {
    const day = Number(row.date);
    const shift = dstCorrection(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, dst);
    const at = (value) => shiftTime(normaliseTime(value), shift);
    return {
      date_range: String(day),
      fajr: at(row.fajr),
      dhuhr: at(row.zuhr),
      asr: at(row.asr),
      maghrib: at(row.maghrib),
      isha: at(row.isha)
    };
  });

  const jummah = Array.isArray(data.jummah) && data.jummah[0] ? normaliseTime(data.jummah[0]) : '';

  return { month: monthName, prayer_times: prayerTimes, iqamah_times: iqamahTimes, jummah_iqamah: jummah };
}

const ADHAN_FIELDS = ['fajr', 'shurooq', 'dhuhr', 'asr', 'maghrib', 'isha'];

function assertPlausible(monthJson, file) {
  const toMinutes = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  for (const row of monthJson.prayer_times) {
    const missing = ADHAN_FIELDS.filter((field) => !row[field]);
    if (missing.length) throw new Error(`${file} day ${row.date}: blank ${missing.join(', ')}`);
    const dhuhr = toMinutes(row.dhuhr);
    if (dhuhr < 10 * 60 || dhuhr > 15 * 60) {
      throw new Error(`${file} day ${row.date}: dhuhr ${row.dhuhr} outside 10:00-15:00`);
    }
    if (!(toMinutes(row.fajr) < toMinutes(row.shurooq))) {
      throw new Error(`${file} day ${row.date}: fajr after sunrise`);
    }
    if (!(toMinutes(row.shurooq) < toMinutes(row.dhuhr))) {
      throw new Error(`${file} day ${row.date}: sunrise after dhuhr`);
    }
    if (!(toMinutes(row.dhuhr) < toMinutes(row.maghrib))) {
      throw new Error(`${file} day ${row.date}: dhuhr after maghrib`);
    }
  }
}

function parseArgs(argv) {
  const yearIndex = argv.indexOf('--year');
  const year = yearIndex === -1 ? 2026 : Number(argv[yearIndex + 1]);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new Error(`Bad --year: ${argv[yearIndex + 1]}`);
  return { year };
}

async function main() {
  const { year } = parseArgs(process.argv.slice(2));
  const citySlug = 'bradford';
  const slug = 'bd5-masjid';
  const outDir = mosqueDataFsDir(process.cwd(), slug, { countryCode: 'gb', citySlug });
  mkdirSync(outDir, { recursive: true });

  // The API ignores the requested year: each month is a single annual record that is
  // edited in place (2025, 2026 and 2027 requests return the same bytes). The repo files
  // are not year-stamped either, so only the year whose DST dates are being applied
  // should be requested; a different year would shift the transition weeks wrongly.
  console.log(`Note: source timetable is not year-stamped; writing rows labelled ${year} with the ${year} UK DST dates.`);

  for (let month = 1; month <= 12; month++) {
    const data = await fetchMonth(year, month);
    const monthJson = toMonthJson(data, year, month, MONTH_NAMES[month - 1]);
    const file = MONTH_FILES[month - 1];
    assertPlausible(monthJson, file);
    writeFileSync(`${outDir}/${file}.json`, `${JSON.stringify(monthJson, null, 2)}\n`);
    console.log(
      `${MONTH_NAMES[month - 1]}: ${monthJson.prayer_times.length} days, ` +
      `jummah ${monthJson.jummah_iqamah} -> ${outDir}/${file}.json`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
