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
