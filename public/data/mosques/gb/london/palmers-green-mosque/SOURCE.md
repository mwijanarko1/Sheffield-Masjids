# Palmers Green Mosque (MCEC)

Website: https://mcec.org.uk  
Address: 30 Oakthorpe Road, London N13 5JL  
Also known as: MCEC — Muslim Community & Education Centre.

## Source

WordPress Daily Prayer Time plugin monthly AJAX:
`https://mcec.org.uk/wp-admin/admin-ajax.php?action=get_monthly_timetable&month={1..12}`

Extractor: `scripts/extract-mcec-palmers-green.py` (2026, yearless files).

Cross-checked against the mosque's published annual timetable,
`https://mcec.org.uk/wp-content/uploads/2026/07/MCEC-2026-Calendar.pdf`
(linked as "Download Annual Prayer Timetable" from `/prayers`), by
vision-reading every month page: 48 sample rows (480 values, incl.
DST transition days 29 Mar / 25 Oct and Fridays) match the feed. The
homepage widget for 27 Dec 2026 also matches the PDF row exactly.

Traps:
- **Dhuhr 23:xx bug.** Where Zuhr begins at 11:xx (25 Oct–12 Dec) the
  feed emits `23:49`–`23:59`; the PDF publishes 11:49–11:59. The
  extractor rewrites Dhuhr `23:xx` → `11:xx` (the seed guard rejects
  the raw feed values).
- **Maghrib iqamah = adhan** (no separate Jama'ah column in either source).
- **29 Mar (BST starts):** Fajr adhan 05:06 with Jama'ah 04:30 as
  published in both the PDF and the feed; preserved as-is.
- **Jumu'ah:** Friday Zuhr Jama'ah is the Jumu'ah prayer time (winter
  13:00 — mosque post 30 Oct 2026: azan 12:25, prayer 13:00; summer
  13:30). Friday iqamah rows carry `jummah`; October is mixed (BST
  Fridays 13:30, Fri 30 Oct 13:00) so the top-level `jummah_iqamah`
  (first Friday, 13:30) must not override the 30 Oct row.

Coordinates: OSM way 1124026408, Palmers Green Mosque (51.6152814, -0.1047288).
