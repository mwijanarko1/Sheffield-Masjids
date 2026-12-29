# Norwich mosques — sources

Extractor: `scripts/extract-colchester-norwich.py` (2026-12-29).

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Ihsan Mosque | `ihsan-mosque-norwich` | Own-site DPT `get_monthly_timetable` (Dec 29 verified vs homepage) | Jan–Dec 2026 |
| Norwich Central Mosque | `norwich-central-mosque` | Own-site DPT (Dec 29 verified vs homepage) | Apr–Dec 2026 only — Jan–Mar is a uniform +3-min auto-calculated plugin fallback, excluded |
| Rose Lane Masjid | `rose-lane-masjid` | My-Masjid API embedded on mosque homepage (`GetMasjidMultipleTimings`) | Jan–Dec 2026 |

Rejected: Norwich Muslim Centre (DPT stuck on 2025, pre-opening), Al-Madinah
(no official site/feed), UEA Islamic Centre (no published timetable).
Norwich Central Apr 20 Fajr iqamah `00:00` and similar isolated cells are
copied exactly as the source publishes them.
