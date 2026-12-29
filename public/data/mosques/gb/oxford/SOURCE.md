# Oxford mosques — sources

Extractor: `scripts/extract-oxford.py` (2026-12-29). No computed times.

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Central Oxford Mosque Society | `central-oxford-mosque` | Own-site WP DPT `get_monthly_timetable` (explicitly 2026-dated rows; uniform-+3min fallback months refused by extractor) | Jan–Dec 2026 |
| Madina Masjid Oxford | `madina-masjid-oxford` | Vision-extracted monthly PDFs on madinamasjidoxford.co.uk (site DPT rejected Jan–Oct as +3min auto-calc; Nov–Dec DPT matches PDFs exactly). Sparse jamaat cells carry forward as printed | Jan–Dec 2026 |
| Oxford Centre for Islamic Studies Mosque | `oxford-centre-for-islamic-studies-mosque` | Own-site HTML congregational table + linked December PDF adhan (vision); HTML Maghrib jamaat = PDF adhan asserted all 31 days | Dec 2026 only (current month published) |
| Bangladesh Islamic Education Centre & Mosque (BIEC) | `bangladesh-islamic-education-centre-oxford` | Vision-extracted 12-page 2026 calendar PDF (biecmosque.co.uk); ditto jamaat marks carried forward as printed; vertical "AFTER ADHAN" Maghrib = adhan (no delay stated anywhere on the sheets) | Jan–Dec 2026 |

Notes: COMS 29 Dec Asr begins 14:16 per monthly table (homepage block says
14:17). COMS 28 Oct Fajr adhan `00:00` is an isolated DPT source glitch
(neighbours 04:57/05:00) — preserved as published. Madina Nov–Dec `jummah_iqamah` 13:00 follows Friday jamaat rows
(PDF + DPT agree) despite sheet/homepage khutbah text saying 1:15/1:30pm.
OCIS `jummah_iqamah` 13:00 = Zuhr congregational time (no separate Friday
time printed). BIEC Apr 21 Fajr printed step 04:23→04:19 is genuine
(300dpi re-read). Rejected: Oxford Mosque Society, Bath Street (site says
timetable "coming soon"; MasjidConnect widget renders client-side only, no
public API/SSR times found), Ahlul Bayt Centre (DNS fails), Baitus Shakoor /
Rose Hill (no official timetable found). University prayer rooms excluded.
