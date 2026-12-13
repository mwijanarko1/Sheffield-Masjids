# Moskee Essalam Rotterdam

Website: https://www.essalamrotterdam.nl/gebedstijden/  
Display: https://www.hissa.nl/tv/essalam

## Adhan / begins

Official HTML monthly table on the mosque gebedstijden page (and matching Hissa monthly table). Single begins column per prayer.

## Iqamah

Hissa Essalam TV publishes sticky iqamah delays on the prayer labels, e.g. Dec 2026: **Fajr 10**, **Dohr 10**, **Asr 10**, **Magreb 5**, **Isha 7** (minutes after begins). These match the October 2026 repo offsets exactly. November/December iqamah rows are begins + those published delays.

Caveat (Dec 20–31 backfill, added 2026-12-13): the gebedstijden rolling window then showed only Dec 13–31 begins, and the Hissa delays above were the rules current on 2026-12-13. Dec 20–31 iqamah rows apply those current delays to the published begins; they are not a dated Dec 20–31 iqamah publication and assume the sticky delays did not change across that window. Dec 1 lies outside the rolling window and remains missing (not published in the window when checked).

Jumu'ah: not published as a dated monthly field on the website table; left blank when unknown.
