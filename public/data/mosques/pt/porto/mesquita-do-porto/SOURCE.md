# Source

Porto Mosque (Centro Cultural Islâmico do Porto / Mesquita Hazrat Bilal) 2026 monthly calendar JPGs.

- Firebase Storage: `https://firebasestorage.googleapis.com/v0/b/masjiddoporto.firebasestorage.app/o/calendars%2F2026-{MM}.jpg?alt=media`
- Local copies: `tmp/eu-vision/porto/2026-01.jpg` … `2026-12.jpg`
- Website: https://mesquitadoporto.pt/

## Extraction

Vision transcription of the published table only (no OCR tools, no astronomical calculation). Columns: DATA, FAJR, N.SOL, ZHOR, ASSR, MAGHRIB, ISHA. The calendar shows a single set of times (fixed jamat blocks for Fajr/Dhuhr/Asr/Isha; Maghrib and sunrise vary daily) — values are written to both `prayer_times` and `iqamah_times`.

`jummah_iqamah` is the 1º Salat **Khutbah** time from the footer (first congregational prayer start). Footer also lists Baiane and Adhan for 1º Salat, plus a 2º Salat Khutbah.

## Notes

- Portugal DST: clocks spring forward 29 Mar 2026; fall back 25 Oct 2026 (calendar highlights these rows).
- October footer Jummah times are the pre-DST summer schedule printed for the month.
