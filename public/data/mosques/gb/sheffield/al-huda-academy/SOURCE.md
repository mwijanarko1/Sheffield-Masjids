# Al-Huda Academy (Sheffield)

Website: <https://alhudaacademysheffield.uk/> (“Today's Salah Timetable”).

## Live feed

Daily JSON (today + partial tomorrow):

<https://alhudamt.itbrainsolutions.co.uk/PrayerTimes/GetPrayerTimes>

Dated range (DD/MM/YYYY):

<https://alhudamt.itbrainsolutions.co.uk/PrayerTimes/GetPrayerTimesByDate?from=01%2F12%2F2026&to=31%2F12%2F2026>

The site HTML fallback can show a stale placeholder; use the IT Brain Solutions JSON endpoints above.

## December 2026

Full month rewritten from `GetPrayerTimesByDate` on 19 December 2026. Day 19 matches the live `GetPrayerTimes` response (adhan + iqamah + Jumu'ah iqamah `13:15`). Maghrib iqamah equals Maghrib adhan (`Adhan+0`). Sunrise is not published by this feed; existing `shurooq` values were retained.
