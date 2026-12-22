import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "@/app/api/mcp/route";
import { startFakeConvex, withConvexEnv } from "@/lib/testing/fake-convex";
import { evaluateMcpRateLimit, MCP_RATE_LIMIT_HOUR_MS } from "../../../convex/lib/mcpRateLimit";

const MINUTE_MS = 60_000;

test("MCP permits 20 requests in a rolling minute", () => {
  const start = 1_000;
  const acceptedAt = Array.from({ length: 20 }, (_, index) => start + index * 100);
  const denied = evaluateMcpRateLimit(acceptedAt, start + MINUTE_MS - 1);
  assert.deepEqual(denied, {
    result: { allowed: false, limit: 20, remaining: 0, resetAt: start + MINUTE_MS },
    next: null,
  });
  const allowed = evaluateMcpRateLimit(acceptedAt, start + MINUTE_MS);
  assert.equal(allowed.result.allowed, true);
  assert.equal(allowed.result.remaining, 0);
});

test("spaced bursts still exhaust the rolling hour, and the later reset wins", () => {
  const start = 1_000;
  const acceptedAt = Array.from({ length: 100 }, (_, index) => start + Math.floor(index / 20) * MINUTE_MS);
  const now = start + 4 * MINUTE_MS;
  for (const at of [now, now + MINUTE_MS, start + MCP_RATE_LIMIT_HOUR_MS - 1]) {
    assert.deepEqual(evaluateMcpRateLimit(acceptedAt, at), {
      result: { allowed: false, limit: 100, remaining: 0, resetAt: start + MCP_RATE_LIMIT_HOUR_MS },
      next: null,
    });
  }
  const allowed = evaluateMcpRateLimit(acceptedAt, start + MCP_RATE_LIMIT_HOUR_MS);
  assert.equal(allowed.result.allowed, true);
  assert.equal(allowed.next?.length, 81);
});

function initialize(path: string) {
  return new Request(`https://masjidly.com${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "rate-limit-test", version: "1.0.0" },
      },
    }),
  });
}

test("both URL shapes use one shared budget and return the binding limit on 429", async () => {
  const fake = await startFakeConvex();
  try {
    fake.handlers.set("rateLimits:consumeMcp", () => fake.calls.length === 1
      ? { allowed: true, limit: 100, remaining: 0, resetAt: Date.now() + 600_000 }
      : { allowed: false, limit: 100, remaining: 0, resetAt: Date.now() + 600_000 });
    await withConvexEnv({ CONVEX_URL: fake.url, CONVEX_READ_SECRET: "integration-only" }, async () => {
      const accepted = await POST(initialize("/mcp"));
      assert.equal(accepted.status, 200);
      const handshake = await accepted.text();
      assert.match(handshake, /"name"\s*:\s*"masjidly"/);
      assert.match(handshake, /mosque timezone returned by the tool/);
      assert.equal(accepted.headers.get("ratelimit-remaining"), "0");

      const denied = await POST(initialize("/api/mcp"));
      assert.equal(denied.status, 429);
      assert.equal(denied.headers.get("ratelimit-limit"), "100");
      assert.equal(denied.headers.get("ratelimit-remaining"), "0");
      assert.ok(Number(denied.headers.get("retry-after")) > 60);
      assert.equal(denied.headers.get("cache-control"), "no-store");
    });
    assert.equal(fake.calls.length, 2);
    assert.match(String(fake.calls[0].args.key), /^api:mcp-rolling:/);
    assert.deepEqual(fake.calls[0], fake.calls[1]);
  } finally {
    await fake.close();
  }
});

test("MCP returns 503 in production when the shared quota cannot be enforced", async () => {
  const env = process.env;
  process.env = { ...env, NODE_ENV: "production" };
  try {
    await withConvexEnv({}, async () => {
      const response = await POST(initialize("/mcp"));
      assert.equal(response.status, 503);
      assert.equal(response.headers.get("retry-after"), "60");
    });
  } finally {
    process.env = env;
  }
});
