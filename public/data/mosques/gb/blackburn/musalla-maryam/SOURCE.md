# Musalla Maryam (Blackburn)

Official site: https://www.musallamaryam.com/salaah-times/ . The page embeds the mosque's own live timetable (masjid247 daily widget, mosque id 3908, `https://www.masjid247.com/prayertimes/daily2/blackburn/unitedkingdom/musallamaryam/3908`, times source "My Masjid") and links the current printed month (October 2026 PDF and JPG, `wp-content/uploads/2026/10/OCT-2026_20261001_072937_0000.pdf`).

Monthly data was read from the widget's published timetable files `https://cdn.masjid247.com/jsonfiles/timetables/3908/{year}/{month}.json.gz` (2026 months 1-12, plus January 2027, which is what `january.json` uses because month files are not year specific). Values are copied as published (24h, Europe/London): begin times for Fajr, Dhuhr, Asr, Isha and sunrise, plus jama'ah for Fajr, Dhuhr, Asr and Isha.

Maghrib: the mosque publishes a single Maghrib time (sunset). It is used as the Maghrib adhan, and the jama'ah is that same time (`Adhan+0`). February 18-28 (Ramadan) publishes jama'ah 3 minutes after the start, set as `Adhan+3`.

Jumu'ah: published per day (one or two sittings, e.g. Dec 12:50; Oct 13:20 / 15:30 then 13:00 from 24 Oct). `jummah_iqamah` is the most common value in the month and days that differ carry a per-row `jummah`.

Corrections against the official October PDF: on 25 Oct (clocks change) the widget shows BST start times; the PDF's GMT start times were used for that day (Fajr 05:16, sunrise 06:57, Dhuhr 11:59, Maghrib 16:55, Isha 18:25). Other October jama'ah differences between the 1 Oct PDF and the live widget are mosque revisions; the live widget values are used.

Address: Former St. Mary's College, Shear Brow, Blackburn BB1 8DX (as printed on the PDF). Lat/lng is the mosque's own listing coordinates on masjid247 (BB1 8DX is a terminated postcode, so no postcode centroid lookup). Contact: info@musallamaryam.com, +44 7349 177039.
