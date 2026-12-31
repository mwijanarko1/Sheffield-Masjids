import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Globe, Menu } from "lucide-react";
import { MASJIDLY_MODERN_SKIES } from "@/lib/masjidly-theme";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { ABOUT_NAV, FOOTER_NAV, PRIMARY_NAV, RESOURCES_NAV, TRAILING_NAV } from "@/lib/site-nav";
import { isLegalPagePath } from "@/lib/legal-page-path";
import styles from "./marketing.module.css";
import NavBar from "./NavBar";
import StoreLinks from "./StoreLinks";

// SAFETY: These entries use CSS custom property names and string values from the theme.
const skyVariables = Object.fromEntries(
  Object.entries(MASJIDLY_MODERN_SKIES).map(([prayer, { sky }]) => [`--sky-${prayer}`, sky]),
) as CSSProperties;

function SiteLink({ href, children, className, prefetch, fullReload = false }: {
  href: string;
  children: ReactNode;
  className?: string;
  prefetch?: false;
  fullReload?: boolean;
}) {
  // A document keeps its CSP on client navigation. Crossing into or out of a
  // legal page needs a new document because its frame policy is stricter.
  if (fullReload || isLegalPagePath(href)) return <a href={href} className={className}>{children}</a>;
  return <Link href={href} className={className} prefetch={prefetch}>{children}</Link>;
}

function Brand({ fullReload }: { fullReload: boolean }) {
  return (
    <SiteLink href="/" className={styles.brand} fullReload={fullReload}>
      <Image src="/masjidly/app-icon.png" alt="" width={28} height={28} />
      Masjidly
    </SiteLink>
  );
}

/** The floating navigation, shared by every page. */
export function SiteNav({ fullReload = false }: { fullReload?: boolean } = {}) {
  const toLink = (item: { href: string; label: string }) => (
    <SiteLink key={item.href} href={item.href} prefetch={false} fullReload={fullReload}>
      {item.label}
    </SiteLink>
  );
  const aboutLinks = ABOUT_NAV.map(toLink);
  const links = PRIMARY_NAV.map(toLink);
  const resourceLinks = RESOURCES_NAV.map(toLink);
  const trailingLinks = TRAILING_NAV.map(toLink);

  return (
    <NavBar>
      <Brand fullReload={fullReload} />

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

/**
 * Directory listings that ask for a link back. Their checkers look for these exact URLs,
 * and the link must be followed, so no `nofollow`.
 */
const FOOTER_BADGES = [
  { name: "Fazier", href: "https://fazier.com/launches/masjidly.com", src: "https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=featured&theme=light", width: 182, height: 43 },
  { name: "Twelve Tools", href: "https://twelve.tools", src: "https://twelve.tools/badge0-dark.svg", width: 200, height: 54 },
  { name: "Startup Fame", href: "https://startupfa.me/s/masjidly?utm_source=masjidly.com", src: "https://startupfa.me/badges/featured-badge-small.webp", width: 224, height: 36 },
  { name: "TheSaaSDir", href: "https://thesaasdir.com/product/masjidly?ref=badge", src: "https://thesaasdir.com/badge/masjidly.svg", width: 182, height: 46 },
  { name: "SumoDir", href: "https://sumodir.com", src: "https://sumodir.com/badge.png", width: 200, height: 54 },
  { name: "DodoDirectory", href: "https://dododirectory.com", src: "https://dododirectory.com/badge-dark.png", width: 200, height: 54 },
  { name: "SaaSBison", href: "https://saasbison.com", src: "https://saasbison.com/badge.png", width: 200, height: 54, onWhite: true },
  { name: "SaaS Cubes", href: "https://saascubes.com", src: "https://saascubes.com/images/badges/badge-light.png", width: 175, height: 54 },
  { name: "Web Review", href: "https://web-review.com/go/masjidly.com", src: "https://web-review.com/badge.png", width: 200, height: 54 },
  { name: "TechTrendin", href: "https://www.techtrendin.com", src: "https://www.techtrendin.com/badges/featured-dark.png", width: 176, height: 53 },
  { name: "Newly Startup", href: "https://newlystartup.com/", src: "https://newlystartup.com/wp-content/uploads/2026/11/newly-startup-rocket-mark.svg", width: 42, height: 42, dataLd: "e740c383c86ef9142aa95a3aecdee2b1" },
  { name: "SubmitBy", href: "https://submitby.ai/projects/7ab05f01-f60d-4315-831d-9291cf85772c", src: "https://submitby.ai/badges/chip-dark.svg", width: 128, height: 28, dataSubmitby: "8dba4b701f65f654e5bf78421d4140d35074824d9a433183ce5ae7e778cbf995" },
  { name: "Post Your Build Ideas", href: "https://postyourbuildideas.com/launches/masjidly?ref=badge", src: "https://postyourbuildideas.com/badge/masjidly.svg?theme=dark", width: 258, height: 54 },
  { name: "Hype Star", href: "https://hypestar.org/?utm_source=supporter_badge&utm_medium=referral&utm_campaign=hype_star_badge", src: "https://hypestar.org/badges/support-hype-star-dark-v2.svg", width: 140, height: 24 },
  { name: "VibeToYou", href: "https://vibetoyou.com", src: "https://vibetoyou.com/images/badge-dark.svg", width: 186, height: 56 },
  { name: "ConfettiSaaS", href: "https://confettisaas.com/saas/masjidly-com?ref=badge", src: "https://confettisaas.com/badge-dark.svg", width: 250, height: 54 },
  { name: "AlterBase", href: "https://alterbase.co/tool/masjidly", src: "https://alterbase.co/badge/alterbase-v1-dark.svg", width: 200, height: 50 },
  { name: "SaaSRow", href: "https://saasrow.pwa.pit.world/for?site=masjidly.com", src: "https://saasrow.pwa.pit.world/for.svg?site=masjidly.com&theme=dark", width: 200, height: 44 },
];

function SiteFooter({ fullReload }: { fullReload: boolean }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <Brand fullReload={fullReload} />
            <p>Adhan and iqamah times as your mosque publishes them.</p>
          </div>
          {FOOTER_NAV.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <SiteLink href={link.href} prefetch={false} fullReload={fullReload}>
                      {link.label}
                    </SiteLink>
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

        <ul className={styles.footerBadges}>
          {FOOTER_BADGES.map((badge) => (
            <li key={badge.href}>
              <a
                href={badge.href}
                target="_blank"
                rel="noopener dofollow"
                data-ld={badge.dataLd}
                data-submitby={badge.dataSubmitby}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- served by the directory, which checks for its own URL */}
                <img
                  src={badge.src}
                  alt={`Featured on ${badge.name}`}
                  width={badge.width}
                  height={badge.height}
                  className={badge.onWhite ? styles.footerBadgeOnWhite : undefined}
                  loading="lazy"
                />
              </a>
            </li>
          ))}
        </ul>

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
  fullReload = false,
}: {
  children: ReactNode;
  header?: boolean;
  footer?: boolean;
  fullReload?: boolean;
}) {
  return (
    <div className={styles.site} style={skyVariables}>
      {header ? (
        <header>
          <SiteNav fullReload={fullReload} />
        </header>
      ) : null}
      <main>{children}</main>
      {footer ? <SiteFooter fullReload={fullReload} /> : null}
    </div>
  );
}
