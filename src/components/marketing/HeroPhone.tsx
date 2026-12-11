"use client";

import { useState } from "react";
import HomeScreen from "./HomeScreen";
import Phone from "./Phone";
import { SKY_NAMES, SkyLayers, type SkyName } from "./skies";
import type { DemoMosque } from "./PrayerDemo";
import styles from "./marketing.module.css";

/**
 * The hero phone, live and modelled on the app's home screen: tap a prayer
 * letter, a mosque tab (or its ×), the orb for the countdown, or the day
 * chevrons. The page sky behind the hero stays on Fajr; only the phone moves.
 * `days` is yesterday/today/tomorrow (either neighbour may be missing), with
 * `labels` holding each day's Gregorian and Hijri lines.
 */
export default function HeroPhone({
  days,
  labels,
}: {
  days: (DemoMosque[] | null)[];
  labels: { gregorian: string; hijri: string }[];
}) {
  const availableDays = days
    .map((list, index) => (list && list.length > 0 ? index : -1))
    .filter((index) => index >= 0);
  const todayIndex = availableDays.includes(1) ? 1 : availableDays[0];
  const [dayIndex, setDayIndex] = useState(todayIndex);
  const dayMosques = days[dayIndex] ?? [];
  const allSlugs = (days[todayIndex] ?? dayMosques).map((mosque) => mosque.slug);
  const [openSlugs, setOpenSlugs] = useState(allSlugs);
  const [slug, setSlug] = useState(allSlugs[0]);
  const [prayer, setPrayer] = useState<SkyName>("sunrise");
  const [picked, setPicked] = useState(false);

  const mosque = dayMosques.find((item) => item.slug === slug) ?? dayMosques[0];
  const openMosques = openSlugs
    .map((openSlug) => dayMosques.find((item) => item.slug === openSlug))
    .filter((item) => item !== undefined);

  if (!mosque) return null;

  const isFriday = mosque.isFriday ?? false;
  const slot =
    prayer === "dhuhr" && isFriday
      ? { name: "Jummah", adhan: mosque.jummahAdhan ?? mosque.times.dhuhr.adhan, iqamah: null }
      : {
          name: SKY_NAMES[prayer],
          adhan: mosque.times[prayer].adhan,
          iqamah: mosque.times[prayer].iqamah,
        };

  const choosePrayer = (next: SkyName) => {
    setPicked(true);
    setPrayer(next);
  };

  const closeTab = (closing: string) => {
    if (openSlugs.length <= 1) return;
    const remaining = openSlugs.filter((open) => open !== closing);
    setOpenSlugs(remaining);
    if (closing === slug) setSlug(remaining[0]);
  };

  const addTab = () => {
    const next = allSlugs.find((candidate) => !openSlugs.includes(candidate));
    if (!next) return;
    setOpenSlugs([...openSlugs, next]);
    setSlug(next);
  };

  const stepDay = (step: 1 | -1) => {
    const position = availableDays.indexOf(dayIndex);
    const next = availableDays[position + step];
    if (next !== undefined) setDayIndex(next);
  };
  const dayPosition = availableDays.indexOf(dayIndex);

  return (
    <div className={styles.heroPhoneInteractive}>
      <Phone>
        <SkyLayers sky={prayer} />
        <HomeScreen
          mosques={openMosques}
          mosque={mosque}
          date={labels[dayIndex].gregorian}
          hijriDate={labels[dayIndex].hijri}
          prayer={prayer}
          onPrayerChange={choosePrayer}
          onMosqueChange={setSlug}
          isToday={dayIndex === todayIndex && todayIndex === 1}
          onAutoSelect={picked ? undefined : setPrayer}
          onPreviousDay={() => stepDay(-1)}
          onNextDay={() => stepDay(1)}
          previousDayDisabled={dayPosition <= 0}
          nextDayDisabled={dayPosition >= availableDays.length - 1}
          onCloseTab={closeTab}
          onAddTab={openSlugs.length < allSlugs.length ? addTab : undefined}
          tomorrow={days[todayIndex + 1]?.find((item) => item.slug === mosque.slug)}
        />
      </Phone>
      <p className={styles.heroPhoneHint} aria-hidden>
        Tap a prayer, the circle or a mosque to try it
      </p>
      <p className="sr-only" aria-live="polite">
        {slot.name} at {mosque.name}: {slot.adhan}
        {slot.iqamah ? `, iqamah ${slot.iqamah}` : ""}
      </p>
    </div>
  );
}
