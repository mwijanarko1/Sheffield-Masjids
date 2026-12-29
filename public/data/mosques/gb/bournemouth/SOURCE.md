# Bournemouth mosques — sources

Extractor: `scripts/extract-bournemouth-salisbury.py` (2026-12-29).

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Bournemouth Jamei Mosque | `bournemouth-jamei-mosque` | Official site SSR (`bournemouthjameimosque.co.uk/prayer-times`, embedded monthly payload + rolling window, overlap asserted) | Dec 2026 full (root) + Jan 2027 days 1–28 (`2027/`) |

Shortfall: Bournemouth Islamic Centre & Central Mosque (BICCM, 4 St Stephen's
Rd) publishes only PDFs. Its linked PDF is a Ramadan 2026 sheet
(18 Feb–19 Mar) with no daily Dhuhr/Asr/Maghrib jamaat columns — vision-checked
2026-12-29 and not extracted rather than reconstructing jamaat from footer
offsets. Landsdowne Islamic Center publishes no timetable.
