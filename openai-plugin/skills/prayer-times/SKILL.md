---
name: prayer-times
description: Look up published mosque adhan and iqamah times from Masjidly.
---

# Prayer times

Use the Masjidly MCP tools for mosque prayer times.

1. If the user did not give a mosque slug, call `search_mosques` with their mosque or city name.
2. If more than one mosque matches, ask which one they follow before quoting iqamah.
3. Call `get_prayer_times` with the mosque slug and the intended `YYYY-MM-DD` date. If the date is omitted, the server uses today in Europe/London. For international lookups, pass the intended local date explicitly when it may differ.
4. Always report **adhan** and **iqamah** as separate values, and include the returned date and timezone.
5. If `iqamah` is `null`, the mosque has published no daily iqamah for that day: report the adhan times and say daily iqamah is not published.
6. Jumu'ah times are only set on Fridays, in `iqamah.jummah` or, when `iqamah` is `null`, in the top-level `jummah`. Report all published sittings whenever either field provides them.
7. Only the requested year's published timetable is returned. If it is not available, say so. Do not use another year's or date's times.
8. To compare every mosque in a city, repeat `search_mosques` with a higher `offset` until `hasMore` is false.
9. Do not invent times, scrape pages, or present one mosque's iqamah as a city-wide time.
