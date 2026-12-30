# Sheffield Masjids: Agent Standards

## Overview

This project stores structured prayer times (adhan + iqamah) for UK mosques and seeds them to the production Convex database. Dev seeding is optional and only runs when explicitly requested. This document defines the exact procedure for adding or modifying mosque prayer time data.

---

## 1. Data Directory Structure

All mosque data lives under:

```
public/data/mosques/gb/{citySlug}/{mosque-id}/
```

Where:
- `{citySlug}`: lowercase, hyphenated city name (e.g. `manchester`, `london`, `blackpool`)
- `{mosque-id}`: lowercase, hyphenated mosque identifier (e.g. `didsbury-mosque`, `east-london-mosque`)

Example files:
```
public/data/mosques/gb/manchester/didsbury-mosque/january.json
public/data/mosques/gb/manchester/didsbury-mosque/february.json
...
public/data/mosques/gb/london/east-london-mosque/january.json
```

---

## 2. Monthly JSON Format

Each month file (e.g. `january.json`) has this exact structure:

```json
{
  "month": "JANUARY",
  "prayer_times": [
    {
      "date": 1,
      "fajr": "06:30",
      "shurooq": "08:15",
      "dhuhr": "12:08",
      "asr": "13:48",
      "maghrib": "16:02",
      "isha": "17:50"
    }
  ],
  "iqamah_times": [
    {
      "date_range": "1",
      "fajr": "07:00",
      "dhuhr": "12:30",
      "asr": "14:15",
      "maghrib": "16:02",
      "isha": "18:15"
    }
  ],
  "jummah_iqamah": "12:30"
}
```

### Prayer times rules:
- `date`: integer day of month (1-31)
- All times in **24-hour format** (`HH:MM`)
- Fields: `fajr`, `shurooq` (sunrise), `dhuhr`, `asr`, `maghrib`, `isha`

### Iqamah times rules:
- `date_range`: either `"1"` (single day) or `"1-7"` (range of days with same iqamah)
- **Most mosques use one entry per day** (`"date_range": "1"`), but weekly ranges are also supported
- If maghrib iqamah = maghrib adhan (no delay), use the same time value
- If isha iqamah = isha adhan (table per day, not weekly), use the same time value per day
- If iqamah is given as weekly blocks (e.g. Fajr changes weekly), **expand into individual daily entries**

### Jumu'ah:
- `jummah_iqamah`: the Friday dhuhr iqamah time in 24h format (e.g. `"13:30"`, `"12:20"`)

---

## 3. `mosques.json` Registry

Each mosque must have an entry in `/public/data/mosques.json`:

```json
{
  "id": "didsbury-mosque",
  "name": "Didsbury Mosque",
  "address": "271 Burton Rd, Manchester M20 2WA, United Kingdom",
  "lat": 53.4172,
  "lng": -2.2316,
  "slug": "didsbury-mosque",
  "citySlug": "manchester",
  "cityName": "Manchester",
  "countryCode": "GB",
  "countryName": "United Kingdom",
  "isHidden": false,
  "website": "https://didsburymosque.org"
}
```

- `id`: must match the directory name (`{mosque-id}`)
- `slug`: same as `id`
- `citySlug`: must match parent directory name
- `isHidden`: set to `true` only for **placeholder or unverifiable** data. **Partial years are fine**: missing months do not require `isHidden: true` if the published months are verified from the source.

---

## 4. Data Source Rules (Allowed vs Banned)

### ✅ Allowed sources:
- JSON APIs and REST endpoints
- CSV exports (e.g. Google Sheets published CSVs)
- HTML tables from rendered DOM (scraping)
- Data manually provided by the user (typed from timetables, PDFs, images)

### ✅ Allowed extraction methods:
- `curl` / `fetch` to download structured data
- Python to parse JSON, CSV, or HTML tables
- Direct text parsing from user-provided raw data
- **PDF and image timetables**: use the `extract-mosque-pdf-vision` skill (vision model — available; run it). **Do not use `pdftotext`, tesseract, or other text/OCR extraction on PDFs or images.** Do not mark `[VISION-DEFERRED]` just because the source is visual; defer only if download fails or vision cannot read the table after a real attempt.

Load `extract-mosque-prayer-times` before HTTP extraction. Known traps: Newham/Humera Sheets (`2PACX` + `gid`, separate jamat vs `salahBeginning`, 12h +12), Witton DPT (HTTP not HTTPS, GET not POST, thead-only means no month data), Brand Lane (single-day embed — vision-extract PDF/image if present), HTML tables with `Sep 1, 2026` date cells and nested iqamah spans. Write Python files instead of quoted one-liners. `scripts/seed-convex.ts` maps month names with `Array.from(MONTH_FILES.entries())`.

### ❌ Banned:
- **Astronomical calculations**: never compute/calculate prayer times using libraries, formulas, or algorithms
- **`pdftotext` / OCR on mosque PDFs or images**: vision skill only for those formats
- **Placeholder/extrapolated data** without marking `isHidden: true`

---

## 5. Verification Rules

1. **Always cross-verify**: The default "Daily Prayer Time for Mosques" WordPress plugin AJAX endpoint (`get_monthly_timetable`) may return auto-calculated data that differs from the mosque's actual published timetable.
2. **Check for custom endpoints**: Some mosques have custom AJAX actions or download parameters (e.g. `mcm_get_month_file`, `?ptp_download=2026-{MM}`).
3. **MasjidBox**: Use the **mosque site’s widget embed** (`data-masjidbox-widget` → `https://masjidbox.com/w/{key}` with mosque Referer). Do not use `masjidbox.com/prayer-times/…` or `landing/athany` (often 410). Widget SSR is a rolling ~7–9 day window — write those days only; re-run to refresh.
4. **DST clock changes**: UK clocks spring forward (late March) and fall back (late October). Times shift accordingly. Verify the transition days are correct.
5. **Summer solstice**: Some mosques use `00:00` for Fajr iqamah during shortest nights (Jun 22-25). Preserve as-is from source.

---

## 6. Seeding to Convex

When seeding is requested after adding/modifying data, seed **production only** by default. Do not seed dev unless the user explicitly requests it for testing.

Dev deployments count toward team usage: stored data and indexes consume storage even when unused, and seeding consumes function calls and database I/O. Stopping a local dev server does not stop the cloud deployment or scheduled functions. Pausing stops function execution but retains storage; deleting removes the deployment and its data. Neither action is authorized by this policy. Before retiring dev, check dashboard usage, confirm no apps/previews/integrations depend on it, preserve any dev-only data that is needed, and obtain explicit user approval.

```bash
# Preferred: target specific mosques by slug (works after committing, no full re-seed)
npx tsx scripts/seed-convex.ts --slug al-huda-preston,al-ansaar-preston --prod

# Incremental: only files changed vs HEAD (use before committing, not after)
npx tsx scripts/seed-convex.ts --changed --prod

# Full re-seed (all mosques, all months, slow, avoid unless necessary)
npx tsx scripts/seed-convex.ts --prod

# Optional dev seed: only when explicitly requested
npx tsx scripts/seed-convex.ts --slug al-huda-preston,al-ansaar-preston
```

- **Always pass `--prod` for routine seeding.** The script still defaults to dev when this flag is omitted; retain that capability for explicitly requested testing.
- `--slug <ids>`: seed only the named mosque(s), comma-separated. Use this after committing fixes.
- `--year <yyyy>`: target year for year-folder files (`2027/january.json`); defaults to the current year. In December, seed a new next-year folder with `--year 2027`; with `--changed`, the changed folder year is picked up automatically.
- **Plausibility guard**: every month is checked by `scripts/lib/monthly-times-guard.ts` before it is written. A month is refused (exit code 1) when a Dhuhr adhan falls outside 10:00-15:00 (typical 12h AM/PM mistakes: `11:49` -> `23:49`, `1:07` -> `01:07`) or every adhan/jamaat on a row is the same time (e.g. all `01:00`). Fix the conversion from the official source; pass `--allow-suspicious-times` only if the source really publishes those values. `npm run test:seed-guard` checks all repo files against the guard and a documented list of known suspect files.
- **Orphan months**: `--slug` and full seeds skip months with no repo file, so an old Convex row for that month stays live. `--slug` now prints `! <month>: Convex has data but the repo has no <month>.json`. After confirming the source does not publish that month, remove it with `--slug <id> --months <month> --prod` (a missing file plus `--months` calls `removeMonthly`).
- `--changed`: seeds only files that differ from HEAD. Use before committing, not after.
- Omit both flags for a full re-seed (all 290 mosques x 12 months, takes ~10 min).
- **Dev**: `upbeat-goat-583.eu-west-1.convex.cloud`, forces `isHidden: false`. Optional testing only; do not routinely maintain a duplicate dataset.
- **Prod**: `zany-mockingbird-207.eu-west-1.convex.cloud`, respects file values. Default seeding target.
- **CLI profiles (verified 2026-12-23)**: Convex account is **`mikhailspeaks`** (team `mikhail-speaks`, project `sheffield-masjids`). Use the native named-account feature in Convex CLI 1.50.0 or later. Run `convex account select mikhailspeaks` from the repo directory if not already selected. Confirm `convex login status` shows account `mikhailspeaks` and team `mikhail-speaks` before any authorised `convex dev` or `convex deploy`. Do not rely on the shared legacy login. Seeding via `scripts/seed-convex.ts` uses deploy/admin secrets from `.env.local`, not the account profile. Cloudflare (Wrangler) profile is **`mikhailspeaks`** (account `Mikhailspeaks@gmail.com's Account`, `dc1a8108c90503cfd36b11304986771c`), used with the `sheffield-masjids` worker in `wrangler.jsonc`. Confirm with `bunx wrangler whoami` (Active profile: mikhailspeaks) before deploying.

### Agent npm/npx allowlist (seed only)

Default: do **not** run `npm` / `npx` (tell the user to run it), except when the user asks to seed.

**Allowed** (exact family only, no other npm/npx):

| Command | Notes |
|---------|--------|
| `npx tsx scripts/seed-convex.ts` … | Optional flags: `--changed`, `--prod`, `--slug <ids>` |
| `npm run seed:dev` … | Only when dev seeding is explicitly requested. Optional `-- --changed`, `-- --slug <ids>` |
| `npm run seed:prod` … | Optional `-- --changed`, `-- --slug <ids>` |
| `npx tsx scripts/verify-mosque-convex.ts --slug <id> [--prod]` | After seeding, verify mosque + month coverage in Convex (what Masjidly reads), not the static site API. Pass `--prod` for production; omit only for explicitly requested dev verification. |

**Not allowed:** any other `npm`/`npx` (`install`, `build`, `convex …`, random packages, etc.). Still require `/build` (or an explicit ask) for those.

### Deploys

A push to `main` goes live. `.github/workflows/deploy.yml` runs the checks, then deploys Convex and the Cloudflare Worker. Treat a push to `main` as a production deploy. Seeding prayer times stays a separate step.

---

## 7. Common Patterns (Reference)

### Mosque lookup / data extraction checklist:
1. Visit the mosque website, look for "Prayer Times" page
2. Check for API/JSON endpoints (look in Network tab, page source, or JS files)
3. Check for Google Sheets published CSV (Newham Mosques pattern)
4. Check for PDF download links or custom WordPress plugin endpoints
5. Check for MasjidBox widget on the mosque page (`data-masjidbox-widget` → `/w/{key}` SSR; rolling ~7–9 days)
6. If Cloudflare blocks access, ask user to provide data manually

### Known endpoints by mosque:
| Mosque | Endpoint | Type |
|--------|----------|------|
| East London Mosque | `https://www.eastlondonmosque.org.uk/prayer-times` | HTML scrape |
| Didsbury Mosque | `?ptp_download=2026-{MM}` | PDF |
| Manchester Central | `admin-ajax.php?action=mcm_get_month_file&month={MM}&year=2026` | JSON |
| Cheadle Masjid | Cloudflare blocked, manual data from user | Table text |
| Al Furqan | Framer site, image timetable (vision skill) | Image |
| Newham Mosques | Google Sheets published CSV | CSV |
| Muslim Welfare House Sheffield | `https://docs.google.com/spreadsheets/d/1Bb4x6ilumnvlmZSvpg6s1i3AQ1rNkWyrib3BQ2n3-M4` (`gid=1913640521` Entry & Iqamah; see `sheffield/muslim-welfare-house/SOURCE.md`) | Google Sheets CSV (live day) |
| Croydon ICT | REST API JSON | JSON |
| Masjid Faizul Islam (Birmingham) | Facebook posts (timetable images/PDFs), website `faizulislam.co.uk` is down/unusable | Facebook / manual from user |
| Batley mosques (12) | `https://batleysalaahtimes.com/api/monthly-timetable.php?mosque_id={id}&month={YYYY-MM}` (list: `/api/mosques.php`) | JSON |
| Dewsbury mosques (15) | `https://dewsburysalaahtimes.com/management/api/v1/prayers/monthly-timetable.php?mosque_id={id}&month={YYYY-MM}` (list: `…/mosques.php`) | JSON |
| Scunthorpe Central Mosque | `https://time.scunthorpemosque.co.uk/api/display/SCM/monthly?month={M}&year={Y}` (PrayDisplay screen) | JSON |

Batley/Dewsbury/Scunthorpe are the three iOS "Salaah Times" apps (Dewsbury and Batley are native, Scunthorpe is Flutter). Source them from the HTTP feeds above via `scripts/extract-salaah-times-apps.py`, then check the result against the live feed with `python3 scripts/verify-salaah-times-apps.py --months <M,M>` (defaults to the current and next month). Per-city notes live in `public/data/mosques/gb/{batley,dewsbury}/SOURCE.md` and `.../scunthorpe/scunthorpe-central-mosque/SOURCE.md`. Traps:

- **Rolling window.** The Batley feed only publishes the current month and the next; older months return `monthly_schedule: {}`, so it cannot backfill. Run the extractor monthly.
- **Dewsbury 12h Dhuhr.** Madrasah Al-Amanah publishes Dhuhr `23:55`; `normalize_dhuhr` rewrites it to `11:55` and `assert_plausible` refuses any month whose Dhuhr lands outside 10:00-15:00. The seed guard rejects `23:55` too.
- **Fridays without Dhuhr.** Dewsbury Madrasah Islamiyah omits the Dhuhr row on Fridays; the extractor carries the previous day's Dhuhr across and sets `jummah` from it.
- **Cross-listed mosques.** The Batley feed also lists Masjid Quba (Thornhill) and Madressah Al Hira. Masjid Quba is published by both feeds with different jamat times, so the Dewsbury feed wins and the Batley copy is skipped; Madressah Al Hira exists only in the Batley feed and is written to `dewsbury/madressah-al-hira`.
- **Curated cells survive.** Blank jamat cells (Al-Ihsan Trust's Friday Dhuhr `"-"`) and extra Jumu'ah sittings (Zakaria Masjid `12:15 / 14:00`) are absent from the feeds; the extractor keeps the existing repo value instead of overwriting it.
- **Scunthorpe.** The feed's `jummahTime` is the Friday Dhuhr **adhan** (use `dhuhrIqamah` for `jummah_iqamah`).

---

## 8. Full Workflow (New Mosque)

1. **Find data source**: locate prayer times on mosque website
2. **Extract**: download/parse using allowed methods
3. **Create directory**: `public/data/mosques/gb/{citySlug}/{mosque-id}/`
4. **Create 12 JSON files**: `january.json` through `december.json`
5. **Add to mosques.json**: with correct lat/lng, address, `isHidden` flag
6. **Seed prod when requested**: `npx tsx scripts/seed-convex.ts --changed --prod`. Skip dev unless explicitly requested.
7. **Verify production coverage**: `npx tsx scripts/verify-mosque-convex.ts --slug <id> --prod`.

---

## 9. Important Conventions

- Time format: **always 24h** (`HH:MM`). Convert from 12h on input (PM → +12, 12AM → 00).
- Month names: **uppercase** in JSON (`"JANUARY"`, `"FEBRUARY"`, etc.)
- Masjidly app release manifest: edit only `public/masjidly/latest.json`. It is the single source served at both `https://masjidly.com/latest.json` (canonical, via `src/app/latest.json/route.ts`) and `https://masjidly.com/masjidly/latest.json` (legacy static URL for older app builds). Never maintain a second copy; `scripts/test-technical-seo.py` asserts both URLs return identical data, and `scripts/publish-masjidly-release.sh` writes this file.
- City slugs use `gb/` prefix (country code ISO 3166-1 alpha-2)
- When seeding is requested, seed **production only** by default. Dev seeding requires an explicit request; never automatically seed both.
- Use `--changed` for incremental seeding when possible
- **Clean up branches after merge.** Once a PR is merged, delete its remote branch (`git push origin --delete <branch>`). Keep `origin` limited to `main` plus branches that are still unmerged and actively in progress. Squash merges leave the remote head behind unless you delete it, do not assume GitHub auto-delete or `git branch --merged` will catch them.

---

## 10. Agent traps

- Next.js 16: open previews at `http://localhost:<port>`, not `127.0.0.1`. `allowedDevOrigins` is set; 127.0.0.1 without it looks like a dead non-hydrated page.
- Before starting a second Next server, inspect the existing listener cwd (`lsof -iTCP:<port> -sTCP:LISTEN`). Port 3000/3001 often already serve this repo or another project.
- Remote is `mwijanarko1/Sheffield-Masjids`. Run `gh api user --jq .login` and switch to the `mwijanarko1` GitHub account before commit/push. `paretoeducation` gets 403.
- After merging a PR, delete the remote feature branch. Stale squash-merged heads clutter `origin` and are easy to miss because `git branch -r --merged main` often does not list them.
- Playwright MCP screenshots go under `/tmp/playwright-mcp`, never the repo root.
- Read the exact discovered component path. Do not guess a subdirectory.
- ImageMagick is not assumed. Use Pillow (`python3` + `PIL`) for lossless RGBA conversion.
- Mosque PDF/HTML months from the same publisher vary: case-insensitive day names, strip `*` date affixes (`*16`, `16*`), and resolve Maghrib/Isha jamaat by min/max of the last two times rather than a fixed column index.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
