---
name: verify-branded-mosque-apps
description: >
 Open official branded mosque/Salaah Times Mac apps to refresh caches, then
 verify repo prayer times against those apps or their live HTTP feeds. Use when
 the user says /verify-branded-mosque-apps, check branded apps, refresh mosque
 app cache, verify Masjidi/Apptimist apps, Batley/Dewsbury/Scunthorpe Salaah
 Times apps, or asks whether installed mosque apps match the repo. Different
 from extract-mosque-prayer-times because this audits existing data against
 installed apps / known feeds rather than scraping a new mosque website.
---

# Verify branded mosque apps

Cross-check repo monthly JSON against the mosque's own Mac/iOS apps (or the
HTTP feed those apps use). Open apps first so caches/widgets refresh.

## Modes

| Invocation | Behavior |
| --- | --- |
| `/verify-branded-mosque-apps` | Open all catalog apps, compare **today** for every prayer |
| `… today` / default | Same |
| `… fajr` / `… until end of month` | Fajr adhan+iqamah from today through month end |
| `… month` | Full current month (Masjidi) + current+next (Salaah Times feeds) |
| `… sync` | After report: apply guarded writes via repo sync/extract scripts |
| `… seed` | After sync (or if already clean): seed **prod** for changed slugs only when user asked |

Default is **check only**. Do not write or seed unless the user said `sync` / `seed` / equivalent.

## Hard rules

- Never compute astronomical times. Only copy published app/feed values.
- Masjidi apps are **read-only references** with known upstream defects - keep
 repo cells when guards fire (see `references/catalog.md`).
- Salaah Times cities: prefer the live HTTP feeds (what the apps publish), not
 scraping App Group caches. Still **open** those apps when the user wants a
 cache refresh.
- Prod seed only with explicit user ask (`seed` / "seed them"). Use
 `npx tsx scripts/seed-convex.ts --slug … --prod` or `--changed --prod`.
- Do not run other `npm`/`npx` commands.

## Workflow

### 1. Open apps (refresh)

```bash
python3 .agents/skills/verify-branded-mosque-apps/scripts/open-branded-apps.py
# or subset:
python3 .agents/skills/verify-branded-mosque-apps/scripts/open-branded-apps.py --family masjidi
python3 .agents/skills/verify-branded-mosque-apps/scripts/open-branded-apps.py --family salaah
```

Wait ~8-12s after open so widgets rewrite. If an app is missing from
`/Applications`, note it and continue with the rest / HTTP path.

### 2. Check

**Masjidi / Apptimist white-labels** (AsyncStorage + widget plist vs repo):

```bash
python3 .agents/skills/verify-branded-mosque-apps/scripts/check-masjidi-apps.py
python3 .agents/skills/verify-branded-mosque-apps/scripts/check-masjidi-apps.py --from-today --prayer fajr
python3 .agents/skills/verify-branded-mosque-apps/scripts/check-masjidi-apps.py --month
```

Also run the guarded dry-runs already in the repo:

```bash
python3 scripts/sync-sheffield-from-branded-apps.py --print
python3 scripts/sync-quba-from-official-app.py --print
python3 scripts/sync-sheffield-jummah-from-apps.py --print
```

**Batley / Dewsbury / Scunthorpe** (live feeds):

```bash
python3 scripts/verify-salaah-times-apps.py --months <M,M>
```

Defaults to current + next month. See `public/data/mosques/gb/{batley,dewsbury}/SOURCE.md`
and `…/scunthorpe/scunthorpe-central-mosque/SOURCE.md`.

### 3. Report

Concise table: mosque → OK / DIFF (field, day, repo vs source). Call out
**kept** app defects (DST stuck, blank cells, maghrib-as-isha, etc.) so the
user knows skips are intentional.

### 4. Sync (only if asked)

```bash
python3 scripts/sync-sheffield-from-branded-apps.py --write
python3 scripts/sync-quba-from-official-app.py --write
python3 scripts/sync-sheffield-jummah-from-apps.py --write  # only if jummah drift
python3 scripts/extract-salaah-times-apps.py         # Batley/Dewsbury/Scunthorpe
```

Re-run the check scripts. For Risalah-style `"N mins after adhan"` text that
the sync script refuses because values vary across a range: expand to daily
`HH:MM` from the app, but apply DST guards (reject maghrib iqamah when app
adhan disagrees with repo by ~60 min - use published +N on the **repo** adhan).

### 5. Seed (only if asked)

```bash
npx tsx scripts/seed-convex.ts --changed --prod  # before commit
# or after commit:
npx tsx scripts/seed-convex.ts --slug <ids> --prod
npx tsx scripts/verify-mosque-convex.ts --slug <id> --prod
```

## Catalog

Full app → bundle → repo slug map: [references/catalog.md](references/catalog.md).

## Output shape

```text
Opened N apps (masjidi=…, salaah=…).

Masjidi today: all OK | DIFFs…
Salaah feeds (YYYY-MM): all OK | DIFFs…

Next: nothing | sync recommended for … | seeded …
```
