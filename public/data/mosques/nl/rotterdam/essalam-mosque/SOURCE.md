# Moskee Essalam Rotterdam

Website: https://www.essalamrotterdam.nl/gebedstijden/  
Display: https://www.hissa.nl/tv/essalam

## Adhan / begins

Official HTML monthly table on the mosque gebedstijden page (and matching Hissa monthly table). Single begins column per prayer.

## Iqamah

Hissa Essalam TV publishes sticky iqamah delays on the prayer labels, e.g. Dec 2026: **Fajr 10**, **Dohr 10**, **Asr 10**, **Magreb 5**, **Isha 7** (minutes after begins). These match the October 2026 repo offsets exactly. November/December iqamah rows are begins + those published delays.

Caveat (Dec 20–31 backfill, added 2026-12-13): the gebedstijden rolling window then showed only Dec 13–31 begins, and the Hissa delays above were the rules current on 2026-12-13. Dec 20–31 iqamah rows apply those current delays to the published begins; they are not a dated Dec 20–31 iqamah publication and assume the sticky delays did not change across that window. Dec 1 lies outside the rolling window and remains missing (not published in the window when checked).

Jumu'ah: not published as a dated monthly field on the website table; left blank when unknown.

## January 2027 (partial)

`2027/january.json` has published begins for Jan 1–18 from the rolling
gebedstijden HTML window (checked 2026-12-20). Mosque-specific iqamah for
January was not independently verified in that window, so iqamah rows copy
begins. Jan 19–31 are not published in the window yet.

## January 2027 rolling refresh (2026-12-23)

Extended `2027/january.json` through day 21 from the official gebedstijden table. Iqamah remains begins-only (same as days 1–18); Hissa sticky delays not applied to January rows.
