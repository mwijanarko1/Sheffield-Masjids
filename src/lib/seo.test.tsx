import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import ArticleJsonLd from "@/components/ArticleJsonLd";
import MosqueJsonLd from "@/components/MosqueJsonLd";
import { BLOG_ARTICLES } from "@/content/articles/blog";
import { getBaseUrl } from "@/lib/site";
import { describeEntries, getMosqueCities } from "@/lib/mosque-cities";
import type { Mosque } from "@/types/prayer-times";
import { assertPublishable } from "../../convex/lib/articleChecks";

const mosque: Mosque = {
  id: "didsbury-mosque",
  slug: "didsbury-mosque",
  name: "Didsbury Mosque",
  address: "271 Burton Rd, Manchester M20 2WA, United Kingdom",
  citySlug: "manchester",
  cityName: "Manchester",
  countryCode: "GB",
  countryName: "United Kingdom",
  timezone: "Europe/London",
  lat: 53.4172,
  lng: -2.2316,
};

test("canonical URLs default to the public domain without deployment configuration", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    for (const value of ["", "not-a-url"]) {
      process.env.NEXT_PUBLIC_SITE_URL = value;
      assert.equal(getBaseUrl(), "https://masjidly.com");
    }
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.sheffieldmasjids.com/";
    assert.equal(getBaseUrl(), "https://www.sheffieldmasjids.com");
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  }
});

test("mosque structured data uses its real city without inventing opening hours", () => {
  const html = renderToStaticMarkup(<MosqueJsonLd mosque={mosque} />);
  const data = JSON.parse(html.replace(/^<script[^>]*>|<\/script>$/g, ""));
  assert.equal(data.address.addressLocality, "Manchester");
  assert.equal(data.address.addressCountry, "GB");
  assert.match(data.description, /Manchester/);
  assert.equal(data.openingHoursSpecification, undefined);
});

test("city directory groups mosques without merging cities across countries", () => {
  const cities = getMosqueCities([
    mosque,
    { ...mosque, id: "second", slug: "second" },
    { ...mosque, countryCode: "US", countryName: "United States" },
  ]);
  assert.equal(cities.length, 2);
  assert.equal(cities[0].href, "/cities/gb/manchester");
  assert.equal(cities[0].mosques.length, 2);
  assert.equal(cities[1].href, "/cities/us/manchester");
  assert.deepEqual(getMosqueCities([]), []);
});

test("mosque structured data cannot terminate its script element", () => {
  const html = renderToStaticMarkup(<MosqueJsonLd mosque={{ ...mosque, name: "</script><script>alert(1)</script>" }} />);
  assert.equal((html.match(/<\/script>/g) ?? []).length, 1);
});

test("directory summaries distinguish city calendars from geographic coverage", () => {
  const city = { ...mosque, kind: "city" } satisfies Mosque;
  assert.equal(describeEntries([mosque, city]), "1 mosque and 1 city calendar");
  assert.equal(describeEntries([city, city]), "2 city calendars");
});

test("comparison articles can be published with their links, tables and screenshots", () => {
  const articles = BLOG_ARTICLES.filter(({ slug }) => slug.startsWith("masjidly-vs-"));
  assert.equal(articles.length, 5);

  for (const { slug, body, published } of articles) {
    const html = renderToStaticMarkup(body);
    assertPublishable({ slug, published, html });
    assert.match(html, /^<p>[\s\S]+?<\/p><p>/, slug);
    const opening = html.slice(0, html.indexOf("<h2>"));
    assert.match(opening, /href="\/mosques"/, slug);
    assert(html.indexOf("<h2>") < html.indexOf('<table class="article-comparison">'), slug);
    assert.match(html, /<a class="article-action" href="\/mosques">Check your mosque<\/a>/, slug);
    assert.match(html, /<table class="article-comparison">/);
    assert.match(html, /src="\/masjidly\/app-timetable\.webp"/);
    assert.match(html, /href="https:\/\/apps\.apple\.com\/app\/id6767841833"/);
    assert.match(html, /href="https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.mikhailspeaks\.masjidly"/);
    assert.match(html, /href="https:\/\/web\.masjidly\.com"/);
  }
});

test("article publishing still refuses active markup around screenshots and tables", () => {
  const article = { slug: "test-article", published: "2026-12-12" };
  for (const html of [
    '<img src="/masjidly/app-timetable.webp" alt="Timetable" width="720" height="1566" loading="lazy" onerror="doSomething()"/>',
    '<img src="//example.org/timetable.webp" alt="Timetable" width="720" height="1566" loading="lazy"/>',
    '<table class="article-comparison" onclick="doSomething()"><tr><td>Text</td></tr></table>',
  ]) {
    assert.throws(() => assertPublishable({ ...article, html }), /not allowed/);
  }
});

test("blog posting markup uses canonical URLs and safely encodes the headline", () => {
  const title = "Masjidly comparison </script>";
  const path = "/blog/masjidly-vs-pillars";
  const published = "2026-12-12";
  const html = renderToStaticMarkup(<ArticleJsonLd path={path} title={title} description="Comparison" published={published} />);
  assert.equal((html.match(/<\/script>/g) ?? []).length, 1);
  const data = JSON.parse(html.replace(/^<script[^>]*>|<\/script>$/g, ""));
  assert.equal(data["@type"], "BlogPosting");
  assert.equal(data.mainEntityOfPage, new URL(path, getBaseUrl()).href);
  assert.equal(data.datePublished, published);
  assert.equal(data.headline, title);
});
