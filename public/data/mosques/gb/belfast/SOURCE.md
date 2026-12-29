# Belfast mosques — sources

Extractor: `scripts/extract-limerick-waterford-belfast.py` (2026-12-29).

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Belfast Islamic Centre | `belfast-islamic-centre` | Own-site DPT `get_monthly_timetable`; homepage daily row asserted equal | Jan–Dec 2026 |
| Masjid Umer | `masjid-umer-belfast` | Own API `masjidumer.co.uk/api/prayer/timetable?month=2026-MM` (`source=live` asserted) | Jan–Dec 2026 |
| Ihsan Youth & Family Centre | `ihsan-youth-family-centre-belfast` | MyMasjid annual API linked from ihsanyouth.org.uk | Jan–Dec 2026 |

Rejected: NIMFA (site JS fills missing months with placeholder/calculated
data), Shah Jalal Belfast (no timetable published), Belfast Iqraa Dunmurry
(MyMasjidScreen adhan-only; official domain dead).
