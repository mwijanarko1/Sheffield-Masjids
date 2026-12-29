# Dublin mosques — sources (IE)

Extractor: `scripts/extract-dublin-ie.py` (2026-12-29). Timezone Europe/Dublin.
Note `citySlug: dublin` also exists for Dublin, Ohio (US) in mosques.json —
these entries are `countryCode: IE`.

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Dublin Mosque (Islamic Foundation of Ireland) | `dublin-mosque` | Own timetable-app APIs `islamicfoundation.ie/api/timetable/` + `api/settings/` (winter settings snapshot) | Dec 2026 only |
| Tallaght Mosque (MAI) | `tallaght-mosque` | Own CSV `mai.ie/api/prayers/timetable/MAI-timetable-{YYYY-MM}.csv` (May–Jul 2027 blank Isha skipped) | Jan–Apr, Aug–Dec 2027 (`2027/`) |
| Shaheed Bilal Masjid (Shuhada Foundation) | `shaheed-bilal-masjid` | Own-site SSR monthly HTML table | Dec 2026 only |
| Islamic Cultural Centre of Ireland (Clonskeagh) | `islamic-cultural-centre-of-ireland` | Adhan table + iqamah rules in homepage bundle; post-midnight Isha outputs capped at the bundle's own 22:45 cap | Jan–Dec 2026 |
| Islamic Cultural Centre Swords | `islamic-cultural-centre-swords` | Own-site SSR today table + Jumu'ah page (no monthly endpoint) | 29 Dec 2026 only |

Rejected: Al-Mustafa Islamic Centre Blanchardstown (PDF-only, vision-deferred),
Dublin Abdulmecid (no live timetable), Dawateislami Faizan-e-Madinah (empty
prayer page), Finglas Muslim Community (no official site/embed).
