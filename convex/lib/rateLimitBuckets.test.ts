import assert from "node:assert/strict";
import test from "node:test";
import {
  SHARD_COUNT,
  type BucketRow,
  evaluateBucket,
  evaluateShards,
  isValidShard,
  shardRangeEnd,
  shardStorageKey,
  shardSuffixPrefix,
} from "./rateLimitBuckets";

test("first hit opens a window", () => {
  const d = evaluateBucket(null, 1_000, 2, 60_000);
  assert.deepEqual(d, { allowed: true, remaining: 1, resetAt: 61_000, next: { windowStart: 1_000, count: 1 } });
});

test("hits inside the window count up and then block without writing", () => {
  const second = evaluateBucket({ windowStart: 1_000, count: 1 }, 2_000, 2, 60_000);
  assert.equal(second.allowed, true);
  assert.equal(second.remaining, 0);
  assert.deepEqual(second.next, { windowStart: 1_000, count: 2 });

  const third = evaluateBucket({ windowStart: 1_000, count: 2 }, 3_000, 2, 60_000);
  assert.deepEqual(third, { allowed: false, remaining: 0, resetAt: 61_000, next: null });
});

test("an expired window resets", () => {
  const d = evaluateBucket({ windowStart: 1_000, count: 99 }, 61_000, 2, 60_000);
  assert.equal(d.allowed, true);
  assert.deepEqual(d.next, { windowStart: 61_000, count: 1 });
});

test("shard keys stay inside the range scan that reads them", () => {
  const key = "api:prayer-times:abc12345";
  const prefix = shardSuffixPrefix(key);
  const end = shardRangeEnd(key);
  for (let shard = 0; shard < SHARD_COUNT; shard++) {
    const storage = shardStorageKey(key, shard);
    assert.ok(storage >= prefix && storage < end, storage);
    assert.equal(storage.startsWith(prefix), true);
  }
  assert.equal(isValidShard(0), true);
  assert.equal(isValidShard(SHARD_COUNT - 1), true);
  assert.equal(isValidShard(SHARD_COUNT), false);
  assert.equal(isValidShard(-1), false);
  assert.equal(isValidShard(1.5), false);
});

test("the budget is summed across shards, not multiplied by them", () => {
  // Limit 3, three shards already holding one hit each: the next call is the
  // fourth and must be blocked, whichever shard it lands on.
  const shards: (BucketRow | null)[] = Array.from({ length: SHARD_COUNT }, (_, shard) =>
    shard < 3 ? { windowStart: 1_000, count: 1 } : null,
  );
  const blocked = evaluateShards(shards, 5, 2_000, 3, 60_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.next, null);

  const allowed = evaluateShards(shards, 5, 2_000, 4, 60_000);
  assert.equal(allowed.allowed, true);
  assert.deepEqual(allowed.next, { windowStart: 1_000, count: 1 });
});

test("a new shard joins the window the older shards opened", () => {
  const shards: (BucketRow | null)[] = Array.from({ length: SHARD_COUNT }, () => null);
  shards[0] = { windowStart: 1_000, count: 2 };
  const decision = evaluateShards(shards, 3, 5_000, 10, 60_000);
  assert.equal(decision.allowed, true);
  // Joining the existing window keeps one reset time for the whole bucket.
  assert.deepEqual(decision.next, { windowStart: 1_000, count: 1 });
  assert.equal(decision.resetAt, 61_000);
});

test("expired shards are ignored when summing", () => {
  const shards: (BucketRow | null)[] = Array.from({ length: SHARD_COUNT }, () => null);
  shards[0] = { windowStart: 1_000, count: 99 }; // expired
  const decision = evaluateShards(shards, 1, 61_500, 5, 60_000);
  assert.equal(decision.allowed, true);
  assert.equal(decision.remaining, 4);
  assert.deepEqual(decision.next, { windowStart: 61_500, count: 1 });
});

test("sharding keeps the count exact under a concurrent burst", () => {
  // Model a burst on one key: every call reads the shard rows, decides, and writes
  // only its own shard. Calls that land on different shards never touch the same
  // document, so no increment is lost and the total equals the number of calls.
  const key = "api:prayer-times:burst";
  const rows = new Map<string, { windowStart: number; count: number }>();
  const limit = 500;

  const call = (shard: number, now: number) => {
    const shards = Array.from({ length: SHARD_COUNT }, (_, index) =>
      rows.get(shardStorageKey(key, index)) ?? null,
    );
    const decision = evaluateShards(shards, shard, now, limit, 60_000);
    if (decision.next) rows.set(shardStorageKey(key, shard), decision.next);
    return decision;
  };

  const calls = 240;
  for (let i = 0; i < calls; i++) {
    const decision = call(i % SHARD_COUNT, 1_000 + i);
    assert.equal(decision.allowed, true);
  }

  const total = [...rows.values()].reduce((sum, row) => sum + row.count, 0);
  assert.equal(total, calls);
  assert.equal(rows.size, SHARD_COUNT);

  // The bucket is now one call short of the limit, whichever shard the next
  // request lands on.
  const remaining = limit - calls;
  for (let shard = 0; shard < SHARD_COUNT; shard++) {
    const shards = Array.from({ length: SHARD_COUNT }, (_, index) =>
      rows.get(shardStorageKey(key, index)) ?? null,
    );
    assert.equal(evaluateShards(shards, shard, 2_000, limit, 60_000).remaining, remaining - 1);
  }
});
