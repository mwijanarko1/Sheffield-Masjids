# Göteborgs Moské (Gothenburg Mosque)

## Source

- **PDF:** https://www.goteborgsmoske.se/bonetider/bonetider_2026.pdf
- **Year:** 2026
- **Extraction:** Vision transcription from rasterized PDF pages (`tmp/eu-vision/gothenburg/pages/page-01.png` … `page-12.png`). No `pdftotext` / OCR / astronomical calculation.
- **Publisher note on PDF:** times sourced from www.awqatsalah.com; footer address on PDF is Myntgatan 4, 417 02 Göteborg.

## Schema mapping

- Columns: Datum, Hijri, Fajr, Solupp. (sunrise → `shurooq`), Dhuhr, Asr, Maghrib, Isha.
- Table publishes **beginning (adhan) times only** — no separate jamaat columns.
- `iqamah_times` set equal to beginning times (per project rule when only beginning times exist). Footer states iqamah is *approximately* 10 minutes after azan for all prayers (not exact tabulated values).
- Fridays: Dhuhr cell shows fixed Friday azan — **12:15** winter time, **13:15** summer time — transcribed as published into `prayer_times.dhuhr` / `iqamah_times.dhuhr`.
- `jummah_iqamah`: `12:15` (Jan–Mar, Nov–Dec); `13:15` (Apr–Oct). October Fridays before the clock change use `13:15`; Friday 30 Oct (after DST ends) shows `12:15` in the Dhuhr column.
- DST: summer time starts **29 Mar 2026**; winter time returns **25 Oct 2026** (times jump ±1h on those days).

## Coverage

Full year January–December 2026 (all 12 months).
