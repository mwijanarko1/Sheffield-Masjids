import { createHmac } from "node:crypto";
import type { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import { getServerConvex } from "@/lib/convex-server";
import { isTrustedPlatform, platformClientIp } from "@/lib/feedback/client-identity";
import {
  evaluateMcpRateLimit,
  MCP_RATE_LIMIT_HOUR_MS,
  MCP_RATE_LIMIT_SCOPE,
  type McpRateLimitResult,
} from "../../convex/lib/mcpRateLimit";

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  /** "shared" for a Convex decision or a refusal after contention, "local" for the per-instance fallback. */
  store: "shared" | "local";
};

const buckets = new Map<string, RateLimitBucket>();
const localMcpRequests = new Map<string, number[]>();

/**
 * Per-instance in-memory limiter. Only a fallback now: each server instance
 * has its own map, so on its own it does not bound traffic across instances.
 */
export function checkRequestRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000,
  now = Date.now(),
) {
  const current = buckets.get(key);
  const bucket = !current || current.resetAt <= now
    ? { count: 0, resetAt: now + windowMs }
    : current;

  bucket.count += 1;
  buckets.set(key, bucket);

  if (buckets.size > 10_000) {
    for (const [bucketKey, value] of buckets) {
      if (value.resetAt <= now) buckets.delete(bucketKey);
    }
  }

  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    resetAt: bucket.resetAt,
  };
}

const consumeRef = makeFunctionReference<
  "mutation",
  { readSecret: string; key: string; limit: number; windowMs: number },
  { allowed: boolean; remaining: number; resetAt: number }
>("rateLimits:consume");
type SharedRateLimitIdentity = { readSecret: string; key: string };
const consumeMcpRef = makeFunctionReference<"mutation", SharedRateLimitIdentity, McpRateLimitResult>(
  "rateLimits:consumeMcp",
);

const SHARED_TIMEOUT_MS = 1_500;
const SCOPE_RE = /^[a-z0-9-]{1,32}$/;

export function clientIp(headers: Headers, env: Record<string, string | undefined> = process.env): string {
  if (isTrustedPlatform(env)) return platformClientIp(headers, env) ?? "unknown";
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

/** HMAC of the client IP so Convex never stores raw addresses. */
export function sharedRateLimitKey(scope: string, ip: string, secret: string): string {
  if (!SCOPE_RE.test(scope)) throw new Error(`Invalid rate limit scope: ${scope}`);
  const digest = createHmac("sha256", secret).update(ip).digest("base64url").slice(0, 32);
  return `api:${scope}:${digest}`;
}

/**
 * Convex reports a mutation that lost its write race on every internal retry
 * as a plain `Error(errorMessage)`: "Documents read from or written to the
 * table ... changed while this mutation was being run and on every subsequent
 * retry." The SDK exposes no error code, so this message is the only signal.
 * An OCC failure means the transaction did not commit, so reattempting it
 * cannot charge the request twice. Timeouts, aborts, network errors and every
 * other failure leave the outcome unknown and are never matched here.
 */
const OCC_FAILURE_RE = /Documents read from or written to[^\r\n]+changed while this mutation was being run and on every subsequent retry/i;
const CONTENTION_MAX_ATTEMPTS = 3;
const CONTENTION_BACKOFF_MS = 25;
/** Retry-After sent when contention is exhausted and the request is refused. */
const CONTENTION_RETRY_MS = 1_000;

type SharedAttempt<Result> =
  | { status: "ok"; value: Result }
  | { status: "contended" }
  | { status: "unavailable" };

async function runSharedAttempt<Result>(
  scope: string,
  ip: string,
  env: Record<string, string | undefined> | undefined,
  consume: (client: ConvexHttpClient, identity: SharedRateLimitIdentity) => Promise<Result>,
  retryContention: boolean,
): Promise<SharedAttempt<Result>> {
  const convex = getServerConvex(env);
  if (!convex?.readSecret) return { status: "unavailable" };

  // A dedicated client keeps unrelated requests moving if this mutation stalls.
  // One deadline covers every reattempt, so contention cannot extend the wait.
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new Error("Shared rate limit timed out")),
    SHARED_TIMEOUT_MS,
  );
  const deadline = Date.now() + SHARED_TIMEOUT_MS;
  let hasContended = false;
  try {
    const identity = {
      readSecret: convex.readSecret,
      key: sharedRateLimitKey(scope, ip, convex.readSecret),
    };
    for (let attempt = 1; ; attempt += 1) {
      try {
        const value = await consume(convex.clientWithSignal(controller.signal), identity);
        return { status: "ok", value };
      } catch (error) {
        if (!retryContention || !(error instanceof Error && OCC_FAILURE_RE.test(error.message))) throw error;
        hasContended = true;
        const delay = Math.random() * CONTENTION_BACKOFF_MS * attempt;
        if (attempt >= CONTENTION_MAX_ATTEMPTS || Date.now() + delay >= deadline) {
          console.warn("Shared rate limit contended.", error);
          return { status: "contended" };
        }
        await new Promise((resolve) => setTimeout(resolve, delay));
        if (Date.now() >= deadline || controller.signal.aborted) return { status: "contended" };
      }
    }
  } catch (error) {
    console.warn("Shared rate limit unavailable.", error);
    return { status: hasContended ? "contended" : "unavailable" };
  } finally {
    clearTimeout(timer);
  }
}

async function runSharedRateLimit<Result>(
  scope: string,
  ip: string,
  env: Record<string, string | undefined> | undefined,
  consume: (client: ConvexHttpClient, identity: SharedRateLimitIdentity) => Promise<Result>,
): Promise<Result | null> {
  const attempt = await runSharedAttempt(scope, ip, env, consume, false);
  return attempt.status === "ok" ? attempt.value : null;
}

/**
 * Shared rate limit backed by Convex `rateLimits:consume` (the same
 * `rateLimitBuckets` table the push registration limiter uses), so the limit
 * holds across every server instance. Falls back to the per-instance limiter
 * if Convex is unavailable before a conflict is confirmed.
 *
 * Concurrent requests for one key all write one bucket row, so Convex can
 * reject some with an OCC conflict. Each request reattempts its own mutation a
 * few times inside the shared deadline. If the conflict persists, the request
 * is refused (429) instead of falling back to the per-instance counter, which
 * would admit it without counting it against the shared limit.
 */
export async function checkSharedRateLimit(args: {
  scope: string;
  headers: Headers;
  limit: number;
  windowMs: number;
  env?: Record<string, string | undefined>;
}): Promise<RateLimitResult> {
  const ip = clientIp(args.headers);
  const attempt = await runSharedAttempt(
    args.scope,
    ip,
    args.env,
    (client, identity) =>
      client.mutation(consumeRef, { ...identity, limit: args.limit, windowMs: args.windowMs }),
    true,
  );
  if (attempt.status === "ok") return { ...attempt.value, store: "shared" };
  if (attempt.status === "contended") {
    return { allowed: false, remaining: 0, resetAt: Date.now() + CONTENTION_RETRY_MS, store: "shared" };
  }

  const local = checkRequestRateLimit(`${args.scope}:${ip}`, args.limit, args.windowMs);
  return { ...local, store: "local" };
}

export async function checkMcpRateLimit(headers: Headers): Promise<McpRateLimitResult | null> {
  const ip = clientIp(headers);
  const shared = await runSharedRateLimit(MCP_RATE_LIMIT_SCOPE, ip, undefined, (client, identity) =>
    client.mutation(consumeMcpRef, identity),
  );
  if (shared || process.env.NODE_ENV === "production") return shared;

  const now = Date.now();
  const { result, next } = evaluateMcpRateLimit(localMcpRequests.get(ip) ?? [], now);
  if (next) localMcpRequests.set(ip, next);
  if (localMcpRequests.size > 10_000) {
    for (const [key, hits] of localMcpRequests) {
      if ((hits.at(-1) ?? 0) <= now - MCP_RATE_LIMIT_HOUR_MS) localMcpRequests.delete(key);
    }
  }
  return result;
}

export function rateLimitHeaders(limit: number, result: Pick<RateLimitResult, "remaining" | "resetAt">) {
  return {
    "RateLimit-Limit": String(limit),
    "RateLimit-Remaining": String(result.remaining),
    "RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
}

export function retryAfterSeconds(resetAt: number, now = Date.now()): string {
  return String(Math.max(1, Math.ceil((resetAt - now) / 1000)));
}
