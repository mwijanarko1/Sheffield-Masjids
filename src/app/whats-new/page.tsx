import type { Metadata } from "next";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import StoreLinks from "@/components/marketing/StoreLinks";
import { pageMetadata } from "@/lib/page-metadata";
import { formatStoreDate, STORE_PLATFORMS } from "@/lib/store-data";

const title = "What's new";
const description = "Release notes for the Masjidly app on iPhone and Android.";

export const metadata: Metadata = pageMetadata("What's New in Masjidly", description, "/whats-new");

export default function WhatsNewPage() {
  return (
    <SkyPage sky="isha">
      <PageHead
        title={title}
        sky="isha"
        compact
        below={
          <>
            <p className={styles.lead}>{description}</p>
            <nav className={styles.actions} aria-label="Platform">
              {STORE_PLATFORMS.map(({ id, label }) => (
                <a key={id} href={`#${id}`} className={`liquid-glass ${styles.button}`}>
                  {label}
                </a>
              ))}
            </nav>
          </>
        }
      />
      <div data-sky="isha">
        {STORE_PLATFORMS.map(({ id, label, releases }) => (
          <section key={id} id={id} className={`${styles.section} scroll-mt-24`}>
            <h2>{label}</h2>
            <ul className={styles.releases}>
              {releases.map(({ version, date, notes }) => (
                <li key={version}>
                  <div>
                    <h3>Version {version}</h3>
                    <time dateTime={date}>{formatStoreDate(date)}</time>
                  </div>
                  <ul>
                    {notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className={styles.section}>
          <StoreLinks variant="solid" />
        </section>
      </div>
    </SkyPage>
  );
}
