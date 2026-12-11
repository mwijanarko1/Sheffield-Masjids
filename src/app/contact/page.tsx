import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import { TURNSTILE_SITE_KEY } from "@/lib/site";
import ContactForm from "./ContactForm";

const title = "Contact Masjidly";
const description = "Report a wrong prayer time, ask us to add your mosque, or tell us about a problem with Masjidly.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/contact" },
  openGraph: { title, description, url: "/contact", siteName: "Masjidly", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ContactPage() {
  return (
    <SkyPage>
      <PageHead
        title={title}
        below={<p className={styles.lead}>Spotted a wrong time or a missing mosque? Tell us and we will check it.</p>}
      />
      <section data-sky="dhuhr" className={styles.split}>
        <h2>Send a message</h2>
        <p>
          For a timetable fix, include the mosque, the date and a link to its published timetable. For bookings,
          funerals or building access, contact the mosque directly.
        </p>
        <ContactForm siteKey={TURNSTILE_SITE_KEY} />
      </section>
      <nav data-sky="isha" className={`${styles.section} ${styles.links}`} aria-label="Related information">
        <Link href="/about">About</Link>
        <Link href="/privacy">Privacy policy</Link>
        <Link href="/terms">Terms</Link>
      </nav>
    </SkyPage>
  );
}
