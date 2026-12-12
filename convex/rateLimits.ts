import { internal } from "./_generated/api";
import { mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { requireReadSecret } from "./lib/readAccess";
import { evaluateBucket } from "./lib/rateLimitBuckets";
import { evaluateMcpRateLimit, MCP_RATE_LIMIT_SCOPE } from "./lib/mcpRateLimit";

const KEY_RE = /^api:[a-z0-9-]{1,32}:[A-Za-z0-9_-]{8,128}$/;
const MAX_LIMIT = 10_000;
const MAX_WINDOW_MS = 24 * 60 * 60 * 1000;
/** Index rows read per `pruneExpired` run. Keeps each mutation well inside Convex limits. */
const SCAN_BATCH = 200;

/**
 * Shared per-client rate limit for the public Next.js API routes
 * (including /api/prayer-times and /api/timetable). Only the Next.js server calls
 * this; it authenticates with CONVEX_READ_SECRET. Keys are an HMAC of the
 * client IP computed on the web server, so raw IPs are never stored.
 *
 * Writes only to `rateLimitBuckets`, under the `api:` key prefix. Expired
 * buckets are removed by the hourly `pruneExpired` job, not by this mutation.
 */
export const consume = mutation({
  args: {
    readSecret: v.string(),
    key: v.string(),
    limit: v.number(),
    windowMs: v.number(),
  },
  handler: async (ctx, args) => {
    requireReadSecret(args.readSecret);
    if (!KEY_RE.test(args.key)) throw new Error("Invalid rate limit key");
    if (!Number.isInteger(args.limit) || args.limit < 1 || args.limit > MAX_LIMIT) {
      throw new Error("Invalid rate limit");
    }
    if (!Number.isInteger(args.windowMs) || args.windowMs < 1_000 || args.windowMs > MAX_WINDOW_MS) {
      throw new Error("Invalid rate limit window");
    }

    const now = Date.now();
    const existing = await ctx.db
      .query("rateLimitBuckets")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();

    const decision = evaluateBucket(existing, now, args.limit, args.windowMs);
    if (decision.next) {
      if (existing) {
        await ctx.db.patch(existing._id, decision.next);
      } else {
        await ctx.db.insert("rateLimitBuckets", { key: args.key, ...decision.next });
      }
    }

    return { allowed: decision.allowed, remaining: decision.remaining, resetAt: decision.resetAt };
  },
});

/** Reserve one MCP request against both rolling windows in one transaction. */
export const consumeMcp = mutation({
  args: { readSecret: v.string(), key: v.string() },
  handler: async (ctx, args) => {
    requireReadSecret(args.readSecret);
    if (!KEY_RE.test(args.key) || !args.key.startsWith(`api:${MCP_RATE_LIMIT_SCOPE}:`)) {
      throw new Error("Invalid MCP rate limit key");
    }

    const existing = await ctx.db
      .query("rateLimitBuckets")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();
    const now = Date.now();
    const { result, next } = evaluateMcpRateLimit(existing?.acceptedAt ?? [], now);
    if (next) {
      const bucket = { acceptedAt: next, count: next.length, windowStart: next[0] ?? now };
      if (existing) {
        await ctx.db.patch(existing._id, bucket);
      } else {
        await ctx.db.insert("rateLimitBuckets", { key: args.key, ...bucket });
      }
    }
    return result;
  },
});

/**
 * Delete expired `api:` buckets. Runs hourly from crons.ts instead of inside
 * `consume`, so the request path no longer reads or deletes rows that other
 * callers are writing.
 *
 * The table also holds three `push.*.global` buckets. They stay in place, but
 * cannot fill a batch on their own. Each follow-up scan starts at the oldest
 * remaining row so buckets with the same timestamp are not skipped.
 */
export const pruneExpired = internalMutation({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - MAX_WINDOW_MS;
    const rows = await ctx.db
      .query("rateLimitBuckets")
      .withIndex("by_window_start", (q) => q.lt("windowStart", cutoff))
      .take(SCAN_BATCH);

    let deleted = 0;
    for (const row of rows) {
      if (!row.key.startsWith("api:")) continue;
      await ctx.db.delete(row._id);
      deleted += 1;
    }

    if (rows.length === SCAN_BATCH && deleted > 0) {
      await ctx.scheduler.runAfter(0, internal.rateLimits.pruneExpired, {});
    }
    return { deleted };
  },
});
