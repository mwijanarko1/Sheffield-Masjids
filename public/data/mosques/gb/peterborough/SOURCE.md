# Peterborough mosques — sources

Extractors: `scripts/extract-plymouth-peterborough.py`,
`scripts/extract-ghousia-peterborough-vision.py` (2026-12-29).

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Masjid Darassalaam | `masjid-darassalaam` | Own JSON `darassalaam.org.uk/data/latest.json` (versioned timings) | Oct–Dec 2026 (root) |
| Masjid Khadijah | `masjid-khadijah` | MasjidBox widget on own site, key `_VrTPeBJloa2wIQ8oLAg9` (rolling window, mosque Referer) | Dec 2026 days 29–31 + Jan 2027 days 1–6 |
| Masjid Ghousia | `ghousia-masjid-peterborough` | Vision-extracted mosque-published December 2026 poster JPG (Begins/Jamaat; Maghrib iqamah = adhan as poster gives no separate jamaat) | Dec 2026 (root) |

Rejected: Faizan-e-Madina (DPT feed stuck on 2025, Dec all `00:00`), Madina
Madrassa (DPT stuck 2022), Al-Raheem (bot-wall), Masjid e-Quba (no website),
Salahaddin Community Centre (screen-only SPA).
