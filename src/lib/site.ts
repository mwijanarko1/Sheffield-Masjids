export const SITE_NAME = "Masjidly";

/** Let the stores select the storefront and language. Keep these in sync with public/masjidly/latest.json. */
export const MASJIDLY_APP_STORE_URL =
  "https://apps.apple.com/app/id6767841833";
const isDev = process.env.NODE_ENV === "development";
/** Dev uses localhost and web.localhost, so links stay local. */
export const MASJIDLY_SITE_LINK = isDev ? `http://localhost:${process.env.PORT || 3000}` : "https://masjidly.com";
export const MASJIDLY_WEB_APP_URL = isDev
  ? `http://web.localhost:${process.env.PORT || 3000}`
  : "https://web.masjidly.com";
export const MASJIDLY_PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly";
/** Public Turnstile site key for forms that post to /api/contact. */
export const TURNSTILE_SITE_KEY =
  process.env.NODE_ENV === "production" ? "0x4AAAAAAGqDOR-XG43Cf7oh" : "1x00000000000000000000AA";

/** Default document title: lead with the main search phrase people use. */
export const SITE_TITLE = `Mosque Prayer Times: Adhan & Iqamah | ${SITE_NAME}`;
export const SITE_DESCRIPTION =
  "Find published adhan and iqamah times for mosques worldwide. Browse by city and country, or get the free Masjidly app for iPhone and Android.";

const DEFAULT_SITE_URL = "https://masjidly.com";

export const HIDDEN_MOSQUE_SLUGS = new Set<string>();

export function getBaseUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!rawUrl) {
    return DEFAULT_SITE_URL;
  }

  const normalized = rawUrl.replace(/\/+$/, "");

  try {
    return new URL(normalized).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}
