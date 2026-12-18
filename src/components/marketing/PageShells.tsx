import type { ReactNode } from "react";
import Link from "next/link";
import MarketingShell, { SiteNav } from "./MarketingShell";
import marketing from "./marketing.module.css";
import styles from "./pages.module.css";
import SkyStage from "./SkyStage";
import type { SkyName } from "./skies";

type HeadProps = {
  title: string;
  backHref?: string;
  backLabel?: string;
  /** Rendered under the title. */
  below?: ReactNode;
};

/**
 * One sky behind the whole page. `sky` is the one it opens on; any element with
 * `data-sky` changes it as it crosses the middle of the screen.
 */
export function SkyPage({ sky = "fajr", children, fullReload = false }: {
  sky?: SkyName;
  children: ReactNode;
  fullReload?: boolean;
}) {
  return (
    <MarketingShell header={false} fullReload={fullReload}>
      <div className={styles.page} data-page>
        <SkyStage initial={sky} line={25}>
          <SiteNav fullReload={fullReload} />
          {children}
        </SkyStage>
      </div>
    </MarketingShell>
  );
}

/** The opening of a page, straight on the sky. `compact` is for long titles over live data. */
export function PageHead({
  title,
  backHref,
  backLabel,
  below,
  sky = "fajr",
  compact = false,
}: HeadProps & { sky?: SkyName; compact?: boolean }) {
  return (
    <div data-sky={sky} className={`${styles.head} ${compact ? styles.compact : ""}`}>
      {backHref ? (
        <Link href={backHref} className={styles.back}>
          <span aria-hidden>←</span> {backLabel}
        </Link>
      ) : null}
      <h1>{title}</h1>
      {below}
    </div>
  );
}

/** A reading page that stays on the night sky from top to bottom. */
export function ContentPage({
  title,
  backHref,
  backLabel,
  children,
  fullReload = false,
}: Pick<HeadProps, "title" | "backHref" | "backLabel"> & { children: ReactNode; fullReload?: boolean }) {
  return (
    <SkyPage sky="isha" fullReload={fullReload}>
      <PageHead title={title} backHref={backHref} backLabel={backLabel} sky="isha" compact />
      <div data-sky="isha" className={styles.reading}>
        {children}
      </div>
    </SkyPage>
  );
}

/** A mosque's page. Its widgets are drawn in white, so it stays on night skies. */
export function MosqueSheet({ children, ...head }: HeadProps & { children: ReactNode }) {
  return (
    <SkyPage>
      <PageHead {...head} compact />
      <div data-sky="isha" className={marketing.nightBody}>
        {children}
      </div>
    </SkyPage>
  );
}

/**
 * An app screen on the live prayer sky, so the screen's own text colours still match.
 * The web app has no header or footer. Pass `siteChrome` for a screen on the main site.
 */
export function AppPage({ children, siteChrome = false }: { children: ReactNode; siteChrome?: boolean }) {
  return (
    <MarketingShell header={siteChrome} footer={siteChrome}>
      <div className={`${marketing.appPage} ${siteChrome ? "" : marketing.appBare}`}>{children}</div>
    </MarketingShell>
  );
}
