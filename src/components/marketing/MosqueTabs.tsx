"use client";

import { useState } from "react";
import Link from "next/link";
import HomeScreen, { slotFor } from "./HomeScreen";
import Phone from "./Phone";
import type { DemoMosque } from "./PrayerDemo";
import { SkyLayers, type SkyName } from "./skies";
import styles from "./story.module.css";

/** The app's mosque tabs on a live home screen: add one, switch, close it. */
export default function MosqueTabs({
  mosques,
  date,
  hijriDate,
}: {
  mosques: DemoMosque[];
  date: string;
  hijriDate: string;
}) {
  // One mosque starts closed so there is something for + to open.
  const [openSlugs, setOpenSlugs] = useState(() => mosques.slice(0, 2).map((item) => item.slug));
  const [slug, setSlug] = useState(mosques[0].slug);
  const [prayer, setPrayer] = useState<SkyName>("sunrise");
  const [picked, setPicked] = useState(false);
  const open = openSlugs.flatMap((openSlug) => mosques.filter((item) => item.slug === openSlug));
  const next = mosques.find((item) => !openSlugs.includes(item.slug));
  const mosque = mosques.find((item) => item.slug === slug) ?? mosques[0];
  const slot = slotFor(mosque, prayer);

  const choosePrayer = (chosen: SkyName) => {
    setPicked(true);
    setPrayer(chosen);
  };

  const add = () => {
    if (!next) return;
    setOpenSlugs([...openSlugs, next.slug]);
    setSlug(next.slug);
  };

  const close = (closing: string) => {
    const remaining = openSlugs.filter((openSlug) => openSlug !== closing);
    setOpenSlugs(remaining);
    if (closing === slug) setSlug(remaining[Math.max(0, openSlugs.indexOf(closing) - 1)]);
  };

  return (
    <section data-sky="sunrise" className={`${styles.section} ${styles.tabsSection}`}>
      <div className={styles.tabsCopy}>
        <h2>Your mosques, open in tabs.</h2>
        <p>
          Just like tabs in your browser. Keep one for every masjid you pray at, and tap to switch between their
          times.
        </p>
        <p>{next ? "Try it: tap + to open another mosque." : "Try it: tap a tab to switch, or × to close it."}</p>
        <p>
          <Link href={`/mosques/${mosque.slug}`} prefetch={false}>
            See {mosque.name}
          </Link>
        </p>
      </div>

      <div className={styles.rise}>
        <Phone>
          <SkyLayers sky={prayer} />
          <HomeScreen
            mosques={open}
            mosque={mosque}
            date={date}
            hijriDate={hijriDate}
            prayer={prayer}
            onPrayerChange={choosePrayer}
            onMosqueChange={setSlug}
            onCloseTab={close}
            onAddTab={next ? add : undefined}
            isToday
            onAutoSelect={picked ? undefined : setPrayer}
          />
        </Phone>
        <p className="sr-only" aria-live="polite">
          {slot.name} at {mosque.name}: {slot.adhan}
          {slot.iqamah ? `, iqamah ${slot.iqamah}` : ""}
        </p>
      </div>
    </section>
  );
}
