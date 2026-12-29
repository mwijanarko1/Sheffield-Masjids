# Bournemouth mosques — sources

Extractor: `scripts/extract-bournemouth-salisbury.py` (2026-12-29).

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Bournemouth Jamei Mosque | `bournemouth-jamei-mosque` | Official site SSR (`bournemouthjameimosque.co.uk/prayer-times`, embedded monthly payload + rolling window, overlap asserted) | Dec 2026 full (root) + Jan 2027 days 1–28 (`2027/`) |
| Bournemouth Islamic Centre & Central Mosque | `bournemouth-islamic-centre` | Vision-extracted mosque PDF annual pack (`biccm.org.uk` Wix file: Ramadan sheet + Jan–Dec 2026 monthlies); **adhan-only** — sheets print jamaat only for Fajr (EQAMA column, not stored: no Dhuhr/Asr/Maghrib/Isha jamaat is published) | Jan–Dec 2026 (`iqamah_times: []`; `jummah_iqamah` 12:30 winter / 13:30 Apr–Oct per sheet footers) |

Extractor: `scripts/extract-bournemouth-salisbury.py` (Jamei),
`scripts/extract-biccm-bournemouth-vision.py` (BICCM, 2026-12-29 vision pass;
Ramadan-overlap days cross-checked between the Ramadan sheet and monthly
pages). Landsdowne Islamic Center publishes no timetable.
