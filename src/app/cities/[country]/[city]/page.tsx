import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CityMosques from "@/components/marketing/CityMosques";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import { getMosques } from "@/lib/mosques";
import { describeEntries, getCompareCities, getMosqueCities, isCityCalendar } from "@/lib/mosque-cities";
import { pageMetadata } from "@/lib/page-metadata";

interface CityPageProps {
  params: Promise<{ country: string; city: string }>;
}

export const dynamic = "force-dynamic";

async function getCity(params: CityPageProps["params"]) {
  const { country, city } = await params;
  const cities = getMosqueCities(await getMosques());
  return cities.find((item) => item.href === `/cities/${country}/${city}`);
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const city = await getCity(params);
  if (!city) return { title: "City Not Found", robots: { index: false, follow: false } };
  // "Prayer times sheffield" searches land on the homepage; this page is the better answer.
  if (city.href === "/cities/gb/sheffield") {
    return pageMetadata(
      "Prayer Times in Sheffield: Adhan & Iqamah",
      `Sheffield prayer times from ${describeEntries(city.mosques)}: adhan, iqamah and Jumu'ah, with monthly timetables and addresses.`,
      city.href,
    );
  }
  const cityOnly = city.mosques.every(isCityCalendar);
  // A bare city name is ambiguous abroad (Nottingham is in two countries) and repeats a city calendar's title.
  const place = city.href.startsWith("/cities/gb/") ? city.name : `${city.name}, ${city.countryName}`;
  const title = cityOnly ? `${place} Prayer Times` : `${place} Mosques & Prayer Times`;
  const description = cityOnly
    ? `Find adhan prayer times for ${city.name}, ${city.countryName}, from the official city timetable, with monthly schedules.`
    : `Find mosque prayer times in ${city.name}, ${city.countryName}. Browse adhan and iqamah times, monthly timetables and addresses for local mosques.`;
  return pageMetadata(title, description, city.href);
}

export default async function CityPage({ params }: CityPageProps) {
  const city = await getCity(params);
  if (!city) notFound();
  const cityOnly = city.mosques.every(isCityCalendar);
  const compare = getCompareCities(city.mosques)[0];
  return (
    <SkyPage>
      <PageHead
        title={cityOnly ? `${city.name} prayer times` : `${city.name} mosques and prayer times`}
        backHref="/mosques"
        backLabel="All cities and mosques"
        below={
          cityOnly ? (
            <p className={styles.lead}>
              {city.countryName} publishes one official timetable per city rather than per mosque.
              Below are the daily adhan times for {city.name}, with monthly timetables.
            </p>
          ) : (
            <>
              <p className={styles.lead}>
                Find adhan and iqamah schedules for {describeEntries(city.mosques)} in {city.name}, {city.countryName}.
                Choose below for daily adhan times, monthly timetables and, for mosques, congregation times and location.
              </p>
              {compare ? (
                <p className={styles.lead}>
                  <Link href={compare.href} className="underline">
                    Compare iqamah and Jumu&apos;ah prayer times in {city.name}
                  </Link>
                </p>
              ) : null}
            </>
          )
        }
      />
      <CityMosques
        cityName={city.name}
        mosques={city.mosques.map(({ slug, name, address, kind }) => ({ slug, name, address, kind }))}
      />
    </SkyPage>
  );
}
