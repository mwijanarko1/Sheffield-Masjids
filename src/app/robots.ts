import type { MetadataRoute } from "next";
import { getCrawlOrigin } from "@/lib/crawl-origin";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getCrawlOrigin();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}

