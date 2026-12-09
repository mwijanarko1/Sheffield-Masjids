# Crawley Mosque

## Source

WordPress **Daily Prayer Time for Mosques** (DPT) plugin:

```
POST https://www.crawleymosque.com/wp-admin/admin-ajax.php
     action=get_monthly_timetable&month={1..12}&year=2026
```

Website: https://www.crawleymosque.com/

Extractor: `node scripts/fetch-dpt-timetable.mjs https://www.crawleymosque.com/wp-admin/admin-ajax.php crawley crawley-mosque`

The DPT table publishes 14 columns — `Date, Day, Fajr Begins, Fajr Jamaat, Sunrise, Zuhr
Begins, Zuhr Jamaat, Asr Standard, Asr Hanafi, Asr Jamaat, Maghrib Begins, Maghrib Jamaat,
Isha Begins, Isha Jamaat` — so both adhan and jamā`ah are published (no fallback needed).

## Verification

- Re-running the DPT extractor for **January–September** reproduces the committed files
  byte-for-byte, which proves the column mapping against this mosque's own published data.
- `october.json` and `november.json` were intentionally **not** regenerated. The DPT feed
  applies the 25 Oct clock change to the adhan and Maghrib jamā`ah but not to the Isha
  jamā`ah: for 25 Oct it returns Maghrib `16:51` with Isha `19:16`, i.e. 145 minutes later,
  while the committed file — and every other day — keeps Isha about 85 minutes after
  Maghrib (`18:16`). Regenerating would regress those files to the feed's unmoved clock.
- `december.json` was added from the live feed (31 rows). Its Fridays all show Dhuhr jamā`ah
  `13:00`, which matches November, so `jummah_iqamah` is `13:00`.

## Coverage

January–December 2026. December added 2026-12-09; the mosque was previously stopping at
November while its own site already published December.
