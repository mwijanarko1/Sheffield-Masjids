# Data source

Prayer times for **Muslim Welfare House Sheffield** (`sheffield/muslim-welfare-house`) are published in the mosque’s Google Sheet **MWHS Prayer Timetable**:

https://docs.google.com/spreadsheets/d/1Bb4x6ilumnvlmZSvpg6s1i3AQ1rNkWyrib3BQ2n3-M4/edit

Website: https://www.mwhs.org.uk

## Full year tab (preferred for month rebuilds)

| Tab | gid | Notes |
|-----|-----|-------|
| TimeTable | `0` | Daily rows for 2024-2026 with entry + iqamah + jummah. UK DST is encoded on the correct Sundays (e.g. 2026-10-25). Some summer Isha iqamah cells are the literal text `Entry Time` (= use Isha entry). |

```
https://docs.google.com/spreadsheets/d/1Bb4x6ilumnvlmZSvpg6s1i3AQ1rNkWyrib3BQ2n3-M4/export?format=csv&gid=0
```

## Live daily tabs (verify / scrape)

These tabs expose **today’s** times (not a full month). Prefer CSV export:

```
https://docs.google.com/spreadsheets/d/1Bb4x6ilumnvlmZSvpg6s1i3AQ1rNkWyrib3BQ2n3-M4/export?format=csv&gid={GID}
```

| Tab | gid | CSV shape |
|-----|-----|-----------|
| Entry & Iqamah | `1913640521` | Header `Entry,Prayer,Iqamah` then Fajr/Dhuhr/Asr/Maghrib/Isha rows |
| Shurooq & Jummah | `356759171` | Header `Shurooq,Jummah` then one data row |
| Entry Times | `1620370804` | Five adhan times (Fajr→Isha), no header |
| Iqamah Times | `505427047` | Five iqamah times (Fajr→Isha), no header |
| Shurooq | `1368650003` | Label + sunrise |
| Jummah | `1948386050` | Label + Friday dhuhr iqamah |

Maghrib iqamah matches Maghrib entry when there is no delay.

## Monthly JSON in this repo

Full-year `january.json`-`december.json` (and `ramadan.json`) remain the seeded source for Masjidly / Convex. Rebuild months from TimeTable (`gid=0`) when possible; use the live daily tabs to cross-check “today”. Do not invent or astronomically calculate times.

## 2027 recurring standard timetable

Checked the official TimeTable and live daily tabs on 31 December 2026. The TimeTable has 1,096 rows for 2024–2026 and no dated 2027 rows yet. The project maintainer confirmed that MWHS reuses its annual timetable, adjusting dates of the UK clock changes. Comparison of all 365 common calendar dates in 2025 and 2026 found every entry, congregation, sunrise, and Jumu'ah value identical except 29 March and 25 October (one year switched to/from BST a day earlier than the other). The live daily tabs independently agreed with the 31 December 2026 TimeTable row.

The explicit 2027 monthly files use this confirmed recurring **standard** timetable, not a newly published 2027 calendar. They contain 365 days; 358 dates retain the 2026 source values unchanged, with 7 dates adjusted for the year-specific clocks. The UK switches to BST on 28 March and back to GMT on 31 October 2027 (https://www.gov.uk/when-do-the-clocks-change).

- 28 March: UTC+1 for all six entry times compared with the same month's/day's published GMT values. Use the recurring post-switch congregation policy seen on the published 2024–2026 spring transition and 29–31 March 2026 (05:30 Fajr, 13:30 Dhuhr, 17:00 Asr, Maghrib and Isha at entry). Jumu'ah changes from 12:45 to 13:10 in BST.
- 25–30 October remain BST in 2027. Use exact previously published BST values on 25 and 26 October (2024/2025, where the clocks had not switched yet); for 27–30 October translate the published GMT entry values by one hour and retain the recurring late-October BST congregation policy (06:45 Fajr, 13:30 Dhuhr, 15:30 Asr, 20:15 Isha, Maghrib at entry, Jumu'ah 13:10). The actual 31 October source GMT schedule is retained on the 2027 switch date.
- Isha's literal “Entry Time” means Isha entry, and daily Maghrib iqamah is its published entry time. Individual days also retain the applicable Jumu'ah value; every actual 2027 Friday is checked, so March Friday 26 is 12:45 and October Friday 29 is 13:10.
- Do not treat the separate Ramadan 2026/1447 timetable as a Ramadan 2027/1448 timetable. The 2027 files show the recurring ordinary schedule only; any newly published Ramadan, Eid or other dated congregation exceptions must supersede it once verified. No special-event adjustments have been inferred.

All rows are checked for calendar bounds, chronological prayer order, iqamah no earlier than entry and Fajr iqamah before sunrise. No astronomical calculations, registry changes, or past-year changes.
