# Baitul Mukarram Jame Masjid, Sheffield

Website: <https://www.baitulmukarramjamemasjid.com> (React SPA, `assets/index-*.js`).
Registry address: 358 London Rd, Highfield, Sheffield S2 4NB.

## Where the times actually live

The site is a static bundle that reads **Firestore**, not Realtime Database. The
database id is `baitulmukarram`, not a collection path:

```
https://firestore.googleapis.com/v1/projects/jellylabsprojects/databases/baitulmukarram/documents/yearlyTables/{Month}
https://firestore.googleapis.com/v1/projects/jellylabsprojects/databases/baitulmukarram/documents/prayertimes/times
```

Both are readable with a **Firebase Web API key only** (anonymous sign-up). The
REST API still demands a bearer token:

```
key=<the apiKey in the site's own bundle>    # public; see below
POST https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=$key \
     -d '{"returnSecureToken":true}'          # -> idToken
```

Then `GET` either document with `Authorization: Bearer $idToken`.

Read the key out of the bundle rather than storing it here. It sits in the
config object next to the database URL, so it re-resolves if the mosque rotates
it:

```
curl -s https://www.baitulmukarramjamemasjid.com/ \
  | rg -o '/assets/index-[A-Za-z0-9_-]+\.js'            # current bundle name
curl -s https://www.baitulmukarramjamemasjid.com/assets/index-<hash>.js \
  | rg -o 'apiKey:"[^"]+"'                              # apiKey for projectId jellylabsprojects
```

This is a Firebase *web* key: it is designed to ship to browsers and identifies
the project, it does not authorize anything on its own. Access is decided by
Firestore security rules, and only the `baitulmukarram` database answers to an
anonymous session. Do not paste it into files, issues or commits — not because
it is a credential, but because secret scanners flag it and the noise hides real
leaks.

`yearlyTables/{Month}` holds `days[]` with `day`, `Fajr`, `Sunrise`, `Zuhr`,
`Asr_H`, `Maghrib`, `Isha` in 12h `h:mm AM/PM`. It covers the full year, so the
adhan data in `january.json`–`december.json` is a direct conversion of it.

## Traps

- **`prayertimes/times` holds a stale daily record.** It is a single "today"
  document with adhan, iqamah, Jumu'ah and the announcement. Checked on
  9 December 2026 it still returned 8 December's data: its adhan (`06:26`) matched
  the year table's 8 December row, not 9 December's `06:27`, and its iqamah
  (Fajr `06:42`, Maghrib `15:57`) was byte-identical to the repo's existing
  8 December row. The mosque's own site tolerates this — the bundle overwrites
  adhan from `yearlyTables` and uses `times` only for iqamah, Jumu'ah and the
  announcement.

  **Consequence:** copying the document's adhan into a dated repo row imports
  day *N-1*. That is how commit `f070e44` wrote 30 November's values into
  `december.json` as 1 December — Fajr, Dhuhr, Asr, Maghrib and Isha all matched
  30 November (only `shurooq` was right, because the daily document has no
  sunrise and the patch left the existing value alone). Always take adhan from
  `yearlyTables`; take iqamah and Jumu'ah from `times`, and only after confirming
  the document is actually today's.

  Verifying "is this today's document" is easy without a browser: compare its
  Fajr against `yearlyTables` for today. If they disagree, the daily document is
  stale and the iqamah it carries belongs to the previous day.
- **No full-year iqamah exists.** The month documents are adhan-only; iqamah and
  Jumu'ah are published only for the current day. Do not synthesize the rest.
  The captured daily rows are kept in `iqamah_times`.
- **October 27 `Zuhr` is `10:55 AM`** in the year table while 25, 26, 28 and 29
  all read `11:55 AM`. That is a typo in the mosque's own data, not a real
  transition; the repo keeps `11:55`.
- **The 1 Dec iqamah row is ambiguous.** It was captured from the lagging
  `times` document on 1 December, so it may be 30 November's jamat. Arithmetic
  cannot settle it: Fajr `06:32` is +15 against the true 1 December adhan
  (`06:17`) and +16 against 30 November's (`06:16`), and both offsets appear in
  the correctly-dated rows. Left as published rather than rewritten by guesswork.
- **Jumu'ah is seasonal.** The 27 November correction moved November and
  December to `12:45 / 13:30`; January–October still carry `13:45 / 14:30`.
  The site publishes only the current pair, so the exact changeover date for
  other months is unverified.

## Repo conventions

- `iqamah_times` uses one row per captured day (`"date_range": "1"`), following
  the audit patches in `scripts/fix-issue-280.py` and
  `scripts/fix-issues-294-295.py`. Rows exist only for audited days, so most
  dates legitimately have no iqamah and the UI shows `--:--`.
- Maghrib iqamah lands a few minutes after the Maghrib adhan (5–7 in the
  captured rows; the 1 Dec row is +6 against 30 Nov's adhan, which is the lag
  documented above). Fajr iqamah tracks the Fajr adhan at **+15 or +16 minutes**
  on every captured December day (1 Dec 06:16 -> 06:32, 8 Dec 06:26 -> 06:42), so
  it moves daily rather than weekly — useful for spotting a stale `times`
  document. These rules describe observed rows only; do not extrapolate them to
  uncovered dates.
