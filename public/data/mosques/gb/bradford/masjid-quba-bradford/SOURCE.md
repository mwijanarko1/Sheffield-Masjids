# Masjid Quba (Bradford)

## Source

- **Site:** https://masjidquba.org/salaah-times/
- **PDF:** https://masjidquba.org/wp-content/uploads/2026/10/Full-year-timetable-quba.pdf
  ("Masjid-E-Quba Salaat Timetable", 12 pages, one per month; uploaded
  2026-10, author metadata "Masjid Quba")
- **Builder:** `python3 scripts/build-masjid-quba-bradford-2026.py`
  (pages vision-transcribed per the `extract-mosque-pdf-vision` skill; the
  transcribed printed values are embedded in the builder)

The PDF is the **2026** timetable, not 2027: its December page is identical
to the live HTML month table on the salaah-times page for December 2026
(verified programmatically, 31/31 days, adhan and jama'ah including the
weekend Isha times), and its January sunrise progression matches the other
Bradford mosques' 2026 files to the minute (1 Jan 08:25, 31 Jan 07:56).

## Schema mapping

| Published column | Repo field |
|---|---|
| Beginning Fajr / Sun Rise / Zohr / Asr / Isha | `prayer_times.fajr` / `shurooq` / `dhuhr` / `asr` / `isha` |
| Jamaa'at Maghrib | `prayer_times.maghrib` **and** `iqamah_times.maghrib` (the sheet prints no Maghrib beginning time; the live page shows Maghrib beginning = jama'ah) |
| Jamaa'at Fajr / Zohr / Asr / Isha | `iqamah_times.fajr` / `dhuhr` / `asr` / `isha` |

Printed times are 12-hour; converted to 24h (Fajr/Sunrise AM, Dhuhr `12:xx`
noon / `1:xx` PM, Asr/Maghrib/Isha PM). Ditto marks (`"`) in the Jamaa'at
Fajr/Zohr/Asr/Isha columns are weekly blocks, expanded to daily entries.
April Isha Beginning times are the bold "corrected" values the April footer
points to ("printed calendar due to an error").

## Coverage

January–December 2026 (12 months), all days, except that the February sheet
prints a spurious 29th row (2026 is not a leap year) which is dropped.

## Jumu'ah

Printed footers: **13:00** in winter months (Jan, Feb, Nov, Dec), **13:30**
in summer (Apr–Sep), and both sittings in the transition months — March
`13:00 / 13:30`, October `13:30 / 13:00`. Friday iqamah Dhuhr rows use the
printed Zohr/Jumah jama'ah column value for the month (13:00 winter, 13:30
summer); the top-level `jummah_iqamah` carries both sittings in March and
October.

## DST (source does not account for DST)

The printed footers say the sheets "do not account for DST": March is GMT
all month, April–October are BST all month, November–February are GMT. Adhan
values are therefore shifted in the builder to the real 2026 transition
dates (spring forward Sun 29 Mar, fall back Sun 25 Oct) — the source-verified
repair used for BD5 Masjid in PR #107:

- **29–31 Mar:** adhan +60 min. Shifted sunrise 06:47/06:45/06:42 matches
  Al-Huda Masjid Bradford's 2026 values exactly, and 31 Mar flows into the
  April (BST) sheet without a jump.
- **25–31 Oct:** adhan −60 min (Maghrib jama'ah moves with the adhan, same
  instant). Shifted 25 Oct sunrise 06:54 / Dhuhr 11:51 match Al-Huda exactly.

Jama'ah values other than Maghrib are local-clock committee times and stay
as printed (their weekly blocks change on the 1st of the month in the
sheets, e.g. Fajr jama'ah 05:15 on 29–31 Mar, 06:00 from 1 Apr).

One inconsistency in the October sheet: the Sunrise column alone is printed
in GMT from 27 Oct (27 Oct 06:58 matches Al-Huda's GMT value exactly, so
those cells are **not** shifted), but 28–31 Oct read 06:00/06:02/06:03/06:05
where the shared solar progression (and Al-Huda) has 07:00/07:02/07:03/07:05
— a presumed publisher typo, an hour early for four days. Kept as published
per the BD5 precedent; flagging here for the masjid to correct.

## Weekend Isha Jamaat 18:30

Winter-sheet footers (Jan, Feb, Oct, Nov, Dec) instruct: "Please adjust Isha
Jamaat times to 6:30PM on weekends." Sat/Sun Isha jama'ah is therefore 18:30
in those months (the live December page confirms exactly this pattern:
weekends 18:30, weekdays 19:45). In October the adjustment is skipped only
for 3–4 Oct, where 18:30 would precede that day's Maghrib jama'ah
(18:43/18:41). The March sheet carries no weekend instruction (its footer is
the DST note instead) and Maghrib there reaches 18:48, so no weekend
adjustment is applied in March or in the summer months.

## Known source anomalies (kept as published)

- **28–31 Oct Sunrise:** see DST above (presumed 1-hour publisher typo).
- **February:** printed 29th row dropped (2026 has 28 days in February).
- **April Isha Beginning:** bold corrected values used, per the printed
  footer (the uncorrected calendar values differ).
