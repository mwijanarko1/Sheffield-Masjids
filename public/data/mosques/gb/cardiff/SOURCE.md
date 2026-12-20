# Cardiff mosques — sources (2026-12-20)

## Extracted (HTTP)

| Mosque | Slug | Source |
|--------|------|--------|
| Al-Falah Masjid | `al-falah-masjid` | MyMasjid `GetMasjidMultipleTimings` guid `f596d346-4d4a-4fe8-9fd0-3ce85e763a67` (embedded on alfalahcentre.uk) |
| Jalalia Masjid | `jalalia-masjid` | `https://jalaliamosque.org.uk/data/timetable.json` (`times_utc` start times → Europe/London; jamaat as published) |
| Al-Ikhlas Centre | `al-ikhlas-centre` | Mawaqit `m/al-ikhlas-centre-cardiff-cf24-1nh-united-kingdom` |
| Masjid AbuBakr | `masjid-abubakr-cardiff` | Mawaqit `m/masjid-abubakr-cardiff-cf11-7af-united-kingdom` |
| Rabbaniah Islamic Cultural Centre | `rabbaniah-islamic-cultural-centre` | Mawaqit `m/rabbaniah-islamic-cultural-centre-cardiff-cf11-6qp-united-kingdom` |

## Extracted (vision from official JPG/PDF)

| Mosque | Slug | Source | Coverage / notes |
|--------|------|--------|------------------|
| South Wales Islamic Centre | `south-wales-islamic-centre` | Official monthly JPG posters (`theswic.org.uk`); Ramadan 1447 JPG for Feb 18–Mar 19; combined Shawwal poster for Mar 20–Apr 30 | Full 2026. Footer: iqamah = athan+10 except Maghrib (and Isha in winter months where stated). Dhuhr/Asr iqamah from table columns when present. DST Mar 29 / Oct 25. July source was low-res but readable after upscale. |
| Al-Manar Centre | `al-manar-centre` | Official monthly PDF posters (`almanar.org.uk`); Ramadaan 1447 PDF for Mar 1–20 | Full months except **March 21–31** (March PDF is a programmes flyer, not a timetable). Jummah 13:00 (winter) / 13:15 (BST months). |

## Deferred

| Mosque | Reason |
|--------|--------|
| Danescourt Masjid / Fairwater Canolfan IQRA | No live website (`wcic.org.uk` 404) |
| Jamia Masjid Bilal | No official website found |
| Masjid Noor El Islam | Site has no timetable feed |
| Shah Jalal Mosque | Cited site did not resolve |

Already in registry: `madina-mosque-cardiff`, `masjid-at-tawheed`.

## MasjidBox embeds (mosque site components)

Pulled from each mosque's MasjidBox **widget iframe** (`data-masjidbox-widget` on the
mosque website → `https://masjidbox.com/w/{key}` with mosque Referer). Not from the
MasjidBox landing page / `landing/athany` API (returns HTTP 410).

| Mosque | Slug | Widget key | Coverage |
|--------|------|------------|----------|
| Madni Masjid | `madni-masjid-cardiff` | `VuziCYPhz4zBbJYSzcmJY` | Rolling ~9 days from widget SSR |
| Masjid Umar | `masjid-umar-cardiff` | `32kxHPItT45e7xnq5TQtn` | Rolling ~9 days |
| Masjid Uthman | `masjid-uthman-cardiff` | `8MuBiHc7N1rYNy1Hl3aGC` | Rolling ~9 days |
| Dar Ul Isra | `dar-ul-isra` | `PLUbjQBK0yDEf60gYvLpd` | Rolling ~9 days |

Re-run `scripts/extract-cardiff-masjidbox-widgets.py` to refresh the window.
