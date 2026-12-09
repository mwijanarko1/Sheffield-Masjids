/**
 * Fixed-window counter shared by every server instance, stored in the
 * `rateLimitBuckets` table (same table and shape as the push registration
 * limiter in pushSubscriptions.ts).
 *
 * A bucket is stored as `SHARD_COUNT` rows, one per shard, under keys
 * `<key>#<shard>`. A call reads every shard in one range scan and patches only
 * its own, so two concurrent calls for the same client touch the same document
 * only when they pick the same shard. Before this, every request in a burst
 * patched a single row, which is the OCC conflict traced in issue #211.
 *
 * The counter stays global: the decision uses the sum across all shards, so
 * splitting the row does not multiply the caller's budget.
 */

/**
 * Shard rows per logical key. Base36 single characters, so the rows for one key
 * form a contiguous index range and one scan covers them all.
 */
export const SHARD_COUNT = 8;

/** Character above every base36 digit, used as the exclusive upper bound. */
const RANGE_END = "\uffff";

export type BucketRow = { windowStart: number; count: number };

export type BucketDecision = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  /** The row to write back, or null when nothing changes (request blocked). */
  next: BucketRow | null;
};

/** Inclusive lower bound of a key's shard rows. */
export function shardSuffixPrefix(key: string): string {
  return `${key}#`;
}

/** Exclusive upper bound of a key's shard rows. */
export function shardRangeEnd(key: string): string {
  return `${key}#${RANGE_END}`;
}

/** Storage key for one shard of a logical bucket key. */
export function shardStorageKey(key: string, shard: number): string {
  return `${key}#${shard.toString(36)}`;
}

export function isValidShard(shard: number): boolean {
  return Number.isInteger(shard) && shard >= 0 && shard < SHARD_COUNT;
}

/**
 * Sum the live shards for one key and decide the next write.
 *
 * `own` is the shard this call writes. Expired shards are ignored, so a new
 * window starts with the first write to whichever shard arrived first, and every
 * shard the caller writes afterwards joins that window.
 */
export function evaluateShards(
  shards: (BucketRow | null)[],
  own: number,
  now: number,
  limit: number,
  windowMs: number,
): BucketDecision {
  if (!isValidShard(own)) throw new Error("Invalid rate limit shard");

  let count = 0;
  let windowStart = now;
  let sawActive = false;

  for (const row of shards) {
    if (!row) continue;
    if (now - row.windowStart >= windowMs) continue;
    count += row.count;
    if (!sawActive || row.windowStart < windowStart) windowStart = row.windowStart;
    sawActive = true;
  }

  const resetAt = sawActive ? windowStart + windowMs : now + windowMs;

  if (count >= limit) {
    return { allowed: false, remaining: 0, resetAt, next: null };
  }

  const ownRow = shards[own] ?? null;
  const ownIsActive = ownRow !== null && now - ownRow.windowStart < windowMs;
  const next: BucketRow = ownIsActive && ownRow !== null
    ? { windowStart: ownRow.windowStart, count: ownRow.count + 1 }
    : { windowStart: sawActive ? windowStart : now, count: 1 };

  return {
    allowed: true,
    remaining: Math.max(0, limit - count - 1),
    resetAt,
    next,
  };
}

/**
 * Single-row fixed window used by buckets that are not sharded (the push
 * registration limiter, and unsharded legacy callers). Kept because those
 * callers and their tests depend on exactly this behaviour.
 */
export function evaluateBucket(
  existing: BucketRow | null,
  now: number,
  limit: number,
  windowMs: number,
): BucketDecision {
  if (!existing || now - existing.windowStart >= windowMs) {
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetAt: now + windowMs,
      next: { windowStart: now, count: 1 },
    };
  }

  const resetAt = existing.windowStart + windowMs;
  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt, next: null };
  }

  const count = existing.count + 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - count),
    resetAt,
    next: { windowStart: existing.windowStart, count },
  };
}
