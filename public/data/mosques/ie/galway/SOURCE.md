# Galway mosques — sources (IE)

Extractors: `scripts/extract-cork-galway.py` (API, 2026-12-29),
`scripts/extract-galway-pdfs-vision.py` (PDFs, vision pass). Europe/Dublin.

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Galway Islamic Cultural Centre (Riverside Mosque) | `galway-islamic-cultural-centre` | Sep–Dec: own REST API `monthly`+`official` rows (full adhan+iqamah). Jan–Aug: vision-extracted printed PDFs `gicc.ie/timetable/{Month}.pdf` ("Official Prayer Times for Galway by Galway Islamic Cultural Centre") — a distinct series from the API's provisional rows (e.g. January Fajr differs by 13 min); **adhan-only** as printed, March sheet's printed "+1h after summertime starts" instruction applied | Jan–Aug 2026 PDFs (`iqamah_times: []`) + Sep–Dec 2026 API official |

Note the source-change boundary: 31 Aug (PDF) → 1 Sep (API) jumps at the
series change. API Jan–Aug rows remain excluded as mosque-labelled
`master/ramadan provisional`; 2027 API returns 404. Rejected: Connacht ICC
and Maryam Mosque (no published official timetable).
