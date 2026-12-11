import { BLOG_ARTICLES } from "./blog";
import { HOW_TO_ARTICLES } from "./how-to";
import images from "./images.json";
import type { Article, ArticleImage } from "./types";

export type { Article, ArticleImage };

/** Cover photos by article slug, plus `ramadan` for the Ramadan page. */
export const IMAGES: Partial<Record<string, ArticleImage>> = images;

export const SECTIONS = {
  blog: {
    path: "/blog",
    title: "Blog",
    description: "Articles about Ramadan, prayer and the mosque.",
    articles: BLOG_ARTICLES,
  },
  "how-to": {
    path: "/how-to",
    title: "How-to guides",
    description: "Short guides to finding prayer times, calendar feeds, the qibla and reporting mistakes.",
    articles: HOW_TO_ARTICLES,
  },
} satisfies Record<string, { path: string; title: string; description: string; articles: Article[] }>;

export type SectionName = keyof typeof SECTIONS;
