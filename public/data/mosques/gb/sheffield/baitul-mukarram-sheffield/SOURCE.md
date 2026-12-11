# Baitul Mukarram Jame Masjid, Sheffield

Website: <https://www.baitulmukarramjamemasjid.com> (React SPA).

## Sources

- Adhan: Firestore `yearlyTables/{Month}` (full year).
- Iqamah / Jumu'ah: Firestore `prayertimes/times` (current day only).

Reachable with anonymous Firebase Auth using the public web `apiKey` from the
site's own JS bundle. Do not store that key in the repo.

## Traps

- `prayertimes/times` can lag by a day on its adhan cells. Confirm Fajr against
  today's year-table row before trusting iqamah as "today".
- No full-year iqamah is published; keep one `iqamah_times` row per audited day.
- 1 December 2026 adhan must come from `yearlyTables/December`, not from a
  lagging daily document (that is how 30 November values were written as day 1).
