import type { Metadata } from "next";
import Link from "next/link";
import { ArticleRows, CoverImage } from "@/components/marketing/Articles";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import RamadanCountdown from "@/components/marketing/RamadanCountdown";
import { IMAGES } from "@/content/articles";
import { getArticles } from "@/lib/articles";
import { getDateInSheffield } from "@/lib/prayer-times";
import { getRamadan } from "@/lib/ramadan-date";
import { pageMetadata } from "@/lib/page-metadata";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";

const title = "Ramadan: When It Starts and What It Is";
const description =
  "Countdown to Ramadan, what the month of fasting is, who fasts, and articles to help you prepare.";

export const metadata: Metadata = pageMetadata(title, description, "/ramadan");

export const dynamic = "force-dynamic";

const longDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default async function RamadanPage() {
  const now = new Date();
  const { year, month, day } = getDateInSheffield(now);
  const ramadan = getRamadan(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  const articles = (await getArticles("blog")).filter((article) => article.ramadan);

  return (
    <SkyPage sky="maghrib">
      <PageHead
        title="Ramadan"
        sky="maghrib"
        below={
          ramadan.status === "now" ? (
            <p className={styles.lead}>
              Ramadan {ramadan.year} is here. Today is around day {ramadan.day}.
            </p>
          ) : (
            <>
              <RamadanCountdown target={ramadan.start.getTime()} renderedAt={now.getTime()} />
              <p className={styles.lead}>
                Ramadan {ramadan.year} is expected to begin on {longDate.format(ramadan.start)}. The exact day depends
                on the sighting of the moon, so check with your mosque.
              </p>
            </>
          )
        }
      />
      {IMAGES.ramadan ? (
        <div data-sky="isha" className={styles.section}>
          <CoverImage image={IMAGES.ramadan} />
        </div>
      ) : null}
      <section data-sky="isha" className={styles.split}>
        <h2>What is Ramadan?</h2>
        <p>
          Ramadan is the ninth month of the Islamic calendar, and the month in which the Quran was sent down (
          <a href="https://quran.com/2/185">Quran 2:185</a>).
        </p>
        <p>
          Muslims fast every day of it, from dawn until sunset, without food, drink or marital relations (
          <a href="https://quran.com/2/187">Quran 2:187</a>). The aim the Quran gives is mindfulness of God (
          <a href="https://quran.com/2/183">Quran 2:183</a>).
        </p>
        <p>
          Not everyone has to fast. Someone who is ill or travelling can make up the days later (
          <a href="https://quran.com/2/184">Quran 2:184</a>). Children are not required to, and there are further
          allowances, for example in old age or pregnancy (see{" "}
          <Link href="/blog/who-does-not-have-to-fast">who does not have to fast</Link>). Ask a scholar you trust
          about your own case, and a doctor if your health is at risk.
        </p>
        <p>
          Nights bring extra prayers in the mosque, called tarawih. The last ten nights include Laylat al-Qadr, which
          the Quran calls better than a thousand months (<a href="https://quran.com/97">Quran 97</a>). The month ends
          with the festival of Eid al-Fitr.
        </p>
      </section>
      {articles.length > 0 ? (
        <section data-sky="isha" className={styles.split}>
          <h2>Read about Ramadan</h2>
          <ArticleRows section="blog" articles={articles} />
        </section>
      ) : null}
      <nav data-sky="isha" className={`${styles.section} ${styles.links}`} aria-label="Ramadan tools">
        <Link href="/ramadan/timetables">Mosque Ramadan timetables</Link>
        <Link href={MASJIDLY_WEB_APP_URL}>Today&apos;s prayer times</Link>
      </nav>
    </SkyPage>
  );
}
