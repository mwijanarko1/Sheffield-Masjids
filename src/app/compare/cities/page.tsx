import type { Metadata } from "next";
import CompareCityIndex from "@/components/marketing/CompareCityIndex";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import { getCompareCities } from "@/lib/mosque-cities";
import { getMosques } from "@/lib/mosques";

// Served at masjidly.com/compare (see src/proxy.ts). The web host keeps the app screen there.
const title = "Compare Iqamah and Jummah Prayer Times by City";
const description =
  "Compare daily iqamah times and Jumu'ah (Jummah) prayer times across the mosques in your city, from each mosque's published timetable.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/compare" },
  openGraph: { title, description, url: "/compare", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const dynamic = "force-dynamic";

export default async function CompareCitiesPage() {
  const cities = getCompareCities(await getMosques());
  // Biggest country first, as in the mosque directory.
  const countries = [...new Set(cities.map((city) => city.countryName))]
    .map((name) => ({
      name,
      cities: cities
        .filter((city) => city.countryName === name)
        .map((city) => ({ href: city.href, name: city.name, mosques: city.mosques.length })),
    }))
    .sort((a, b) => b.cities.length - a.cities.length || a.name.localeCompare(b.name));
  return (
    <SkyPage>
      <PageHead
        title="Compare mosque prayer times"
        backHref="/mosques"
        backLabel="All cities and mosques"
        below={<p className={styles.lead}>Choose a city to compare iqamah and Jumu&apos;ah prayer times across its mosques.</p>}
      />
      <div data-sky="sunrise">
        <CompareCityIndex countries={countries} />
      </div>
    </SkyPage>
  );
}
