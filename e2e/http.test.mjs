import assert from 'node:assert/strict';
import test from 'node:test';
import { jsonResponse, localStack, readSecret } from './local-stack.mjs';
import { connectMcp, postMcpBody, protocolVersion, toolValue } from './mcp-client.mjs';
import {
  cityCalendar, creweMosque, friday, historicalMosque, missingMosque, partialMosque, readyMosque, saturday, seedFixtures,
} from './fixtures.mjs';

test('Timetable HTTP and MCP contracts with local Convex', { timeout: 420_000 }, async (t) => {
  const stack = await localStack();
  t.after(() => stack.close());
  console.log('Starting anonymous local Convex');
  const backend = await stack.startBackend();
  await stack.configureBackend();
  await seedFixtures(stack.convex);
  const initialRevision = await stack.convex.query('prayerTimes:getDataRevision', { readSecret });
  console.log('Starting Next with local fixture data');
  const app = await stack.startApp();

  const mcpUrl = `${app.origin}/mcp`;
  const publicMcp = await connectMcp(mcpUrl);
  const times = (mosque, date) => toolValue(publicMcp, 'get_prayer_times', { mosque, date });
  const prayerTimesRequest = (mosque, date, headers) => {
    const url = new URL('/api/prayer-times', app.origin);
    url.search = new URLSearchParams({ mosque, date });
    return fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(30_000) });
  };

  await t.test('public MCP exposes the two read-only tools', async () => {
    const { tools } = await publicMcp.list();
    assert.deepEqual(tools.map(({ name }) => name).sort(), ['get_prayer_times', 'search_mosques']);
    for (const tool of tools) assert.equal(tool.annotations?.readOnlyHint, true);
  });

  await t.test('public MCP rejects incomplete JSON before querying Convex', async () => {
    const before = stack.getQueryCount();
    const response = await postMcpBody(mcpUrl, '{', { 'mcp-protocol-version': protocolVersion });
    const { error } = await jsonResponse(response, 400);
    assert.equal(error.code, -32700);
    assert.equal(stack.getQueryCount(), before);
  });

  await t.test('public MCP refuses a date available only from previous-year fallback', async () => {
    const result = await publicMcp.call('get_prayer_times', { mosque: historicalMosque, date: '2027-01-06' });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /not available.*2027-01-06/i);
    assert.equal(result.structuredContent, undefined);
    assert.equal((await times(historicalMosque, '2026-01-06')).adhan.fajr, '06:09');
  });

  await t.test('public prayer times can serve the previous-year timetable', async () => {
    const result = await jsonResponse(await prayerTimesRequest(historicalMosque, '2027-01-06'), 200);
    assert.equal(result.date, '2027-01-06');
    assert.equal(result.source, 'convex');
    assert.equal(result.adhan.fajr, '06:09');
  });

  await t.test('public MCP returns candidates for ambiguous names', async () => {
    const result = await publicMcp.call('get_prayer_times', { mosque: 'Masjid Umar', date: friday });
    assert.equal(result.isError, true);
    const { candidates } = JSON.parse(result.content[0].text);
    assert.deepEqual(candidates.map(({ slug, city }) => [slug, city]).sort(), [
      ['masjid-umar', 'Dewsbury'], ['masjid-umar-cardiff', 'Cardiff'],
      ['masjid-umar-leicester', 'Leicester'], ['masjid-umar-nottingham', 'Nottingham'],
    ]);
  });

  await t.test('public MCP separates adhan and iqamah, with both Friday sittings and the mosque website', async () => {
    const december = await times(readyMosque, '2026-12-31');
    assert.equal(december.adhan.fajr, '06:11');
    const first = await times(readyMosque, friday);
    assert.equal(first.date, friday);
    assert.equal(first.timezone, 'Europe/London');
    assert.equal(first.mosque.website, 'https://manchestercentralmosque.org');
    assert.equal(first.adhan.fajr, '06:12');
    assert.equal(first.iqamah.fajr, '07:02');
    assert.equal(first.iqamah.maghrib, first.adhan.maghrib);
    assert.equal(first.iqamah.jummah, '13:15 & 15:30');
    const second = await times(readyMosque, saturday);
    assert.equal(second.iqamah.jummah, null);
    assert.equal(second.jummah, undefined);
  });

  await t.test('public MCP uses the Ramadan calendar covering each requested date', async () => {
    for (const [date, fajr] of [['2027-02-08', '06:01'], ['2027-02-09', '06:02'], ['2027-03-01', '05:58']]) {
      const result = await times(readyMosque, date);
      assert.equal(result.date, date);
      assert.equal(result.adhan.fajr, fajr, date);
    }
  });

  await t.test('public MCP search reports truncation, total matches and websites', async () => {
    const search = (args) => toolValue(publicMcp, 'search_mosques', { query: 'Manchester', city: 'manchester', country: 'GB', ...args });
    const head = await search({ limit: 1 });
    const tail = await search({ limit: 50, offset: 1 });
    assert.equal(head.returnedCount, 1);
    assert.equal(head.hasMore, true);
    assert.equal(tail.hasMore, false);
    assert.equal(tail.returnedCount, tail.mosques.length);
    assert.equal(head.totalMatches, 1 + tail.mosques.length);
    assert.equal(tail.totalMatches, head.totalMatches);
    const matches = [...head.mosques, ...tail.mosques];
    assert.equal(new Set(matches.map(({ slug }) => slug)).size, head.totalMatches);
    assert.equal(matches.find(({ slug }) => slug === readyMosque)?.website, 'https://manchestercentralmosque.org');
  });

  await t.test('public MCP returns null iqamah for a city and the dated Crewe beginning-times sheet', async () => {
    const city = await times(cityCalendar, friday);
    assert.equal(city.timezone, 'Asia/Singapore');
    assert.equal(city.adhan.fajr, '06:12');
    assert.equal(city.iqamah, null);
    for (const date of [friday, '2027-01-08']) {
      const crewe = await times(creweMosque, date);
      assert.equal(crewe.date, date);
      assert.match(crewe.adhan.fajr, /^06:/);
      assert.equal(crewe.iqamah, null);
      assert.equal(crewe.jummah, undefined);
    }
  });

  await t.test('public prayer times distinguishes partial and missing dates', async () => {
    const fridayTimes = await jsonResponse(await prayerTimesRequest(partialMosque, friday), 200);
    assert.equal(fridayTimes.iqamah.maghrib, 'After sunset');
    assert.equal(fridayTimes.iqamah.isha, '-');
    const saturdayTimes = await jsonResponse(await prayerTimesRequest(partialMosque, saturday), 200);
    assert.equal(saturdayTimes.adhan.fajr, '06:14');
    assert.equal(saturdayTimes.iqamah, null);
    for (const [mosque, date] of [[partialMosque, '2027-01-03'], [missingMosque, friday]]) {
      const { error } = await jsonResponse(await prayerTimesRequest(mosque, date), 404);
      assert.equal(error, `Prayer times are not available for ${mosque} on ${date}.`);
    }
    const afterGap = await jsonResponse(await prayerTimesRequest(partialMosque, '2027-01-04'), 200);
    assert.equal(afterGap.adhan.fajr, '06:12');
  });

  await t.test('public prayer times rejects malformed and impossible dates before querying Convex', async () => {
    const before = stack.getQueryCount();
    for (const date of ['2027-2-8', '2027-02-29', '2027-02-30']) {
      const { error } = await jsonResponse(await prayerTimesRequest(readyMosque, date), 400);
      assert.match(error, /valid YYYY-MM-DD/i);
      assert.equal(stack.getQueryCount(), before);
    }
  });

  await t.test('shared limiter outage keeps public prayer times readable and locally rate-limited', async () => {
    const request = () => prayerTimesRequest(readyMosque, friday, { 'x-forwarded-for': '127.0.0.3' });
    stack.setMutationsUnavailable(true);
    try {
      for (let attempt = 1; attempt <= 60; attempt++) {
        const response = await request();
        const result = await jsonResponse(response, 200, `Prayer times request ${attempt}`);
        assert.equal(result.source, 'convex');
        assert.equal(result.adhan.fajr, '06:12');
        assert.equal(response.headers.get('ratelimit-limit'), '60');
        assert.equal(response.headers.get('ratelimit-remaining'), String(60 - attempt));
      }
      const refusal = await request();
      const { error } = await jsonResponse(refusal, 429);
      assert.match(error, /rate limit exceeded/i);
      assert.equal(refusal.headers.get('ratelimit-remaining'), '0');
      assert.ok(Number(refusal.headers.get('retry-after')) > 0);
    } finally {
      stack.setMutationsUnavailable(false);
    }
  });

  await t.test('public prayer times serves the published fallback during a backend outage and recovers', async () => {
    const request = () => prayerTimesRequest(readyMosque, friday);
    await backend.stop();
    const response = await request();
    const fallback = await jsonResponse(response, 200);
    assert.equal(response.headers.get('x-data-source'), 'static-fallback');
    assert.equal(fallback.source, 'published-static-data');
    assert.equal(fallback.adhan.fajr, '06:15');

    await stack.startBackend();
    const recovered = await request();
    const result = await jsonResponse(recovered, 200);
    assert.equal(recovered.headers.get('x-data-source'), 'convex');
    assert.equal(result.source, 'convex');
    assert.equal(result.adhan.fajr, '06:12');
  });

  await t.test('public reads leave the seeded timetable revision untouched', async () => {
    assert.deepEqual(await stack.convex.query('prayerTimes:getDataRevision', { readSecret }), initialRevision);
  });
});
