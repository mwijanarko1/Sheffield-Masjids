# Swindon mosques — sources

Extractor: `scripts/extract-swindon.py` (2026-12-29). No computed times.

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Swindon Jamia Masjid | `swindon-jamia-masjid` | Vision-extracted mosque's printed 2026 annual calendar PDF (swindonmasjid.com); sparse jamaat cells carry forward as printed; Friday Dhuhr iqamah = first Jumu'ah of the season | Jan–Dec 2026 |
| Al-Habib Islamic Centre | `al-habib-islamic-centre` | Mosque's own app (`prayer-time-haven.lovable.app`) → go2masjid API `loc_getfavmasjid.php?...&mid=swin_120_` (API record identity verified: name/address/postcode/city). Rolling 365 days from fetch date | 29 Dec 2026 (root `december.json`) + 2027 months days as served (`2027/`; Dec 2027 only days 1–28) |
| Hazrath Shajalal Central Mosque | `hazrath-shajalal-mosque-swindon` | Google Sheet embedded on mosque homepage (today-only view; other gids return HTTP 400) | 29 Dec 2026 only — re-run extractor daily to refresh |

Known source defects (Al-Habib 2027 rows, copied verbatim as published —
re-run the extractor nearer 2027): go2masjid DST steps land on Monday
2027-03-29 / Monday 2027-10-25 instead of the actual Sundays, so
25–31 Oct 2027 run one hour early; one-day typos 2027-03-10 Isha `20:21`
and 2027-04-11 Maghrib `20:58`. Jamia printed calendar preferred over its
`st.php` live widget, whose jamaat (Fajr 07:30, Zuhr 13:30) disagrees with
the printed carried values. Rejected: Bayt al Hikmah (site publishes no
timetable — "only at centre during Jumu'ah and Madrasah hours"), Swindon
Ismaili Jamatkhana (no daily mosque timetable). "Madina Masjid Gorse
Hill / Al-Huda / Al-Furqan Swindon" do not exist as Swindon mosques.
