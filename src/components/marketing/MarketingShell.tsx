import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Globe, Menu } from "lucide-react";
import { MASJIDLY_MODERN_SKIES } from "@/lib/masjidly-theme";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { ABOUT_NAV, FOOTER_NAV, PRIMARY_NAV, RESOURCES_NAV, TRAILING_NAV } from "@/lib/site-nav";
import styles from "./marketing.module.css";
import NavBar from "./NavBar";
import StoreLinks from "./StoreLinks";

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
  const toLink = (item: { href: string; label: string }) => (
    <Link key={item.href} href={item.href} prefetch={false}>
      {item.label}
    </Link>
  );
  const aboutLinks = ABOUT_NAV.map(toLink);
  const links = PRIMARY_NAV.map(toLink);
  const resourceLinks = RESOURCES_NAV.map(toLink);
  const trailingLinks = TRAILING_NAV.map(toLink);

  return (
    <NavBar>
      <Brand />

      <nav className={styles.navLinks} aria-label="Main navigation">
        <button type="button" className={`${styles.resourcesButton} ${styles.aboutButton}`} popoverTarget="about-menu">
          About
          <ChevronDown size={16} aria-hidden />
        </button>
        <div id="about-menu" popover="auto" className={`${styles.getMenu} ${styles.resourcesMenu} ${styles.aboutMenu}`}>
          {aboutLinks}
        </div>
        {links}
        <button type="button" className={styles.resourcesButton} popoverTarget="resources-menu">
          Resources
          <ChevronDown size={16} aria-hidden />
        </button>
        <div id="resources-menu" popover="auto" className={`${styles.getMenu} ${styles.resourcesMenu}`}>
          {resourceLinks}
        </div>
        {trailingLinks}
      </nav>

      <div className={styles.navActions}>
        <button type="button" className={`liquid-glass ${styles.getButton}`} popoverTarget="get-app-menu">
          Get the app
          <ChevronDown size={16} aria-hidden />
        </button>
        <div id="get-app-menu" popover="auto" className={styles.getMenu}>
          <StoreLinks variant="glass" />
          <a href={MASJIDLY_WEB_APP_URL} className={`${styles.store} ${styles.storeGlass}`}>
            <Globe size={22} aria-hidden />
            <span>
              <small>Open the</small>
              Web app
            </span>
          </a>
        </div>

        <details className={styles.menu}>
          <summary className="liquid-glass" aria-label="Menu">
            <Menu size={22} aria-hidden />
          </summary>
          <nav aria-label="Main navigation">
            {aboutLinks}
            {links}
            <p>Resources</p>
            {resourceLinks}
            <p>More</p>
            {trailingLinks}
          </nav>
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
            <p>Adhan and iqamah times as your mosque publishes them.</p>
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
          <p>© {new Date().getFullYear()} Masjidly. All rights reserved.</p>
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

/** Pass `header={false}` when the page renders `<SiteNav />` itself, or has none. */
export default function MarketingShell({
  children,
  header = true,
  footer = true,
}: {
  children: ReactNode;
  header?: boolean;
  footer?: boolean;
}) {
  return (
    <div className={styles.site} style={skyVariables}>
      {header ? (
        <header>
          <SiteNav />
        </header>
      ) : null}
      <main>{children}</main>
      {footer ? <SiteFooter /> : null}
    </div>
  );
}
