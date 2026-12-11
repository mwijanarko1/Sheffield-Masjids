import { headers } from "next/headers";
import { getBaseUrl, MASJIDLY_WEB_APP_URL } from "@/lib/site";

/** The origin whose robots.txt and sitemap.xml this request is for. */
export async function getCrawlOrigin(): Promise<string> {
  const hostname = (await headers()).get("host")?.split(":")[0].toLowerCase();
  return hostname === new URL(MASJIDLY_WEB_APP_URL).hostname ? MASJIDLY_WEB_APP_URL : getBaseUrl();
}
