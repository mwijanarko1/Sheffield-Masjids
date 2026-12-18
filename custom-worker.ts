/**
 * Worker entry. Answers repeat page requests from the Cache API, so they never
 * load the Next.js server: rendering costs far more CPU than a cache hit.
 */
import { getBotType, HTML_LIMITED_BOT_UA_RE } from "next/dist/shared/lib/router/utils/is-bot";
import { isLegalPagePath } from "./src/lib/legal-page-path";
// @ts-ignore written by `opennextjs-cloudflare build`
import openNext from "./.open-next/worker.js";

/** How long a newly published time or post can take to show. */
const TTL_SECONDS = 300;
const BROWSER_CACHE_CONTROL = "x-page-cache-control";
/** Written by src/components/SkipPageCache.tsx. */
const SKIP_MARKER = 'data-page-cache="skip"';
/** The routes that render it. Other pages stream straight into the cache. */
const MAY_SKIP = /^\/(prayer-times|mosques\/[^/]+)?$/;

type Env = { CF_VERSION_METADATA?: { id: string } };
type Context = { waitUntil(promise: Promise<unknown>): void };

// Workers adds `default`, which the DOM typings lack.
declare const caches: CacheStorage & { default: Cache };

// Pages print "today", so an entry must not outlive the day in Britain.
const londonDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" });

/** Null when the request must always reach the app. */
function cacheKey(request: Request, env: Env): Request | null {
  const { headers } = request;
  const userAgent = headers.get("user-agent") ?? "";
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.pathname.startsWith("/api/") ||
    url.pathname === "/mcp" ||
    headers.has("rsc") ||
    headers.has("authorization") ||
    headers.has("range") ||
    headers.get("accept")?.includes("text/markdown")
  ) {
    return null;
  }
  const variant = [
    // A deploy must not serve HTML that points at the previous build's assets.
    env.CF_VERSION_METADATA?.id ?? "",
    londonDate.format(new Date()),
    // Next.js holds metadata in <head> for some crawlers and streams it for browsers.
    // Two separate checks in Next.js, and one crawler can match both.
    getBotType(userAgent) ?? "",
    String(HTML_LIMITED_BOT_UA_RE.test(userAgent)),
    url.pathname + url.search,
  ];
  // Kept out of the query string, where a caller's parameters could overwrite it.
  return new Request(new URL(`/__page-cache/${variant.map(encodeURIComponent).join("/")}`, url.origin));
}

function isCacheable(response: Response) {
  const type = response.headers.get("content-type") ?? "";
  return (
    response.status === 200 &&
    /^(text\/html|application\/xml)\b/.test(type) &&
    !response.headers.has("set-cookie")
  );
}

async function store(cache: Cache, key: Request, entry: Response, pathname: string) {
  if (!MAY_SKIP.test(pathname)) return cache.put(key, entry);
  // Read whole: whether to keep a page is only known once all of it has rendered.
  const body = await entry.arrayBuffer();
  // Searched as bytes, because decoding and re-encoding a large page costs CPU.
  if (!Buffer.from(body).includes(SKIP_MARKER)) await cache.put(key, new Response(body, entry));
}

async function serve(request: Request, env: Env, ctx: Context): Promise<Response> {
  const key = cacheKey(request, env);
  if (!key) return openNext.fetch(request, env, ctx);

  const cache = caches.default;
  // A broken cache must cost a render, never the page.
  const stored = await cache.match(key).catch(() => undefined);
  if (stored) {
    const hit = new Response(stored.body, stored);
    const browserCacheControl = hit.headers.get(BROWSER_CACHE_CONTROL);
    if (browserCacheControl) hit.headers.set("cache-control", browserCacheControl);
    else hit.headers.delete("cache-control");
    hit.headers.delete(BROWSER_CACHE_CONTROL);
    hit.headers.set("x-page-cache", "HIT");
    return hit;
  }

  const rendered: Response = await openNext.fetch(request, env, ctx);
  if (!isCacheable(rendered)) return rendered;

  const response = new Response(rendered.body, rendered);
  const copy = response.clone();
  const entry = new Response(copy.body, copy);
  entry.headers.set(BROWSER_CACHE_CONTROL, entry.headers.get("cache-control") ?? "");
  entry.headers.set("cache-control", `public, max-age=${TTL_SECONDS}`);
  ctx.waitUntil(
    store(cache, key, entry, new URL(request.url).pathname).catch((error: Error) => console.warn("Page cache write failed:", error)),
  );
  response.headers.set("x-page-cache", "MISS");
  return response;
}

const worker = {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    const result = await serve(request, env, ctx);
    if (!isLegalPagePath(new URL(request.url).pathname)) return result;

    const response = new Response(result.body, result);
    response.headers.delete("x-nextjs-cache");
    response.headers.delete("x-powered-by");
    if (response.headers.get("content-type")?.startsWith("text/html")) {
      response.headers.delete("x-nextjs-prerender");
      response.headers.delete("x-nextjs-stale-time");
    }
    return response;
  },
};

export default worker;
