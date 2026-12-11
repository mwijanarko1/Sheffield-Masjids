import { BLOG_ARTICLES } from "./blog";
import { HOW_TO_ARTICLES } from "./how-to";
import images from "./images.json";
import type { Article, ArticleImage } from "./types";

export type { Article, ArticleImage };
/** Cover photos by article slug, plus `ramadan` for the Ramadan page. */
export const IMAGES: Partial<Record<string, ArticleImage>> = images;

export type ArticleTopic = { id: string; title: string; slugs: string[] };

/** How the blog index groups posts. A post in no topic is listed under "More". */
export const BLOG_TOPICS: ArticleTopic[] = [
  {
    id: "ramadan",
    title: "Ramadan and fasting",
    slugs: [
      "how-to-prepare-for-ramadan",
      "why-muslims-fast",
      "suhoor-and-iftar",
      "who-does-not-have-to-fast",
      "what-is-tarawih",
      "laylat-al-qadr",
      "zakat-al-fitr",
    ],
  },
  {
    id: "prayer",
    title: "Prayer",
    slugs: [
      "adhan-and-iqamah",
      "why-prayer-times-differ",
      "jummah-prayer-time",
      "how-many-rakats-in-each-prayer",
      "wudu-steps",
      "tahajjud-time",
    ],
  },
  {
    id: "dates",
    title: "Dates and Eid",
    slugs: ["when-is-ramadan-2027", "eid-al-fitr-2027", "eid-al-adha-2027", "hijri-date-today"],
  },
];

export const SECTIONS = {
  blog: {
    path: "/blog",
    title: "Blog",
    description: "Articles about Ramadan, prayer and the mosque.",
    articles: BLOG_ARTICLES,
    topics: BLOG_TOPICS,
  },
  "how-to": {
    path: "/how-to",
    title: "How-to guides",
    description: "Short guides to finding prayer times, calendar feeds, the qibla and reporting mistakes.",
    articles: HOW_TO_ARTICLES,
  },
} satisfies Record<
  string,
  { path: string; title: string; description: string; articles: Article[]; topics?: ArticleTopic[] }
>;

export type SectionName = keyof typeof SECTIONS;
