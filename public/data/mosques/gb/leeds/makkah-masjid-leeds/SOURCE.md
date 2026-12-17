# Makkah Masjid (Leeds)

- **Address:** 36 Thornville Road, Leeds LS6 1JY
- **Website:** https://makkahmosque.co.uk
- **Timetable:** https://makkahmosque.co.uk/about/?month=MM-2026#prayerTable
- **Extractor:** `scripts/extract-makkah-masjid-leeds.py`

## Coverage

Full **2026** yearless month files (`january.json`–`december.json`).

## Notes

- Beginning + Jamaat tables on the About page. Maghrib begin is blank in the source → Maghrib jamaat (mosque text: unspecified Maghrib begin equals Jamaat).
- Sunrise/shurooq is not published → `"Not available"` (same convention as Edinburgh Central Mosque).
- Some month pages append the next month’s 1st as a trailing row; the extractor keeps the first occurrence of each day.
- Occasional Zhur jamaat typos (`2:00 am` instead of `2:00 pm` on a couple of June rows) are normalised to afternoon.
- `jummah_iqamah` is the month’s last Zhur jamaat (1:00pm winter / 2:00pm summer; DST months use the post-change value).
