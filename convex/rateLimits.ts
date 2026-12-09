import { mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { requireReadSecret } from "./lib/readAccess";
import {
  SHARD_COUNT,
  evaluateBucket,
  evaluateShards,
  isValidShard,
  shardRangeEnd,
  shardStorageKey,
  shardSuffixPrefix,
} from "./lib/rateLimitBuckets";

const KEY_RE = /^api:[a-z0-9-]{1,32}:[A-Za-z0-9_-]{8,128}$/;
const MAX_LIMIT = 10_000;
const MAX_WINDOW_MS = 24 * 60 * 60 * 1000;
const PRUNE_BATCH = 100;

/**
 * Shared per-client rate limit for the public Next.js API routes
 * (/api/prayer-times, /api/mcp, /api/timetable). Only the Next.js server calls
 * this; it authenticates with CONVEX_READ_SECRET. Keys are an HMAC of the
 * client IP computed on the web server, so raw IPs are never stored.
 *
 * Writes only to `rateLimitBuckets`, under the `api:` key prefix.
 *
 * Concurrency (issue #211). Two changes remove the OCC bursts:
 *
 *  1. Each logical key is stored as SHARD_COUNT rows (`<key>#<shard>`). One range
 *     read covers all of them, so the read set matches the old single-row
 *     version, but only the caller's own shard is patched. Two concurrent calls
 *     conflict only if they land on the same shard, instead of every call in a
 *     burst patching one shared document.
 *  2. Pruning moved to `pruneExpired`, which runs off the request path. Deleting
 *     stale rows inside `consume` meant unrelated callers' transactions could
 *     conflict on the rows being removed.
 *
 * The counter stays global: the decision uses the sum across every shard.
 */
export const consume = mutation({
  args: {
    readSecret: v.string(),
    key: v.string(),
    limit: v.number(),
    windowMs: v.number(),
    /** Which shard row this call writes. Omitted uses the pre-shard single row. */
    shard: v.optional(v.number()),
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

    // Unsharded (legacy) call: one row, exactly the previous behaviour.
    if (args.shard === undefined) {
      const existing = await ctx.db
        .query("rateLimitBuckets")
        .withIndex("by_key", (q) => q.eq("key", args.key))
        .unique();

      const decision = evaluateBucket(existing, now, args.limit, args.windowMs);
      if (decision.next) {
        if (existing) await ctx.db.patch(existing._id, decision.next);
        else await ctx.db.insert("rateLimitBuckets", { key: args.key, ...decision.next });
      }
      return {
        allowed: decision.allowed,
        remaining: decision.remaining,
        resetAt: decision.resetAt,
      };
    }

    if (!isValidShard(args.shard)) throw new Error("Invalid rate limit shard");

    // One range read for every shard of this key: the keys are contiguous by
    // construction, so this is a single index scan rather than one lookup per shard.
    const shardRows = await ctx.db
      .query("rateLimitBuckets")
      .withIndex("by_key", (q) =>
        q.gte("key", shardSuffixPrefix(args.key)).lt("key", shardRangeEnd(args.key)),
      )
      .take(SHARD_COUNT);

    type ShardRow = (typeof shardRows)[number];
    const byShard: (ShardRow | null)[] = Array.from({ length: SHARD_COUNT }, () => null);
    const prefixLength = shardSuffixPrefix(args.key).length;
    for (const row of shardRows) {
      const shard = parseInt(row.key.slice(prefixLength), 36);
      if (isValidShard(shard)) byShard[shard] = row;
    }

    const decision = evaluateShards(byShard, args.shard, now, args.limit, args.windowMs);

    if (decision.next) {
      const own = byShard[args.shard];
      if (own) {
        await ctx.db.patch(own._id, decision.next);
      } else {
        await ctx.db.insert("rateLimitBuckets", {
          key: shardStorageKey(args.key, args.shard),
          ...decision.next,
        });
      }
    }

    return {
      allowed: decision.allowed,
      remaining: decision.remaining,
      resetAt: decision.resetAt,
    };
  },
});

/**
 * Delete expired `api:` buckets. Runs on a schedule (crons.ts) rather than inside
 * `consume`, so the hot path never reads or deletes rows it does not write.
 */
export const pruneExpired = internalMutation({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(args.limit ?? PRUNE_BATCH, 500);
    const now = Date.now();
    const stale = await ctx.db
      .query("rateLimitBuckets")
      .withIndex("by_window_start", (q) => q.lt("windowStart", now - MAX_WINDOW_MS))
      .take(limit);

    let deleted = 0;
    for (const row of stale) {
      if (!row.key.startsWith("api:")) continue;
      await ctx.db.delete(row._id);
      deleted += 1;
    }
    return { deleted };
  },
});
