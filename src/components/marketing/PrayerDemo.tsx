"use client";

import { useState } from "react";
import Link from "next/link";
import HomeScreen, { slotFor } from "./HomeScreen";
import Phone from "./Phone";
import { useSetSky } from "./SkyStage";
import { SKY_ORDER, SkyLayers, type SkyName } from "./skies";
import styles from "./story.module.css";

export type DemoMosque = {
  slug: string;
  name: string;
  times: Record<SkyName, { adhan: string; iqamah: string | null }>;
  /** For the app's north-up Qibla pointer on the hero orb. */
  lat?: number;
  lng?: number;
  /** Sheffield weekday of the displayed date is a Friday. */
  isFriday?: boolean;
  /** First Jumu'ah sitting (display string), when published. */
  jummahAdhan?: string | null;
  /** Second Jumu'ah sitting shown under the time in the app, when published. */
  jummahSecond?: string | null;
};

/** The app's home screen, live: a letter changes the sky. */
export default function PrayerDemo({
  mosques,
  date,
  hijriDate,
}: {
  mosques: DemoMosque[];
  /** Gregorian date line for the phone's capsule, e.g. "Thursday, 10 December". */
  date: string;
  hijriDate?: string;
}) {
  const [prayer, setPrayer] = useState<SkyName>("sunrise");
  const [picked, setPicked] = useState(false);
  const setSky = useSetSky();
  const mosque = mosques[0];
  const { name: prayerName, adhan, iqamah } = slotFor(mosque, prayer);

  const choose = (next: SkyName) => {
    setPicked(true);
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
              {slotFor(mosque, name).name[0]}
            </span>
            <span className={styles.name}>{slotFor(mosque, name).name}</span>
            <small>{slotFor(mosque, name).adhan}</small>
          </button>
        ))}
      </div>

      <div className={styles.rise}>
        <Phone>
          <SkyLayers sky={prayer} />
          {/* A picture of the controls above, so it stays out of the tab order. */}
          <div aria-hidden>
            <HomeScreen
              decorative
              mosques={[mosque]}
              mosque={mosque}
              date={date}
              hijriDate={hijriDate}
              prayer={prayer}
              onPrayerChange={choose}
              isToday
              onAutoSelect={picked ? undefined : setPrayer}
            />
          </div>
        </Phone>
      </div>

      <p className={styles.demoSummary} aria-live="polite">
        {prayerName} at {mosque.name}: {adhan}
        {iqamah ? `, iqamah ${iqamah}` : ""}.{" "}
        <Link href={`/mosques/${mosque.slug}`} prefetch={false}>
          See this mosque
        </Link>
      </p>
    </section>
  );
}
