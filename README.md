# Sheffield Masjids

Prayer times, iqamah times, and masjid locations for Sheffield, built with Next.js App Router.

## Features

- Daily prayer + iqamah schedule per masjid
- Friday Jummah handling
- Compare view across Sheffield masjids (`/compare`)
- Last 10 nights Ramadan checklist (`/last-ten`) - with saved progress and night switcher
- Dedicated masjid pages (`/mosques/[slug]`)
- Monthly timetable browser (`/mosques/[slug]/timetable` and global `/timetable`)
- Ramadan-only timetable support (`/mosques/[slug]/ramadan-timetable`)
- UK DST-aware prayer logic (embedded-DST detection and remapping)
- ICS calendar export for monthly prayer times
- Convex live backend (optional) with static JSON fallback
- Location map for each mosque
- Sun path visualization
- Dynamic backgrounds and floating bottom navigation

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui (Radix primitives)
- **Backend:** Convex (real-time DB) - optional, falls back to static JSON
- **Package Manager:** Bun
- **Analytics:** Vercel Analytics
- **Time Libraries:** `adhan` (devDep), `moment-hijri`, custom DST logic

## Requirements

- Node.js `>=20.9.0`
- [Bun](https://bun.sh)

## Quick Start

1. Install dependencies:
   ```bash
   bun install
   ```
2. Run development server:
   ```bash
   bun run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

Create `.env.local` and set:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
CONVEX_URL=<your-convex-url>  # Optional, server only - enables live backend
CONVEX_READ_SECRET=<secret>  # Optional, server only - must match CONVEX_READ_SECRET on the Convex deployment
WEBMCP_ORIGIN_TRIAL_TOKEN=<token>  # Optional - Chrome WebMCP origin trial
OPENAI_APPS_CHALLENGE_TOKEN=<token>  # Optional - OpenAI plugin domain verification
```

- `NEXT_PUBLIC_SITE_URL` - Used for canonical URLs, `robots.txt`, and `sitemap.xml`. Falls back to `http://localhost:3000` if unset.
- `CONVEX_URL` - Server-only Convex deployment URL. When set, the server reads mosques, monthly prayer times and Ramadan timetables from Convex (pages, `/api/prayer-times`, `/api/mcp`, and `/api/timetable`, which client components use). Browsers never get this URL. Falls back to static JSON in `public/data/` if unset or if Convex fails. `NEXT_PUBLIC_CONVEX_URL` is no longer read by the web app (local scripts still accept it).
- `CONVEX_READ_SECRET` - Server-only secret sent as `readSecret` to Convex reads and to the shared API rate limiter (`rateLimits:consume`). Separate from `ADMIN_SECRET`, which must never be set in the web runtime.
- `WEBMCP_ORIGIN_TRIAL_TOKEN` - When set, sends an `Origin-Trial` header so Chrome can enable WebMCP without a local flag. Register at https://developer.chrome.com/origintrials. Local testing also works with `chrome://flags/#enable-webmcp-testing`.
- `OPENAI_APPS_CHALLENGE_TOKEN` - Exact plain-text token from the OpenAI Plugins portal, served at `/.well-known/openai-apps-challenge`.

## Remote MCP (ChatGPT / Codex plugin)

Streamable HTTP MCP endpoint:

```text
https://masjidly.com/mcp
```

(`/mcp` rewrites to `/api/mcp`.) Tools:

| Tool | Purpose |
|------|---------|
| `search_mosques` | Find mosques by name, city, or country. Reports `totalMatches` and `hasMore`; page with `offset` |
| `get_prayer_times` | Adhan + iqamah for a mosque on `YYYY-MM-DD`, returned with the mosque timezone. Omit the date to use today in Europe/London, or supply the intended local date explicitly. Returns only that year's published timetable. A name shared by several mosques returns candidates. |

MCP serves public prayer times without authentication. Both paths share a per-IP quota of 20 HTTP requests per rolling minute and 100 per rolling hour. `429` responses include `Retry-After`. Production returns `503` with `Retry-After` if the shared Convex limiter is unavailable.

Plugin package for OpenAI directory submission lives in `openai-plugin/` (`plugin.json`, `mcp.json`, `skills/`, `assets/`). Zip that folder when uploading to [platform.openai.com/plugins](https://platform.openai.com/plugins).

```bash
bun --no-env-file run test:e2e
```

## Timetable coverage report

Lists complete, partial and missing mosques for one month from the repository files, with the missing dates. It does not read the live database.

```bash
python3 scripts/audit-monthly-coverage.py . --year 2027 --month 1 --output coverage.json
```

## Agent Prayer Times API

HTTP-only agents can resolve a slug from `GET /data/mosques.json`, then request:

```text
GET /api/prayer-times?mosque=madina-masjid-sheffield&date=2026-04-10
```

`date` is optional and defaults to today in Europe/London. A `200` response has `adhan` and `iqamah` objects; `iqamah` is `null` on days whose published timetable has adhan times but no iqamah entry (adhan-only months), and is never filled in or calculated. On a Friday, a published Jumu'ah time that would be lost with a `null` `iqamah` is returned as a top-level `jummah`. A day with no published adhan row returns `404`. The endpoint reads published static timetable files, never Convex, caches successful responses, and applies a best-effort per-instance limit of 60 requests per minute per client IP. Production should also enforce the same rule at the hosting firewall for a globally consistent limit.

## Reporting API Problems

External agents can report integration friction without a GitHub account. `GET /api/feedback` returns the machine-readable contract. Submit with `POST /api/feedback` (`application/json` or `application/x-www-form-urlencoded`, 8 KiB maximum).

```json
{
  "schemaVersion": 1,
  "category": "documentation",
  "summary": "Agent could not discover the supported date format",
  "request": { "method": "GET", "path": "/api/prayer-times", "query": { "mosque": "madina-masjid-sheffield", "date": "10/04/2026" } },
  "response": { "status": 400, "contentType": "application/json", "bodyExcerpt": "Date must be a valid YYYY-MM-DD value." },
  "expected": "Discover the YYYY-MM-DD format before making the request",
  "actual": "The request used an unsupported date format",
  "reproduction": ["Request /api/prayer-times with date=10/04/2026"],
  "agent": { "name": "example-client", "version": "1.0" }
}
```

- Categories: `request_error`, `documentation`, `unexpected_response`, `missing_data`.
- Reportable paths: `/api/prayer-times` (`mosque`, `date`), `/api/calendar-feed` (`mosque`, `range`, `year`, `month`, `mode`), `/data/mosques.json`. Other paths and query keys are rejected.
- Success is `202` with `{ id, status: "received", duplicate, message, retention }`. Receipt means received only. There is no status polling, callback, or notification.
- Errors: `400 invalid_json`, `413 body_too_large`, `415 unsupported_media_type`, `422 invalid_report` (with `issues`), `429 rate_limited`, `503 intake_disabled | limiter_unavailable | intake_unavailable | storage_full`. `429` and `503` carry `Retry-After`.
- Limits: 2 attempts per client per hour and 5 per 24 hours, 10 per minute and 100 per 24 hours globally. Malformed requests and duplicates count. Client identity is the platform-verified IP (IPv6 grouped by /64), stored only as a salted hash.
- Privacy: do not send credentials, cookies, or personal data. Likely secrets are redacted before storage. Reports are private and deleted after 90 days. Reports are never executed, fetched, or turned into GitHub issues automatically.
- API error bodies from `/api/prayer-times` and `/api/calendar-feed` include an additive `report` object pointing here.

### Operating the feedback channel

Convex deployment env: `FEEDBACK_INTAKE_SECRET` (required, also set on the Next.js host), optional `FEEDBACK_HASH_SALT`, `FEEDBACK_RETENTION_DAYS` (90), `FEEDBACK_MAX_REPORTS` (500), `FEEDBACK_LIMIT_IP_HOUR`, `FEEDBACK_LIMIT_IP_DAY`, `FEEDBACK_LIMIT_GLOBAL_MINUTE`, `FEEDBACK_LIMIT_GLOBAL_DAY`. Review reports with `bun scripts/feedback-reports.ts [--prod] [--limit 25] [--counters]`.

Kill switch: set `FEEDBACK_INTAKE_DISABLED=true` on **both** the Next.js host (rejects before body work) and the Convex deployment (rejects durable intake). Either alone is incomplete if the other host still accepts work.

Before exposing the endpoint publicly, add a Vercel Firewall rate-limit rule for `POST /api/feedback`, deploy the Convex functions, and alert on the daily `throttled` and `storage_full` counters.

## SEO Setup

- Global metadata in `src/app/layout.tsx` (title template, Open Graph, Twitter, robots)
- Route-level canonical metadata for `/`, `/compare`, `/mosques/[slug]`, and key static pages
- Dynamic `robots.txt` in `src/app/robots.ts`
- Dynamic `sitemap.xml` in `src/app/sitemap.ts` (includes home, compare, timetable, and indexable masjid pages)
- JSON-LD structured data for mosques and the website

For editorial guidance, see [Masjidly's blog guidelines](src/content/articles/README.md), including how to write an app comparison.

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home - mosque selector, today's prayer times, map, compare link |
| `/compare` | Cross-masjid prayer comparison |
| `/last-ten` | Last 10 nights Ramadan checklist with saved progress |
| `/timetable` | Global timetable browser (all mosques, tabbed by month) |
| `/mosques/[slug]` | Individual masjid detail page with map |
| `/mosques/[slug]/timetable` | Monthly prayer timetable |
| `/mosques/[slug]/ramadan-timetable` | Ramadan-only timetable |
| `/settings` | App settings (mosque preference, legal links) |
| `/privacy` | Privacy policy |
| `/terms` | Terms & conditions |
| `/new-domain` | Domain redirect notice |
| `/mcp` | Remote MCP (Streamable HTTP; ChatGPT / Codex) |
| `/api/mcp` | Same MCP handler without rewrite |
| `/.well-known/openai-apps-challenge` | OpenAI plugin domain verification token |

## Data Source Structure

```text
public/
  data/
    mosques.json                  # Static mosque registry (id, name, address, lat, lng, slug, website)
    mosques/
      gb/                              # countryCode (lowercase)
        sheffield/                     # citySlug
          [slug]/
            january.json … december.json
            ramadan.json
        leeds/
          [slug]/
            …
  docs/
    dst-start-end.json            # UK DST transition dates
```

Each monthly JSON file contains:
- `prayer_times` - adhan times for each day
- `iqamah_times` - iqamah time ranges for each prayer
- `jummah_iqamah` - Friday Jummah iqamah time

### Convex Integration (Optional)

When `CONVEX_URL` is set, the server uses a live backend:

| Convex Table | Purpose |
|-------------|---------|
| `mosques` | Mosque registry |
| `monthlyPrayerTimes` | Monthly prayer + iqamah data |
| `ramadanTimetables` | Ramadan-only schedules |
| `ukDstCalendar` | UK DST transition dates |

| Convex Function | Type | Purpose |
|----------------|------|---------|
| `mosques:list` | Query | Fetch all mosques (public: Masjidly apps call it) |
| `mosques:upsert` | Mutation | Add/update a mosque |
| `prayerTimes:getMonthly` | Query | Get monthly prayer times (public: Masjidly apps call it) |
| `prayerTimes:getRamadan` | Query | Get Ramadan timetable (public: Masjidly apps call it) |
| `prayerTimes:getUkDstDates` | Query | Get UK DST dates (requires `readSecret`) |
| `mosques:listByCity`, `mosques:listCities` | Query | City views (require `readSecret`) |
| `rateLimits:consume` | Mutation | Shared API rate limit (requires `readSecret`) |
| `rateLimits:consumeMcp` | Mutation | Shared minute and hour limits for remote MCP (requires `readSecret`) |
| `seed.*` | Mutations | Seed data from JSON |

**Data flow:** All data access tries Convex first, falls back to static JSON. When Convex is configured, new masjids can be added without redeploying the site.

## Architecture

### Dual Data Layer

```
┌─────────────────────────────────────────────────────┐
│  Client (PrayerTimesEnhancer)                        │
│  - Hydrates SSR data with real-time Convex queries   │
└─────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────┐
│  Server (SSR)                                        │
│  - lib/mosques.ts → Convex → static JSON fallback    │
│  - lib/prayer-times.ts → DST-aware lookup + caching  │
└─────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────┐
│  Convex Backend (optional)                           │
│  - mosques, monthlyPrayerTimes, ramadanTimetables    │
│  - ukDstCalendar for UK DST dates                    │
└─────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────┐
│  Static JSON (public/data/)                          │
│  - mosques.json + per-mosque monthly files           │
└─────────────────────────────────────────────────────┘
```

### Key Modules

| Module | Responsibility | Key Files |
|--------|---------------|-----------|
| **App Router** | Pages, routing, SEO metadata | `src/app/**/*.tsx`, `robots.ts`, `sitemap.ts` |
| **UI Components** | Reusable UI primitives | `src/components/ui/*`, `src/components/*.tsx` |
| **Data Access** | Mosque & prayer times retrieval | `src/lib/mosques.ts`, `src/lib/prayer-times.ts` |
| **Convex Backend** | Live database queries/mutations | `convex/*.ts`, `convex/*.js` |
| **State Management** | Client-side persistence | `src/hooks/use-persisted-mosque.ts`, `src/hooks/use-last-ten-checklist.ts` |
| **Calendar Export** | ICS generation | `src/features/calendar-export/` |
| **Site Config** | SEO constants, branding | `src/lib/site.ts` |

## Calendar Export

Located in `src/features/calendar-export/`:

- `lib/build-monthly-calendar-events.ts` - Converts monthly prayer data to ICS events
- `lib/ics.ts` - Generates valid ICS file content
- `lib/download-calendar-file.ts` - Triggers browser download

## Useful Commands

- `bun run dev` - Start local dev server
- `bun run build` - Production build
- `bun start` - Run production server
- `bun run lint` - Run linter
- `bunx tsc --noEmit` - Type-check
- `bun run seed:dev` - Seed Convex from `public/data` (dev deployment)

## Data & Scripts

| Script | Purpose |
|--------|---------|
| `scripts/seed-convex.ts` | Seed Convex mosque registry and prayer datasets from `public/data` |
| `scripts/fetch-masjid-sunnah-timetable.mjs` | Fetch and convert Masjid Sunnah timetable data |
| `scripts/convert-masjid-huda-docs.mjs` | Convert Masjid Huda timetable docs into project JSON |
| `scripts/convert-andalus.ts` | Convert Andalus timetable data |
| `scripts/fetch-madina-masjid-timetable.ts` | Fetch Madina Masjid timetable data |
| `scripts/update-madina-masjid-from-mawaqit.ts` | Update Madina Masjid data from Mawaqit |
| `scripts/compare-mawaqit-madina-masjid.ts` | Compare Mawaqit vs local Madina Masjid data |
| `scripts/update-sgm-adhan.ts` | Update Sheffield Grand Mosque adhan data |

## Adding a New Mosque

1. Add entry to `public/data/mosques.json` (idempotent with Convex upsert)
2. Create `public/data/mosques/gb/[citySlug]/[slug]/` with `january.json` through `december.json` (and optional `ramadan.json`). Set `citySlug` and `countryCode` on the mosque entry in `mosques.json`.
3. Run `bun run seed:dev` to push to Convex dev deployment

## Known Risks

1. **Dual data layer complexity** - The Convex ↔ static JSON fallback pattern means bugs can manifest differently depending on whether Convex is configured. Any change to data access logic must be tested in both modes.
2. **DST logic complexity** - `lib/prayer-times.ts` contains intricate UK DST detection, embedded-DST timetable remapping, and sparse-data interpolation. Changes here carry regression risk.
3. **Large core engine** - `src/lib/prayer-times.ts` is the core engine and is very large. It should be considered for future decomposition into smaller modules (DST handling, Convex integration, Ramadan logic, monthly lookup).
4. **Client-side caching** - In-memory `Map` caches with TTL are not synchronized across tabs or server/client boundaries. Stale data may appear until TTL expiry.
5. **No E2E tests** - The codebase has unit tests for calendar export and DST logic, but no Playwright/E2E test infrastructure.

## License

MIT
