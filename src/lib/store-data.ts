import data from "@/content/store.json";

export const STORE_PLATFORMS = [
  { id: "ios", label: "iPhone", ...data.ios },
  { id: "android", label: "Android", ...data.android },
] as const;

export type StoreReview = {
  author: string;
  date: string;
  stars: number;
  title?: string;
  text: string;
  lang?: string;
  translation?: string;
};

/** Shorter than this and a review says little more than "very useful". */
const DESCRIPTIVE_LENGTH = 70;

/** Reviews left off the site, by author. Kept here so a data refresh does not bring them back. */
const HIDDEN_AUTHORS = new Set(["Eso2005"]);

/** The descriptive written reviews from both stores, newest first. */
export const STORE_REVIEWS = STORE_PLATFORMS.flatMap(
  ({ label, reviews }: { label: string; reviews: readonly StoreReview[] }) =>
    reviews.map((review) => ({ ...review, platform: label })),
)
  .filter((review) => review.text.length >= DESCRIPTIVE_LENGTH && !HIDDEN_AUTHORS.has(review.author))
  .sort((a, b) => b.date.localeCompare(a.date));

/** "23 November 2026" */
export function formatStoreDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
}
