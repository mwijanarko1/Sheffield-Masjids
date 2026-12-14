import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";

const title = "About Masjidly";
const description =
  "Masjidly shows the adhan and iqamah times your mosque publishes, on the web and in a free app for iPhone and Android.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, url: "/about", siteName: "Masjidly", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function AboutPage() {
  return (
    <SkyPage>
      <PageHead
        title={title}
        below={<p className={styles.lead}>Adhan and iqamah times as your mosque publishes them.</p>}
      />
      <section data-sky="sunrise" className={styles.split}>
        <h2>Your mosque&apos;s times, not a calculation</h2>
        <p>
          Masjidly takes its times from the timetable each mosque publishes. They are not calculated from your location.
          When a mosque has not published a time, we do not guess one.
        </p>
        <p>
          Each mosque sets its own iqamah times, so two mosques on the same street can differ. Choose the mosque you
          attend and check the date shown.
        </p>
      </section>
      <section data-sky="dhuhr" className={styles.split}>
        <h2>On the web and on your phone</h2>
        <p>
          You can read <Link href="/prayer-times">today&apos;s prayer times</Link> without installing anything or signing
          in. The free app for iPhone and Android adds reminders, widgets and offline access, with no ads and no account.
        </p>
      </section>
      <section data-sky="asr" className={styles.split}>
        <h2>Where it started</h2>
        <p>
          Masjidly began as Sheffield Masjids, a prayer time directory for the city&apos;s mosques. It now covers mosques
          across the UK and beyond. <Link href="/mosques">Find yours in the directory</Link>.
        </p>
      </section>
      <section data-sky="maghrib" className={styles.split}>
        <h2>Accuracy and corrections</h2>
        <p>
          We check timetables against the mosque&apos;s published schedule when we add or revise them. We review
          changes as new schedules and correction reports reach us. The timing varies by mosque, so an announcement
          from your mosque may reach you before it appears here.
        </p>
        <p>
          A mosque&apos;s own announcements come first. Times can change at short notice for Ramadan, Eid, weather or
          building access, so confirm with the mosque before an important journey.
        </p>
        <p>
          If a time, address or link looks wrong, <Link href="/contact">send us the published source</Link>.
          We check the report against the source and correct the listing if it differs.
        </p>
      </section>
      <nav data-sky="isha" className={`${styles.section} ${styles.links}`} aria-label="Related information">
        <Link href="/contact">Contact</Link>
        <Link href="/privacy">Privacy policy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/#get-app">Get the app</Link>
      </nav>
    </SkyPage>
  );
}
