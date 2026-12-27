import {
  getPublishedPrayerTimes,
  isPublishedLookupError,
  listPublishedMosques,
  matchPublishedMosques,
  summarizeMosque,
  type PublishedMosqueSummary,
  type PublishedPrayerTimes,
} from "@/lib/published-prayer-times";

export type McpMosqueSummary = PublishedMosqueSummary;
type PublishedIqamah = NonNullable<PublishedPrayerTimes["iqamah"]>;
export type McpPrayerTimesResult = Omit<PublishedPrayerTimes, "source" | "iqamah"> & {
  /** `jummah` is null on every day except Friday. */
  iqamah: (Omit<PublishedIqamah, "jummah"> & { jummah: string | null }) | null;
};
export type McpToolError = { error: string; candidates?: McpMosqueSummary[] };
export type McpSearchResult = {
  count: number;
  totalMatches: number;
  returnedCount: number;
  hasMore: boolean;
  mosques: McpMosqueSummary[];
};

export async function searchMosques(args: {
  query: string;
  city?: string;
  country?: string;
  limit?: number;
  offset?: number;
}): Promise<McpSearchResult | McpToolError> {
  const query = args.query.trim();
  if (!query) return { error: "query is required." };

  const city = args.city?.trim().toLowerCase() || null;
  const country = args.country?.trim().toLowerCase() || null;
  const limit = Math.min(50, Math.max(1, Math.floor(args.limit ?? 20) || 20));
  const offset = Math.max(0, Math.floor(args.offset ?? 0) || 0);
  const needle = query.toLowerCase();

  const matches = listPublishedMosques()
    .filter((mosque) => {
      const citySlug = (mosque.citySlug || "sheffield").toLowerCase();
      const cityName = (mosque.cityName || "Sheffield").toLowerCase();
      const countryCode = (mosque.countryCode || "GB").toLowerCase();
      const countryName = (mosque.countryName || "United Kingdom").toLowerCase();

      if (city && citySlug !== city && cityName !== city) return false;
      if (country && countryCode !== country && countryName !== country) return false;

      return (
        mosque.name.toLowerCase().includes(needle) ||
        mosque.slug.includes(needle) ||
        cityName.includes(needle) ||
        countryName.includes(needle) ||
        mosque.address.toLowerCase().includes(needle)
      );
    });
  const mosques = matches.slice(offset, offset + limit).map(summarizeMosque);

  return {
    count: mosques.length,
    totalMatches: matches.length,
    returnedCount: mosques.length,
    hasMore: offset + mosques.length < matches.length,
    mosques,
  };
}

export async function getPrayerTimes(args: {
  mosque: string;
  date?: string;
}): Promise<McpPrayerTimesResult | McpToolError> {
  const mosqueInput = args.mosque.trim();
  if (!mosqueInput) return { error: "mosque is required." };

  // Prefer resolving the mosque first so search guidance stays clear.
  const candidates = matchPublishedMosques(mosqueInput);
  if (candidates.length === 0) {
    return {
      error: `mosque not found for "${mosqueInput}". Use search_mosques first.`,
    };
  }
  if (candidates.length > 1) {
    return {
      error: `"${mosqueInput}" matches ${candidates.length} mosques. Ask which one is meant, then call get_prayer_times with its slug.`,
      candidates: candidates.map(summarizeMosque),
    };
  }

  const result = await getPublishedPrayerTimes({
    mosque: candidates[0].slug,
    date: args.date,
    exactYear: true,
  });

  if (isPublishedLookupError(result)) {
    return { error: result.error };
  }

  const { source: _source, iqamah, ...payload } = result;
  const isFriday = new Date(`${result.date}T00:00:00Z`).getUTCDay() === 5;
  return {
    ...payload,
    iqamah: iqamah && { ...iqamah, jummah: (isFriday && iqamah.jummah) || null },
  };
}

export function isMcpToolError(
  value: McpToolError | McpSearchResult | McpPrayerTimesResult,
): value is McpToolError {
  return "error" in value;
}
