import { createMcpHandler } from "mcp-handler";
import { registerPrayerTools } from "@/lib/mcp/register-prayer-tools";
import {
  checkMcpRateLimit,
  rateLimitHeaders,
  retryAfterSeconds,
} from "@/lib/request-rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const handler = createMcpHandler(
  (server) => {
    registerPrayerTools(server);
  },
  {
    serverInfo: {
      name: "masjidly",
      version: "1.0.0",
    },
    instructions:
      "Masjidly provides published mosque prayer times. Call search_mosques to resolve a mosque, then get_prayer_times with the slug and date (YYYY-MM-DD). An omitted date uses today in Europe/London; pass the intended local date explicitly when it may differ. Report adhan and iqamah separately using the date and mosque timezone returned by the tool. Ask which mosque when the user wants iqamah without naming one.",
  },
);

async function withRateLimit(request: Request): Promise<Response> {
  const rate = await checkMcpRateLimit(request.headers);
  if (!rate) {
    return Response.json({ error: "MCP is temporarily unavailable." }, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  const limitHeaders = rateLimitHeaders(rate.limit, rate);
  if (!rate.allowed) {
    return Response.json({ error: "Rate limit exceeded. Wait for Retry-After." }, {
      status: 429,
      headers: { ...limitHeaders, "Cache-Control": "no-store", "Retry-After": retryAfterSeconds(rate.resetAt) },
    });
  }

  const response = await handler(request);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(limitHeaders)) headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export { withRateLimit as GET, withRateLimit as POST, withRateLimit as DELETE };
