import type { MetadataRoute } from "next";
import { getCrawlOrigin } from "@/lib/crawl-origin";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getCrawlOrigin();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Each dated comparison links to the next day. Some crawlers follow them despite rel="nofollow".
      disallow: "/compare/*?date=",
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}

