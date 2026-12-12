#!/usr/bin/env node
/**
 * Submit masjidly.com URLs to IndexNow (https://www.indexnow.org).
 *
 * URLs are taken from the production sitemap (https://masjidly.com/sitemap.xml
 * by default), rewritten/filtered to the canonical https://masjidly.com host,
 * deduplicated, and POSTed to https://api.indexnow.org/indexnow in batches of
 * at most 10,000. The key is read from public/<key>.txt, which Next.js serves
 * at https://masjidly.com/<key>.txt. No secrets are involved: the key file is
 * public by design.
 *
 * Usage:
 *   node scripts/indexnow-submit.mjs [--dry-run] [--ignore-failure]
 *                                    [--sitemap <url-or-file>] [--limit <n>]
 *                                    [--changed-within-days <n>]
 *                                    [--sitemap-env <VAR>]
 *
 * Routine deploys use --sitemap-env INDEXNOW_SITEMAP: only when the caller
 * supplies a sitemap of changed URLs via that environment variable does the
 * deploy ping IndexNow; otherwise it skips the submission entirely. Running
 * the script standalone (bun run indexnow) submits the full production
 * sitemap explicitly.
 *
 * A submission failure exits non-zero when run standalone. Pass
 * --ignore-failure (as the `deploy` script does) to warn and exit 0 so a
 * failed IndexNow ping can never fail a deploy or a build. Before posting,
 * the script verifies the key file is reachable at its keyLocation; if it is
 * not (e.g. a first deploy still propagating) the submission is skipped.
 * --changed-within-days restricts a run to sitemap entries whose <lastmod>
 * is within the window; entries without <lastmod> are then excluded, so it
 * is an opt-in filter for manual runs, not the deploy default (most
 * masjidly.com sitemap entries carry no <lastmod>).
 */

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "masjidly.com";
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const DEFAULT_SITEMAP_SOURCE = `https://${HOST}/sitemap.xml`;
const BATCH_SIZE = 10_000;
const FETCH_TIMEOUT_MS = 30_000;
const KEY_FILE_RE = /^([a-f0-9]{32})\.txt$/;

// Hosts whose URLs are rewritten onto the canonical host. sheffieldmasjids.com
// redirects to masjidly.com, so its URLs are never submitted as-is. Any other
// host (including web.masjidly.com) is dropped, not rewritten.
const ALIAS_HOSTS = new Set([
  HOST,
  `www.${HOST}`,
  "sheffieldmasjids.com",
  "www.sheffieldmasjids.com",
]);

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(SCRIPT_DIR, "..", "public");

const USAGE = `Usage: node scripts/indexnow-submit.mjs [options]

Options:
  --dry-run            Print what would be sent without sending anything.
  --ignore-failure     Warn and exit 0 on failure instead of exiting non-zero.
  --sitemap <source>   Sitemap URL or local file (default: ${DEFAULT_SITEMAP_SOURCE}).
  --limit <n>          Submit at most n URLs (after filtering and dedupe).
  --changed-within-days <n>
                       Only submit entries whose <lastmod> is within n days
                       (entries without <lastmod> are excluded).
  --sitemap-env <VAR>  Use $VAR as the sitemap source; skip (exit 0) when unset.
  -h, --help           Show this help.`;

function parseArgs(argv) {
  const options = {
    dryRun: false,
    ignoreFailure: false,
    sitemapSource: DEFAULT_SITEMAP_SOURCE,
    limit: null,
    changedWithinDays: null,
    sitemapEnv: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const [flag, inlineValue] = arg.startsWith("--") && arg.includes("=")
      ? arg.split(/=(.*)/s).slice(0, 2)
      : [arg, undefined];
    const value = () => {
      if (inlineValue !== undefined) return inlineValue;
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) {
        throw new Error(`Missing value for ${flag}.`);
      }
      i += 1;
      return next;
    };

    switch (flag) {
      case "--dry-run":
        options.dryRun = true;
        break;
      case "--ignore-failure":
      case "--no-fail":
        options.ignoreFailure = true;
        break;
      case "--sitemap":
      case "--sitemap-url":
        options.sitemapSource = value();
        break;
      case "--limit": {
        const parsed = Number(value());
        if (!Number.isInteger(parsed) || parsed <= 0) {
          throw new Error("--limit must be a positive integer.");
        }
        options.limit = parsed;
        break;
      }
      case "--changed-within-days": {
        const parsed = Number(value());
        if (!Number.isInteger(parsed) || parsed <= 0) {
          throw new Error("--changed-within-days must be a positive integer.");
        }
        options.changedWithinDays = parsed;
        break;
      }
      case "--sitemap-env":
        options.sitemapEnv = value();
        break;
      case "-h":
      case "--help":
        console.log(USAGE);
        process.exit(0);
        break;
      default:
        throw new Error(`Unknown argument: ${arg}\n\n${USAGE}`);
    }
  }

  return options;
}

/** Find the single public/<32-hex>.txt key file and verify its contents. */
async function resolveKey() {
  const entries = await readdir(PUBLIC_DIR).catch(() => {
    throw new Error(`Cannot read ${PUBLIC_DIR}; expected a public/<key>.txt file.`);
  });
  const matches = entries
    .map((name) => KEY_FILE_RE.exec(name))
    .filter(Boolean)
    .map((match) => match[1]);

  if (matches.length === 0) {
    throw new Error(
      `No IndexNow key file found in public/ (expected public/<32 hex chars>.txt).`,
    );
  }
  if (matches.length > 1) {
    throw new Error(
      `Multiple IndexNow key files in public/ (${matches.join(", ")}); keep exactly one.`,
    );
  }

  const key = matches[0];
  const content = (await readFile(path.join(PUBLIC_DIR, `${key}.txt`), "utf8")).trim();
  if (content !== key) {
    throw new Error(
      `public/${key}.txt must contain exactly the key "${key}" (filename and content must match).`,
    );
  }

  return { key, keyLocation: `https://${HOST}/${key}.txt` };
}

function decodeXmlEntities(text) {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) =>
      String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function cleanXmlText(rawText) {
  const trimmed = rawText.trim();
  const cdata = /^<!\[CDATA\[([\s\S]*?)\]\]>$/.exec(trimmed);
  // CDATA content is literal text: entities inside it must not be decoded.
  return cdata ? cdata[1].trim() : decodeXmlEntities(trimmed).trim();
}

function stripXmlComments(xml) {
  return xml.replace(/<!--[\s\S]*?-->/g, "");
}

/**
 * Parse sitemap entries ({ loc, lastmod }) from XML text. Node's standard
 * library has no XML parser, so this stays a strict regex parse over
 * comment-stripped XML: <!-- ... --> comments never contribute entries and
 * the document must actually look like a sitemap (<urlset>/<sitemapindex>).
 */
function parseSitemapEntries(xml) {
  const withoutComments = stripXmlComments(xml);
  if (!/<(?:urlset|sitemapindex)[\s>]/i.test(withoutComments)) {
    throw new Error("Sitemap source did not contain a <urlset> or <sitemapindex> element.");
  }

  const blocks = [...withoutComments.matchAll(/<(url|sitemap)>([\s\S]*?)<\/\1>/gi)];
  if (blocks.length === 0) {
    return [...withoutComments.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map((match) => ({
      loc: cleanXmlText(match[1]),
      lastmod: null,
    }));
  }

  return blocks
    .map(([, , block]) => {
      const loc = /<loc>([\s\S]*?)<\/loc>/i.exec(block);
      if (!loc) return null;
      const lastmod = /<lastmod>([\s\S]*?)<\/lastmod>/i.exec(block);
      return {
        loc: cleanXmlText(loc[1]),
        lastmod: lastmod ? cleanXmlText(lastmod[1]) : null,
      };
    })
    .filter(Boolean);
}

/**
 * Rewrite a URL onto https://masjidly.com, or return null to drop it.
 * Only alias hosts are rewritten; everything else is dropped.
 */
function normalizeToCanonicalHost(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  // Credentials in a sitemap URL are never legitimate; drop the URL outright.
  if (url.username !== "" || url.password !== "") return null;
  if (!ALIAS_HOSTS.has(url.hostname.toLowerCase())) return null;

  url.protocol = "https:";
  url.host = HOST;
  // Setting host keeps any existing port, so clear it explicitly: only the
  // canonical https origin (default port) is ever submitted or fetched.
  url.port = "";
  url.hash = "";
  return url.toString();
}

const MAX_REDIRECTS = 5;

/**
 * Fetch a sitemap over HTTP, following redirects manually and checking every
 * hop BEFORE following it: a redirect to any origin other than the requested
 * one (https://masjidly.com by default) is refused without being fetched, so
 * an off-origin hop can never be reached even transiently.
 */
async function fetchText(source) {
  if (/^https?:\/\//i.test(source)) {
    const requestedOrigin = new URL(source).origin;
    let currentUrl = source;

    for (let redirectCount = 0; ; redirectCount += 1) {
      const response = await fetch(currentUrl, {
        headers: {
          accept: "application/xml, text/xml, */*",
          "user-agent": "masjidly-indexnow-submit/1.0",
        },
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          throw new Error(`Failed to fetch sitemap ${source}: HTTP ${response.status} without a Location header.`);
        }
        if (redirectCount >= MAX_REDIRECTS) {
          throw new Error(`Failed to fetch sitemap ${source}: too many redirects (max ${MAX_REDIRECTS}).`);
        }
        const nextUrl = new URL(location, currentUrl);
        if (nextUrl.origin !== requestedOrigin) {
          throw new Error(
            `Refusing sitemap redirect from ${requestedOrigin} to ${nextUrl.origin} (${source}).`,
          );
        }
        currentUrl = nextUrl.toString();
        continue;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch sitemap ${source}: HTTP ${response.status}.`);
      }
      return response.text();
    }
  }

  const filePath = source.startsWith("file://") ? fileURLToPath(source) : source;
  return readFile(filePath, "utf8").catch(() => {
    throw new Error(`Failed to read sitemap file ${filePath}.`);
  });
}

/**
 * Load every sitemap entry, following one level of sitemap index. Child
 * sitemap URLs are normalized onto the canonical host before fetching, so
 * index entries pointing at alias hosts are fetched from masjidly.com.
 */
async function loadSitemapEntries(source, stats) {
  const xml = await fetchText(source);
  const entries = parseSitemapEntries(xml);

  // Root detection uses the same comment-stripped input as the parser, so a
  // commented-out <sitemapindex> can never trigger child fetches.
  if (!/<sitemapindex[\s>]/i.test(stripXmlComments(xml))) return entries;

  const childUrls = entries
    .map((entry) => normalizeToCanonicalHost(entry.loc))
    .filter(Boolean);
  const collected = [];
  for (const childUrl of childUrls) {
    const childXml = await fetchText(childUrl);
    if (/<sitemapindex[\s>]/i.test(stripXmlComments(childXml))) {
      stats.skippedNestedIndexes += 1;
      console.warn(`[indexnow] WARNING: skipping nested sitemap index ${childUrl}.`);
      continue;
    }
    collected.push(...parseSitemapEntries(childXml));
  }
  return collected;
}

/**
 * Verify the key file is live at keyLocation before submitting anything.
 * Requires a direct 200 at the exact keyLocation: redirects (even same-host)
 * are not followed, so a misrouted host can never pass by redirecting to a
 * body that merely looks like the key.
 */
async function verifyKeyReachable(keyLocation, key) {
  const response = await fetch(keyLocation, {
    headers: { "user-agent": "masjidly-indexnow-submit/1.0" },
    redirect: "manual",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (response.status !== 200) {
    throw new Error(
      `IndexNow key file is not directly reachable at ${keyLocation} (HTTP ${response.status}, expected 200). ` +
        "Deploy first so the key file is live, then re-run the submission.",
    );
  }
  const body = (await response.text()).trim();
  if (body !== key) {
    throw new Error(
      `IndexNow key file at ${keyLocation} does not contain the expected key.`,
    );
  }
}

function chunk(items, size) {
  const batches = [];
  for (let i = 0; i < items.length; i += size) batches.push(items.slice(i, i + size));
  return batches;
}

async function postBatch(payload) {
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json; charset=utf-8",
      "user-agent": "masjidly-indexnow-submit/1.0",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) {
    const body = (await response.text().catch(() => "")).slice(0, 500);
    throw new Error(
      `IndexNow rejected a batch of ${payload.urlList.length} URLs with HTTP ${response.status}${body ? `: ${body}` : ""}.`,
    );
  }
  return response.status;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  // Deploy mode: submit only a caller-supplied changed-URLs sitemap. With no
  // sitemap supplied there is nothing new to announce, so skip quietly
  // instead of resubmitting the whole site on every deploy.
  if (options.sitemapEnv !== null) {
    const supplied = process.env[options.sitemapEnv]?.trim();
    if (!supplied) {
      console.log(
        `[indexnow] ${options.sitemapEnv} is not set; skipping IndexNow submission. ` +
          `Set ${options.sitemapEnv} to a changed-URLs sitemap (file or URL) to ping on deploy, ` +
          "or run `bun run indexnow` for a full-sitemap submission.",
      );
      return;
    }
    options.sitemapSource = supplied;
  }

  const { key, keyLocation } = await resolveKey();

  const stats = { skippedNestedIndexes: 0, dropped: 0, rewritten: 0, lastmodFilteredOut: 0 };
  const rawEntries = await loadSitemapEntries(options.sitemapSource, stats);

  // Optional change-set filter: keep only entries with a <lastmod> inside the
  // window. Entries without <lastmod> cannot be proven changed, so they are
  // excluded when this flag is set (it is not the deploy default).
  let entries = rawEntries;
  if (options.changedWithinDays !== null) {
    const now = Date.now();
    const cutoff = now - options.changedWithinDays * 24 * 60 * 60 * 1000;
    // Upper bound (with a day of clock-skew tolerance) so future-dated
    // entries cannot pass as "recently changed".
    const latest = now + 24 * 60 * 60 * 1000;
    entries = rawEntries.filter((entry) => {
      const modified = entry.lastmod ? Date.parse(entry.lastmod) : Number.NaN;
      return Number.isFinite(modified) && modified >= cutoff && modified <= latest;
    });
    stats.lastmodFilteredOut = rawEntries.length - entries.length;
  }

  const seen = new Set();
  const urls = [];
  for (const entry of entries) {
    const normalized = normalizeToCanonicalHost(entry.loc);
    if (normalized === null) {
      stats.dropped += 1;
      continue;
    }
    if (normalized !== entry.loc.trim()) stats.rewritten += 1;
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    urls.push(normalized);
  }

  const duplicatesRemoved = entries.length - stats.dropped - urls.length;
  const limited = options.limit === null ? urls : urls.slice(0, options.limit);
  if (limited.length === 0) {
    throw new Error(
      `No ${HOST} URLs found in sitemap source ${options.sitemapSource}; nothing to submit.`,
    );
  }

  const batches = chunk(limited, BATCH_SIZE);
  const summary = {
    endpoint: INDEXNOW_ENDPOINT,
    host: HOST,
    key,
    keyLocation,
    sitemapSource: options.sitemapSource,
    sitemapUrls: rawEntries.length,
    keptUrls: limited.length,
    droppedUrls: stats.dropped,
    rewrittenUrls: stats.rewritten,
    duplicatesRemoved,
    lastmodFilteredOut: stats.lastmodFilteredOut,
    changedWithinDays: options.changedWithinDays,
    batches: batches.length,
  };

  if (options.dryRun) {
    console.log("[indexnow] dry-run: nothing will be sent.");
    console.log(JSON.stringify(summary, null, 2));
    batches.forEach((urlList, index) => {
      const payload = { host: HOST, key, keyLocation, urlList };
      console.log(`[indexnow] batch ${index + 1}/${batches.length} payload:`);
      console.log(JSON.stringify(payload, null, 2));
    });
    return;
  }

  await verifyKeyReachable(keyLocation, key);
  console.log(`[indexnow] key file verified live at ${keyLocation}.`);

  console.log(
    `[indexnow] submitting ${limited.length} URLs from ${options.sitemapSource} ` +
      `in ${batches.length} batch(es) to ${INDEXNOW_ENDPOINT} (host: ${HOST}).`,
  );
  for (const [index, urlList] of batches.entries()) {
    const status = await postBatch({ host: HOST, key, keyLocation, urlList });
    const detail = status === 202
      ? "accepted, pending key validation"
      : "accepted";
    console.log(
      `[indexnow] batch ${index + 1}/${batches.length}: ${urlList.length} URLs ${detail} (HTTP ${status}).`,
    );
  }
}

main().catch((error) => {
  const ignoreFailure = process.argv.includes("--ignore-failure")
    || process.argv.includes("--no-fail");
  console.error(`[indexnow] WARNING: submission failed: ${error.message}`);
  if (!ignoreFailure) {
    process.exitCode = 1;
  } else {
    console.error("[indexnow] continuing because --ignore-failure was passed.");
  }
});
