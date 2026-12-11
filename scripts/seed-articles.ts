/**
 * Publish the blog posts and how-to guides in src/content/articles to Convex.
 *
 *   bun run seed:articles           # dev
 *   bun run seed:articles --prod    # production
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
  console.log(`Seeding ${articles.length} articles to ${url}`);
  await new ConvexHttpClient(url).mutation(upsert, { articles, adminSecret });
  for (const { section, slug } of articles) console.log(`  ${section}/${slug}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
