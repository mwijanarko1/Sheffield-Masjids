# Masjidly blog guidelines

## 1. Basics

- **About 1,000 words each**, unless a different length is agreed before writing.
- **Contractions throughout** ("don't", "it's"), not formal expansions.
- **Date style is "December 1st"**, not "1 December".
- **Use commas, full stops or parentheses in place of em and en dashes.**
  Write ranges with “to”. Oxlint rejects em and en dashes in blog copy.
- **Numbers only from the official source, never invented.** For prayer-time
  examples that means a mosque's own published timetable file under
  `public/data/mosques/gb/{citySlug}/{mosque-id}/`, quoted with its date.

## 2. Voice and structure

- **Aim for a fifth-grade reading level in every post**. Use short sentences and everyday words. Explain terms such as adhan and iqamah the first time readers need them.
- **Question-style headings** ("How do we know when Ramadan begins?").
- **A link to a related post in each post**, reading `Read more: [title]`.
- Real hyperlinks throughout, to live routes (`/mosques`, `/ramadan`,
  `/blog/<slug>`, `/how-to/<slug>` and mosque pages).
- Answer the headline question directly in the first paragraph. Don’t add a “Short answer:” label.
- Following paragraphs build on the short answer with more details

### Writing an app comparison

- Answer the comparison question directly in the first paragraph, without a label.

- Put the relevant Masjidly feature next to each competitor feature and explain
  why it matters for the reader's task. For example, a calculated time answers
  when prayer starts where you are which can be off from the times your local mosques uses, which is what Masjidly times are set to
- Name the date, place and source next to the figures. Say which page or app
  screen we checked. Claim hands-on testing only when we actually did it. Keep
  verified city times and mosque timetables distinct, and say that we make
  Masjidly. [Google's review-writing guidance](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews)
- Let the prose explain the difference first. Give each section a heading a
  reader could use to find the answer. Put the table after the setup and use it
  for details worth looking up again. Put a screenshot next to the paragraph
  that tells the reader what to look for. [NN/g on writing for the web](https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/)

## 3. Qur'an and Hadith

- For fiqh guidance, use Qur'an and hadith passages discussed in main Maliki
  fiqh sources supporting the ruling. Prioritize those over lone hadiths or verses of Quran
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

## 6. Outline and approval

If I give you a topic, list first the outline you plan to do and I will give you feedback. Once that's done, I'll give go ahead for you to write the blog
