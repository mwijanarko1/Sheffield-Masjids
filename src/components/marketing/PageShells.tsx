import type { ReactNode } from "react";
import Link from "next/link";
import LiquidHero from "./LiquidHero";
import MarketingShell, { SiteNav } from "./MarketingShell";
import styles from "./marketing.module.css";

type HeadProps = {
  title: string;
  backHref?: string;
  backLabel?: string;
  /** Rendered between the back link and the title. */
  above?: ReactNode;
  /** Rendered under the title. */
  below?: ReactNode;
};

/** The Fajr header under the navigation. Use inside `<MarketingShell header={false}>`. */
export function PageHead({ title, backHref, backLabel, above, below }: HeadProps) {
  return (
    <>
      <SiteNav />
      <LiquidHero className={styles.pageHead}>
        <div className={styles.pageHeadInner}>
          {backHref ? (
            <Link href={backHref} className={styles.back}>
              <span aria-hidden>←</span> {backLabel}
            </Link>
          ) : null}
          {above}
          <h1>{title}</h1>
          {below}
        </div>
      </LiquidHero>
    </>
  );
}

/** A reading page: Fajr header over a light sheet. */
export function ContentPage({
  title,
  backHref = "/prayer-times",
  backLabel = "Back to prayer times",
  children,
}: Pick<HeadProps, "title" | "backHref" | "backLabel"> & { children: ReactNode }) {
  return (
    <MarketingShell header={false}>
      <PageHead title={title} backHref={backHref} backLabel={backLabel} />
      <div className={styles.pageBody}>{children}</div>
    </MarketingShell>
  );
}

/** A mosque's page: Fajr header over a night sheet, for widgets drawn in white. */
export function MosqueSheet({ children, ...head }: HeadProps & { children: ReactNode }) {
  return (
    <div className={styles.wide}>
      <MarketingShell header={false}>
        <PageHead {...head} />
        <div className={styles.nightBody}>{children}</div>
      </MarketingShell>
    </div>
  );
}

/**
 * An app screen with the site navigation and footer around it. The live prayer sky
 * stays behind it, so the screen's own text colours still match.
 */
export function AppPage({ children }: { children: ReactNode }) {
  return (
    <MarketingShell>
      <div className={styles.appPage}>{children}</div>
    </MarketingShell>
  );
}
