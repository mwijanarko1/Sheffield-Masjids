# McDougalls Prayer Hall (University of Manchester Islamic Society)

Official prayer-times page: <https://www.manchesterisoc.com/prayer-times/>

December 2026 is vision-extracted from the official PDF:
<https://www.manchesterisoc.com/wp-content/uploads/2026/11/December-2026-timetable-V3.pdf>
(rasterised and read as an image; no OCR/text extraction). Partial year:
only December 2026 is published in this repo so far.

## Official monthly PDFs (2026 sources)

The mosque publishes one timetable PDF per month on manchesterisoc.com
(all URLs verified live 25 Dec 2026). December is extracted (above);
the rest are listed here as the sources for future months -- prefer
these over Mawaqit (see cross-check below). October 2026 has no PDF
upload, so Mawaqit is the only source for that month.

| Month | Official PDF |
|---|---|
| Jan 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/01/January-2026-Timetable.pdf> |
| Feb 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/02/February-2026-Salah-Timetable-1.pdf> |
| Mar 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/03/march-2026.pdf> |
| Ramadan 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/03/Ramadan-2026-Timetable.pdf> |
| Apr 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/04/April-Salah-Timetable.pdf> |
| May 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/05/May-2026-Timetable.pdf> |
| Jun 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/06/June-Timetable-2026.pdf> |
| Jul 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/07/Salah-Timetable-Ju_y-2026-1-1.pdf> (replaces the 2026-07-05 upload `Salah-Timetable-Ju_y-2026-1.pdf`) |
| Aug 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/07/august-2026-timetable-1.pdf> |
| Sep 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/09/September-2026-Timetable.pdf> |
| Oct 2026 | none uploaded -- Mawaqit only (see below) |
| Nov 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/11/November-2026-timetable.pdf> |
| Dec 2026 | <https://www.manchesterisoc.com/wp-content/uploads/2026/11/December-2026-timetable-V3.pdf> |

## Jumu'ah

The PDF sidebar lists Jumu'ah at 12:15 / 13:05 "(Only 13:00 in
holidays)", and the footer adds "Only ONE Jummuah during holidays, at
13:00". Encoded per Friday (the `jummah` field on the iqamah row,
with the row's Dhuhr iqamah set to the first/single sitting):

- Fri 4 & 11 Dec: `12:15 / 13:05` (Dhuhr iqamah 12:15)
- Fri 18 & 25 Dec: `13:00` only (Dhuhr iqamah 13:00)

**Assumption to review:** holiday sittings were taken to start on
Fri 18 Dec (Christmas week). If Fri 18 Dec was still term-time, move
that row back to the dual 12:15 / 13:05 sitting. The table's Dhuhr
Jama'ah column is 13:15 on every day including Fridays, so the
non-Friday Dhuhr iqamah stays 13:15 throughout December.

Top-level `jummah_iqamah` is the term-time `12:15 / 13:05`.

## Address postcode

Registry uses M15 6WP: both the PDF header ("Burlington St, M15 6WP")
and the Mawaqit slug (below) carry 6WP, superseding the M15 6HQ
initially supplied. Coordinates are the mosque-entered pin on its
Mawaqit page (53.463589, -2.238667).

## Mawaqit cross-check (25 Dec 2026)

Mawaqit lists the hall as "Mcdougall Prayer Hall - UOM" (mosque
#55421): <https://mawaqit.net/en/m/mosque-mcdougall-prayer-hall-manchester-m15-6wp-united-kingdom>

- Live page on Fri 25 Dec 2026 showed a single Jumua at 13:00,
  confirming the holiday sitting for that Friday (the Fri 18 Dec
  assumption above remains unresolved: Mawaqit's iqama calendar
  keeps a 12:15 Dhuhr iqamah template on every December Friday).
- Mawaqit's adhan calendar differs from the PDF V3 timetable by up
  to ~14 minutes (e.g. Fri 25 Dec Fajr 06:55 vs PDF 06:41), so the
  official PDF remains the source for this repo's times.
- Coverage (checked 25 Dec 2026): the Mawaqit screen payload carries
  complete per-day adhan + iqama for Oct, Nov and Dec 2026 only --
  Jan-Sep 2026 are all `00:00` placeholders. October has no official
  PDF on manchesterisoc.com (no Oct 2026 timetable upload), so
  Mawaqit is the only source for that month; November's official PDF
  exists, so it is preferred over Mawaqit there. Official monthly
  PDFs exist for Jan-Sep 2026 (March is `march-2026.pdf`).
- 2027 (checked 25 Dec 2026): nothing published yet -- the Mawaqit
  payload is calendar-2026 only and no Jan 2027 PDF has been uploaded
  (the prayer-times page still links the Dec 2026 V3 PDF). Until
  2027 files exist, repeat-year serving falls back to the 2026 files
  with the Friday iqamah remap.
