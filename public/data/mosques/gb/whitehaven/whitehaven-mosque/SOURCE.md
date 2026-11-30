# Whitehaven Mosque

Official source: <https://www.whitehavenmosque.org.uk/api/data>.

## Congregation model (not a monthly iqamah table)

The site keeps one sticky `congregation` object. Homepage JS
(`https://www.whitehavenmosque.org.uk/js/time.js`) resolves iqamah as:

- `mode: "manual"` → always `config.time` (same every day until settings change)
- `mode: "auto"` → that day's adhan + `offset` (Maghrib)
- Isha: API may show a late primary time plus `secondTime`; this repo stores the
  supported single Isha iqamah from `secondTime` (`20:30`)

Last seen `congregation.updatedAt`: `2026-11-23T06:40:21.050Z` (Europe/London start date for
forward-apply: **2026-11-23**).

Current sticky values applied forward from that date through published months:

| Prayer | Rule |
| --- | --- |
| Fajr | `07:00` |
| Dhuhr | `13:00` |
| Asr | `14:00` |
| Maghrib | adhan + 1 |
| Isha | `20:30` |
| Jummah | `13:00` |

When `updatedAt` moves, re-run `scripts/apply-whitehaven-congregation.py` and
seed — do not patch only “today”.
