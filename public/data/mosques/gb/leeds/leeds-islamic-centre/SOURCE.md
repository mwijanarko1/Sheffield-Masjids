# Leeds Islamic Centre

- **Address:** 48 Spencer Place, Leeds LS7 4BR
- **Website:** https://leedsic.com
- **Timetable:** https://leedsic.com/prayer-times/{month}
- **Full-year PDF:** https://leedsic.com/timetables/leedsic-timetable-full-year.pdf
- **Extractor:** `scripts/extract-leeds-islamic-centre.py`

## Coverage

Site monthly pages (checked 2026-12-17):

- Yearless `october.json`–`december.json` → **2026**
- `2027/january.json`–`2027/september.json` → **2027**

## Notes

- Maghrib jamaat = Maghrib begin (sunset).
- Dual Jumu'ah: Winter (GMT) Main hall 13:00 / Old mosque 13:45; Summer (BST) Main hall 13:30 / Old mosque 15:00. Stored as `jummah_iqamah` `"13:00 / 13:45"` or `"13:30 / 15:00"`.
- HTML pads single-digit hours with an `aria-hidden` leading `0`; the extractor strips those.
