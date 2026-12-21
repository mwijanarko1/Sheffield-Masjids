# Spreadjam prompts compared with Masjidly’s AEO audit

21 December 2026 · [All 50 prompts with audit matches](prompts.csv) · [Audit prompt bank](../prompt-bank-v1.md) · [Latest audit results](../2026-12-20-follow-up/audit.md)

Spreadjam generated 50 prompts for `masjidly.com`. Against the 35 questions in the audit bank before this update, **13 cover the same core intent, 26 extend existing coverage and 11 introduce a new angle**. There are no exact wording matches. The best additions are about resolving conflicting timings, finding mosque schedules when travelling or moving, and recovering a missing Ramadan timetable.

## Where the two banks differ

| Spreadjam topic | Same core intent | Extension | New angle |
| --- | ---: | ---: | ---: |
| Local mosque prayer schedules and iqamah times | 3 | 5 | 2 |
| Compare prayer times across mosques by city | 1 | 8 | 1 |
| Accurate adhan times from mosque published data | 6 | 1 | 3 |
| Monthly Ramadan prayer timetables | 1 | 8 | 1 |
| Find nearest mosques and their addresses | 2 | 4 | 4 |
| **Total** | **13** | **26** | **11** |

- **Spreadjam covers situations the audit seldom tests.** Travel and relocation recur across topics (SJ04, SJ08, SJ14, SJ22, SJ36, SJ42, SJ44, SJ50). SJ03, SJ12 and SJ24 ask what to do about inconsistent timings or why they occur. S12 tests where a timetable came from, so the answers could overlap, but helping a user resolve a discrepancy is a different task. SJ28 adds a reputation question about Masjidly.
- **Ramadan is much more prominent in Spreadjam.** Ten prompts cover Ramadan, against a single Sheffield Ramadan prompt (S14) in the audit bank. SJ32 adds the clearest new task by asking what to do when the schedule is missing from an app. The other Ramadan queries mostly extend S14 with app choice, cross-mosque comparison, pricing or named competitors.
- **The audit is more specific about the UK and Sheffield.** Spreadjam used a UK English setting, but none of its 50 prompts explicitly names the UK, a UK city, a neighbourhood by name or an individual mosque. Sheffield Friday sittings (S2/S7/S13), the Muslim Welfare House monthly timetable (S3) and Didsbury’s December timetable (S9) need that specificity. No prompt in Spreadjam directly asks for a mosque address despite its fifth topic heading.
- **The audit tests app constraints Spreadjam skips.** No-account access (S5/A12/B2), reminders (A4), iPhone and Android availability (A5/A7), ad-free use (A6), widgets (A10/G4) and offline access (A11) all matter to someone choosing an app. Spreadjam repeats its free-access theme and has no counterpart to the broad generic discovery checks G1 to G4.
- **Spreadjam’s branded prompts exercise reputation and comparisons.** Four of the five ask how Masjidly compares with a named rival, and SJ28 asks what people say about it. Keep B1 and B2 for factual accuracy. The 20 December audit recorded Gemini confusing the free Masjidly app with the paid display service. The generated set does not directly ask what Masjidly is, where to download it or whether the Sheffield website works without an account. Spreadjam’s onboarding also omitted Waqt and Khatwa, which appeared in audit answers. [20 December audit](../2026-12-20-follow-up/audit.md)

## Questions added to the audit bank

| Audit ID | Spreadjam prompts | What it tests |
| --- | --- | --- |
| A15 | SJ03, SJ24 | Whether engines direct people to the mosque’s own schedule and explain how to verify it when iqamah times differ. |
| T1 | SJ04, SJ15, SJ44 | Friday jamaat lookup while visiting Manchester. Masjidly coverage is open for verification. |
| S15 | SJ31, SJ32 | Where to find a Sheffield mosque’s Ramadan timetable if it is missing from a prayer app. |
| B3 | SJ08 | A branded comparison of Masjidly and MAWAQIT on nearby mosque lookup and published iqamah times. |

The exact wording is in the [prompt bank](../prompt-bank-v1.md#spreadjam-follow-up-added-21-december-2026). All four questions are pending their first run.

The audit already has 18 expansion questions (S6 to S14 and A6 to A14) without completed runs in the log. S13, S14 and A8 are good candidates to run alongside any new tests. Keep their wording so results can be repeated. Spreadjam’s repeated near-me, free-access and Friday-comparison formulations do not all need separate tests.

## Source and method

Captured the 50 editable suggestions, in their displayed order, from [Spreadjam’s prompt setup](https://www.spreadjam.com/start/prompts) in the T3 browser. The CSV preserves their exact wording, topic and Spreadjam intent. The comparison assigns row IDs SJ01 to SJ50. The onboarding used Spreadjam’s proposed Masjidly description, six rivals and three audiences, with UK English selected. The suggestions page was the final step visited.

Each prompt received one judgment. **Same core intent** means the same primary user task, even if the exact wording or location differs. **Extension** means an existing intent plus a material constraint, use case or comparison. **New angle** means the audit bank does not directly ask for the same outcome. Nearby or related IDs in the CSV are included as context. The 11 new-angle rows include near-duplicates, so they do not represent 11 independent gaps. This comparison uses wording and intent. Spreadjam displayed no demand, search volume or visibility data at this step.
