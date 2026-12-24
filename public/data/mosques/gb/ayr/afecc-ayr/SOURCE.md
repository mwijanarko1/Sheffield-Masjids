# AFECC Ayr (Al-Farooq Education and Community Centre)

- Website: https://www.afecc.co.uk/our-projects/afecc-ayr/
- Address: 20 James St, Ayr KA8 0DH, United Kingdom
- AthanPlus / Athan.app masjid: **Al-Farooq Education and Community Centre (Ayr)** (`masjid_id=zKz3GZLO`)

## Primary source (full months)

Athan.app (AthanPlus) monthly widgets:

```
https://timing.athanplus.com/masjid/widgets/monthly?theme=1&masjid_id=zKz3GZLO&date={YYYY}-{MM}-01
```

Extractor: `scripts/extract-afecc-ayr-athanplus.py`

- Begins: daily prayer table (12h afternoon times without AM/PM → +12).
- Iqamah: sparse date anchors expanded forward (same pattern as other AthanPlus mosques); Maghrib jamat `Sunset` → same as Maghrib begins.
- Jumu'ah: `td.jumuah` (e.g. `1:00 PM` → `13:00` in winter; `2:00 PM` → `14:00` in summer). Site hero “Khutbah at 12:30” is khutbah start, not the AthanPlus iqamah.

Cross-check 2026-12-24 begins/Fajr jamat against the live Ayrshire board on the website (matched).

Coverage written: full **2026** + full **2027**.

## Do not use

- Site-wide WordPress DPT year feed — **Glasgow**, not Ayr.
- Ayrshire Central Mosque (Kilmarnock) MasjidBox / FB — different mosque.
- Facebook `facebook.com/AFECCSCOTLAND` — no monthly timetable posts (checked 2026-12-24).
