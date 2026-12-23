# Andalus Community Centre

Website: <https://www.andalus.org.uk/>

## Adhan (entry) times

Andalus uses the same Sheffield entry times as **Masjid Risalah** and
**Muslim Welfare House Sheffield**. For every dated month file, copy
`prayer_times` adhan fields from `masjid-risalah` (they must match MWHS).

Do **not** write the undated daily API at
`https://www.andalus.org.uk/api/data` onto a calendar day after Fajr: that
endpoint already shows the **next** day's adhan times once Fajr has passed.

Rebuild with:

```
python3 scripts/sync-andalus-adhan-from-risalah-mwhs.py
```

## Iqamah

Keep Andalus's own congregation times (`iqamah_times`, `jummah_iqamah`). Maghrib
iqamah is often `Adhan+5` relative to Andalus's (Risalah/MWHS-aligned) Maghrib
adhan. The daily API may still be used to read today's **iqamah** only, with
care about which calendar day the feed represents.

## December 2026 iqamah

Official ACC December 2026 poster (Jumada II-Rajab 1448):
Fajr iqamah 06:45 (1-10), 07:00 (11-20), 07:15 (21-31);
Asr iqamah 13:45 (1-20), 14:00 (21-31); Dhuhr 12:30; Isha 19:00;
Maghrib Adhan+5; Jumu'ah 12:30.

## January (yearless → 2027)

Yearless `january.json` uses the same Sheffield entry times as Risalah/MWHS
(perpetual table; recycles into 2027 via `timetable-coverage.json`). Fajr/Asr/Isha
iqamah blocks follow MWHS January; Dhuhr `12:30`, Maghrib `Adhan+5`, and
`jummah_iqamah` `12:30` keep Andalus congregation conventions from the published
Nov/Dec pattern. Revisit when Andalus publishes its own January poster.
