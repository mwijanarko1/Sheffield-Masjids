# Masjid Noorul Islam (Bradford)

## Source

- **Site:** https://www.masjidnoorulislam.co.uk/prayer-timetable/
  (custom WordPress plugin `masjid-madrassah-suite`; server-rendered HTML table
  with Begins/Jamāʿah columns per prayer)
- **Month picker:** `?mmsuite_month={1-12}` (current Gregorian year, 2026 here)
- **Extractor:** `python3 scripts/extract-noorul-islam-bradford.py --year 2026`

The page only renders the selected month; there is no year picker, so the
extractor stamps the current year and was run for 2026. Weekday cells
(`1 Tue`, ...) match the 2026 calendar for every month, and the 20 Dec 2026
row matches the homepage today's table exactly.

## Schema mapping

| Published column | Repo field |
|---|---|
| Fajr Begins / Jamāʿah | `prayer_times.fajr` / `iqamah_times.fajr` |
| Sunrise | `prayer_times.shurooq` |
| Zuhr Begins / Jamāʿah | `prayer_times.dhuhr` / `iqamah_times.dhuhr` |
| Asr Begins / Jamāʿah | `prayer_times.asr` / `iqamah_times.asr` |
| Maghrib Begins / Jamāʿah (always equal) | `prayer_times.maghrib` / `iqamah_times.maghrib` |
| Isha Begins / Jamāʿah | `prayer_times.isha` / `iqamah_times.isha` |

Times are 12-hour without AM/PM. Conversion: Fajr/Sunrise stay AM; Dhuhr
Begins `11:xx`/`12:xx` stay, `1:xx` is PM; everything from Zuhr Jamāʿah down
is PM (`12:xx` stays noon, otherwise +12).

## Coverage

January–March and July–December 2026 (9 months), all days. **April, May and
June 2026 are not published**: the site returns a table of `12:00` placeholders
for those months (April day 1 carries only a real Fajr/Sunrise). The extractor
detects and skips placeholder months; re-running it later will pick the months
up once the mosque fills them in. No times were calculated to fill the gap.

## Jumu'ah

The timetable's Zuhr Jamāʿah column (13:15 winter / 13:45 summer) runs
unchanged through Fridays, but the homepage today's table lists three Jumu'ah
sittings — **12:20pm, 1:00pm & 1:40pm** — with no seasonal variant anywhere on
the site. Stored as `jummah_iqamah: "12:20 / 13:00 / 13:40"`; Friday iqamah
rows carry `dhuhr: "12:20"` plus the same string in a `jummah` field (the
multi-sitting format used by Dewsbury Zakaria Masjid).

## DST

The plugin switches adhan (and the summer Jamāʿah pattern) to BST on
**28 Mar 2026**, one day before the real UK transition (Sun 29 Mar 2026). The
28 Mar adhan row is shifted back 60 minutes in the extractor; shifted solar
times then match Al-Huda Masjid Bradford's 2026 sunrise/Dhuhr to within a
minute (sunrise 05:50 vs 05:49). Jamāʿah values for 28 Mar are kept as
printed, including the transitional Zuhr Jamāʿah `13:34` (winter 13:15,
summer 13:45) and the long Fajr gap that day. Maghrib Jamāʿah moves with the
adhan (same instant). The October fall-back is applied correctly by the
plugin (Sun 25 Oct 2026) and needed no repair.

## Known source anomalies (kept as published)

- **28 March 2026:** see DST above (`13:34` Zuhr Jamāʿah, Fajr gap).
- **29–30 November:** Dhuhr Begins `12:00` (solar noon) — genuine, the
  progression 11:57 → 12:00 is continuous.
