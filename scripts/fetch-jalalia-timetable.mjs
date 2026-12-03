#!/usr/bin/env node
/**
 * Fetch full-year prayer times from the Jalalia Jaame Mosque (Rochdale)
 * public JSON timetable API.
 *
 * Source: https://jalaliajaamemosque.org/api/public/timetable/month?year=2026&month={1..12}
 * Each entry: { date: "2026-01-01", fajrStart: "1970-01-01T06:43:00.000Z",
 *   fajrJamat, sunrise, zuhrStart, zhurJamat, asrStart, asrJamat, magrib,
 *   ishaStart, ishaJamat }: UTC time-of-day on a 1970-01-01 base. Convert
 *   onto the row's calendar date in Europe/London (BST in summer).
 * Jummah 1+2: settings key jummah-times ("1.30pm & 2.15pm" becomes "13:30 / 14:15").
 *
 * Usage:
 *   node scripts/fetch-jalalia-timetable.mjs <citySlug> <slug>
 */
import { writeFileSync, mkdirSync } from 'fs';
import { mosqueDataFsDir } from './lib/mosque-data-path.mjs';

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];
const MONTH_FILES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
];

function parseArgs(argv) {
  const [citySlug, slug] = argv.slice(2);
  const countryIdx = argv.indexOf('--country');
  const country = countryIdx >= 0 ? argv[countryIdx + 1] : 'gb';
  if (!citySlug || !slug) {
    console.error('Usage: node scripts/fetch-jalalia-timetable.mjs <citySlug> <slug> [--country gb]');
    process.exit(1);
  }
  return { citySlug, slug, country };
}

const LONDON_TZ = 'Europe/London';

/** "1970-01-01T03:52:00.000Z" + "2026-09-08" -> "04:52" (BST). Winter stays GMT. */
function toHHMM(iso, dateStr) {
  if (!iso) return '';
  const m = /T(\d{2}):(\d{2})/.exec(String(iso));
  if (!m || !dateStr) return '';
  const utc = new Date(`${dateStr}T${m[1]}:${m[2]}:00.000Z`);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: LONDON_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(utc);
  const hh = parts.find((p) => p.type === 'hour')?.value;
  const mm = parts.find((p) => p.type === 'minute')?.value;
  return hh && mm ? `${hh.padStart(2, '0')}:${mm.padStart(2, '0')}` : '';
}

function isFriday(dateStr) {
  const [y, mo, d] = String(dateStr).split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d, 12, 0, 0)).getUTCDay() === 5;
}

/** "Jummah: 1.30pm & 2.15pm" -> ["13:30", "14:15"] */
function parseJummahTimes(value) {
  const text = String(value || '');
  const to24 = (h, m, ap) => {
    let hour = parseInt(h, 10);
    const meridiem = (ap || '').toLowerCase();
    if (meridiem === 'pm' && hour !== 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
    return `${String(hour).padStart(2, '0')}:${m}`;
  };

  const times = [];
  const re = /(\d{1,2})[.:](\d{2})\s*(am|pm)/gi;
  let m;
  while ((m = re.exec(text))) times.push(to24(m[1], m[2], m[3]));
  if (times.length > 0) return times;

  // Already-normalised "12:45 / 13:30" (the form written to repo JSON): keep the
  // 24-hour clock as-is rather than re-deriving a meridiem.
  const bare = /(\d{1,2}):(\d{2})/g;
  while ((m = bare.exec(text))) times.push(to24(m[1], m[2], ''));
  return times;
}

/** "Jummah: 1.30pm & 2.15pm" -> "13:30 / 14:15" */
function parseJummahSetting(value) {
  return parseJummahTimes(value).join(' / ');
}

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function addMinutes(hhmm, minutes) {
  const total = (toMinutes(hhmm) + minutes) % (24 * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Minutes each Jumu'ah sitting runs after the first one.
 *
 * The `jummah-times` setting only reflects whatever the mosque has published
 * *today*, but the first sitting tracks the clocks (13:30 in BST, 12:45 in GMT),
 * so stamping the live setting across all twelve months is wrong for the other
 * season. The setting still tells us how many sittings there are and how far
 * apart they run ("1.30pm & 2.15pm" and "12:45pm & 1.30pm" are both 45 minutes),
 * so anchor the first sitting to each Friday's own published zuhr jamat and
 * reuse these offsets for the rest.
 */
function jummahOffsets(value) {
  const times = parseJummahTimes(value);
  if (times.length === 0) return [0];
  const base = toMinutes(times[0]);
  return times.map((t) => (toMinutes(t) - base + 24 * 60) % (24 * 60));
}

function assertLondonConversion() {
  const summer = toHHMM('1970-01-01T03:52:00.000Z', '2026-09-08');
  if (summer !== '04:52') throw new Error(`BST convert failed: ${summer}`);
  const winter = toHHMM('1970-01-01T06:43:00.000Z', '2026-01-01');
  if (winter !== '06:43') throw new Error(`GMT convert failed: ${winter}`);
  const jummah = parseJummahSetting('Jummah: 1.30pm & 2.15pm');
  if (jummah !== '13:30 / 14:15') throw new Error(`Jummah parse failed: ${jummah}`);

  // Both seasons the mosque has published space the two sittings 45 minutes
  // apart, so the offsets must survive the seasonal re-anchor.
  const summerOffsets = jummahOffsets('Jummah: 1.30pm & 2.15pm');
  const winterOffsets = jummahOffsets('Jummah: 12:45pm & 1.30pm');
  if (summerOffsets.join(',') !== '0,45') throw new Error(`summer Jummah offsets: ${summerOffsets}`);
  if (winterOffsets.join(',') !== '0,45') throw new Error(`winter Jummah offsets: ${winterOffsets}`);
  if (addMinutes('12:45', 45) !== '13:30') throw new Error('addMinutes broke');
}

async function fetchJummahSetting() {
  const url = 'https://jalaliajaamemosque.org/api/public/settings';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for settings`);
  const rows = await res.json();
  const row = Array.isArray(rows) ? rows.find((r) => r.key === 'jummah-times') : null;
  return parseJummahSetting(row?.value);
}

async function fetchMonth(monthNum, year) {
  const url = `https://jalaliajaamemosque.org/api/public/timetable/month?year=${year}&month=${monthNum}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for month ${monthNum}`);
  return res.json();
}

function convertMonth(entries, monthName, jummahOffsetsForMonth) {
  const prayerTimes = [];
  const iqamahTimes = [];
  /** Friday first-sitting zuhr jamat -> full "12:45 / 13:30" for that month. */
  const fridayJummahByTime = new Map();

  for (const e of entries) {
    const d = /-(\d{2})$/.exec(e.date || '');
    const date = d ? parseInt(d[1], 10) : NaN;
    if (!Number.isFinite(date)) continue;
    const dateStr = e.date;

    prayerTimes.push({
      date,
      fajr: toHHMM(e.fajrStart, dateStr),
      shurooq: toHHMM(e.sunrise, dateStr),
      dhuhr: toHHMM(e.zuhrStart, dateStr),
      asr: toHHMM(e.asrStart, dateStr),
      maghrib: toHHMM(e.magrib, dateStr),
      isha: toHHMM(e.ishaStart, dateStr)
    });

    const dhuhrJamat = toHHMM(e.zhurJamat, dateStr);
    const iqamah = {
      date_range: String(date),
      fajr: toHHMM(e.fajrJamat, dateStr),
      dhuhr: dhuhrJamat,
      asr: toHHMM(e.asrJamat, dateStr),
      maghrib: toHHMM(e.magrib, dateStr) || '',
      isha: toHHMM(e.ishaJamat, dateStr)
    };

    if (isFriday(dateStr) && dhuhrJamat) {
      // First sitting is the Friday zuhr jamat the mosque publishes; later
      // sittings keep the spacing from the live jummah-times setting.
      const sitting = jummahOffsetsForMonth.map((o) => addMinutes(dhuhrJamat, o)).join(' / ');
      iqamah.jummah = sitting;
      fridayJummahByTime.set(dhuhrJamat, sitting);
    }

    iqamahTimes.push(iqamah);
  }

  // Month-level fallback: the value the month's first Friday resolves to. Months
  // that all sit inside one season get that season's value; a month straddling
  // the clock change keeps the correct value per day through per-row `jummah`
  // above, so this only matters for consumers that ignore per-row overrides.
  const jummah = fridayJummahByTime.values().next().value ?? '';

  return { month: monthName, prayer_times: prayerTimes, iqamah_times: iqamahTimes, jummah_iqamah: jummah };
}

async function main() {
  assertLondonConversion();
  const { citySlug, slug, country } = parseArgs(process.argv);
  const year = 2026;
  const jummahFromSettings = await fetchJummahSetting();
  if (!jummahFromSettings) {
    throw new Error('No jummah-times setting published; refusing to guess Jumu\'ah sittings');
  }
  const offsets = jummahOffsets(jummahFromSettings);
  console.log(`Jummah sittings: ${jummahFromSettings} (offsets after first: ${offsets.join(', ')} min)`);
  const outDir = mosqueDataFsDir(process.cwd(), slug, { countryCode: country, citySlug });
  mkdirSync(outDir, { recursive: true });

  for (let m = 1; m <= 12; m++) {
    console.log(`Fetching ${MONTH_NAMES[m - 1]}...`);
    let entries;
    try {
      entries = await fetchMonth(m, year);
    } catch (err) {
      console.error(`  SKIP ${MONTH_NAMES[m - 1]}: ${err.message}`);
      continue;
    }
    const converted = convertMonth(entries, MONTH_NAMES[m - 1], offsets);
    const outPath = `${outDir}/${MONTH_FILES[m - 1]}.json`;
    writeFileSync(outPath, JSON.stringify(converted, null, 2));
    console.log(`  Wrote ${outPath} (${converted.prayer_times.length} days, jummah ${converted.jummah_iqamah})`);
  }
  console.log('\nDone.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
