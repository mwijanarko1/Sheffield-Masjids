// HTTP E2E for a Cloudflare Worker preview or deployment. No app imports.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

const base = new URL(process.env.BASE_URL || 'http://localhost:8787');
assert.ok(['http:', 'https:'].includes(base.protocol) && !base.username && !base.password,
  'BASE_URL must be an HTTP(S) URL without credentials');

const nonce = randomUUID();
const html = 'text/html';
const cacheRetryWindowMs = 2_000;
const cacheRetryIntervalMs = 200;
const mosqueSlug = 'madina-masjid-sheffield';
const browser = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const securityHeaders = [
  'content-security-policy',
  'permissions-policy',
  'referrer-policy',
  'strict-transport-security',
  'x-content-type-options',
  'x-frame-options',
];
const cacheErrors = [];

function fresh(path) {
  const url = new URL(path, base);
  url.searchParams.set('__page_cache_e2e', nonce);
  return url;
}

async function request(url, accept = html, method = 'GET', headers = {}) {
  const response = await fetch(url, {
    method,
    headers: { Accept: accept, 'user-agent': browser, ...headers },
    redirect: 'manual',
    signal: AbortSignal.timeout(30_000),
  });
  const label = new URL(url, base);
  label.searchParams.delete('__page_cache_e2e');
  return {
    label: `${method} ${label.pathname}${label.search} (Accept: ${accept}${headers.rsc ? ', RSC: 1' : ''}${headers['user-agent'] ? `, UA: ${headers['user-agent']}` : ''})`,
    status: response.status,
    contentType: response.headers.get('content-type'),
    cacheControl: response.headers.get('cache-control'),
    security: Object.fromEntries(securityHeaders.map((name) => [name, response.headers.get(name)])),
    pageCache: response.headers.get('x-page-cache'),
    location: response.headers.get('location'),
    body: await response.text(),
  };
}

function expectResponse(result, status, contentType) {
  assert.ok(result.status === status,
    `${result.label}: expected HTTP ${status}, got ${result.status}, Content-Type: ${result.contentType}`);
  if (contentType) {
    assert.equal(result.contentType?.split(';')[0], contentType, `${result.label}: Content-Type`);
  }
}

function expectCache(result, header) {
  if (result.pageCache !== header) {
    cacheErrors.push(`${result.label}: expected x-page-cache ${header ?? 'absent'}, got ${result.pageCache ?? 'absent'}`);
  }
}

function expectSameHit(hit, original) {
  expectCache(hit, 'HIT');
  if (hit.pageCache !== 'HIT') return;
  assert.ok(hit.body === original.body, `${hit.label}: cached body differs from the original response`);
  assert.equal(hit.cacheControl, original.cacheControl, `${hit.label}: cache HIT changed Cache-Control`);
  assert.deepEqual(hit.security, original.security, `${hit.label}: cache HIT changed security headers`);
}

async function* cacheProbes(url, contentType = html, headers = {}) {
  const deadline = performance.now() + cacheRetryWindowMs;
  for (;;) {
    const finalProbe = performance.now() >= deadline;
    yield await request(url, contentType, 'GET', headers);
    if (finalProbe) return;
    await delay(Math.max(0, Math.min(cacheRetryIntervalMs, deadline - performance.now())));
  }
}

async function cached(url, contentType = html, headers = {}) {
  const miss = await request(url, contentType, 'GET', headers);
  expectResponse(miss, 200, contentType);
  expectCache(miss, 'MISS');
  let hit;
  for await (const probe of cacheProbes(url, contentType, headers)) {
    expectResponse(probe, 200, contentType);
    hit = probe;
    if (hit.pageCache === 'HIT') break;
  }
  expectSameHit(hit, miss);
  return hit;
}

function hasStaticPrayerTimes(result, slug) {
  return result.body.includes(`id="mosque-prayer-times-static-${slug}"`);
}

function expectSkip(result) {
  assert.ok(result.body.includes('data-page-cache="skip"'), `${result.label}: missing page cache skip marker`);
  assert.notEqual(result.pageCache, 'HIT', `${result.label}: degraded page was a cache HIT`);
}

async function checkMissingPrayerTimes() {
  // These mosques publish partial years with different gaps. Check the rendered HTML
  // so a filled-in month cannot make this check pass without exercising the fallback.
  for (const slug of ['faizan-e-madinah-derby', 'al-falah-mosque', 'british-muslim-heritage-centre']) {
    const url = fresh(`/mosques/${slug}`);
    const first = await request(url);
    expectResponse(first, 200, html);
    if (hasStaticPrayerTimes(first, slug)) continue;

    expectSkip(first);
    for await (const probe of cacheProbes(url)) {
      expectResponse(probe, 200, html);
      assert.ok(!hasStaticPrayerTimes(probe, slug), `${probe.label}: fixture now renders today's static prayer times`);
      expectSkip(probe);
    }
    return slug;
  }
  assert.fail("no fixture mosque renders without today's static prayer times");
}

try {
  const homeUrl = fresh('/');
  const home = await cached(homeUrl);
  await cached(homeUrl, html, { 'user-agent': 'Twitterbot/1.0' });
  const googlebot = { 'user-agent': 'Googlebot/2.1' };
  const googlebotHome = await cached(homeUrl, html, googlebot);
  // The synthetic UA matches both Next.js bot checks, but still has DOM bot type.
  await cached(homeUrl, html, { 'user-agent': 'Googlebot/2.1 Twitterbot/1.0' });
  const googlebotAfterMixedUA = await request(homeUrl, html, 'GET', googlebot);
  expectResponse(googlebotAfterMixedUA, 200, html);
  expectSameHit(googlebotAfterMixedUA, googlebotHome);

  const markdown = await request(homeUrl, 'text/markdown');
  expectResponse(markdown, 200, 'text/markdown');
  expectCache(markdown, null);
  assert.ok(markdown.body.startsWith('# Sheffield Masjids\n'), 'missing home Markdown heading');

  // Next.js may redirect an RSC request without its router-generated hash.
  const rscHeaders = { rsc: '1' };
  let rsc = await request(homeUrl, html, 'GET', rscHeaders);
  if (rsc.status === 307) {
    expectCache(rsc, null);
    assert.ok(rsc.location, `${rsc.label}: missing RSC redirect location`);
    const target = new URL(rsc.location, homeUrl);
    const original = new URL(target);
    assert.ok(original.searchParams.has('_rsc'), `${rsc.label}: redirect did not add _rsc`);
    original.searchParams.delete('_rsc');
    assert.equal(original.href, homeUrl.href, `${rsc.label}: RSC redirect changed the original URL`);
    rsc = await request(target, html, 'GET', rscHeaders);
  }
  expectResponse(rsc, 200, 'text/x-component');
  expectCache(rsc, null);

  const head = await request(homeUrl, html, 'HEAD');
  expectResponse(head, 200);
  expectCache(head, null);

  const htmlAfterBypass = await request(homeUrl);
  expectResponse(htmlAfterBypass, 200, html);
  expectSameHit(htmlAfterBypass, home);

  await cached(fresh('/blog'));
  await cached(fresh('/mosques'));
  const sitemap = await cached(fresh('/sitemap.xml'), 'application/xml');
  const paths = [...sitemap.body.matchAll(/<loc>https?:\/\/[^/<\s]+(\/[^<]*)<\/loc>/g)]
    .map((entry) => entry[1]);
  const blog = paths.find((entry) => /^\/blog\/[a-z0-9-]+$/.test(entry));
  const mosque = paths.find((entry) => entry === `/mosques/${mosqueSlug}`);
  assert.ok(blog, 'sitemap has no /blog/<slug> URL');
  assert.ok(mosque, `sitemap has no /mosques/${mosqueSlug} URL`);
  await cached(fresh(blog));
  const prayerPage = await cached(fresh(mosque));
  assert.ok(hasStaticPrayerTimes(prayerPage, mosqueSlug), `${prayerPage.label}: missing today's static prayer times`);
  for (const name of securityHeaders.filter((name) => name !== 'strict-transport-security')) {
    assert.ok(prayerPage.security[name], `${prayerPage.label}: missing ${name}`);
  }

  const api = await request(fresh(`/api/prayer-times?mosque=${mosqueSlug}&date=2026-01-01`), 'application/json');
  expectResponse(api, 200, 'application/json');
  expectCache(api, null);

  const notFound = await request(fresh(`/blog/page-cache-missing-${nonce}`));
  expectResponse(notFound, 404, html);
  expectCache(notFound, null);

  const searchAUrl = fresh('/mosques?q=a');
  // Warm the variants first. The clean URL must still render its own MISS.
  for (const name of ['__version', '__date', '__bot']) {
    const variant = new URL(searchAUrl);
    variant.searchParams.set(name, 'x');
    await cached(variant);
  }
  const searchA = await cached(searchAUrl);
  const searchB = await cached(fresh('/mosques?q=b'));
  for (const [result, value] of [[searchA, 'a'], [searchB, 'b']]) {
    const searchInput = result.body.match(/<input\b[^>]*\bname="q"[^>]*>/)?.[0];
    assert.ok(searchInput?.includes(` value="${value}"`), `${result.label}: wrong search query in the rendered form`);
  }
  assert.ok(searchA.body !== searchB.body, 'different search queries returned the same cached body');

  const degradedMosque = await checkMissingPrayerTimes();

  assert.ok(cacheErrors.length === 0, 'unexpected page cache headers');
  console.log('PASS page cache: HTML, sitemap, crawler and query isolation, response headers, and bypasses');
  console.log(`PASS degraded page: /mosques/${degradedMosque} kept its skip marker and stayed non-HIT for ${cacheRetryWindowMs} ms`);
} catch (error) {
  console.error(`FAIL page cache: ${error.message}`);
  for (const detail of cacheErrors) console.error(`  ${detail}`);
  process.exitCode = 1;
}
