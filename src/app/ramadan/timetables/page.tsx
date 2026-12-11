import type { Metadata } from "next";
import Link from "next/link";
import { join } from "node:path";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import { getMosqueRamadanJsonUrl } from "@/lib/mosque-data-path";
import { getMosques } from "@/lib/mosques";
import { RAMADAN_MOSQUE_SLUGS } from "@/lib/ramadan-keys";
import { readRepoFile } from "@/lib/read-repo-file";

const title = "Ramadan Timetables from Local Mosques";
const description =
  "Published Ramadan timetables from Sheffield mosques, with daily adhan times for suhoor and iftar. Choose your mosque.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ramadan/timetables" },
  openGraph: { title, description, url: "/ramadan/timetables", type: "website" },
};

export const revalidate = 3600;

async function getPublishedRamadanTimetables() {
  const published = new Set(RAMADAN_MOSQUE_SLUGS);
  const candidates = (await getMosques()).filter((mosque) => published.has(mosque.slug));
  const results = await Promise.all(
    candidates.map(async (mosque) => {
      try {
        const path = join(process.cwd(), "public", getMosqueRamadanJsonUrl(mosque, mosque.slug));
        const { gregorian_start } = JSON.parse(await readRepoFile(path)) as { gregorian_start: string };
        return { mosque, year: gregorian_start.slice(0, 4) };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        console.warn("Ramadan timetable unavailable for", mosque.slug, error);
        return null;
      }
    }),
  );
  return results.filter((result) => result !== null);
}

export default async function RamadanTimetablesPage() {
  const timetables = await getPublishedRamadanTimetables();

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
            a mosque releases them. For other days, see <Link href="/prayer-times" className="underline">today&apos;s prayer times</Link>.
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
