import type { Mosque } from "@/types/prayer-times";

/** True for city-wide calendar entries (Indonesia, Egypt, Saudi Arabia, UAE), not a single mosque. */
export function isCityCalendar(mosque: Mosque): boolean {
  return mosque.kind === "city";
}

export interface KindSplit {
  mosques: Mosque[];
  cityCalendars: Mosque[];
}

/** Split a set of entries into real mosques and city-wide calendars. */
export function splitByKind(mosques: Mosque[]): KindSplit {
  const mosqueList: Mosque[] = [];
  const cityCalendarList: Mosque[] = [];
  for (const mosque of mosques) {
    (isCityCalendar(mosque) ? cityCalendarList : mosqueList).push(mosque);
  }
  return { mosques: mosqueList, cityCalendars: cityCalendarList };
}

/** "0 mosques" / "326 mosques" / "15 cities" / "478 mosques · 10 cities": honest count for mixed sets. */
export function describeEntries(mosques: Mosque[]): string {
  const { mosques: real, cityCalendars } = splitByKind(mosques);
  const parts: string[] = [];
  if (real.length > 0 || cityCalendars.length === 0) {
    parts.push(`${real.length} ${real.length === 1 ? "mosque" : "mosques"}`);
  }
  if (cityCalendars.length > 0) parts.push(`${cityCalendars.length} ${cityCalendars.length === 1 ? "city" : "cities"}`);
  return parts.join(" · ");
}

export function getMosqueCities(mosques: Mosque[]) {
  const cities = new Map<string, { href: string; name: string; countryName: string; mosques: Mosque[] }>();
  for (const mosque of mosques) {
    const href = `/cities/${mosque.countryCode.toLowerCase()}/${mosque.citySlug}`;
    const city = cities.get(href) ?? { href, name: mosque.cityName, countryName: mosque.countryName, mosques: [] };
    city.mosques.push(mosque);
    cities.set(href, city);
  }
  return Array.from(cities.values()).sort((a, b) => a.countryName.localeCompare(b.countryName) || a.name.localeCompare(b.name));
}
