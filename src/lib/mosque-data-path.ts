import mosquesData from "../../public/data/mosques.json";
import timetableCoverage from "../../public/data/timetable-coverage.json";

export type MosqueLocation = {
  countryCode: string;
  citySlug: string;
};

const DEFAULT_LOCATION: MosqueLocation = {
  countryCode: "GB",
  citySlug: "sheffield",
};

const MOSQUE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCATION_SEGMENT_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function normalizeCountryCode(countryCode: string): string {
  const normalized = countryCode.trim().toLowerCase();
  if (!LOCATION_SEGMENT_RE.test(normalized)) {
    throw new Error(`Invalid countryCode: "${countryCode.slice(0, 32)}"`);
  }
  return normalized;
}

function normalizeCitySlug(citySlug: string): string {
  const normalized = citySlug.trim().toLowerCase();
  if (!LOCATION_SEGMENT_RE.test(normalized)) {
    throw new Error(`Invalid citySlug: "${citySlug.slice(0, 32)}"`);
  }
  return normalized;
}

export function normalizeMosqueSlugForPath(slug: string): string {
  const normalized = slug.trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 64 || !MOSQUE_SLUG_RE.test(normalized)) {
    throw new Error(`Invalid mosque slug: "${slug.slice(0, 80)}"`);
  }
  return normalized;
}

/** Public URL path segment for static mosque JSON (no trailing slash). */
export function getMosqueDataPublicBasePath(
  location: MosqueLocation,
  slug: string,
): string {
  const country = normalizeCountryCode(location.countryCode);
  const city = normalizeCitySlug(location.citySlug);
  const safeSlug = normalizeMosqueSlugForPath(slug);
  return `/data/mosques/${country}/${city}/${safeSlug}`;
}

export function getMosqueMonthlyJsonUrl(
  location: MosqueLocation,
  slug: string,
  monthFile: string,
  year?: number,
): string {
  const base = getMosqueDataPublicBasePath(location, slug);
  if (year !== undefined) {
    return `${base}/${year}/${monthFile}.json`;
  }
  return `${base}/${monthFile}.json`;
}

/** The year the month files without a year folder were published for. */
export const FIRST_TIMETABLE_YEAR = Math.min(...timetableCoverage.yearlessYears);

/**
 * The month files repeat every year. These are the folders to try for a year,
 * preferred first: its own, then earlier years, then (undefined) the files
 * without a year folder. Years before the first only have their own folder.
 */
export function monthlyFolderYears(year: number): (number | undefined)[] {
  if (year < FIRST_TIMETABLE_YEAR) return [year];
  const own = Array.from({ length: year - FIRST_TIMETABLE_YEAR + 1 }, (_, index) => year - index);
  return [...own, undefined];
}

/** Candidate monthly JSON paths for a year, preferred first. */
export function mosqueMonthlyFsCandidates(directory: string, monthFile: string, year: number): string[] {
  const base = directory.replace(/[\\/]+$/, "");
  return monthlyFolderYears(year).map((folder) =>
    folder === undefined ? `${base}/${monthFile}.json` : `${base}/${folder}/${monthFile}.json`,
  );
}

export function getMosqueRamadanJsonUrl(location: MosqueLocation, slug: string): string {
  return `${getMosqueDataPublicBasePath(location, slug)}/ramadan.json`;
}

/** Absolute filesystem directory for mosque JSON (Node scripts / seed). */
export function getMosqueDataFsDir(
  projectRoot: string,
  slug: string,
  location?: MosqueLocation,
): string {
  const resolved = location ?? resolveMosqueLocationForSlug(slug);
  const country = normalizeCountryCode(resolved.countryCode);
  const city = normalizeCitySlug(resolved.citySlug);
  const safeSlug = normalizeMosqueSlugForPath(slug);
  return `${projectRoot.replace(/[\\/]+$/, "")}/public/data/mosques/${country}/${city}/${safeSlug}`;
}

/** Resolve country/city for a slug from the static registry (defaults to Sheffield). */
export function resolveMosqueLocationForSlug(slug: string): MosqueLocation {
  const safeSlug = normalizeMosqueSlugForPath(slug);
  const mosques = mosquesData.mosques ?? [];

  for (const record of mosques) {
    if (record.slug.trim().toLowerCase() !== safeSlug) {
      continue;
    }
    const citySlug = record.citySlug.trim() || DEFAULT_LOCATION.citySlug;
    const countryCode = record.countryCode.trim() || DEFAULT_LOCATION.countryCode;
    return { countryCode, citySlug };
  }

  return DEFAULT_LOCATION;
}
