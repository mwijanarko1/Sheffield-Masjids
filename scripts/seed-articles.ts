/**
 * Publish the blog posts and how-to guides in src/content/articles to Convex.
 *
 *   bun run seed:articles                  # dev
 *   bun run seed:articles --prod           # production
 *
 * Only articles that differ from what Convex already stores are written.
 *   --dry-run   list what would change and write nothing
 *   --all       write every article, changed or not
 */
import { loadEnvConfig } from "@next/env";
import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { IMAGES, SECTIONS } from "../src/content/articles";
import type { StoredArticle } from "../convex/lib/articleFields";

loadEnvConfig(process.cwd());

const upsert = makeFunctionReference<"mutation", { adminSecret: string; articles: StoredArticle[] }, null>("articles:upsert");
const list = makeFunctionReference<"query", { section: StoredArticle["section"] }, StoredArticle[]>("articles:list");

/** Key order and Convex's `_id` and `_creationTime` must not count as a change. */
function fingerprint(article: StoredArticle): string {
  const { _id, _creationTime, ...fields } = article as StoredArticle & { _id?: unknown; _creationTime?: unknown };
  return JSON.stringify(fields, (_key, value) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
      : value,
  );
}

async function main() {
  const isProd = process.argv.includes("--prod");
  const url = (isProd ? process.env.CONVEX_PROD_URL : process.env.NEXT_PUBLIC_CONVEX_URL)?.trim();
  const adminSecret = (
    (isProd
      ? process.env.CONVEX_PROD_ADMIN_SECRET || process.env.PROD_SECRET
      : process.env.CONVEX_DEV_ADMIN_SECRET || process.env.DEV_SECRET) || process.env.ADMIN_SECRET
  )?.trim();
  if (!url || !adminSecret) throw new Error(`Missing the Convex URL or admin secret for ${isProd ? "prod" : "dev"}`);

  const articles = (["blog", "how-to"] as const).flatMap((section) =>
    SECTIONS[section].articles.map(({ body, ...article }, order) => ({
      ...article,
      section,
      order,
      image: IMAGES[article.slug],
      html: renderToStaticMarkup(createElement(Fragment, null, body)),
    })),
  );
  const client = new ConvexHttpClient(url);
  let changed = articles;
  if (!process.argv.includes("--all")) {
    const stored = (await Promise.all((["blog", "how-to"] as const).map((section) => client.query(list, { section })))).flat();
    const known = new Map(stored.map((article) => [`${article.section}/${article.slug}`, fingerprint(article)]));
    changed = articles.filter((article) => known.get(`${article.section}/${article.slug}`) !== fingerprint(article));
  }
  console.log(`${changed.length} of ${articles.length} articles differ on ${url}`);
  for (const { section, slug } of changed) console.log(`  ${section}/${slug}`);
  if (process.argv.includes("--dry-run") || changed.length === 0) return;
  await client.mutation(upsert, { articles: changed, adminSecret });
  console.log("Seeded.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
