# Swansea mosques — sources

Extractor: `scripts/extract-swansea-bath.py` (run 2026-12-29). No computed times.

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Swansea Mosque | `swansea-mosque` | Own site HTML monthly table `swanseamosque.org/monthly?month={1-12}` (2026 only; no 2027 served) | Jan–Dec 2026 (root files) |
| Sketty Mosque & CC | `sketty-mosque` | Mawaqit embed on skettymosque.org (mosqueId 27030) | Jan–Dec 2026 |
| Abdulla Al Mutawa Mosque | `al-mutawa-mosque` | Mawaqit (mosqueId 13813); own domain DNS-dead at extraction | Jan–Dec 2026 |
| The Beacon Hub | `the-beacon-hub` | Own backend API `bis-be.onrender.com/api/SalahTimes/Month/{YYYY-MM}`; `asr_mithl2` preserved | Jan–Dec 2026 |

Notes: Al Mutawa winter Isha iqamah is the payload's literal `18:30` token
(aggregators read it as adhan+15) — copied as published. Swansea/Beacon
`jummah_iqamah` is the per-month modal Friday value; daily Friday iqamah rows
are exact. Rejected: Hafod Islamic Centre (calculated-only), Imam Khoei Centre
and Swansea University — no published timetable.
