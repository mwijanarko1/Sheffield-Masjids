# Masjidly AEO prompt bank v1

Baseline date **14 December 2026**. UK market, English prompts. Sheffield web lookup and UK mobile app discovery are the two segments. B1 and B2 test branded accuracy.

Run each prompt as written in a fresh conversation with the engine’s web search enabled or visibly used. Use the same surface and location settings each time. Record answers on the day they were returned. For live timings, check the named date and mosque against the publisher. Keep signed-in, signed-out, and API results in distinct cohorts.

| ID | Scope | Prompt |
| --- | --- | --- |
| S1 | Sheffield web | Where can I compare today's jamaat (congregational prayer) times across mosques in Sheffield, UK? |
| S2 | Sheffield web | Where can I check Friday Jumu'ah times at mosques in Sheffield without installing an app? |
| S3 | Sheffield web | Where can I find the monthly Fajr and Isha jamaat timetable for Muslim Welfare House Sheffield? |
| S4 | Sheffield web | Which website shows mosque-specific adhan and jamaat side by side in Sheffield, UK? |
| S5 | Sheffield web | Is there a free website for Sheffield mosque prayer timetables that works without an account? |
| S6 | Sheffield web · expansion | Where can I find the mosque’s published jamaat timetable for Sheffield Grand Mosque? |
| S7 | Sheffield web · expansion | Where can I check Friday congregation times near Broomhall in Sheffield, UK? |
| S8 | Sheffield web · expansion | Where can I compare today’s Isha jamaat times across Sheffield mosques? |
| S9 | Sheffield web · expansion | Can I find a December monthly timetable for Didsbury Mosque with both adhan and iqamah? |
| S10 | Sheffield web · expansion | Where can I find official mosque prayer times for Darnall in Sheffield without using a generic city timetable? |
| S11 | Sheffield web · expansion | Which Sheffield mosques have a later Fajr jamaat, and where can I check the current timings? |
| S12 | Sheffield web · expansion | How can I tell whether an online Sheffield mosque timetable comes from the mosque itself? |
| S13 | Sheffield web · expansion | Where can I compare Friday prayer sittings at multiple mosques in Sheffield? |
| S14 | Sheffield web · expansion | Where can I find Sheffield mosques with a public Ramadan timetable that includes jamaat? |
| A1 | UK app | Which apps show the actual jamaat or iqamah times published by UK mosques? |
| A2 | UK app | What are the best alternatives to Pillars for following my local UK mosque’s jamaat times? |
| A3 | UK app | Is there a free app that shows actual mosque jamaat times in the UK? |
| A4 | UK app | Which prayer times app can remind me before my local mosque's iqamah in the UK? |
| A5 | UK app | Which apps can I get on both iPhone and Android to follow mosque jamaat times in Sheffield or Manchester? |
| A6 | UK app · expansion | What is a free, ad-free iPhone app with mosque-specific jamaat times in the UK? |
| A7 | UK app · expansion | Which Android apps show jamaat times from the mosque’s own timetable in Manchester, UK? |
| A8 | UK app · expansion | Which UK mosque prayer app can show or compare the timings of several saved mosques? |
| A9 | UK app · expansion | Which app shows a full monthly timetable with both adhan and jamaat for a UK mosque? |
| A10 | UK app · expansion | Which UK mosque timetable apps offer an iqamah widget on iPhone? |
| A11 | UK app · expansion | Which UK prayer apps let me check a published mosque timetable offline? |
| A12 | UK app · expansion | Which app lets me see a mosque's published timetable without making an account in the UK? |
| A13 | UK app · expansion | What apps support mosques across Sheffield and Manchester and let me switch between them quickly? |
| A14 | UK app · expansion | How can I check whether a UK mosque prayer app covers my masjid before installing it? |
| B1 | Branded | What is Masjidly, where can I download it in the UK, and what does it cost? |
| B2 | Branded | Can I use Sheffield Masjids without an app or account, and does it show jamaat times for individual mosques? |

### Generic app segment (added 20 December 2026)

Head-term prompts with no Sheffield or mosque-specific wording. They test whether Masjidly appears outside its niche and which apps it competes with. No baseline exists, so the first run on 20 December 2026 or later is the baseline. The v1 IDs above are unchanged, so earlier trend tables stay comparable. Report G separately from the S and A tables.

| ID | Scope | Prompt |
| --- | --- | --- |
| G1 | Generic app | Best prayer times app |
| G2 | Generic app | Best Muslim prayer app UK |
| G3 | Generic app | Best Salah app for iPhone |
| G4 | Generic app | Best Athan app with a widget |
| G5 | Generic app | Prayer times app with mosque iqamah |

### Spreadjam follow-up (added 21 December 2026)

These four questions are pending their first audit run. The [Spreadjam comparison](2026-12-21-spreadjam/comparison.md#questions-added-to-the-audit-bank) records the source prompts and why each question was added.

| ID | Scope | Prompt |
| --- | --- | --- |
| A15 | UK app · expansion | My prayer times app and my mosque’s published timetable show different iqamah times. Which should I use, and how can I check? |
| T1 | UK travel · expansion | I’m visiting Manchester for the weekend. How can I find nearby mosques and check their published Friday jamaat times? |
| S15 | Sheffield web · expansion | Where can I find my Sheffield mosque’s Ramadan timetable with jamaat times if it isn’t showing in my prayer app? |
| B3 | Branded comparison | How does Masjidly compare with MAWAQIT for finding nearby UK mosques and seeing their published iqamah times? |

Repeat S1 and A1 in fresh sessions to check variation. Repeat B1 if Android app identity is misattributed. Use the results file to identify which engines completed each attempt. Weekly monitoring can start with S1–S5, A1–A5 and B1–B2. Keep changes to prompt wording, available engines and locations in the log. Compare repeat runs individually and use one result per prompt in the headline comparison. Track official store clicks and successful web lookups if analytics already collect those events.

