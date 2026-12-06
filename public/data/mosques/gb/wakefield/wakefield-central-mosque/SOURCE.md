# Wakefield Central Mosque

Source: public Firestore on `wakefield-central-mosque` (https://wakefieldcentralmosque.co.uk/).

- Adhan / sunrise: `artifacts/masjid-connect-app/public/data/prayerCalendar/{DD}-{MM}` (full year available upstream)
- Jamaat (Fajr/Zuhr/Asr/Isha/Jummah): live `.../prayerTimes/today`
  (current Dec 2026 values: Fajr=07:00, Zuhr=13:00, Asr=14:15, Isha=18:00, Jummah=12:40 / 13:35)
- Maghrib jamaat = Maghrib start (site `prayerTimetable.mjs`)

Only months where the live jamaat schedule is consistent with adhan times
(jamaat ≥ adhan for every prayer) are stored: November 19–30 and December 2026.
Refresh when the mosque updates `prayerTimes/today`.
