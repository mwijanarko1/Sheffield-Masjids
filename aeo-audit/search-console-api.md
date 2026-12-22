# Search Console API — audit data access

How AEO audit runs collect Google Search Console (GSC) evidence for masjidly.com,
so future runs do not have to carry forward the 17 December snapshot.

- **Property:** `sc-domain:masjidly.com` (domain property, added 10 December 2026)
- **Owning account:** Mikhail Speaks Google account (`mikhailspeaks@gmail.com`)
- **Direct client:** `scripts/search-console.py` (Python 3, stdlib only, read-only scope)
- **Setup runbook:** `scripts/search-console.md`
- **API reference:** https://developers.google.com/webmaster-tools/about

## Status

| Date | Item | State |
|---|---|---|
| 2026-12-22 | Treg `google-search-console.sites` connector | Verified: connected account is `siteOwner` of `sc-domain:masjidly.com` (one of 8 properties) |
| 2026-12-22 | Treg `google-search-console.performance` connector | Verified: 10–15 Dec 2026 totals identical to the 17 December baseline (below) |
| 2026-12-22 | Progress extraction vs baseline | Collected via Treg (direct credential still pending): impressions/day 652 → 3,143, clicks/day 3.0 → 15.3, avg position 30.9 → 14.9 (16–19 Dec vs 10–15 Dec; 19 Dec provisional). Evidence: [2026-12-22-search-console-progress/report.md](2026-12-22-search-console-progress/report.md) |
| 2026-12-22 | Google AI appearance test + AI Mode demo | GSC `searchAppearance` pull (10–19 Dec) returned zero rows; Cloro Google AI Mode pull for prompt S1 returned a full answer — masjidly neither named nor cited. See “AI search results” below |
| 2026-12-22 | Direct API client (`scripts/search-console.py`) | Built and offline-tested (JWT signing verified; fake key correctly rejected by Google). Live fetch pending — service-account key creation in Google Cloud and the Search Console user grant are browser steps for the account owner, see the runbook |
| 2026-12-22 | Fallback data route | Treg connectors above are free and already connected; use them until the direct credential is live, and to cross-check it afterwards |

## Why this exists

- The [baseline audit](2026-12-14-baseline/audit.md#google-search-console-follow-up)
  collected Search Console evidence on 17 December (performance window 10–15 December,
  Page Indexing report dated 14 December, both sitemaps submitted 17 December).
- The [18 December follow-up](2026-12-18T101509Z-follow-up/audit.md) and the
  [20 December follow-up](2026-12-20-follow-up/audit.md) collected no Search Console,
  referral, download or conversion data.
- From the next run onward, collect a fresh Search Console window in-run (below)
  instead of referring back to the baseline snapshot.

## Baseline for comparison (17 December collection)

Performance, `sc-domain:masjidly.com`, all markets/devices, Google Web search,
10–15 December 2026:

| Clicks | Impressions | CTR | Average position |
|---:|---:|---:|---:|
| 18 | 3,910 | 0.46% | 30.9 |

- Top queries: “when is duhr” (77 impressions, 0 clicks), “masjid risalah”
  (30 impressions, 2 clicks), “masjidly” (4 impressions, 1 click).
- Top pages: homepage (6 clicks / 200 impressions), Al Manaar Institute Bradford
  (3 / 9), Birmingham Central Mosque (2 / 141).
- Audience: UK 13 clicks / 2,052 impressions; Canada 4 / 235; US 1 / 751.
  Mobile accounted for 15 of 18 clicks.
- Page Indexing (14 December): 1,049 indexed, 668 unindexed — 466 × 404,
  103 alternate canonicals, 72 redirects, 21 crawled but currently unindexed,
  4 excluded by `noindex`, 1 server error, 1 duplicate canonical.
- Sitemaps submitted 17 December: Success — 1,071 discovered URLs (main site),
  3 (web app).

Full detail: [baseline audit § Google Search Console follow-up](2026-12-14-baseline/audit.md#google-search-console-follow-up).

## How future runs collect Search Console evidence

Run from the repo root. GSC **final data lags ~3 days**, so end every window at
today−3 and always record the exact dates used. Save raw JSON into the run
directory (e.g. `search-console-performance.json`) alongside the other evidence
files, and report totals, top queries/pages and audience split in the same format
as the baseline section above.

```bash
# 1. Confirm the credential can see the property
python3 scripts/search-console.py sites

# 2. Property totals for the run window (e.g. since the previous run)
python3 scripts/search-console.py performance \
  --start 2026-12-16 --end 2026-12-19 --dimensions none

# 3. Daily trend, top queries, top pages, audience
python3 scripts/search-console.py performance --dimensions date --all-rows --out search-console-by-date.json
python3 scripts/search-console.py performance --dimensions query --all-rows --out search-console-by-query.json
python3 scripts/search-console.py performance --dimensions page --all-rows --out search-console-by-page.json
python3 scripts/search-console.py performance --dimensions country,device --all-rows --out search-console-audience.json

# 4. Sitemap state; index status for priority URLs from the run
python3 scripts/search-console.py sitemaps
python3 scripts/search-console.py inspect-url https://masjidly.com/
```

Notes:

- `--dimensions none` gives by-property totals comparable to the baseline table.
  Default window when dates are omitted is the 28 days ending today−3.
- `inspect-url` quota is 2,000/day/project — use it for the run's priority URLs only.
- Until the direct credential is live, the identical queries work through the free
  Treg connectors `google-search-console.sites` and
  `google-search-console.performance` (`query.siteUrl = sc-domain:masjidly.com`).
  Numbers from both routes should match; small restatement drift in older windows
  is normal.
- The API is read-only by design. Nothing here submits sitemaps or changes property
  settings; do those in the Search Console UI and record them as manual actions.

## First live verification (pending account-owner setup)

1. Complete Option A in `scripts/search-console.md` (service-account key at
   `secrets/gsc-service-account.json`, added as a Restricted user on the property).
2. Run:

   ```bash
   python3 scripts/search-console.py sites
   python3 scripts/search-console.py performance --start 2026-12-10 --end 2026-12-15 --dimensions none
   ```

3. Expected: `sc-domain:masjidly.com` listed; totals match the baseline
   (18 clicks / 3,910 impressions / 0.46% / 30.9, allowing small drift).
   Record the outcome and date in the table above.

## AI search results — two different things

**1. Google's own AI-appearance aggregates (inside Search Console).** Performance
data can be broken down by `searchAppearance`, which is where Google attributes
AI-feature (AI Overview / AI Mode) impressions and clicks when they occur. This is
aggregate clicks/impressions/position only — never answer text. Tested
22 December 2026: a `searchAppearance` pull for 10–19 December returned **zero
rows** for `sc-domain:masjidly.com`, so there is currently nothing to report.
Re-check monthly as volume grows:

```bash
python3 scripts/search-console.py performance --dimensions searchAppearance --start 2026-12-10 --end 2026-12-19
# once rows exist, combine appearance with query/page:
python3 scripts/search-console.py performance --dimensions query,page --filter searchAppearance:equals:<value-from-pull>
```

**2. Actual AI answers and citations (no Google API exists for this).** What
Google AI Mode, Gemini, ChatGPT or Bing answers say — and whom they cite — is
only available by running the prompt through those surfaces. Via Treg (no own
key needed, prices verified 22 December 2026):

| Surface | Endpoint | Cost per call |
|---|---|---:|
| Google AI Mode (answer + sources) | `cloro.google.serp.ai_mode` | $0.0016 |
| Google AI Mode (budget) | `crawl4ai.google.serp.ai_mode` | $0.00015 |
| Gemini (answer + sources) | `cloro.ai-search.gemini.scrape` | $0.0016 |
| ChatGPT (answer + sources) | `cloro.ai-search.chatgpt.scrape` | $0.002 |
| Bing AI Mode (answer + sources) | `cloro.bing.serp.ai_mode` | $0.0016 |

Batch cost is prompts × per-call price per surface (e.g. 30 prompts ≈ $0.05 per
surface) — quote the exact total before running any batch over $0.01.

Demo, 22 December 2026, prompt S1 (“Where can I compare today's jamaat times
across mosques in Sheffield, UK?”), GB/en:

- Cloro returned Google's full AI Mode answer with 7 cited sources (Pillars App,
  Prayer-Times.co.uk, Prayers Connect, Masjid 24/7, Mawaqit, Muslim Welfare House
  Sheffield, Islamic Relief). **Masjidly was neither named nor cited.** Evidence:
  [ai-mode-S1-2026-12-22.json](2026-12-22-search-console-progress/ai-mode-S1-2026-12-22.json).
- Crawl4AI returned `answered: false` for the same prompt at $0 — a provider
  zero is not proof Google showed no AI answer. Use Cloro as the primary source;
  treat Crawl4AI zeros as unconfirmed.

Future audit runs can therefore pair (a) Search Console aggregates from this
document with (b) a prompt-bank sweep across AI Mode/Gemini/ChatGPT using the
endpoints above, saving each answer+sources JSON into the run directory.

## Rules for audit runs

- Never commit the service-account key or OAuth tokens; `.gitignore` covers
  `secrets/` and `*service-account*.json`, and credentials live in `.env.local`.
- Do not rewrite earlier audits' Search Console sections. Add a dated addendum
  pointing here, as the 18 and 20 December follow-ups now carry.
- Always state the collection date, window and whether final (lagged) data was used.
