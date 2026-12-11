/**
 * Blog posts and how-to guides.
 *
 * Source of truth: Convex (articles:list). The copy in src/content/articles is
 * what scripts/seed-articles.ts publishes, and is shown when Convex is not
 * configured, has not been seeded or cannot be reached.
 */
import { cache, type ReactNode } from "react";
import { makeFunctionReference } from "convex/server";
import { IMAGES, SECTIONS, type Article, type ArticleImage, type SectionName } from "@/content/articles";
import { getServerConvex } from "@/lib/convex-server";
import type { StoredArticle } from "../../convex/lib/articleFields";

export type PublishedArticle = Omit<Article, "body"> & {
  image?: ArticleImage;
  content: { html: string } | { node: ReactNode };
};

const listArticles = makeFunctionReference<"query", { section: SectionName }, StoredArticle[]>("articles:list");

export const getArticles = cache(async (section: SectionName): Promise<PublishedArticle[]> => {
  try {
    const convex = getServerConvex();
    if (convex) {
      // A hanging backend must not hold the page: give up and show the repository copy.
      const rows = await convex.clientWithSignal(AbortSignal.timeout(3000)).query(listArticles, { section });
      if (rows.length > 0) return rows.map(({ html, ...row }) => ({ ...row, content: { html } }));
    }
  } catch (error) {
    console.warn("Convex articles unavailable, showing the repository copy:", error);
  }
  return SECTIONS[section].articles.map(({ body, ...article }) => ({
    ...article,
    image: IMAGES[article.slug],
    content: { node: body },
  }));
});

export async function getArticle(section: SectionName, slug: string) {
  return (await getArticles(section)).find((article) => article.slug === slug);
}
