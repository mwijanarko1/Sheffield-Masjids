import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
import { MASJIDLY_MODERN_SKIES } from "@/lib/masjidly-theme";
import { MASJIDLY_APP_STORE_URL, MASJIDLY_PLAY_STORE_URL } from "@/lib/site";
import { FOOTER_NAV, LEGAL_NAV, PRIMARY_NAV } from "@/lib/site-nav";
import styles from "./marketing.module.css";
import NavBar from "./NavBar";

const skyVariables = Object.fromEntries(
  Object.entries(MASJIDLY_MODERN_SKIES).map(([prayer, { sky }]) => [`--sky-${prayer}`, sky]),
) as CSSProperties;

function Brand() {
  return (
    <Link href="/" className={styles.brand}>
      <Image src="/masjidly/app-icon.png" alt="" width={28} height={28} />
      Masjidly
    </Link>
  );
}

/** The floating navigation, shared by every page. */
export function SiteNav() {
  const links = PRIMARY_NAV.map((item) => (
    <Link key={item.href} href={item.href} prefetch={false}>
      {item.label}
    </Link>
  ));

  return (
    <NavBar>
      <Brand />

      <nav className={styles.navLinks} aria-label="Main navigation">
        {links}
      </nav>

      <div className={styles.navActions}>
        <button type="button" className={`liquid-glass ${styles.getButton}`} popoverTarget="get-app-menu">
          Get the app
          <ChevronDown size={16} aria-hidden />
        </button>
        <div id="get-app-menu" popover="auto" className={styles.getMenu}>
          <a href={MASJIDLY_APP_STORE_URL} target="_blank" rel="noopener noreferrer">
            iOS <small>App Store</small>
          </a>
          <a href={MASJIDLY_PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
            Android <small>Google Play</small>
          </a>
        </div>

        <details className={styles.menu}>
          <summary className="liquid-glass" aria-label="Menu">
            <Menu size={22} aria-hidden />
          </summary>
          <nav aria-label="Main navigation">{links}</nav>
        </details>
      </div>
    </NavBar>
  );
}

function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <Brand />
            <p>Prayer and iqamah times as your mosque publishes them.</p>
          </div>
          {FOOTER_NAV.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} prefetch={false}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* SVG so the name spans the full width in the heading font and in its fallback. */}
        <svg className={styles.wordmark} viewBox="0 0 1000 296" aria-hidden>
          <text y="245" textLength="1000" lengthAdjust="spacingAndGlyphs">
            Masjidly
          </text>
        </svg>

        <div className={styles.footerBase}>
          <nav aria-label="Legal">
            {LEGAL_NAV.map((link) => (
              <Link key={link.href} href={link.href} prefetch={false}>
                {link.label}
              </Link>
            ))}
          </nav>
          <p>
            Made by{" "}
            <a href="https://mikhailwijanarko.com" target="_blank" rel="noopener noreferrer">
              @mikhailbuilds
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Pass `header={false}` when the page renders `<SiteNav />` itself. */
export default function MarketingShell({
  children,
  header = true,
}: {
  children: ReactNode;
  header?: boolean;
}) {
  return (
    <div className={styles.site} style={skyVariables}>
      {header ? (
        <header>
          <SiteNav />
        </header>
      ) : null}
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
