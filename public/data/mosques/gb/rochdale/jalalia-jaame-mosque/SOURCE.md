# Data source

Prayer times for **Jalalia Jaame Mosque** (`rochdale/jalalia-jaame-mosque`) come from
the mosque's own public JSON timetable API. No scraping, no calculation.

Website: https://jalaliajaamemosque.org

## Endpoints

Monthly adhan + iqamah (full year, no auth):

```
https://jalaliajaamemosque.org/api/public/timetable/month?year=2026&month={1..12}
```

Live settings (includes `jummah-times`):

```
https://jalaliajaamemosque.org/api/public/settings
```

Each month entry looks like:

```json
{
  "date": "2026-12-04",
  "fajrStart": "1970-01-01T06:25:00.000Z",
  "fajrJamat": "1970-01-01T07:15:00.000Z",
  "sunrise": "1970-01-01T08:06:00.000Z",
  "zuhrStart": "1970-01-01T12:04:00.000Z",
  "zhurJamat": "1970-01-01T12:45:00.000Z",
  "asrStart": "1970-01-01T14:03:00.000Z",
  "asrJamat": "1970-01-01T14:45:00.000Z",
  "magrib": "1970-01-01T15:54:00.000Z",
  "ishaStart": "1970-01-01T17:26:00.000Z",
  "ishaJamat": "1970-01-01T19:15:00.000Z"
}
```

## Extraction

```bash
node scripts/fetch-jalalia-timetable.mjs rochdale jalalia-jaame-mosque
```

The API returns every time as a UTC clock time pinned to `1970-01-01`, so the script
re-anchors each value onto that row's calendar date in `Europe/London` — winter rows
stay GMT, summer rows shift by the BST offset.

## Jumu'ah

The mosque has **two sittings**, 45 minutes apart, and the first one follows the
clocks: `13:30 / 14:15` while BST is in force, `12:45 / 13:30` on GMT.

The `jummah-times` setting only ever reports whatever is live *today* — it read
`13:30 / 14:15` while the winter timetable had already moved to `12:45`. Stamping that
one value across all twelve months put the summer times on every winter Friday.

The script therefore uses the setting only for the *number* of sittings and the
*spacing* between them, and anchors the first sitting to each Friday's own published
`zhurJamat`. Every Friday row also carries that month's resolved value in a per-row
`jummah` field, so the two months that straddle a clock change (March and October)
resolve correctly per day:

- `2026-10-23` → `13:30 / 14:15` (BST)
- `2026-10-30` → `12:45 / 13:30` (GMT)

`jummah_iqamah` stays as the month-level value the site uses for non-Friday fallback
and for the October week before the change.

## Verified

Cross-checked 2026 against the live API: all 365 rows of adhan and iqamah match
exactly, and both Jumu'ah seasons agree with the mosque's homepage and settings.
