# Masjid Umar, Nottingham

Source: Masjid247 CDN JSON (masjid id 2586), `timesSource: MasjidBox` —
`https://cdn.masjid247.com/jsonfiles/timetables/2586/{year}/{month}.json.gz`.
Extracted with `scripts/fetch-masjid247-timetable.mjs 2586 nottingham masjid-umar-nottingham`.

Official site https://masjidumar.org.uk (398 Alfreton Road, Radford, Nottingham NG7 5NG)
links a "Download timetable"; the site is behind a Cloudflare check for direct
fetches, and the mosque's Facebook post (shared 2026-12-11) is login-walled.
The MasjidBox feed behind Masjid247 is the mosque's published timetable:
Masjid247's live page ("Prayer times provided by Masjidbox, last updated
1 Dec 2026") matches the CDN day-for-day (checked 2026-12-11).

Coverage: Oct–Dec 2026 (yearless) plus `2027/january.json` (partial year; `isHidden: false`).

- Jan–Aug 2026 return 404 on the CDN (rolling feed) and are not published.
- Sep 2026 is withheld: the feed's 26 Sep `jamMaghrib` is `20:55`, after Isha
  begins (`20:25`); neighbours are `18:58`/`18:53`. No second source could be
  found (MasjidBox landing API now returns 410), so the month was not
  interpolated.
- Jan 2027 CDN publishes beginning times + Maghrib jamat + Jummah; Fajr/Dhuhr/Asr/Isha
  jamat cells are blank, so those iqamah fields mirror begin (beginning-only for
  unpublished congregation). Seed with `--year 2027`.

Notes: UK DST fall-back is handled by the feed (25 Oct 2026 times step back
1h). Sep `begMaghrib` is empty in the feed, so Maghrib adhan falls back to
jamaat (extractor behaviour). Friday Dhuhr iqamah in the feed is `12:45`
(Dec); `jummah_iqamah` is `12:30`.
