import type { Mosque } from "@/types/prayer-times";
import { getBaseUrl } from "@/lib/site";
import { isCityCalendar } from "@/lib/mosque-cities";

interface MosqueJsonLdProps {
  mosque: Mosque;
}

interface MosqueJsonLdData {
  "@context": string;
  "@type": string;
  "@id": string;
  name: string;
  description: string;
  url: string;
  geo?: { "@type": string; latitude: number; longitude: number };
  sameAs?: string;
  about?: {
    "@type": string;
    name: string;
    geo: { "@type": string; latitude: number; longitude: number };
    address: { "@type": string; addressLocality: string; addressCountry: string };
  };
  address?: {
    "@type": string;
    streetAddress: string;
    addressLocality: string;
    addressCountry: string;
  };
}

/**
 * JSON-LD LocalBusiness schema for mosque pages.
 * Helps search engines understand the entity and show rich results for "[mosque name] prayer times" searches.
 */
export default function MosqueJsonLd({ mosque }: MosqueJsonLdProps) {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/mosques/${mosque.slug}`;

  const cityCalendar = isCityCalendar(mosque);
  const jsonLd: MosqueJsonLdData = {
    "@context": "https://schema.org",
    "@type": cityCalendar ? "WebPage" : "PlaceOfWorship",
    "@id": url,
    name: cityCalendar ? `${mosque.cityName} Prayer Times` : mosque.name,
    description: cityCalendar
      ? `Adhan prayer times for ${mosque.cityName}, ${mosque.countryName} from the official city timetable. Daily timetables and monthly schedules.`
      : `Adhan and iqamah times for ${mosque.name} in ${mosque.cityName}. Daily timetables, monthly schedules, and Ramadan times.`,
    url,
    ...(cityCalendar
      ? {
          about: {
            "@type": "Place",
            name: mosque.cityName,
            geo: {
              "@type": "GeoCoordinates",
              latitude: mosque.lat,
              longitude: mosque.lng,
            },
            address: {
              "@type": "PostalAddress",
              addressLocality: mosque.cityName,
              addressCountry: mosque.countryCode,
            },
          },
        }
      : {
          geo: {
            "@type": "GeoCoordinates",
            latitude: mosque.lat,
            longitude: mosque.lng,
          },
        }),
    ...(mosque.website && { sameAs: mosque.website }),
  };

  // Only a real mosque has a street address; city calendars must not claim one.
  if (!cityCalendar) {
    jsonLd.address = {
      "@type": "PostalAddress",
      streetAddress: mosque.address,
      addressLocality: mosque.cityName,
      addressCountry: mosque.countryCode,
    };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
