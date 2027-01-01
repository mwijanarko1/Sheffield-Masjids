# Striking-distance keywords, 3 to 30 December 2026

## Files
- `keyword-opportunities.csv`: the deliverable.
- `export/`: Search Console UI exports (masjidly.com and sheffieldmasjids.com, last 28 days, web search).

## Method
- Position, impressions and clicks are combined for both domains (impression-weighted position). The old domain redirects to masjidly.com.
- Query to page mapping comes from the Search Console API (query + page). The UI export does not contain it.
- Kept: position 10 to 30, 10 or more impressions, and a gap confirmed on the live page on 1 January 2027.
- Left out: queries the target page already covers (for example "prayer times birmingham central mosque"), generic queries with no place name, misspellings, other brands, year queries, and queries under 10 impressions.
- Suggested text uses `{placeholders}`. Fill them from the published timetable. Confirm abbreviations and Dutch wording before publishing.
- Priority: High = position 15 or better with 100+ impressions in the page and theme group (or a missing timetable). Medium = position 20 or better with 30+ impressions (or a city group with 100+). Low = the rest.

## Read before acting
- Impressions on masjidly.com fell on 19 December 2026 and had not recovered. These positions are mostly from before the fall or from the old domain. Text changes will not fix that fall.
- Most rows come from two templates: mosque page (`src/app/mosques/[slug]/page.tsx`) and city page (`src/app/cities/[country]/[city]/page.tsx`).
- One page, one target. St Albans queries also rank on `/cities/gb/st-albans`, and Sharjah queries on `/cities/ae/sharjah`. Link those city pages to the chosen target and do not copy the text onto them.
- Stoke has one listed mosque, so a city times table would repeat that mosque page.

## Data problems found (not changed)
- Birmingham Central Mosque, 13 January 2027: Isha adhan is `16:00` in `public/data/mosques/gb/birmingham/birmingham-central-mosque/2027/january.json`. Check against the mosque's timetable.
- No January 2027 timetable: surrey-jamea-masjid, newton-mearns-islamic-centre, al-furqan-mosque-glasgow, masjid-e-bilal-dewsbury (only checked among candidate pages).
