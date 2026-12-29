# Galway mosques — sources (IE)

Extractor: `scripts/extract-cork-galway.py` (2026-12-29). Europe/Dublin.

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Galway Islamic Cultural Centre (Riverside Mosque) | `galway-islamic-cultural-centre` | Own REST API `gicc.ie/wp-json/gicc/v1/public-prayer-times`; only `monthly`+`official` rows written | Sep–Dec 2026 |

Jan–Aug 2026 rows are `master/ramadan provisional` in the API and were
excluded; 2027 returns 404. The API's Jan–Aug gap mirrors the site's PDF
timetable naming (vision-deferred). Rejected: Connacht ICC and Maryam Mosque
(no published official timetable; Maryam site timetable is commented out /
calculated).
