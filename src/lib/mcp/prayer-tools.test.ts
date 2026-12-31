import assert from "node:assert/strict";
import test from "node:test";
import { getPrayerTimes, searchMosques } from "@/lib/mcp/prayer-tools";
import { startFakeConvex, withConvexEnv } from "@/lib/testing/fake-convex";

// Use repository timetables unless a test explicitly configures fake Convex.
delete process.env.CONVEX_URL;
delete process.env.CONVEX_READ_SECRET;

test("search_mosques finds Madina Masjid Sheffield by name", async () => {
  const result = await searchMosques({ query: "Madina Masjid Sheffield", limit: 5 });
  assert.ok(!("error" in result));
  assert.ok(result.count >= 1);
  assert.equal(result.mosques[0]?.slug, "madina-masjid-sheffield");
  assert.match(result.mosques[0]?.url ?? "", /\/mosques\/madina-masjid-sheffield$/);
});

test("search_mosques filters by city slug", async () => {
  const result = await searchMosques({
    query: "masjid",
    city: "sheffield",
    limit: 10,
  });
  assert.ok(!("error" in result));
  assert.ok(result.count >= 1);
  for (const mosque of result.mosques) {
    assert.equal(mosque.city, "Sheffield");
  }
});

test("search_mosques reports the full match count across pages", async () => {
  const query = "Masjid Umar";
  const full = await searchMosques({ query, limit: 50 });
  if ("error" in full) assert.fail(full.error);
  assert.ok(full.mosques.length > 2);
  assert.equal(full.hasMore, false);

  const first = await searchMosques({ query, limit: 2 });
  if ("error" in first) assert.fail(first.error);
  assert.equal(first.totalMatches, full.mosques.length);
  assert.equal(first.returnedCount, 2);
  assert.equal(first.hasMore, true);
  assert.deepEqual(first.mosques, full.mosques.slice(0, 2));

  const offset = full.mosques.length - 1;
  const last = await searchMosques({ query, limit: 2, offset });
  if ("error" in last) assert.fail(last.error);
  assert.equal(last.totalMatches, full.mosques.length);
  assert.equal(last.returnedCount, 1);
  assert.equal(last.hasMore, false);
  assert.deepEqual(last.mosques, full.mosques.slice(offset));
});

test("get_prayer_times returns adhan and iqamah for a known date", async () => {
  const result = await getPrayerTimes({
    mosque: "madina-masjid-sheffield",
    date: "2026-04-10",
  });
  assert.ok(!("error" in result));
  assert.equal(result.date, "2026-04-10");
  assert.equal(result.timezone, "Europe/London");
  assert.equal(result.adhan.fajr, "04:09");
  assert.equal(result.iqamah?.fajr, "05:30");
  assert.ok(result.iqamah?.jummah);
});

test("get_prayer_times returns Jumu'ah iqamah only on Friday", async () => {
  const mosque = "manchester-central-mosque";
  const friday = await getPrayerTimes({ mosque, date: "2026-12-18" });
  if ("error" in friday) assert.fail(friday.error);
  assert.equal(friday.iqamah?.jummah, "12:30 / 13:30");

  const saturday = await getPrayerTimes({ mosque, date: "2026-12-19" });
  if ("error" in saturday) assert.fail(saturday.error);
  assert.equal(saturday.iqamah?.fajr, "06:30");
  assert.equal(saturday.iqamah?.jummah, null);
});

test("get_prayer_times uses Ramadan timetable instead of monthly February", async () => {
  const result = await getPrayerTimes({
    mosque: "madina-masjid-sheffield",
    date: "2026-02-20",
  });
  assert.ok(!("error" in result));
  assert.equal(result.date, "2026-02-20");
  assert.equal(result.adhan.asr, "14:54");
});

test("get_prayer_times does not apply UK DST remapping to Houston iqamah", async () => {
  const result = await getPrayerTimes({
    mosque: "masjid-at-taqwa",
    date: "2026-03-30",
  });
  assert.ok(!("error" in result));
  assert.equal(result.timezone, "America/Chicago");
  assert.equal(result.iqamah?.fajr, "06:45");
});

test("get_prayer_times rejects years before 2026", async () => {
  const result = await getPrayerTimes({
    mosque: "madina-masjid-sheffield",
    date: "2025-04-10",
  });
  assert.ok("error" in result);
  assert.match(result.error, /2025|2026|not available/i);
});

test("get_prayer_times requires the requested year in repository timetables", async () => {
  const mosque = "kajang-mosques";
  const published = await getPrayerTimes({ mosque, date: "2027-01-01" });
  if ("error" in published) assert.fail(published.error);
  assert.equal(published.date, "2027-01-01");
  // Kajang uses the published JAKIM SGR01 zone timetable.
  assert.equal(published.adhan.fajr, "06:06");

  const missing = await getPrayerTimes({ mosque, date: "2028-01-01" });
  assert.ok("error" in missing);
  assert.match(missing.error, /not available.*2028-01-01/i);
});

test("get_prayer_times requests an exact-year Convex query", async (t) => {
  const fake = await startFakeConvex();
  t.after(() => fake.close());
  fake.handlers.set("prayerTimes:getMonthly", () => null);
  fake.handlers.set("prayerTimes:getRamadan", () => null);

  await withConvexEnv({ CONVEX_URL: fake.url }, async () => {
    const result = await getPrayerTimes({ mosque: "kajang-mosques", date: "2028-01-01" });
    assert.ok("error" in result);
    assert.match(result.error, /not available.*2028-01-01/i);
    const monthly = fake.calls.find((call) => call.path === "prayerTimes:getMonthly");
    assert.deepEqual(monthly?.args, {
      mosqueSlug: "kajang-mosques", month: "january", year: 2028, exactYear: true,
    });
  });
});

test("get_prayer_times rejects invalid dates", async () => {
  const result = await getPrayerTimes({
    mosque: "madina-masjid-sheffield",
    date: "10/04/2026",
  });
  assert.ok("error" in result);
  assert.match(result.error, /YYYY-MM-DD/);
});

test("get_prayer_times asks callers to search when mosque is unknown", async () => {
  const result = await getPrayerTimes({
    mosque: "not-a-real-mosque-xyz",
  });
  assert.ok("error" in result);
  assert.match(result.error, /search_mosques/);
});

test("get_prayer_times returns candidates when mosques share the requested name", async () => {
  const result = await getPrayerTimes({ mosque: "Masjid Umar", date: "2026-12-18" });
  assert.ok("error" in result);
  assert.match(result.error, /Masjid Umar.*slug/);
  assert.ok(result.candidates);
  assert.deepEqual(result.candidates.map(({ slug }) => slug).sort(), [
    "masjid-umar",
    "masjid-umar-cardiff",
    "masjid-umar-leicester",
    "masjid-umar-nottingham",
  ]);
});

test("get_prayer_times serves Crewe iqamah only in December 2026", async () => {
  const mosque = "shajalal-mosque-crewe";
  for (const year of [2026, 2027]) {
    for (let month = 1; month <= 12; month += 1) {
      const date = `${year}-${String(month).padStart(2, "0")}-01`;
      const result = await getPrayerTimes({ mosque, date });
      if ("error" in result) assert.fail(result.error);
      assert.match(result.adhan.fajr, /^\d{2}:\d{2}$/, date);
      if (date === "2026-12-01") {
        assert.equal(result.iqamah?.fajr, "07:00");
      } else {
        assert.equal(result.iqamah, null, date);
      }
    }
  }
});

test("get_prayer_times preserves the timezone and null iqamah of an international adhan-only timetable", async () => {
  const result = await getPrayerTimes({ mosque: "singapore-mosques", date: "2026-12-22" });
  assert.ok(!("error" in result));
  assert.equal(result.date, "2026-12-22");
  assert.equal(result.timezone, "Asia/Singapore");
  assert.equal(result.adhan.fajr, "05:39");
  assert.equal(result.iqamah, null);
});
