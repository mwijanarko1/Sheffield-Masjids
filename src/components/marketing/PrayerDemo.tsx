"use client";

import { useState } from "react";
import Link from "next/link";
import Phone from "./Phone";
import PrayerIcon from "./PrayerIcon";
import { useSetSky } from "./SkyStage";
import { SKY_NAMES, SKY_ORDER, SkyLayers, skyTone, type SkyName } from "./skies";
import styles from "./story.module.css";

export type DemoMosque = {
  slug: string;
  name: string;
  times: Record<SkyName, { adhan: string; iqamah: string | null }>;
};

/** The app's home screen, live: a letter changes the sky, a tab changes the mosque. */
export default function PrayerDemo({ mosques, date }: { mosques: DemoMosque[]; date: string }) {
  const [prayer, setPrayer] = useState<SkyName>("sunrise");
  const [slug, setSlug] = useState(mosques[0].slug);
  const setSky = useSetSky();
  const mosque = mosques.find((item) => item.slug === slug) ?? mosques[0];
  const { adhan, iqamah } = mosque.times[prayer];

  const choose = (next: SkyName) => {
    setPrayer(next);
    setSky(next);
  };

  return (
    <section data-sky={prayer} className={`${styles.section} ${styles.demo}`}>
      <header className={styles.demoHead}>
        <h2>Prayer times, redesigned and simplified.</h2>
        <p>Press a prayer. The sky follows.</p>
      </header>

      <div className={styles.dial} role="group" aria-label="Choose a prayer">
        {SKY_ORDER.map((name) => (
          <button key={name} type="button" aria-pressed={name === prayer} onClick={() => choose(name)}>
            <span className={`liquid-glass ${styles.letter}`} aria-hidden>
              {SKY_NAMES[name][0]}
            </span>
            <span className={styles.name}>{SKY_NAMES[name]}</span>
            <small>{mosque.times[name].adhan}</small>
          </button>
        ))}
      </div>

      <div className={styles.rise}>
        <Phone>
          <SkyLayers sky={prayer} />
          {/* A picture of the controls above, so it stays out of the tab order. */}
          <div className={styles.home} data-tone={skyTone(prayer)} aria-hidden>
            <span className={styles.homeDate}>{date}</span>
            <div key={prayer} className={styles.orb}>
              <PrayerIcon prayer={prayer} />
            </div>
            <div key={`${prayer}-${slug}`} className={styles.homeTimes}>
              <strong>{adhan}</strong>
              <span>{iqamah ? `Iqamah: ${iqamah}` : ""}</span>
              <b>{SKY_NAMES[prayer]}</b>
            </div>
            <div className={styles.picker}>
              {SKY_ORDER.map((name) => (
                <button
                  key={name}
                  type="button"
                  tabIndex={-1}
                  data-on={name === prayer ? "" : undefined}
                  onClick={() => choose(name)}
                >
                  {SKY_NAMES[name][0]}
                </button>
              ))}
            </div>
            <div className={styles.homeTabs}>
              {mosques.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  tabIndex={-1}
                  data-on={item.slug === slug ? "" : undefined}
                  onClick={() => setSlug(item.slug)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </Phone>
      </div>

      <div className={styles.mosquePick}>
        <h3>Every masjid you go to, one tap apart.</h3>
        <p>Keep a tab for each mosque and compare their jamaat times.</p>
        <div className={styles.mosqueTabs} role="group" aria-label="Choose a mosque">
          {mosques.map((item) => (
            <button
              key={item.slug}
              type="button"
              className="liquid-glass no-hover"
              aria-pressed={item.slug === slug}
              onClick={() => setSlug(item.slug)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {SKY_NAMES[prayer]} at {mosque.name}: {adhan}
          {iqamah ? `, iqamah ${iqamah}` : ""}.{" "}
          <Link href={`/mosques/${mosque.slug}`} prefetch={false}>
            See this mosque
          </Link>
        </p>
      </div>
    </section>
  );
}
