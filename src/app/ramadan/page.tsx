import type { Metadata } from "next";
import Link from "next/link";
import { join } from "node:path";
import MarketingShell from "@/components/marketing/MarketingShell";
import { PageHead } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/marketing.module.css";
import { getMosqueRamadanJsonUrl } from "@/lib/mosque-data-path";
import { getMosques } from "@/lib/mosques";
import { readRepoFile } from "@/lib/read-repo-file";

const title = "Ramadan Timetables from Local Mosques";
const description =
  "Published Ramadan timetables from Sheffield mosques, with daily adhan times for suhoor and iftar. Choose your mosque.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ramadan" },
  openGraph: { title, description, url: "/ramadan", type: "website" },
};

export const revalidate = 3600;

async function getPublishedRamadanTimetables() {
  const results = await Promise.all(
    (await getMosques()).map(async (mosque) => {
      try {
        const path = join(process.cwd(), "public", getMosqueRamadanJsonUrl(mosque, mosque.slug));
        const { gregorian_start } = JSON.parse(await readRepoFile(path)) as { gregorian_start: string };
        return { mosque, year: gregorian_start.slice(0, 4) };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    }),
  );
  return results.filter((result) => result !== null);
}

export default async function RamadanPage() {
  const timetables = await getPublishedRamadanTimetables();

  return (
    <MarketingShell header={false}>
      <PageHead title="Ramadan timetables" />
      <div className={styles.pageBody}>
        <section>
          <h2>Choose your mosque</h2>
          <p>
            These are the Ramadan timetables mosques have published so far, labelled by year. New ones appear here when
            a mosque releases them. For other days, see <Link href="/prayer-times">today&apos;s prayer times</Link>.
          </p>
          <ul className={styles.linkList}>
            {timetables.map(({ mosque, year }) => (
              <li key={mosque.slug}>
                <Link href={`/mosques/${mosque.slug}/ramadan-timetable`} prefetch={false}>
                  {mosque.name} Ramadan {year} timetable
                </Link>
                <span>{mosque.cityName}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </MarketingShell>
  );
}
