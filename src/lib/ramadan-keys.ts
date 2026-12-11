/**
 * Mosques with a published ramadan.json in public/data.
 * Generated from the files on disk; regenerate when a ramadan.json is
 * added or removed. When Convex is unavailable, the Ramadan hub and sitemap
 * probe only these, so a Worker request never spends hundreds of subrequests
 * checking every mosque.
 */
export const RAMADAN_MOSQUE_SLUGS: readonly string[] = [
  "al-rahman-mosque",
  "darululoom-siddiqia-masjid",
  "jamia-masjid-ghausia",
  "madina-masjid-sheffield",
  "masjid-al-huda-sheffield",
  "masjid-quba-education-centre",
  "masjid-risalah",
  "masjid-sunnah-sheffield",
  "muslim-welfare-house",
  "sheffield-grand-mosque",
];
