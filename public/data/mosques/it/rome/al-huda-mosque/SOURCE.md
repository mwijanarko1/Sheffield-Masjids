# Al Huda Mosque (Moschea Al Huda – Roma)

## Source

- **Page:** https://www.alhudaroma.it/orario-preghiera/
- **PDF:** Shawwal 1447 H / 2026 timetable (raster: `tmp/eu-vision/alhuda/pages/page-01.png`)
- **Extraction:** Vision transcription only. No pdftotext / OCR / calculated times.

## Coverage

- Sheet header: **ORARIO PREGHIERA SHAWWAL - 1447 H - 2026**, MAR–APR 2026.
- Hijri Shawwal 1 = **Friday 20 Mar 2026**; Shawwal 29 = **Friday 17 Apr 2026**.
- **march.json** — 20–31 Mar (12 days), including DST jump on **Sun 29 Mar**.
- **april.json** — 1–17 Apr (17 days).

## Columns

Single beginning-time set (no separate jamaat): ISHA', MAGHRIB, ASR, DHOHR, LEVATA → `shurooq`, FAJR. Times printed with `.` separators → stored as `HH:MM`. Iqamah rows copy the beginning times.

## Jumu'ah

No separate Friday iqamah printed. `jummah_iqamah` uses that month’s first Friday Dhohr (`12:19` March, `13:14` April).
