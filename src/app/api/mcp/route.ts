import { isJsonContentType, readRequestBody } from "@modelcontextprotocol/server";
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

function refuse(status: number, code: number, message: string): Response {
  return Response.json(
    { jsonrpc: "2.0", error: { code, message }, id: null },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

// One request is one quota slot, so a body must be a single JSON-RPC message.
// Unreadable text is refused too: the handler could decode it differently.
async function handle(request: Request): Promise<Response> {
  if (request.method !== "POST") return handler(request);
  // Answered here: mcp-handler reads the whole body of some types it then rejects.
  if (!isJsonContentType(request.headers.get("content-type"))) {
    return refuse(415, -32000, "Unsupported Media Type: Content-Type must be application/json");
  }

  let body: string;
  try {
    // mcp-handler parses the whole body unbounded, so bound it here (4 MiB, as the SDK does).
    const read = await readRequestBody(request);
    if (read.tooLarge) return refuse(413, -32000, "Payload Too Large");
    body = read.text;
  } catch {
    return refuse(400, -32700, "Parse error: the request body could not be read");
  }

  try {
    if (Array.isArray(JSON.parse(body))) {
      return refuse(400, -32600, "Batch requests are not supported. Send one call per request.");
    }
  } catch {
    return refuse(400, -32700, "Parse error: Invalid JSON");
  }

  return handler(new Request(request.url, { method: "POST", headers: request.headers, body, signal: request.signal }));
}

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

  const response = await handle(request);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(limitHeaders)) headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export { withRateLimit as GET, withRateLimit as POST, withRateLimit as DELETE };
