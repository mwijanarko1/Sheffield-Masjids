import { v } from "convex/values";
import { requireAdmin } from "./admin";
import { mutation, query } from "./_generated/server";
import { assertPublishable } from "./lib/articleChecks";
import { articleFields, articleSection } from "./lib/articleFields";

/** Public: these are the published blog posts and how-to guides. */
export const list = query({
  args: { section: articleSection },
  handler: async (ctx, { section }) => {
    const rows = await ctx.db
      .query("articles")
      .withIndex("by_section_slug", (q) => q.eq("section", section))
      .take(200);
    return rows.sort((a, b) => a.order - b.order);
  },
});

/** One transaction, so a failed publish never leaves a section half filled. */
export const upsert = mutation({
  args: { adminSecret: v.string(), articles: v.array(v.object(articleFields)) },
  handler: async (ctx, { adminSecret, articles }) => {
    requireAdmin(adminSecret);
    for (const article of articles) {
      assertPublishable(article);
      const existing = await ctx.db
        .query("articles")
        .withIndex("by_section_slug", (q) => q.eq("section", article.section).eq("slug", article.slug))
        .unique();
      if (existing) await ctx.db.replace(existing._id, article);
      else await ctx.db.insert("articles", article);
    }
  },
});

/** Admin-only removal, for articles deleted from src/content/articles. */
export const remove = mutation({
  args: { adminSecret: v.string(), section: articleSection, slug: v.string() },
  handler: async (ctx, { adminSecret, section, slug }) => {
    requireAdmin(adminSecret);
    const existing = await ctx.db
      .query("articles")
      .withIndex("by_section_slug", (q) => q.eq("section", section).eq("slug", slug))
      .unique();
    if (!existing) return { deleted: false, reason: "not_found" };
    await ctx.db.delete(existing._id);
    return { deleted: true };
  },
});
