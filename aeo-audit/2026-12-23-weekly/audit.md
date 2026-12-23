# Masjidly AI search weekly follow-up

23 December 2026 · UK market · English · Read-only · [Prompt bank v1](../prompt-bank-v1.md) · [14 December baseline](../2026-12-14-baseline/audit.md) · [Run log](../runs.csv)

## Scope and limits

Prompts S1 to S5, A1 to A5, B1 and B2, one signed-out run each, in fresh sessions with an incognito profile. Surfaces: ChatGPT Web search, Gemini Auto with web grounding, Google AI Mode, Perplexity Search. No account was created, nobody signed in, and no paid API or paid tool was called.

- **Perplexity did not run.** Signed-out S1 returned "Sign up and repeat your request" twice (search URL, then home page input). S2 to S5, A1 to A5, B1 and B2 were not attempted. [Access evidence](perplexity-access.json)
- **ChatGPT A1 needed a rerun.** The first capture was read while the answer was still generating (three apps, no recommendation section). Signed-out chats are not kept, so it could not be re-read. It is logged as `failed` and the headline uses the complete rerun (run 2). ChatGPT S2 was captured right after the footer appeared and may be missing a trailing section.
- **Gemini citations are unverified.** Source chips show a label, not a link target. Gemini direct citations are therefore 0 by the audit's own rule.
- **Google AI Mode:** only the first three visible source cards were recorded. The "+N" overflow was not expanded. No unusual-traffic challenge appeared this time.
- **Location.** Gemini reported Sheffield from the IP address. Google had `hl=en&gl=gb`. ChatGPT exposed no location setting and again assumed Stoke-on-Trent on four app answers.
- One run per prompt is a sample. Swings of one or two prompts are noise. This run does not show a ranking trend.

## Step 1: baseline fixes that are public today

Checked on the live site and the UK store listings on 23 December, not the repo.

| Baseline priority | Live state | Verdict |
| --- | --- | --- |
| 1. Name, publisher, free price and store buttons together on homepage and FAQ; align both store listings | Homepage and FAQ show both store buttons, say "free, no ads, no account", and the FAQ separates Masjidly.com from masjidly.net, .org and .co.uk (display service for mosque TVs). Neither page names the publisher in visible text. No software-app markup. The **UK Apple listing** (version 1.5.3, 23 Nov) still says "currently supports mosques in Sheffield, with plans to expand". The **Google Play listing** now says "supported mosques across the UK, including Sheffield and Manchester, and in other countries". | Partly public. Listings still disagree. |
| 2. Dated Sheffield comparison in initial HTML, linked from the city page | `masjidly.com/cities/gb/sheffield` links to `/compare/gb/sheffield`. That page serves 21 mosque rows with adhan and iqamah for 23 December and a Friday table in initial HTML, with a self-canonical. `web.masjidly.com/compare` now serves a "Sheffield iqamah times, Wednesday 23 December 2026" table in initial HTML, with a "Loading your saved mosque" line beside it. The city page does not link to the web compare URL. | Public. |
| 3. Current month and Friday sitting in mosque page HTML | Muslim Welfare House and Didsbury pages serve a December 2026 heading, 31 dated rows and a `#timetable` anchor in initial HTML. Jumu'ah appears in HTML (12:45pm and 1:15pm). Legacy `sheffieldmasjids.com/.../timetable` redirects in two hops to `masjidly.com/mosques/muslim-welfare-house#timetable`. I found no visible source link or "published by the mosque" line in the page text. | Public, except a visible source link. |
| 4. Strengthen Pillars comparison and coverage pages with Sheffield and Manchester examples; outside listing | `masjidly.com/blog/masjidly-vs-pillars` mentions Sheffield and not Manchester. `ummah.build/apps` lists Pillars and MyLocalMasjid, not Masjidly. | Not public. |
| Search Console follow-ups | Main sitemap now has 1,096 URLs, includes the Sheffield compare page and 10 Ramadan timetable URLs. Web sitemap has 3. `robots.txt` returns 200 on both hosts. `/qibla` returns 404 (retired). Web timetable and Madina Masjid Ramadan page returned 200 on a single request. | Public. The Cloudflare 1102 error was not seen on one request each. |

## Step 2: counts against the baseline

Recommended means ranked or presented as usable. Direct citation means a verified URL to a Masjidly page, a verified legacy redirect or an official store listing. Baseline is 14 December. The 20 December column is shown for context where it exists.

| Surface | Segment | Completed | Recommended, 14 Dec → 23 Dec | Direct citation, 14 Dec → 23 Dec |
| --- | --- | ---: | ---: | ---: |
| ChatGPT Web search | Sheffield web | 5 | 4/5 → 3/5 (20 Dec: 3/5) | 4/5 → 3/5 |
| ChatGPT Web search | UK app | 5 | 1/5 → 2/5 (20 Dec: 1/5) | 1/5 → 2/5 |
| Gemini Auto | Sheffield web | 5 | 3/5 → 0/5 (20 Dec: 0/5) | 3/5 → 0/5 |
| Gemini Auto | UK app | 5 | 2/5 → 1/5 (20 Dec: 1/5) | 0/5 → 0/5 (A4 chip unverified) |
| Google AI Mode | Sheffield web | 5 | 1/5 → 0/5 | 1/5 → 0/5 |
| Google AI Mode | UK app | 5 | 0/5 → 0/5 | 0/5 → 0/5 |
| Perplexity Search | both | 0 | 0 of 3 completed at baseline → blocked | none |

If the partial ChatGPT A1 capture were used instead of the rerun, ChatGPT UK app would be 1/5, equal to the baseline.

| Branded prompt | ChatGPT | Gemini | Google AI Mode |
| --- | --- | --- | --- |
| B1, what it is, UK download, price | **Correct.** Free, correct developer, both official store links, web option, warns about masjidly.net and masjidly.co.uk. | **Wrong.** Described the mosque TV display service and its pricing. Vague on the consumer app, no iPhone, no developer. | **Wrong.** Linked the other developer's Android package `com.masjidly.masjidlyapp.masjidly_adhan`. Said iPhone and price were unconfirmed. |
| B2, Sheffield Masjids without app or account | **Correct.** All links on current Masjidly URLs. | **Correct.** Linked Sheffield Masjids to Masjidly. Chip shows masjidly.com, exact URL unverified. | **Unresolved.** "No exact match" for Sheffield Masjids. The baseline answer was correct. |

## What changed in this sample

- **ChatGPT.** S4 now names one product, Masjidly, first, with links to `web.masjidly.com/compare` and `masjidly.com`. The baseline listed Sheffield Masjids and Masjidly as two options. B2 now cites current URLs, where the baseline used legacy hosts. A1 recommended Masjidly fourth of seven on the complete run. S1 dropped Masjidly (it was recommended at baseline).
- **ChatGPT S3 repeats a false claim.** It lists Masjidly first, but says December 2026 is "currently showing as unavailable". The live page has all 31 December rows. The same claim appeared on 14 and 18 December.
- **Gemini.** Sheffield web stays at 0/5 and Masjidly is still missing on S4, where ChatGPT put it first. It recommended Masjidly on A4 and omitted it on A5, where it had included it on 14 and 18 December. B1 is still wrong.
- **Google AI Mode.** Still no Masjidly answer on any of the 10 non-branded prompts. B1 still links the other developer's Android app, now without the display-service pricing mix. S1 recommended the Masjid 24/7 Sheffield table.
- **Competitors seen most.** Masjid 24/7, Masjidbox, MAWAQIT, My-Masjid and Masjid Times recur across surfaces. Mizan, Musally and Jamaah appeared on ChatGPT only.

## Failed or not run

| Item | Reason |
| --- | --- |
| Perplexity, all 12 prompts | Sign-in gate on first prompt, twice. No sign-in attempted. |
| ChatGPT A1 run 1 | Read mid-generation. Replaced by run 2. |
| Gemini source URLs | Chips expose labels only. |
| Google AI Mode overflow sources | Not expanded. |

## Run cost and time

Start 10:00Z, last prompt about 10:20Z, evidence checks and write-up finished about 10:23Z, so roughly 23 minutes by the system clock. No paid API, no paid tool and no account were used, so the measurable external cost is zero. Model token usage for this session is not exposed to me.

[ChatGPT captures](captures-chatgpt.json) · [Gemini captures](captures-gemini.json) · [Google AI Mode captures](captures-google-ai-mode.json) · [Perplexity access](perplexity-access.json) · [Run log](../runs.csv)
