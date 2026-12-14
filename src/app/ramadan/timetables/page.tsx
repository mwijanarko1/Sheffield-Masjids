import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import { listPublishedRamadanTimetables } from "@/lib/published-ramadan";
import { pageMetadata } from "@/lib/page-metadata";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";

const title = "Ramadan Timetables from Local Mosques";
const description =
  "Browse published Ramadan timetables by mosque and year, with daily prayer times for suhoor and iftar.";

export const metadata: Metadata = pageMetadata(title, description, "/ramadan/timetables");

// Rendered per request so the list matches the timetable pages and the sitemap.
export const dynamic = "force-dynamic";

export default async function RamadanTimetablesPage() {
  const timetables = await listPublishedRamadanTimetables();

  return (
    <SkyPage sky="maghrib">
      <PageHead
        title="Ramadan timetables"
        sky="maghrib"
        backHref="/ramadan"
        backLabel="Ramadan"
        below={
          <p className={styles.lead}>
            These are the Ramadan timetables mosques have published so far, labelled by year. New ones appear here when
            a mosque releases them. For other days, see <Link href={MASJIDLY_WEB_APP_URL} className="font-semibold">today&apos;s prayer times</Link>.
          </p>
        }
      />
      <section data-sky="isha" className={styles.section}>
        <h2>Choose your mosque</h2>
        <ul className={styles.rows}>
          {timetables.map(({ mosque, year }) => (
            <li key={mosque.slug}>
              <p className={styles.rowName}>
                <Link href={`/mosques/${mosque.slug}/ramadan-timetable`} prefetch={false}>
                  {mosque.name} <small>Ramadan {year} timetable</small>
                </Link>
              </p>
              <span className={styles.rowDetail}>{mosque.cityName}</span>
            </li>
          ))}
        </ul>
      </section>
    </SkyPage>
  );
}
