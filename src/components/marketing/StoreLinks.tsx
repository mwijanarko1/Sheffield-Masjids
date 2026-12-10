import { MASJIDLY_APP_STORE_URL, MASJIDLY_PLAY_STORE_URL } from "@/lib/site";
import styles from "./marketing.module.css";

const GLASS_TARGET = {
  "data-glass": "",
  "data-config": JSON.stringify({ cornerRadius: 14, zRadius: 14, button: true }),
};

/**
 * `glass` renders the two links without a wrapper, because liquid glass targets
 * must be direct children of the hero root.
 */
export default function StoreLinks({ variant }: { variant: "glass" | "solid" }) {
  const glass = variant === "glass";
  const linkProps = {
    target: "_blank",
    rel: "noopener noreferrer",
    className: `${styles.store} ${glass ? styles.storeGlass : "liquid-glass"}`,
    ...(glass ? GLASS_TARGET : {}),
  };

  const links = (
    <>
      <a href={MASJIDLY_APP_STORE_URL} {...linkProps}>
        <svg width="22" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
        </svg>
        <span>
          <small>Download on the</small>
          App Store
        </span>
      </a>
      <a href={MASJIDLY_PLAY_STORE_URL} {...linkProps}>
        <svg width="22" height="24" viewBox="0 0 30 34" aria-hidden>
          <path d="M1 1L17 17 1 33Z" fill="#4285F4" />
          <path d="M1 1L21 12 17 17Z" fill="#34A853" />
          <path d="M17 17L21 22 1 33Z" fill="#EA4335" />
          <path d="M21 12L29 16.4Q30 17 29 17.6L21 22 17 17Z" fill="#FBBC04" />
        </svg>
        <span>
          <small>Get it on</small>
          Google Play
        </span>
      </a>
    </>
  );

  return glass ? links : <div className={styles.stores}>{links}</div>;
}
