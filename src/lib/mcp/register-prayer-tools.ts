import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import {
  getPrayerTimes,
  isMcpToolError,
  searchMosques,
  type McpPrayerTimesResult,
  type McpSearchResult,
  type McpToolError,
} from "@/lib/mcp/prayer-tools";

const mosqueSummarySchema = z.object({
  slug: z.string(),
  name: z.string(),
  city: z.string(),
  country: z.string(),
  address: z.string(),
  url: z.string(),
  website: z.string().optional(),
});

const searchOutputSchema = z.object({
  count: z.number().int(),
  totalMatches: z.number().int(),
  returnedCount: z.number().int(),
  hasMore: z.boolean(),
  mosques: z.array(mosqueSummarySchema),
});

const prayerTimesOutputSchema = z.object({
  mosque: mosqueSummarySchema,
  date: z.string(),
  timezone: z.string(),
  adhan: z.object({
    fajr: z.string(),
    sunrise: z.string(),
    dhuhr: z.string(),
    asr: z.string(),
    maghrib: z.string(),
    isha: z.string(),
  }),
  iqamah: z.object({
    fajr: z.string(),
    dhuhr: z.string(),
    asr: z.string(),
    maghrib: z.string(),
    isha: z.string(),
    jummah: z.string().nullable(),
  }).nullable(),
  jummah: z.string().optional(),
});

const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
  idempotentHint: true,
} as const;

function toolResult(data: McpSearchResult | McpPrayerTimesResult) {
  return {
    structuredContent: data,
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

// Text only: some clients check structured content against the success schema.
function toolError({ error, candidates }: McpToolError) {
  const text = candidates ? JSON.stringify({ error, candidates }, null, 2) : error;
  return {
    isError: true as const,
    content: [{ type: "text" as const, text }],
  };
}

export function registerPrayerTools(server: McpServer): void {
  server.registerTool(
    "search_mosques",
    {
      title: "Search mosques",
      description:
        "Use this when the user wants to find a mosque in the Masjidly directory by name, city, or country. Returns matching mosques with slug, address, and page URL, plus totalMatches and hasMore. To compare every mosque in a city, repeat with a higher offset until hasMore is false. Do not use for prayer times; call get_prayer_times after resolving a slug.",
      inputSchema: z.object({
        query: z
          .string()
          .min(1)
          .describe("Mosque name, city, or country search text."),
        city: z
          .string()
          .optional()
          .describe("Optional city name or city slug filter, for example sheffield."),
        country: z
          .string()
          .optional()
          .describe("Optional country name or ISO country code filter, for example GB."),
        limit: z
          .number()
          .int()
          .min(1)
          .max(50)
          .optional()
          .describe("Maximum matches to return. Defaults to 20."),
        offset: z
          .number()
          .int()
          .min(0)
          .optional()
          .describe("Number of matches to skip, for the next page. Defaults to 0."),
      }),
      outputSchema: searchOutputSchema,
      annotations: readOnlyAnnotations,
    },
    async ({ query, city, country, limit, offset }) => {
      const result = await searchMosques({ query, city, country, limit, offset });
      if (isMcpToolError(result)) return toolError(result);
      return toolResult(result);
    },
  );

  server.registerTool(
    "get_prayer_times",
    {
      title: "Get prayer times",
      description:
        "Use this when the user asks for adhan or iqamah prayer times for a mosque on a given date. Prefer a mosque slug from search_mosques. An omitted date uses today in Europe/London; use an explicit date when the intended local date may differ. Report the returned date and mosque timezone, with adhan and iqamah labelled separately. iqamah is null when the mosque publishes no daily iqamah for that day; say daily iqamah is not published rather than estimating it. Jumu'ah times are only set on Fridays, in iqamah.jummah or, when iqamah is null, in the top-level jummah; report all published Jumu'ah sittings whenever either field provides them. Only the requested year's published timetable is returned; if it is not available, say so and do not substitute another year or date. If a name matches several mosques, ask which one. Do not invent times or present one mosque's iqamah as a city-wide time.",
      inputSchema: z.object({
        mosque: z
          .string()
          .min(1)
          .describe("Mosque slug or exact name, for example madina-masjid-sheffield."),
        date: z
          .string()
          .optional()
          .describe("Intended date at the mosque, in YYYY-MM-DD. If omitted, the date is today in Europe/London."),
      }),
      outputSchema: prayerTimesOutputSchema,
      annotations: readOnlyAnnotations,
    },
    async ({ mosque, date }) => {
      const result = await getPrayerTimes({ mosque, date });
      if (isMcpToolError(result)) return toolError(result);
      return toolResult(result);
    },
  );
}
