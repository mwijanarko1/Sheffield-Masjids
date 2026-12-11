import type { Metadata } from "next";
import Link from "next/link";
import MosqueSearch from "@/components/marketing/MosqueSearch";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import { getMosques } from "@/lib/mosques";
import { describeEntries, getMosqueCities, isCityCalendar } from "@/lib/mosque-cities";

export const dynamic = "force-dynamic";

const directoryMetadata: Metadata = {
  title: "Mosque Directory: Prayer Times by City",
  description: "Browse mosques by city and country. Find local mosque prayer times, adhan and iqamah schedules, monthly timetables and addresses.",
  alternates: { canonical: "/mosques" },
  openGraph: {
    title: "Mosque Directory: Prayer Times by City",
    description: "Find local mosques and their prayer timetables by city and country.",
    url: "/mosques",
  },
};

interface MosqueDirectoryProps {
  searchParams: Promise<{ q?: string | string[] }>;
}

async function readQuery(searchParams: MosqueDirectoryProps["searchParams"]) {
  const { q } = await searchParams;
  return typeof q === "string" ? q.trim().slice(0, 80) : "";
}

export async function generateMetadata({ searchParams }: MosqueDirectoryProps): Promise<Metadata> {
  return (await readQuery(searchParams))
    ? { ...directoryMetadata, robots: { index: false, follow: true } }
    : directoryMetadata;
}

export default async function MosqueDirectoryPage({ searchParams }: MosqueDirectoryProps) {
  const query = await readQuery(searchParams);
  const mosques = await getMosques();
  const cities = getMosqueCities(mosques);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = query
    ? mosques.filter((mosque) => {
        const text = `${mosque.name} ${mosque.cityName} ${mosque.address}`.toLowerCase();
        return words.every((word) => text.includes(word));
      })
    : [];
  // Biggest country first, as on the home page.
  const countries = [...new Set(cities.map((city) => city.countryName))]
    .map((name) => {
      const inCountry = cities.filter((city) => city.countryName === name);
      return { name, cities: inCountry, total: inCountry.reduce((sum, city) => sum + city.mosques.length, 0) };
    })
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  const count = (name: string) =>
    describeEntries(mosques.filter((mosque) => mosque.countryName === name));

  return (
    <SkyPage>
      <PageHead
        title="Mosques and prayer times by city"
        below={
          <>
            <p className={styles.lead}>
              Browse {describeEntries(mosques)} across {cities.length} cities, including Sheffield.
              Choose a city, then a mosque to see its prayer times, iqamah schedule and address.
              Some places publish one calendar per city rather than per mosque; those are labelled as city prayer times.
              Congregation times vary between mosques, so check the timetable for the mosque you plan to visit.
            </p>
            <MosqueSearch key={query} defaultValue={query} />
          </>
        }
      />
      <div data-sky="dhuhr">
        {query ? (
          <section className={styles.section}>
            <h2>
              {describeEntries(matches)} {matches.length === 1 ? "matches" : "match"} &ldquo;{query}&rdquo;
            </h2>
            {matches.length === 0 ? <p className={styles.lead}>Try a shorter name, or the city.</p> : null}
            <ul className={styles.rows}>
              {matches.slice(0, 50).map((mosque) => (
                <li key={mosque.slug}>
                  <p className={styles.rowName}>
                    <Link href={`/mosques/${mosque.slug}`} prefetch={false}>{mosque.name}</Link>
                  </p>
                  {isCityCalendar(mosque) ? (
                    <p className={styles.rowDetail}>City prayer times</p>
                  ) : (
                    <p className={styles.rowDetail}>{mosque.address}</p>
                  )}
                </li>
              ))}
            </ul>
            {matches.length > 50 ? <p className={styles.lead}>Showing the first 50. Add a word to narrow the search.</p> : null}
            <div className={styles.actions}>
              <Link href="/mosques" className={`liquid-glass ${styles.button}`}>Show all cities</Link>
            </div>
          </section>
        ) : (
          countries.map((country) => (
            <section key={country.name} className={styles.split}>
              <h2>
                {country.name}
                <span className={styles.countryCount}>{count(country.name)}</span>
              </h2>
              <ul className={styles.names}>
                {country.cities.map((city) => (
                  <li key={city.href}>
                    <Link href={city.href} prefetch={false}>
                      <span>
                        {city.name}
                        <span className="sr-only">
                          {city.mosques.every(isCityCalendar)
                            ? " city prayer times"
                            : ` mosques and prayer times`}
                        </span>
                      </span>
                      <span>
                        {city.mosques.every(isCityCalendar) ? (
                          <>
                            city times
                            <span className="sr-only">, city prayer times</span>
                          </>
                        ) : (
                          <>
                            {city.mosques.length}
                            <span className="sr-only"> {city.mosques.length === 1 ? "mosque" : "mosques"}</span>
                          </>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </SkyPage>
  );
}
