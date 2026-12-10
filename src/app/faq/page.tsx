import type { Metadata } from "next";
import { FAQS } from "@/components/marketing/faqs";
import MarketingShell from "@/components/marketing/MarketingShell";
import { PageHead } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/marketing.module.css";

const title = "Prayer Times and Masjidly App FAQs";
const description =
  "Where Masjidly gets mosque prayer times, what iqamah means, why jamaat times differ between mosques, and how to report a wrong time.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/faq" },
  openGraph: { title, description, url: "/faq", type: "website" },
};

export default function FaqPage() {
  return (
    <MarketingShell header={false}>
      <PageHead title="Frequently asked questions" />
      <div className={styles.pageBody}>
        {FAQS.map(({ question, answer }) => (
          <section key={question}>
            <h2>{question}</h2>
            <p>{answer}</p>
          </section>
        ))}
      </div>
    </MarketingShell>
  );
}
