# Search Console progress — 22 December 2026 extraction

Fresh Search Console evidence for `sc-domain:masjidly.com`, collected
22 December 2026 and compared with the baseline snapshot collected
17 December (window 10–15 December) in the
[baseline audit](../2026-12-14-baseline/audit.md#google-search-console-follow-up).
Access route and standing instructions: [Search Console API access](../search-console-api.md).
Raw JSON for every table below sits in this directory.

- **Route used:** Treg `google-search-console.performance` connector (free,
  team-connected Mikhail Speaks account, `siteOwner`). The direct-API client
  (`scripts/search-console.py`) is built but its service-account credential is
  still pending the account-owner setup in `scripts/search-console.md`.
- **Windows:** daily series 10–19 December (property created 10 December, so no
  earlier data exists); recent-window breakdowns 16–19 December.
- **Consistency check:** the daily rows for 10–15 December sum exactly to the
  baseline totals (18 clicks / 3,910 impressions), so both collections describe
  the same property history.

## Headline progress

| Window | Days | Clicks | Impressions | CTR | Avg position* | Clicks/day | Impressions/day |
|---|---:|---:|---:|---:|---:|---:|---:|
| Baseline, 10–15 Dec | 6 | 18 | 3,910 | 0.46% | 30.9 | 3.0 | 652 |
| Recent, 16–19 Dec | 4 | 61 | 12,571 | 0.49% | 14.9 | 15.3 | 3,143 |
| Like-for-like, 13–15 Dec | 3 | 12 | 3,631 | 0.33% | 30.3 | 4.0 | 1,210 |
| Like-for-like, 16–18 Dec | 3 | 57 | 12,399 | 0.46% | 14.8 | 19.0 | 4,133 |
| Cumulative, 10–19 Dec | 10 | 79 | 16,481 | 0.48% | 18.7 | 7.9 | 1,648 |

\* Impressions-weighted average position recomputed from daily rows; matches the
baseline report's 30.9 for 10–15 December.

**Verified.** Visibility stepped up sharply from 16 December: impressions per day
rose from 652 (baseline) to 3,143 (recent window; 4,133 across 16–18 December),
clicks per day from 3.0 to 15.3 (19.0 across 16–18 December), and average position
improved from 30.9 to roughly 15. CTR is essentially flat (0.46% → 0.49%), so the
growth is a visibility/ranking change, not a click-through change. The step-change
sits between the 14 December indexing snapshot (1,049 indexed URLs) and the
17 December sitemap submission recorded in the baseline; this data alone does not
establish the cause.

## Daily series

| Date | Clicks | Impressions | CTR | Avg position |
|---|---:|---:|---:|---:|
| 2026-12-10 | 0 | 5 | 0.00% | 44.0 |
| 2026-12-11 | 2 | 79 | 2.53% | 27.5 |
| 2026-12-12 | 4 | 195 | 2.05% | 43.1 |
| 2026-12-13 | 1 | 498 | 0.20% | 38.6 |
| 2026-12-14 | 6 | 1,447 | 0.41% | 33.2 |
| 2026-12-15 | 5 | 1,686 | 0.30% | 25.4 |
| 2026-12-16 | 14 | 1,922 | 0.73% | 13.0 |
| 2026-12-17 | 14 | 3,300 | 0.42% | 17.9 |
| 2026-12-18 | 29 | 7,177 | 0.40% | 14.0 |
| 2026-12-19 | 4 | 172 | 2.33% | 15.1 |

Source: `search-console-by-date-2026-12-10_19.json` in this directory.

## What is driving it (16–19 December)

- **Mobile rankings are far stronger than desktop.** Mobile: 51 clicks /
  9,256 impressions at average position 9.0. Desktop: 10 clicks / 3,230
  impressions at position 31.5. Tablet: 0 clicks / 85 impressions.
  Source: `search-console-by-device-2026-12-16_19.json`.
- **UK share grew.** United Kingdom: 48 of 61 clicks (79%) from 7,611 impressions
  (position 15.1). US: 6 / 2,202. Canada: 2 / 820. UAE produced 378 impressions
  with no clicks. Baseline UK was 13 clicks / 2,052 impressions over six days.
  Source: `search-console-by-country-2026-12-16_19.json`.
- **Brand query is near page one.** “masjidly”: 4 clicks from 5 impressions,
  80% CTR, position 2.6 (baseline: 1 click from 4 impressions).
  Source: `search-console-by-query-2026-12-16_19.json`.
- **Named-mosque demand is appearing.** “masjid risalah”: 4 clicks, position 2.3
  (baseline: 2 clicks / 30 impressions). “rahma mosque prayer times”: 3 clicks /
  22 impressions, position 8.0. Most remaining named queries earned 1 click each
  (“al kalaam prayer times”, “central mosque timetable”, “faizan e siddiq akbar
  prayer times”, among others).
- **Homepage and mosque pages carry the clicks.** Homepage: 11 clicks in
  four days (baseline: 6 in six days). Al Rahma Mosque: 5 clicks / 350 impressions
  at position 9.9. Tawfiq Masjid timetable: 4 clicks / 30 impressions, 13.3% CTR,
  position 5.6. Birmingham Central Mosque: 2 clicks / 295 impressions (baseline
  2 / 141 — impressions doubled, CTR still only 0.68% at position 10.7).
  Source: `search-console-by-page-2026-12-16_19.json`.
- **Inferred opportunity — visible but not converting.** `/blog/hijri-date-today`
  drew 184 impressions at position 17.7 with zero clicks, and several mosque pages
  drew 100+ impressions with 0–1 clicks at positions 8–10 (Masjid-e-Vali 129,
  Croydon ICT 126, Rahma Mosque 121, Altrincham Mosque 117). These are title/snippet
  candidates for a later audit priority; no change was made in this extraction.
- The comparison content from the AEO work has started to register a click:
  `/blog/masjidly-vs-pillars` earned 1 click from 7 impressions at position 14.4.

## Caveats

- **19 December is provisional.** Its 172 impressions follow 7,177 on 18 December
  (a Saturday drop after a Friday peak, collected three days later). Treat the
  16–19 December window as provisional and re-pull 19–21 December around
  24–25 December before quoting it as final. The 16–18 December like-for-like
  comparison avoids the issue.
- **Only ten days of history exist.** The property was added 10 December; absolute
  numbers are still small, so this is a direction, not yet a proven trend.
- **Query anonymisation.** Named queries account for only 23 of the 61 recent
  clicks; most impressions carry anonymised queries. The page, country and device
  dimensions above are the reliable signal at this age.
- **Page tail truncated.** The rowLimit=100 page pull ends alphabetically inside
  the zero-click city pages (`/cities/gb/ashton-under-lyne`); impression leaders
  beyond that slice are not listed. Saved page JSON is the top 15 by clicks, with
  the zero-click leaders noted in its `note` field.

## Raw evidence in this directory

| File | Contents |
|---|---|
| `search-console-by-date-2026-12-10_19.json` | Daily clicks/impressions/CTR/position, 10–19 Dec |
| `search-console-by-query-2026-12-16_19.json` | Top 15 queries by clicks, 16–19 Dec |
| `search-console-by-page-2026-12-16_19.json` | Top 15 pages by clicks, 16–19 Dec |
| `search-console-by-country-2026-12-16_19.json` | Performance by country, 16–19 Dec |
| `search-console-by-device-2026-12-16_19.json` | Performance by device, 16–19 Dec |

## Next

1. Re-pull 19–21 December once final data settles (~24–25 December), then extend
   the daily series.
2. Complete the direct-API credential (`scripts/search-console.md` Option A) and
   repeat the 10–15 December verification through `scripts/search-console.py`;
   record the outcome in `../search-console-api.md`.
3. Carry the high-impression/low-CTR pages above into the next AEO audit as
   snippet/title candidates.
4. AI-surface check (22 Dec): Google AI Mode's answer to prompt S1 names Pillars,
   Prayer-Times.co.uk, Prayers Connect and Masjid 24/7 — masjidly is not yet
   named or cited there, and Search Console shows zero AI-appearance rows for
   the property so far. See `../search-console-api.md` § “AI search results”. 
