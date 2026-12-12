export const MCP_RATE_LIMIT_SCOPE = "mcp-rolling";
export const MCP_RATE_LIMIT_HOUR_MS = 3_600_000;

const WINDOWS = [
  { limit: 20, windowMs: 60_000 },
  { limit: 100, windowMs: MCP_RATE_LIMIT_HOUR_MS },
] as const;

export type McpRateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
};

export function evaluateMcpRateLimit(acceptedAt: readonly number[], now: number) {
  const recent = acceptedAt.filter((at) => at > now - MCP_RATE_LIMIT_HOUR_MS);
  const budgets = WINDOWS.map(({ limit, windowMs }) => {
    const hits = recent.filter((at) => at > now - windowMs);
    return {
      limit,
      remaining: Math.max(0, limit - hits.length),
      resetAt: (hits[Math.max(0, hits.length - limit)] ?? now) + windowMs,
    };
  });
  const [minute, hour] = budgets;
  const blocked = budgets.filter((budget) => budget.remaining === 0);
  if (blocked.length > 0) {
    const limiting = blocked.reduce((first, second) => first.resetAt >= second.resetAt ? first : second);
    return { result: { ...limiting, allowed: false }, next: null };
  }

  const limiting = minute.remaining <= hour.remaining ? minute : hour;
  return {
    result: { ...limiting, remaining: limiting.remaining - 1, allowed: true },
    next: [...recent, now].sort((a, b) => a - b),
  };
}
