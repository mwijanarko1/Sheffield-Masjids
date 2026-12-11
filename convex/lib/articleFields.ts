import { v, type Infer } from "convex/values";

export const articleSection = v.union(v.literal("blog"), v.literal("how-to"));

export const articleFields = {
  section: articleSection,
  slug: v.string(),
  /** Position in its list, lowest first. */
  order: v.number(),
  title: v.string(),
  description: v.string(),
  /** `YYYY-MM-DD` */
  published: v.string(),
  /** Listed on /ramadan as well. */
  ramadan: v.optional(v.boolean()),
  /** Where the religious claims come from. */
  sources: v.optional(v.array(v.object({ label: v.string(), href: v.string() }))),
  image: v.optional(
    v.object({
      src: v.string(),
      alt: v.string(),
      creator: v.string(),
      license: v.string(),
      sourceUrl: v.string(),
      width: v.number(),
      height: v.number(),
    }),
  ),
  /** The rendered body. The site inserts it as is, so only the admin secret can write it. */
  html: v.string(),
};

const storedArticle = v.object(articleFields);
export type StoredArticle = Infer<typeof storedArticle>;
