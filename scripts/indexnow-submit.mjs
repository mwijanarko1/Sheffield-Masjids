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
 *
 * A submission failure exits non-zero when run standalone. Pass
 * --ignore-failure (as the `deploy` script does) to warn and exit 0 so a
 * failed IndexNow ping can never fail a deploy or a build.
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
  -h, --help           Show this help.`;

function parseArgs(argv) {
  const options = {
    dryRun: false,
    ignoreFailure: false,
    sitemapSource: DEFAULT_SITEMAP_SOURCE,
    limit: null,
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
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map((match) =>
    decodeXmlEntities(match[1]).trim(),
  );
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
  if (!ALIAS_HOSTS.has(url.hostname.toLowerCase())) return null;

  url.protocol = "https:";
  url.host = HOST;
  url.hash = "";
  return url.toString();
}

async function fetchText(source) {
  if (/^https?:\/\//i.test(source)) {
    const response = await fetch(source, {
      headers: {
        accept: "application/xml, text/xml, */*",
        "user-agent": "masjidly-indexnow-submit/1.0",
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch sitemap ${source}: HTTP ${response.status}.`);
    }
    return response.text();
  }

  const filePath = source.startsWith("file://") ? fileURLToPath(source) : source;
  return readFile(filePath, "utf8").catch(() => {
    throw new Error(`Failed to read sitemap file ${filePath}.`);
  });
}

/** Load every <loc> from the sitemap, following one level of sitemap index. */
async function loadSitemapLocs(source, stats) {
  const xml = await fetchText(source);
  const locs = extractLocs(xml);

  if (!/<sitemapindex[\s>]/i.test(xml)) return locs;

  const childUrls = locs
    .map((loc) => normalizeToCanonicalHost(loc))
    .filter(Boolean);
  const collected = [];
  for (const childUrl of childUrls) {
    const childXml = await fetchText(childUrl);
    if (/<sitemapindex[\s>]/i.test(childXml)) {
      stats.skippedNestedIndexes += 1;
      console.warn(`[indexnow] WARNING: skipping nested sitemap index ${childUrl}.`);
      continue;
    }
    collected.push(...extractLocs(childXml));
  }
  return collected;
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
  const { key, keyLocation } = await resolveKey();

  const stats = { skippedNestedIndexes: 0, dropped: 0, rewritten: 0 };
  const rawLocs = await loadSitemapLocs(options.sitemapSource, stats);

  const seen = new Set();
  const urls = [];
  for (const rawLoc of rawLocs) {
    const normalized = normalizeToCanonicalHost(rawLoc);
    if (normalized === null) {
      stats.dropped += 1;
      continue;
    }
    if (normalized !== rawLoc.trim()) stats.rewritten += 1;
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    urls.push(normalized);
  }

  const duplicatesRemoved = rawLocs.length - stats.dropped - urls.length;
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
    sitemapUrls: rawLocs.length,
    keptUrls: limited.length,
    droppedUrls: stats.dropped,
    rewrittenUrls: stats.rewritten,
    duplicatesRemoved,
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

  console.log(
    `[indexnow] submitting ${limited.length} URLs from ${options.sitemapSource} ` +
      `in ${batches.length} batch(es) to ${INDEXNOW_ENDPOINT} (host: ${HOST}).`,
  );
  for (const [index, urlList] of batches.entries()) {
    const status = await postBatch({ host: HOST, key, keyLocation, urlList });
    console.log(
      `[indexnow] batch ${index + 1}/${batches.length}: ${urlList.length} URLs accepted (HTTP ${status}).`,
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
