import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

/** Next replaces a parent's `openGraph` whole, so every page that sets one must repeat the share image. */
export const SHARE_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "Masjidly logo" };

/** Search results cut longer titles. */
const TITLE_LIMIT = 60;

/** The title, canonical and share tags of a page. A long title drops the brand. */
export function pageMetadata(title: string, description: string, url: string): Metadata {
  const branded = `${title} | ${SITE_NAME}`;
  const absolute = title.includes(SITE_NAME) || branded.length > TITLE_LIMIT ? title : branded;
  return {
    title: { absolute },
    description,
    alternates: { canonical: url },
    openGraph: {
      title: absolute,
      description,
      url,
      type: "website",
      siteName: SITE_NAME,
      locale: "en_GB",
      images: [SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", title: absolute, description, images: [SHARE_IMAGE] },
  };
}
