import type { Metadata } from "next";
import Link from "next/link";
import MosqueSearch from "@/components/marketing/MosqueSearch";
import RequestMosqueButton from "@/components/marketing/RequestMosqueButton";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import { getMosques } from "@/lib/mosques";
import { describeEntries, getMosqueCities, isCityCalendar } from "@/lib/mosque-cities";
import { pageMetadata } from "@/lib/page-metadata";

export const dynamic = "force-dynamic";

const directoryMetadata = pageMetadata(
  "Mosque Directory: Prayer Times by City",
  "Browse mosques by city and country. Find local mosque prayer times, adhan and iqamah schedules, monthly timetables and addresses.",
  "/mosques",
);

const PAGE = 50;

interface MosqueDirectoryProps {
  searchParams: Promise<{ q?: string | string[]; show?: string | string[] }>;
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
  const show = Math.max(PAGE, Number((await searchParams).show) || PAGE);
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
              Search by mosque name or city, then open a mosque for its adhan and iqamah times.
              City calendars show prayer start times only.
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
              {matches.slice(0, show).map((mosque, index) => (
                // "Show more" lands on the first new row, so Tab carries on from there.
                <li key={mosque.slug} id={index > 0 && index === show - PAGE ? "more" : undefined} className="scroll-mt-24">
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
            {matches.length > show ? (
              <p className={styles.lead}>Showing {show} of {matches.length}.</p>
            ) : null}
            <div className={styles.actions}>
              {matches.length > show ? (
                <a
                  href={`/mosques?${new URLSearchParams({ q: query, show: String(show + PAGE) }).toString()}#more`}
                  className={`liquid-glass ${styles.button}`}
                >
                  Show more
                </a>
              ) : null}
              {matches.length === 0 ? (
                <RequestMosqueButton className={`liquid-glass ${styles.button}`}>Request a mosque</RequestMosqueButton>
              ) : (
                <Link href="/mosques" className={`liquid-glass ${styles.button}`}>Show all cities</Link>
              )}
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
