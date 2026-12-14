# Masjidly blog guidelines

Writing standards for everything in `/blog` and `/how-to` (`blog.tsx`, `how-to.tsx`).
The voice/format rules below are Mikhail's, stated 11 Dec 2026 in the T3 thread
[Expand Ramadan and Resources Pages](t3-thread://v2/28f0831f-afe1-487e-ac0f-c4b4ae5cac7c/bbaa6641-3549-44f2-8ca1-02e843fc4159).
The publishing mechanics reflect the current code. If the two ever disagree, the
writing standards apply to prose and the code defines the publishing mechanics.

## 1. Basics

- **About 1,000 words each**, unless a different length is agreed before writing.
- **Contractions throughout** ("don't", "it's"), not formal expansions.
- **Date style is "December 1st"**, not "1 December".
- **Use verified facts for stories and anecdotes.**
- **Use commas, full stops or parentheses in place of em and en dashes.**
  Write ranges with “to”. Oxlint rejects em and en dashes in blog copy.
- **Numbers only from the official source, never invented.** For prayer-time
  examples that means a mosque's own published timetable file under
  `public/data/mosques/gb/{citySlug}/{mosque-id}/`, quoted with its date.

## 2. Voice and structure

- **Aim for a fifth-grade reading level in every post**, including app
  comparisons. Use short sentences and everyday words. Explain terms such as
  adhan and iqamah the first time readers need them.
- Lead the blog index with prayer and mosque basics, including wudu. List
  Ramadan and other seasonal topics after those everyday guides.
- **Question-style headings** ("How do we know when Ramadan begins?").
- **A concrete, worked example in the middle of the post**, with the maths shown
  where numbers are involved (e.g. count the days, subtract, state the remainder).
- **A link to a related post in each post**, reading `Read more: [title]`.
- Real hyperlinks throughout, to live routes (`/mosques`, `/ramadan`,
  `/blog/<slug>`, `/how-to/<slug>` and mosque pages).
- Answer the question in the title in the first paragraph. Use the next
  paragraphs to set up the example and explain the terms. The final
  recommendation comes before the download links (see §5).

### Writing an app comparison

Give the reader the short answer in the first paragraph, using the difference
that matters for that app. That might be a gap we found on a dated timetable,
whether both apps list the same mosque, or what a prayer alert can tell you on
a Friday. Use the next paragraph to explain any terms or give the reader a way
to check their own mosque.

- Put the relevant Masjidly feature next to each competitor feature and explain
  why it matters for the reader's task. For example, a calculated time answers
  when prayer starts where you are. A mosque's published iqamah tells you when
  its group prays. Leave out extras that don't help readers decide which time
  or app they need. [Zapier's Zendesk and Intercom comparison](https://zapier.com/blog/zendesk-vs-intercom/)
- Name the date, place and source next to the figures. Say which page or app
  screen we checked. Claim hands-on testing only when we actually did it. Keep
  verified city times and mosque timetables distinct, and say that we make
  Masjidly. [Google's review-writing guidance](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews)
- Let the prose explain the difference first. Give each section a heading a
  reader could use to find the answer. Put the table after the setup and use it
  for details worth looking up again. Put a screenshot next to the paragraph
  that tells the reader what to look for. [NN/g on writing for the web](https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/)
- Recommend Masjidly for the use case the evidence supports. Say when the
  recommendation depends on coverage and link to the mosque search. Put the
  Masjidly store buttons beside the verdict.
- Read the introduction and verdict out loud. Ask what the reader learns here
  that they couldn't get from either store listing. Keep the example that
  answers that question and cut repeated feature lists.
  [r/Blogging discussion on why people read comparisons](https://www.reddit.com/r/Blogging/comments/10jexeb/why_do_people_visit_blogs_to_know_which_products/)

## 3. Qur'an and Hadith

- For fiqh guidance, use Qur'an and hadith passages discussed in the Maliki
  source supporting the ruling. Cite that source alongside the verse or hadith.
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

- **Masjidly's fiqh coverage follows the Maliki school.** For research, drafts
  and revisions, use only foundational Maliki fiqh works and their recognised
  commentaries (*shuruh*) as sources for legal rulings. Start with
  *al-Mudawwana*, Ibn Abi Zayd's *al-Risala* or Khalil's *Mukhtasar*. Use works
  such as al-Nafrawi's *al-Fawakih al-Dawani* and al-Dardir's *al-Sharh al-Kabir*
  with al-Dasuqi's gloss to verify how the school explains and applies a ruling.
- **Check which view the Maliki source adopts.** Name the relied-upon position
  when the source identifies it, and keep the conditions and exceptions that
  affect the reader. If a Maliki source records another view, attribute it
  explicitly. Omit fiqh claims that lack support from an eligible source.
- Retrieve scholar passages directly through **the Nusus CLI (`npx nusus`,
  Turath)** or the Nusus MCP.
- **Write for lay readers.** State the ruling in everyday language and explain
  any unfamiliar terms readers need to act on it. Put scholar names, book
  titles and commentary details in numbered footnotes at the end of the post.
  Place a small, clickable superscript number after the claim it supports.
  Use `<Cite n={1} />` with the note's one-based position in the article's
  `sources` array. Order notes by first use and reuse a number when citing
  the same page again.
- Each footnote names the scholar and book, gives the printed volume and
  page, and explains what the source supports. Use
  `turath(label, book, page)` with Turath's internal page number to link
  to the exact page.
- **Check every religious claim against the page it cites before publishing.**
  Verify the Arabic quote, wording, volume and page.

## 5. Links and call to action

- **Each blog gets a final CTA section** after the main text.
- The CTA points to something real the reader can do next: find their mosque's
  timetable, read a related post, open the Ramadan hub, use the calendar feed.
- Internal links use descriptive anchor text (the destination, not "click here").

## 6. Images

- One openly licensed stock photo per post, chosen with the post.
- **The picture must match the topic.** The subject of the photo should be
  recognisably what the post is about (a mosque at dawn for Fajr, worshippers
  arriving for Jumuʿah, a crescent or lanterns for Ramadan), not a generic
  Islamic image reused across posts. If a matching, licensable photo can't be
  found, flag it rather than substituting an unrelated stock image.
- File lives in `public/images/articles/{slug}.jpg`; entry in `images.json`
  with `src`, `alt`, `creator`, `license`, `sourceUrl`, `width`, `height`.
  The licence credit appears on the page. Record the licence terms before
  publishing a photo.
- Images are optional in code (templates handle a missing cover), but new
  posts should have one.
- Use the credited cover photo for the article, its blog thumbnail and link
  previews. In app comparisons, place captioned app screenshots alongside the
  paragraphs that explain what to look at.

## 7. How publishing works (mechanics)

- Source of truth at runtime is **Convex** (`articles:list`); the TSX in this
  directory is the repo copy, shown when Convex is unseeded or unreachable.
  New posts therefore need **both**: edit the TSX, then seed.
- Add the article object to `BLOG_ARTICLES` (`blog.tsx`) or `HOW_TO_ARTICLES`
  (`how-to.tsx`). Array position is display order. Fields (`types.ts`):
  `slug` (lowercase, hyphens), `title`, `description`, `published`
  (`YYYY-MM-DD`), optional `ramadan: true` (also lists on `/ramadan`),
  optional `sources`, and `body` (JSX, `next/link` for internal links).
- Article markup is validated on seed. For tables, screenshots and buttons, use
  the components in `comparison.tsx`. The `assertPublishable` check in
  `convex/lib/articleChecks.ts` enforces the supported markup.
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
  an intent. City and mosque prayer-time pages serve transactional queries
  (`prayer times <city>`, `… today`, `mosque near me`); blogs serve questions
  and explanations.
- Masjidly's angle is always published mosque times (adhan + iqamah), never
  calculated times. Worked examples come from real timetable files (§1).
