import assert from "node:assert/strict";
import test from "node:test";
import { checkRequestRateLimit } from "./request-rate-limit";

test("limits requests within a fixed window and resets afterwards", () => {
  const key = `test-${crypto.randomUUID()}`;

  assert.equal(checkRequestRateLimit(key, 2, 1_000, 10_000).allowed, true);
  assert.equal(checkRequestRateLimit(key, 2, 1_000, 10_100).allowed, true);
  assert.equal(checkRequestRateLimit(key, 2, 1_000, 10_200).allowed, false);
  assert.equal(checkRequestRateLimit(key, 2, 1_000, 11_000).allowed, true);
});

test("shared rate limit keys are scoped and never contain the raw IP", async () => {
  const { sharedRateLimitKey } = await import("./request-rate-limit");
  const key = sharedRateLimitKey("prayer-times", "198.51.100.23", "secret");
  assert.match(key, /^api:prayer-times:[A-Za-z0-9_-]{32}$/);
  assert.ok(!key.includes("198.51.100.23"));
  assert.notEqual(key, sharedRateLimitKey("prayer-times", "198.51.100.23", "other-secret"));
  assert.notEqual(key, sharedRateLimitKey("mcp", "198.51.100.23", "secret"));
  assert.throws(() => sharedRateLimitKey("Bad Scope", "x", "secret"));
});

test("without Convex configured the shared limiter falls back to the local one", async () => {
  const { checkSharedRateLimit } = await import("./request-rate-limit");
  const headers = new Headers({ "x-forwarded-for": `local-${crypto.randomUUID()}` });
  const first = await checkSharedRateLimit({ scope: "prayer-times", headers, limit: 1, windowMs: 60_000, env: {} });
  const second = await checkSharedRateLimit({ scope: "prayer-times", headers, limit: 1, windowMs: 60_000, env: {} });
  assert.equal(first.store, "local");
  assert.equal(first.allowed, true);
  assert.equal(second.allowed, false);
});

test("the shard picker always returns an in-range shard of the Convex shard count", async () => {
  const { pickRateLimitShard } = await import("./request-rate-limit");
  // Boundary and out-of-range random sources must still map inside the shard set.
  for (const value of [0, 0.124, 0.5, 0.999, 1, -3, Number.NaN, Number.POSITIVE_INFINITY]) {
    const shard = pickRateLimitShard(() => value);
    assert.ok(Number.isInteger(shard), `${value} -> ${shard}`);
    assert.ok(shard >= 0 && shard < 8, `${value} -> ${shard}`);
  }
  // A uniform source should reach every shard, so one client's burst spreads.
  const seen = new Set<number>();
  for (let i = 0; i < 400; i++) seen.add(pickRateLimitShard(() => i / 400));
  assert.equal(seen.size, 8);
});

test("a Convex deployment that predates the shard argument still enforces the shared limit", async () => {
  const { startFakeConvex, withConvexEnv } = await import("@/lib/testing/fake-convex");
  const { checkSharedRateLimit } = await import("./request-rate-limit");
  const fake = await startFakeConvex();
  try {
    // Simulate an older deployment: the validator rejects any call carrying `shard`.
    fake.handlers.set("rateLimits:consume", (args) => {
      if ("shard" in args) throw new Error("Object contains extra field `shard`");
      return { allowed: true, remaining: 41, resetAt: 1_000 };
    });

    await withConvexEnv({ CONVEX_URL: fake.url, CONVEX_READ_SECRET: "integration-only" }, async () => {
      const result = await checkSharedRateLimit({
        scope: "prayer-times",
        headers: new Headers({ "x-forwarded-for": "203.0.113.9" }),
        limit: 60,
        windowMs: 60_000,
      });
      // Still answered by the shared store, not degraded to the per-instance limiter.
      assert.equal(result.store, "shared");
      assert.equal(result.remaining, 41);
    });

    const shardCalls = fake.calls.filter((call) => "shard" in call.args);
    assert.equal(shardCalls.length, 1, "first attempt carries the shard");
    assert.equal(fake.calls.length, 2, "exactly one retry without the shard");
    assert.equal("shard" in fake.calls[1].args, false);
  } finally {
    await fake.close();
  }
});
