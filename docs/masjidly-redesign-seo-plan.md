# Masjidly redesign and SEO plan

Make `masjidly.com` the landing page for the Masjidly app. Keep the full web prayer-time lookup on the same domain, with no install or sign-in required. Keep existing city, mosque, and timetable URLs so search visitors can go straight to the answer.

A marketing-only site would remove the tool people already use. Keeping the web app as the homepage would leave visitors looking for an app without a clear introduction or install path. The homepage should do both jobs without duplicating the full lookup.

## Use one page for each search intent

| Route | Search intent | What the page delivers |
| --- | --- | --- |
| `/` | Masjidly, mosque prayer times app, Muslim prayer app | App pitch, verified store links, real screenshots, and **Find my mosque** search with browse links that work without JavaScript. |
| `/prayer-times` | Find mosque prayer times today | Move the current interactive homepage here. Keep the daily lookup and link to city and mosque pages. Add it to the main navigation. |
| `/mosques` | Find a mosque by name or place | Keep the directory and link to city and mosque pages with descriptive text. |
| `/cities/[country]/[city]` | Sheffield mosque prayer times, or the equivalent for another covered city | Link to and compare local mosques. Do not imply the city has one jama'ah time. |
| `/mosques/[slug]` | Didsbury Mosque prayer times, Didsbury Mosque jamaat times, or mosque-specific Jumu'ah | Put today's dated adhan and iqamah above the map. Show Jumu'ah when published and link to the source and full timetable when available. |
| `/mosques/[slug]/timetable` and `/mosques/[slug]/ramadan-timetable` | Monthly or Ramadan timetable for a named mosque | Keep the stable URLs. Make the actual dated timetable available in source HTML. Index only pages with relevant published data. |
| `/compare` and `/timetable` | Existing comparison and Sheffield timetable tasks | Keep the tools and URLs. Check Search Console before changing their scope or indexing policy. Avoid targeting the same query with two pages that offer the same answer. |

Lead with **Know when your mosque actually prays.** Test a homepage title such as `Muslim Prayer Times App for Mosques | Masjidly`. Use local query variants such as `jamaat`, `iqamah`, and `salah` where they help readers. Do not put every variant in every title. The keywords above are hypotheses. Check Search Console and current search results before finalizing the copy.

Use [Pillars](https://thepillarsapp.com/) as a reference for a clear app pitch and install path. [Pillars also offers mosque prayer times](https://thepillarsapp.com/mosque-prayer-times), so do not claim exclusive coverage. Demonstrate the value with a real mosque timetable and verified features such as reminders before iqamah, iqamah change alerts, and widgets where supported. Confirm each feature and store link on the supported platforms before publishing. Keep the store buttons easy to find on mobile, but do not interrupt the web lookup with an install prompt.

## Ranked technical SEO backlog

These are observations and release requirements, not evidence of current ranking loss. Search Console coverage, rankings, and Core Web Vitals have not been measured for this plan.

### 1. Protect the domain move and retire `/masjidly` (major, Architecture)

- **Evidence.** Live checks returned `308` for the old homepage, the old Didsbury mosque route, and the old `/masjidly`, each to its same-path URL on `masjidly.com`. `www.masjidly.com/` also redirected to the preferred host. The [current app landing page](../src/app/masjidly/page.tsx#L9) still declares its own canonical, and the [sitemap](../src/app/sitemap.ts#L48) still lists it.
- **Impact.** Existing links can lose their destination or take multiple redirects if the redesign changes the URL map. A redesign during an unsettled domain move also makes drops harder to diagnose.
- **Fix.** Check migration status before the homepage cutover. When the app content moves to `/`, return a permanent `308` from the exact path `/masjidly` to `/`. Where the old-domain redirect is controlled, send `sheffieldmasjids.com/masjidly` directly to `https://masjidly.com/`. Avoid a wildcard rule. Keep `/masjidly/privacy`, `/masjidly/terms`, app assets and update files, and all existing deep links working. Update navigation, canonical metadata, and sitemap entries together. Keep old-domain redirects for at least one year, preferably longer.
- **Verify.** Record status, `Location`, and final URL for old-host, `www`, and canonical variants. Confirm that `/masjidly` redirects, app legal URLs and assets still resolve, and existing deep links still end at the equivalent page. See [Google's site move guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).

### 2. Keep the sitemap limited to indexable pages (major, Crawl)

- **Evidence.** Live [`robots.txt`](https://masjidly.com/robots.txt) allows all paths and points at the canonical sitemap. The [sitemap generator](../src/app/sitemap.ts#L65) adds daily, monthly, and Ramadan URLs for every mosque returned by `getMosques()`, with no per-page data check in that block. That does not establish that any specific page is empty.
- **Impact.** Redirects, duplicate search states, and pages without useful timetables can waste crawl effort and make coverage reports harder to read.
- **Fix.** Add `/prayer-times` and remove the retired `/masjidly` entry. Include only canonical, indexable URLs that return `200` and have useful content. Index Ramadan URLs when they have published schedules, not an empty forecast. Remove empty or non-indexable URLs from the sitemap. Use `noindex` for useful interactive states that should stay out of search, and keep them crawlable so crawlers can see the directive. Canonicalize equivalent date, filter, and tracking variants only when the canonical page answers the same intent. Return a real `404` for unknown mosque or city slugs.
- **Verify.** Crawl the sitemap and check that entries return `200`, are indexable, and point to themselves as canonicals. Compare the XML with representative hidden, missing, and published schedules. Check that `robots.txt` does not block canonical pages, required assets, or URLs that need their `noindex` read.

### 3. Make search entry pages useful without JavaScript (major, Rendering)

- **Evidence.** The [current homepage](../src/app/page.tsx#L42) loads `AppHomePage`. The [mosque detail template](../src/app/mosques/[slug]/page.tsx#L158) puts Location first and renders its static prayer widget only if it has initial data. The [Ramadan route](../src/app/mosques/[slug]/ramadan-timetable/page.tsx#L47) renders a separate timetable component. Verify what that component emits in source HTML before relying on it for indexing.
- **Impact.** Visitors need an answer immediately. Crawlers need to find the times and follow links without operating a search box or date picker.
- **Fix.** Render the app pitch, route-specific titles and descriptions, one H1, descriptive internal links, and available prayer times in the initial HTML. Link the homepage to the web lookup and mosque directory. Link city, mosque, and timetable pages back to their parents. Label dates and local time zones, distinguish adhan from iqamah, and show a clear unavailable state when the mosque has not published a time. Never substitute calculated or guessed times for missing mosque data. Keep search and date controls as enhancements.
- **Verify.** Inspect response HTML and rendered pages for `/`, `/prayer-times`, `/mosques`, `/cities/gb/sheffield`, `/mosques/didsbury-mosque`, and published timetable examples. Test a missing-data case and a bogus slug. Check that users can find a mosque and read its times without installing the app, and that navigation and interactive controls work after hydration.

### 4. Update brand metadata and validate structured data (major, Structured data)

- **Evidence.** [`SITE_NAME`](../src/lib/site.ts#L1) is still `Sheffield Masjids`. The [old app landing metadata](../src/app/masjidly/page.tsx#L9) says Android via APK, while the [shared store links](../src/lib/site.ts#L3) include Google Play.
- **Impact.** Inconsistent names and install instructions confuse users and leave obsolete branding in search previews.
- **Fix.** Use Masjidly in the site name, title template, social cards, and `WebSite` markup. Preserve Sheffield where it describes a location or the site's history. Review store URLs and app metadata against the real listings. Add `SoftwareApplication` only for the visible app with verified properties. Use `BreadcrumbList` where the UI shows breadcrumbs. Do not invent ratings, pricing, or availability. Keep product listing URLs on the app entity rather than the organization's identity profile list.
- **Verify.** Check generated titles, canonicals, Open Graph tags, and JSON-LD in source HTML. Validate applicable rich result markup and confirm the store buttons open the correct listings.

### 5. Keep the app landing page fast on mobile (major, Performance)

- **Evidence.** No performance baseline has been captured. App screenshot media and the mosque search are risks to measure, not current findings.
- **Impact.** Large screenshots can delay the first meaningful display. Heavy client scripts can make search slow to respond.
- **Fix.** Size and compress screenshots, set image dimensions, and defer below-the-fold media and interactive code that is not needed on first paint. Keep the full interactive map off the marketing homepage unless the design and measurements justify it.
- **Verify.** Use PageSpeed Insights for the homepage, a city page, a mosque page, and the lookup once it exists. Compare mobile Lighthouse runs under like conditions and report CrUX field data separately when available. Use Google's good field thresholds at the 75th percentile: LCP at most 2.5 seconds, INP at most 200 ms, and CLS at most 0.1. Do not report missing field data as a pass.

## Release and measurement

1. **Baseline before implementation.** Export the last 28 days of Search Console query and landing-page data for both domains where available. Split it into brand, app, city, and mosque or timetable queries. Record which local queries land on `/`, current indexing status, the redirect map, and mobile performance. Confirm new-domain sitemap and Change of Address status if access is available. If the domain move is still unstable, finish its checks before changing the homepage's purpose.
2. **Build the web lookup before changing the homepage.** Verify that `/prayer-times` preserves the old workflow on mobile and desktop, including choosing a mosque and date and seeing daily or monthly times. Keep durable city and mosque links visible from the new homepage, including links for existing Sheffield search traffic.
3. **Ship the homepage and exact redirect together.** Review the mobile and desktop designs, verify the crawl and behavior checks above on a non-indexable preview, and keep the previous release ready to restore. Verify the same HTTP, HTML, and UI checks in production. Check the rendered page in Search Console URL Inspection where available and submit the updated sitemap.
4. **Improve city and mosque templates in a follow-up.** Start with representative published and missing-data cases. Move the daily times above the map, expose available source links, and confirm that each page answers its own search intent before applying changes to all templates.
5. **Monitor after launch.** Recheck redirects, sitemap, and index coverage after release and weekly for the first month. Compare 28-day periods by query group, account for Ramadan and seasonal changes, and inspect lost homepage local queries against `/prayer-times`, city, and mosque pages. Track store-button clicks separately by platform and track successful web lookup separately. A store click is not an install. Fix broken redirects, accidental `noindex`, canonicals to the wrong pages, or missing timetables immediately. Investigate sustained traffic changes before attributing them to the redesign.

Do not change mosque data, the Convex deployment, or app distribution as part of the redesign. Defer new keyword pages until query evidence shows a need that the existing pages cannot meet.
