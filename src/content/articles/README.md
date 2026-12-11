# Blog guidelines — Masjidly articles

Writing standards for everything in `/blog` and `/how-to` (`blog.tsx`, `how-to.tsx`).
The voice/format rules below are Mikhail's, stated 11 Dec 2026 in the T3 thread
[Expand Ramadan and Resources Pages](t3-thread://v2/28f0831f-afe1-487e-ac0f-c4b4ae5cac7c/bbaa6641-3549-44f2-8ca1-02e843fc4159).
The publishing mechanics reflect the current code. If the two ever disagree, the
writing standards win for prose and the code wins for mechanics — fix this file.

## 1. Basics

- **About 1,000 words each**, unless a different length is agreed before writing.
- **Contractions throughout** ("don't", "it's"), not formal expansions.
- **Date style is "December 1st"**, not "1 December".
- **No invented stories or anecdotes** — only verified facts.
- **Numbers only from the official source, never invented.** For prayer-time
  examples that means a mosque's own published timetable file under
  `public/data/mosques/gb/{citySlug}/{mosque-id}/`, quoted with its date.

## 2. Voice and structure

- **Question-style headings** ("How do we know when Ramadan begins?").
- **A concrete, worked example in the middle of the post**, with the maths shown
  where numbers are involved (e.g. count the days, subtract, state the remainder).
- **A link to a related post in each post**, reading `Read more: [title]`.
- Real hyperlinks throughout, to live routes (`/mosques`, `/ramadan`,
  `/blog/<slug>`, `/how-to/<slug>`, mosque pages) — never placeholder links.
- Answer the reader's actual question before any product content. The honest
  call to action comes last (see §5).

## 3. Qur'an and Hadith

- **Direct quotes in double quotes, as a separate paragraph, with the citation
  after.** Examples: `Qur'an 2:261`, `(Sahih Muslim 2588)`,
  `(Sahih al-Bukhari 6011; Sahih Muslim 2586)`.
- **Do not paraphrase Qur'an or hadith in place of a direct quote with a citation.**
- The Prophet is named **Prophet Muhammad (peace be upon him)**.
- **Allah تبارك وتعالى** after Allah, and **He تبارك وتعالى** for pronouns.
- Hadith is **never** written as "The Prophet Muhammad (peace be upon him) said".
  Frame it as reported, with the narrator, e.g.:

  > "Imam Muslim reported in his Sahih, on the authority of Abu Huraira, that
  > the Prophet (peace be upon him) said: …" (Sahih Muslim 1082)

- Hadith numbers follow the standard numbering; the linked Bukhari edition
  prints its own numbers. Translations are our own (see the header comment in
  `blog.tsx`).

## 4. Scholar quotes and sources

- Scholar passages come **via the Nusus CLI (`npx nusus`, Turath)** or the nusus
  MCP — never from memory, blog posts, or search snippets.
- **Closings are scholar quotes from Nusus, not our own lines.**
- After each scholar quote, add a **short bridge paragraph** before the final
  call to action.
- Closing paragraphs are **standalone, not a summary or recap** of the post.
- **Sources list at the end**, each entry giving scholar, book, volume, page,
  and the Turath link. Use the helpers at the top of `blog.tsx`
  (`turath(label, book, page)`, `bukhari(n, page)`, `muslim(n, page)`,
  `abuDawud(n, page)`, `tirmidhi(n, page)`, `quran(reference)`), which build
  exact-page links (`https://app.turath.io/book/{book}?page={page}`,
  `https://quran.com/{ref}`).
- Attribution care: distinguish a scholar's own school position from positions
  he merely reports. A draft that called Malik's and others' views al-Nawawi's
  own had to be sent back in review — check every attribution against the page.
- **Every religious claim must be checked against the page it cites** — the
  Arabic quote, wording, volume and page — before publishing. If a claim
  can't be verified, drop or soften it.

## 5. Links and call to action

- **Each blog gets a final CTA section**, on its own, after the closing
  paragraph (and after the bridge paragraph following any closing scholar quote).
- The CTA points to something real the reader can do next: find their mosque's
  timetable, read a related post, open the Ramadan hub, use the calendar feed.
- Internal links use descriptive anchor text (the destination, not "click here").

## 6. Images

- One openly licensed stock photo per post, chosen with the post.
- **The picture must match the topic** — the subject of the photo should be
  recognisably what the post is about (a mosque at dawn for Fajr, worshippers
  arriving for Jumuʿah, a crescent or lanterns for Ramadan), not a generic
  Islamic image reused across posts. If a matching, licensable photo can't be
  found, flag it rather than substituting an unrelated stock image.
- File lives in `public/images/articles/{slug}.jpg`; entry in `images.json`
  with `src`, `alt`, `creator`, `license`, `sourceUrl`, `width`, `height`.
  The licence credit is rendered on the page — never publish a photo whose
  licence terms aren't recorded there.
- Images are optional in code (templates handle a missing cover), but new
  posts should have one.

## 7. How publishing works (mechanics)

- Source of truth at runtime is **Convex** (`articles:list`); the TSX in this
  directory is the repo copy, shown when Convex is unseeded or unreachable.
  New posts therefore need **both**: edit the TSX, then seed.
- Add the article object to `BLOG_ARTICLES` (`blog.tsx`) or `HOW_TO_ARTICLES`
  (`how-to.tsx`). Array position is display order. Fields (`types.ts`):
  `slug` (lowercase, hyphens), `title`, `description`, `published`
  (`YYYY-MM-DD`), optional `ramadan: true` (also lists on `/ramadan`),
  optional `sources`, and `body` (JSX, `next/link` for internal links).
- Only plain article markup survives seeding: `p, h2, h3, ul, ol, li, a,
  blockquote, strong, em, span, br` with limited attributes — enforced by
  `convex/lib/articleChecks.ts` (`assertPublishable`). No raw HTML beyond that.
- Seed (user-run; agents don't run package commands unless asked to seed):

  ```bash
  bun run seed:articles          # dev deployment
  bun run seed:articles --prod   # production
  ```

  If seeding fails with `Could not find public function for 'articles:upsert'`,
  the target deployment doesn't have the functions yet: deploy first with
  `npx convex dev --once` (dev) under the `mikhail-speaks` Convex profile.
- Typecheck before seeding: `./node_modules/.bin/tsc --noEmit`.

## 8. Choosing topics

- Research demand first (what people actually search for in GB) and check the
  existing inventory before writing: don't cannibalise pages that already serve
  an intent — city/mosque prayer-time pages serve transactional queries
  (`prayer times <city>`, `… today`, `mosque near me`); blogs serve questions
  and explanations.
- Masjidly's angle is always published mosque times (adhan + iqamah), never
  calculated times. Worked examples come from real timetable files (§1).
