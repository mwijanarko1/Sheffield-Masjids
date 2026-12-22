# Masjidly AI search follow-up

20 December 2026 · UK market · English · [Prompt bank v1](../prompt-bank-v1.md) · [14 December baseline](../2026-12-14-baseline/audit.md) · [18 December follow-up](../2026-12-18T101509Z-follow-up/audit.md) · [Run log](../runs.csv) · [Captures](captures.json)

## Scope and limits

One fresh, signed-out run per prompt for S1 to S5, A1 to A5, B1, B2 and the new G1 to G5 on ChatGPT Web search and Gemini Auto with web grounding. That is 34 runs, all completed. The browser used an incognito profile. Gemini reported Sheffield from its IP address. ChatGPT exposed no location setting and again suggested Stoke-on-Trent on four UK app answers. No repeat runs were made.

Perplexity was added later in the day as a signed-in cohort, with 10 of 17 prompts completed (see its own section). Not run: Google AI Mode (blocked on 18 December and not retried), Perplexity B1, B2 and G1 to G5 (free search limit reached), S6 to S14 and A6 to A14 expansion prompts. Gemini source chips were not exposed as links, so Gemini citations could not be verified as URLs. One Gemini submit (S3) was blocked by a cookie dialog and was re-sent after rejecting cookies. One run per prompt is a small sample. Treat swings of one or two prompts as noise.

## Results against earlier runs

| Surface | Segment | Recommendations, 14 → 18 → 20 Dec | Direct citations, 14 → 18 → 20 Dec |
| --- | --- | ---: | ---: |
| ChatGPT Web search | Sheffield web | 4/5 → 4/5 → 3/5 | 4/5 → 4/5 → 3/5 |
| Gemini Auto with web grounding | Sheffield web | 3/5 → 4/5 → **0/5** | 3/5 → 4/5 → 0/5 |
| ChatGPT Web search | UK app | 1/5 → 1/5 → 1/5 | 1/5 → 1/5 → 1/5 |
| Gemini Auto with web grounding | UK app | 2/5 → 2/5 → 1/5 | 0/5 → 2/5 → 0/5 (unverified) |

Direct citations count official pages, official store listings and legacy hosts that redirect to them. Gemini's 20 December citation count is 0 only because URLs were not captured.

| Branded prompt | ChatGPT | Gemini |
| --- | --- | --- |
| B1, what is Masjidly and what does it cost | Correct. Free, both official store links, web option. | **Wrong.** Merged the app with the paid `masjidly.co.uk` display service, quoted £9 to £69 a month, said times come from GPS location, and gave Android only. |
| B2, Sheffield Masjids without app or account | Correct, cited the legacy host `www.sheffieldmasjids.com`. | Did not identify the product. Generic answer about other platforms. |

## Generic app segment, first baseline

G1 to G5 are head-term prompts added to the bank today ([prompt bank](../prompt-bank-v1.md)). One run each, same settings as above. They have no earlier data.

| Surface | Recommendations | Prompts where Masjidly appeared |
| --- | ---: | --- |
| ChatGPT Web search | 1/5 | G5 "Prayer times app with mosque iqamah", fourth of four, both official store links |
| Gemini Auto with web grounding | 0/5 | none |

- **Masjidly only appears when the prompt names mosque iqamah.** G1 to G4 (best prayer times app, best Muslim prayer app UK, best Salah app for iPhone, best Athan app with a widget) returned the same incumbents on both engines.
- **Pillars appeared on 9 of 10 generic runs and was first on ChatGPT G1 to G4.** The only miss was ChatGPT G5. Athan apps (IslamicFinder, Athan Utility or Athan Pro) appeared on 8 of 10 and Muslim Pro on 7 of 10. MAWAQIT appeared on ChatGPT G5 and Gemini G1 and G5.
- **Gemini G5 omitted Masjidly** although it recommended it on A4 earlier today. It named Pillars, MAWAQIT, Athan+ by Masjidal and Live Mosque. That fits the volatility seen in the Sheffield results.
- **Competing for G1 to G4 is not realistic yet.** Those results are dominated by large all-in-one apps. The nearer target is G5-style prompts, where the answer already depends on mosque-published iqamah.

## Perplexity, signed-in cohort (partial)

Signed in on a free plan, so this is a separate cohort from the signed-out ChatGPT and Gemini runs. Do not compare the numbers directly. The account has prior search history, and answers twice asked about Stoke-on-Trent, so personalisation is possible. A Pro advanced-search preview banner was shown. S1 to S5 and A1 to A5 completed. The free search limit then blocked B1, B2 and G1 to G5, and its reset time is unknown. Full source lists are in [perplexity-sources.json](perplexity-sources.json) and per-run in [captures.json](captures.json) ids `p-s1` to `p-a5`.

| Segment | Recommendations | Prompts |
| --- | ---: | --- |
| Sheffield web | 3/5 | S3 second, S4 first, S5 first. S1 and S2 absent. |
| UK app | 3/5 | A1 second, A4 fifth (iPhone only, "Sheffield mosques only"), A5 first. A2 and A3 absent. |

Perplexity is the strongest engine for Masjidly so far. S4, S5 and A5 are first-place recommendations with accurate claims, including the Compare masjids feature, "free, no ads, no account" and both stores.

### Sources Perplexity used

Each answer exposes a source list of 10. Across 10 prompts that is 100 source slots.

| Domain | Slots | Note |
| --- | ---: | --- |
| apps.apple.com | 20 | App store listings drive the app prompts. Two are ours. |
| prayer-times.co.uk | 15 | Present on every Sheffield web prompt. Per-mosque pages cited. |
| thepillarsapp.com | 11 | Includes `llms.txt` on A1 and A4. |
| globalprayertimes.org | 10 | City and mosque list pages. |
| play.google.com | 7 | Mostly competitors. |
| **masjidly.com** | **5** | Homepage only, on S3, S4, S5, A1, A5. |
| mwht.org.uk | 4 | A different Muslim Welfare House trust. Perplexity itself said its address is in London. |
| khatwa-app.com | 3 | Competitor on A1, A3, A5. |

- **Only our homepage and one Apple listing are cited.** No mosque page, city page or comparison page appears in any source list, even on S3 (a specific mosque) and S4 (side-by-side comparison). Competitors are cited at per-mosque depth: `prayer-times.co.uk/sheffield/masjid-abu-bakr-sheffield`, `globalprayertimes.org/uk/sheffield/madina-masjid-wolseley-road/`.
- **Perplexity reads our homepage text.** A1 quoted "341 UK mosques in 78 towns and cities (493 in total)". That is on our homepage. Whether the deeper pages are not crawled or are just ranked lower is unknown.
- **The Apple listing contradicts the homepage.** A4 said Masjidly covers "Sheffield mosques only", sourced from the Apple listing. That matches the 18 December finding that the UK listing still describes planned expansion.
- **A new competitor, Khatwa** (`khatwa-app.com`), claims 408 UK mosques and ranked above Masjidly on A1. It also appears on A3 and A5.
- **A2 sources were listicles.** Six of ten were "best apps" blog pages (umatyn, niyatapp, tasleem, getwaqt, theislam365, islamtics). Masjidly is absent from that set. Getting listed there is an off-site task.
- **Pillars publishes an `llms.txt` and Perplexity pulled it twice.** We also serve `masjidly.com/llms.txt`. Perplexity did not fetch ours on any prompt. This does not show whether it affects ranking.
- **Search queries are not visible in this UI.** Expanding the "Finished" control shows only "Searching the web". The lines under each answer look like suggested Computer tasks and follow-up questions, not the real queries. They are saved as `panel_lines_under_answer` with that caveat.

## Findings

- **Gemini Sheffield web visibility dropped to zero.** It recommended Masjidly on 4 of 5 prompts on 18 December and on none today. Answers named MAWAQIT, Pillars and Masjidbox, and sent S3 to the mosque's own site. This is one run per prompt, so it may be variation. Check it again before acting on it. Evidence: [captures](captures.json) ids `m-s1` to `m-s5`.
- **Gemini still conflates the app with the paid display service (B1).** This is the third session in a row. The homepage already says `masjidly.co.uk` is a display for mosque TVs (verified in the live HTML), so the on-site text alone does not fix it. The live homepage, `/about` and `/faq` carry no `SoftwareApplication` or `MobileApplication` JSON-LD (verified, `/faq` has `FAQPage`). Whether markup would change Gemini's answer is unproven.
- **ChatGPT repeated the false December claim on S3.** It linked `www.sheffieldmasjids.com/mosques/muslim-welfare-house/timetable` and said December 2026 is unavailable. That URL redirects to `masjidly.com/mosques/muslim-welfare-house#timetable`, whose initial HTML has 31 date rows plus a header (verified). Why ChatGPT believes it is unavailable is unknown. A stale cached copy of the legacy host is one possible cause.
- **The legacy compare URL lands on the wrong page.** `www.sheffieldmasjids.com/compare` redirects to `masjidly.com/compare`, whose initial HTML has no table rows. The Sheffield city comparison, `masjidly.com/compare/gb/sheffield`, has 44 rows in its initial HTML (verified). ChatGPT cited the legacy compare URL on S4, so users who click it reach the thinner page.
- **ChatGPT S5 and A5 are healthy.** S5 recommended Masjidly first with accurate claims. A5 listed it with both official store links, and correctly said Manchester coverage is not established.
- **Broad UK app prompts are unchanged.** A1 to A3 omit Masjidly on both engines. ChatGPT lists Masjid Times, My Local Masjid, MAWAQIT and Masjid 24/7. Gemini lists MAWAQIT, Pillars, My-Masjid and Masjid Times. Gemini A4 recommended Masjidly third but claimed "iqamah change alerts". I did not verify that feature.
- **Other site checks.** `robots.txt` allows all and lists the sitemap. `llms.txt` returns 200 and points agents to the MCP server and API. `/faq` has `FAQPage` JSON-LD. A mosque page has `PlaceOfWorship` JSON-LD. The Sheffield city and comparison pages have no structured data of those types.

## Priorities

| Priority | Evidence | Action | Check |
| --- | --- | --- | --- |
| 1 · High impact · Low effort | **Verified.** Legacy `sheffieldmasjids.com/compare` redirects to a page with no rows. ChatGPT still cites the legacy host on S3, S4 and B2. | Redirect legacy `/compare` to `/compare/gb/sheffield`. This is a code change and needs approval. | `curl -L` the legacy URL and confirm the final URL and 40+ rows in the initial HTML. Repeat S4. |
| 2 · High impact · Medium effort | **Verified.** Gemini B1 conflates the app with the paid display service for three sessions. | Add `MobileApplication` JSON-LD with both store URLs and a short "not masjidly.co.uk" note to the homepage, About and FAQ. Align the Google Play and Apple descriptions. | Repeat B1 in Gemini twice and check the store links and price. |
| 3 · Medium impact · Low effort | **Verified.** ChatGPT S3 says December is unavailable although the page has 31 rows. | Add a dated heading and visible "December 2026, 31 days" text above the monthly table. Link the canonical URL directly from the Sheffield city page. | Repeat S3 in a fresh session. |
| 4 · Medium impact · Unknown effort | **Inferred.** Gemini Sheffield web drop may be real. | Repeat S1 to S5 on Gemini on two other days before changing anything. | Compare against this table. |
| 5 · Medium impact · Medium effort | **Inferred.** Broad UK app prompts surface apps with visible coverage numbers. | Publish confirmed mosque counts and platform feature availability on the app comparison page and FAQ. Verify any claim, such as iqamah change alerts, before publishing. | Repeat A1 to A3. |

No Search Console, referral, download or conversion data was collected in this run.

*Addendum — 22 December 2026.* Search Console API access for this audit series is now documented in [Search Console API access](../search-console-api.md): property `sc-domain:masjidly.com` on the Mikhail Speaks account, with a direct client at `scripts/search-console.py` (runbook: `scripts/search-console.md`). The direct-API credential (service-account key) was pending at time of writing; the free Treg Search Console connector was re-verified the same day against the 10–15 December baseline totals. Future runs should collect a fresh Search Console window using that route instead of carrying forward the 17 December snapshot.
