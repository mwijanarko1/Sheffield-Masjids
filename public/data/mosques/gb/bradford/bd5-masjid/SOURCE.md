# BD5 Masjid (Bradford)

## Source

- **Site:** https://www.bd5masjid.com/prayer-times (Amanahfy-hosted Next.js template, organisation `5361`)
- **API:** `https://api.amanahfy.com/api/prayer-times/today/5361?date=YYYY-MM-DD`
  (needs `Origin: https://www.bd5masjid.com`; the response is the whole month containing `date`, `monthOfYear` is 0-indexed)
- **Extractor:** `node scripts/fetch-bd5-masjid-timetable.mjs --year 2026`

The page only server-renders the current month in `__NEXT_DATA__`, and the month dropdown
refetches from the same public API, so the API above is the only way to backfill. Values are
the mosque's own published times; nothing is calculated.

## Schema mapping

| Published column | Repo field |
|---|---|
| `fajrStart` | `prayer_times.fajr` |
| `sunrise` | `prayer_times.shurooq` |
| `zuhrStart` (blank → `zuhr`) | `prayer_times.dhuhr` |
| `asrStart` (blank → `asr`) | `prayer_times.asr` |
| `maghribStart` (blank → `maghrib`) | `prayer_times.maghrib` |
| `ishaStart` (blank → `isha`) | `prayer_times.isha` |
| `fajr` / `zuhr` / `asr` / `maghrib` / `isha` | `iqamah_times` |
| `jummah[0]` | `jummah_iqamah` (`13:30`) |

BD5 publishes a "Start" column only for Fajr, Sunrise and (from February) Zuhr. Asr, Maghrib
and Isha carry a single jamā`ah time, which is used for the adhan as well — the same mapping
the previously merged `september.json` used.

## DST

The publisher applies the UK clock change on the **1st of the following month**, so the tail of
March stays on GMT and 25–31 October stays on BST. Those rows are shifted by one hour in the
extractor (`dstCorrection`) to the real transition dates (29 Mar 2026, 25 Oct 2026), the
source-verified repair used for other mosques in PR #107.

Evidence the shift is right:

- Unshifted, Fajr adhan runs 04:17 on 29 Mar then jumps to 05:10 on 1 Apr; shifted it is
  continuous (05:17 → 05:10). The same holds at the October change.
- Shifted, every month's sunrise/Dhuhr/Maghrib agrees within 1–2 minutes with
  `bradford/al-huda-masjid`, which publishes the same solar calculation. Unshifted, the
  transition weeks were exactly 60 minutes apart.
- Shifted jamā`ah gaps stay continuous across the boundary (Fajr jamā`ah 23 min after adhan
  on 24 Oct, 05:45 after the change, 23 min again on 1 Nov).

## Known source anomalies (kept as published)

- **January:** every `zuhrStart` cell is blank (the January record was last edited 2025-02-07,
  before start times were filled in). The Zuhr jamā`ah `13:00` is used, matching the fallback
  used for the other three prayers.
- **28 August:** `maghrib` is published as `20:20` between `20:11` (27th) and `20:06` (29th),
  i.e. about 12 minutes late. Left as published — no time is calculated or interpolated.
- **19 February:** `maghribStart` is `17:27` but the jamā`ah is `17:25`, two minutes earlier
  than the adhan (the publisher evidently copied the previous day's jamā`ah down). Left as published.
- `asrStart` is blank in January and March–December; `maghribStart`/`ishaStart` are blank in
  every month except a partial set in February.
- February 2026 has stray `asr`/`maghrib`/`isha` values in the start columns mid-month; the
  extractor prefers whichever column is populated.

## Coverage

January–December 2026 (12 months), all 28–31 days per month.
