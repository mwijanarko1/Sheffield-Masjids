# Hull mosques — sources

Extractor: `scripts/extract-hull.py` (2026-12-29). No computed times.

| Mosque | Slug | Source | Coverage |
|--------|------|--------|----------|
| Hull Mosque & Islamic Centre | `hull-mosque` | Own-site HTML monthly table `hullmosque.com/prayer-times` (January only; attributed to Jan 2027 — the live homepage Dec-29 block continues into its Jan-01 row) | Jan 2027 (`2027/january.json`) |
| Al-Salam Mosque and Islamic Centre | `al-salam-mosque-hull` | Mosque's MyMasjid timing-screen API (guid `4e8e37c2-b929-412d-b535-d9a689de1087`); Dec-29 row cross-checked vs today's published jamaat | Jan–Dec 2026 (root files; template Feb-29 dropped) |
| Hull Jame Masjid | `hull-jame-masjid` | Mosque's MyMasjid timing-screen API (guid `e2ff723b-c41b-47bb-a579-682851288b97`); Dec-29 cross-checked as above | Jan–Dec 2026 (root files) |

Rejected: Masjid Assahabah & ICC and Springbank Mosque (monthly timetable
images on Facebook/WhatsApp only — Facebook fetch blocked (HTTP 400) and the
prayers1 mirror image CDN returns 404, attempted 2026-12-29 vision pass;
Musally Dec-2026 uploads are app-only and their public widget exposes
today-only jamaat), Masjid at-Tahir
(MyMasjidScreen adhan-only, no iqamah), Diyanet Mosque (no published
timetable). A web-search-attributed MyMasjid guid for Hull Mosque returns
Portsmouth Jami Mosque from the API itself and was not used.
