# Athens Mosque (Ισλαμικό Τέμενος Αθηνών)

## Source

- **Site:** https://www.mosqueofathens.gov.gr/
- **Sheet:** Official Ramadan 2026 prayer timetable (Ραμαζάνι 2026) — Ισλαμικό Τέμενος Αθηνών
- **Raster:** `tmp/eu-vision/athens/pages/page-01.png`
- **Extraction:** Vision transcription only. No pdftotext / OCR / calculated times.

## Coverage

- **february.json** — 19–28 Feb 2026 (Ramadan 1–10)
- **march.json** — 1–19 Mar 2026 (Ramadan 11–29)
- Calendar note on sheet: Ramadan 1 = 19 February 2026; last day listed = 19 March 2026.
- Eid al-Fitr noted as 20 or 21 March 2026 (Eid prayers 07:00 / 07:30 / 08:00) — not stored in monthly JSON.

## Column mapping

| Sheet column | Field |
| --- | --- |
| Ώρα έναρξης της νηστείας | `fajr` |
| Ανατολή Ηλίου | `shurooq` |
| Μεσημεριανή Προσευχή | `dhuhr` |
| Απογευματινή Προσευχή | `asr` |
| Βραδινή Προσευχή Ιφτάρ | `maghrib` |
| Νυχτερινή Προσευχή | `isha` |

Beginning-only sheet → `iqamah_times` copy beginning for each day.

## Jumu'ah

- No separate Jumu'ah column on the sheet.
- `jummah_iqamah` = first Friday Dhuhr beginning in each month file: Feb **12:39** (20 Feb), Mar **12:37** (6 Mar).
