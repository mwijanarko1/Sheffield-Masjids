"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Settings,
  X,
} from "lucide-react";
import parseMinutes from "./parseMinutes";
import PrayerIcon from "./PrayerIcon";
import StatusBar from "./StatusBar";
import { SKY_NAMES, SKY_ORDER, skyTone, type SkyName } from "./skies";
import type { DemoMosque } from "./PrayerDemo";
import styles from "./story.module.css";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";

/*
 * The app's home screen (`HomeView` + `MinimalistPrayerPage` + `QiblaPrayerIcon`
 * in the Masjidly app), recreated at the app's own point sizes: status bar, top
 * chrome with the Gregorian/Hijri capsule, the orb, the 88pt time with a small
 * meridiem, the prayer name and letter picker, and the mosque tabs.
 *
 * In `decorative` mode the in-phone controls stay out of the tab order because
 * the caller renders the real controls beside the phone; otherwise every
 * control is real: letters change the prayer, tabs change the mosque, an orb
 * tap shows the countdown to the next event, and the chrome links go to the
 * timetable, compare and settings pages.
 */

const KAABA = { lat: 21.4225, lng: 39.8262 };

/** Minutes -> the web's display form ("1:10pm"), as `formatTo12Hour` writes it. */
function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, "0")}${hours < 12 ? "am" : "pm"}`;
}

/** Seconds since midnight in Europe/London, the timezone the app reasons in. */
function londonSecondsOfDay(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value ?? 0);
  return (part("hour") % 24) * 3600 + part("minute") * 60 + part("second");
}

/** Initial bearing from a mosque to the Kaaba, degrees clockwise from north. */
function qiblaBearing(lat: number, lng: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA.lat);
  const deltaLambda = toRad(KAABA.lng - lng);
  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

type HeroEvent = {
  index: number;
  kind: "adhan" | "iqamah";
  targetSeconds: number;
  startSeconds: number;
};

/** The displayed slots for one picker position, Jummah-aware as in `homePrayerPage`. */
export function slotFor(mosque: DemoMosque, prayer: SkyName) {
  if (prayer === "dhuhr" && mosque.isFriday) {
    // A Friday sitting is neither an adhan nor an iqamah, and Zuhr never stands in for it.
    return { name: "Jummah", adhan: mosque.jummahAdhan ?? "Not published", iqamah: null };
  }
  return { name: SKY_NAMES[prayer], adhan: mosque.times[prayer].adhan, iqamah: mosque.times[prayer].iqamah };
}

/**
 * Next adhan/iqamah event after `nowSeconds`, mirroring `heroCountdownPresentation`
 * (and, with Sunrise included, the picker's current-prayer dot). Prayer list order
 * can exclude Sunrise for the countdown, exactly as the app's widget rules do.
 */
function nextEvent(
  mosque: DemoMosque,
  nowSeconds: number,
  includeSunrise: boolean,
  tomorrow?: DemoMosque,
): HeroEvent | null {
  const order = SKY_ORDER.filter((name) => includeSunrise || name !== "sunrise");
  let previousAdhan: number | null = null;
  for (let position = 0; position < order.length; position += 1) {
    const name = order[position];
    const slot = slotFor(mosque, name);
    const adhanMin = parseMinutes(slot.adhan);
    const index = SKY_ORDER.indexOf(name);
    if (adhanMin !== null && adhanMin * 60 > nowSeconds) {
      return {
        index,
        kind: "adhan",
        targetSeconds: adhanMin * 60,
        startSeconds: (previousAdhan ?? 0) * 60,
      };
    }
    const iqamahMin = parseMinutes(slot.iqamah);
    if (
      iqamahMin !== null &&
      adhanMin !== null &&
      iqamahMin !== adhanMin &&
      iqamahMin * 60 > nowSeconds
    ) {
      return { index, kind: "iqamah", targetSeconds: iqamahMin * 60, startSeconds: adhanMin * 60 };
    }
    previousAdhan = adhanMin;
  }
  // After the last iqamah the countdown runs to tomorrow's Fajr, when we have it.
  const fajrMin = tomorrow ? parseMinutes(slotFor(tomorrow, "fajr").adhan) : null;
  if (!includeSunrise && fajrMin !== null) {
    return {
      index: 0,
      kind: "adhan",
      targetSeconds: 86400 + fajrMin * 60,
      startSeconds: (previousAdhan ?? 0) * 60,
    };
  }
  return null;
}

/** The app's hero countdown clock: `-H:MM:SS`, or `-M:SS` under an hour. */
function formatCountdown(totalSeconds: number): string {
  const seconds = Math.max(0, totalSeconds);
  const pad = (value: number) => String(value).padStart(2, "0");
  if (seconds >= 3600) {
    return `-${Math.floor(seconds / 3600)}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
  }
  return `-${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;
}

/** A time as the app sets it (`MeridiemText`): the digits, then a smaller AM/PM. */
function MeridiemTime({ value }: { value: string }) {
  const match = value.trim().match(/^(\d{1,2}:\d{2})\s*([ap]m)?$/i);
  if (!match) return <>{value}</>;
  return (
    <>
      {match[1]}
      {match[2] ? <small>{match[2].toUpperCase()}</small> : null}
    </>
  );
}

export default function HomeScreen({
  mosques,
  mosque,
  date,
  hijriDate,
  prayer,
  onPrayerChange,
  onMosqueChange,
  decorative = false,
  isToday = false,
  onAutoSelect,
  onPreviousDay,
  onNextDay,
  previousDayDisabled = false,
  nextDayDisabled = false,
  onCloseTab,
  onAddTab,
  tomorrow,
}: {
  mosques?: DemoMosque[];
  mosque: DemoMosque;
  /** Gregorian date line, e.g. "Thursday, 10 December". */
  date: string;
  hijriDate?: string;
  prayer: SkyName;
  onPrayerChange?: (prayer: SkyName) => void;
  onMosqueChange?: (slug: string) => void;
  decorative?: boolean;
  /** The displayed date is today (London), so the current-prayer dot and countdown apply. */
  isToday?: boolean;
  /** Called once with the current prayer when the clock resolves; omit once the visitor picks one. */
  onAutoSelect?: (prayer: SkyName) => void;
  onPreviousDay?: () => void;
  onNextDay?: () => void;
  previousDayDisabled?: boolean;
  nextDayDisabled?: boolean;
  onCloseTab?: (slug: string) => void;
  onAddTab?: () => void;
  /** The same mosque's times tomorrow; the countdown runs to its Fajr after Isha. */
  tomorrow?: DemoMosque;
}) {
  const [nowSeconds, setNowSeconds] = useState<number | null>(null);
  const [countdownOn, setCountdownOn] = useState(false);
  const autoSelected = useRef(false);

  useEffect(() => {
    setNowSeconds(londonSecondsOfDay());
    if (decorative) return;
    const timer = setInterval(() => setNowSeconds(londonSecondsOfDay()), 1000);
    return () => clearInterval(timer);
  }, [decorative]);

  const slot = slotFor(mosque, prayer);
  // With Sunrise included this is the upcoming event (the dot); without it, the
  // app's countdown target. Post-Isha the dot rests on Isha, as in the app.
  const currentEvent = isToday && nowSeconds !== null ? nextEvent(mosque, nowSeconds, true) : null;
  const currentIndex = isToday && nowSeconds !== null ? (currentEvent?.index ?? 5) : null;
  const countdownEvent =
    isToday && nowSeconds !== null ? nextEvent(mosque, nowSeconds, false, tomorrow) : null;
  const showCountdown = countdownOn && countdownEvent !== null && nowSeconds !== null;

  const countdownLabel = countdownEvent
    ? countdownEvent.kind === "iqamah"
      ? "Iqamah in"
      : countdownEvent.index === 0
        ? "Adhan in"
        : "Next prayer"
    : "";
  const countdownProgress =
    showCountdown && countdownEvent
      ? Math.min(
          1,
          Math.max(
            0,
            (nowSeconds - countdownEvent.startSeconds) /
              (countdownEvent.targetSeconds - countdownEvent.startSeconds),
          ),
        )
      : 0;

  // The app selects the current prayer whenever it rolls over, until the visitor
  // picks another one; here that is a one-time selection once the clock resolves.
  useEffect(() => {
    if (!onAutoSelect || autoSelected.current || currentIndex === null) return;
    autoSelected.current = true;
    onAutoSelect(SKY_ORDER[currentIndex]);
  }, [currentIndex, onAutoSelect]);

  const subtitle: ReactNode = (() => {
    if (prayer === "sunrise") {
      // `duhaSubtitleLine`: Duha runs from sunrise + 15 to Dhuhr - 15.
      const sunrise = parseMinutes(mosque.times.sunrise.adhan);
      const dhuhr = parseMinutes(mosque.times.dhuhr.adhan);
      if (sunrise === null || dhuhr === null) return null;
      return (
        <>
          Duha: <MeridiemTime value={formatMinutes(sunrise + 15)} /> -{" "}
          <MeridiemTime value={formatMinutes(dhuhr - 15)} />
        </>
      );
    }
    if (prayer === "dhuhr" && mosque.isFriday) {
      return mosque.jummahSecond ? (
        <>
          Jummah 2: <MeridiemTime value={mosque.jummahSecond} />
        </>
      ) : null;
    }
    return slot.iqamah ? (
      <>
        Iqamah: <MeridiemTime value={slot.iqamah} />
      </>
    ) : null;
  })();

  const bearing =
    mosque.lat !== undefined && mosque.lng !== undefined ? qiblaBearing(mosque.lat, mosque.lng) : null;

  const orbIcon = (
    <>
      <span
        className={styles.orbIcon}
        style={{
          transform:
            prayer === "sunrise" || prayer === "maghrib" ? "translateY(calc(-6 * var(--u)))" : undefined,
        }}
      >
        <PrayerIcon prayer={prayer} />
      </span>
      {bearing !== null ? (
        <span className={styles.orbPointer} style={{ transform: `rotate(${bearing}deg)` }} aria-hidden>
          <i />
        </span>
      ) : null}
    </>
  );

  const orbCountdown = showCountdown && countdownEvent ? (
    <>
      <svg className={styles.orbProgress} viewBox="0 0 100 100" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r="49"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          pathLength={100}
          strokeDasharray={`${countdownProgress * 100} 100`}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className={styles.orbCountdownText}>
        <span className={styles.orbCountdownLabel}>{countdownLabel}</span>
        <span className={styles.orbCountdownTime}>
          {formatCountdown(countdownEvent.targetSeconds - (nowSeconds ?? 0))}
        </span>
      </span>
      {bearing !== null ? (
        <span className={styles.orbPointer} style={{ transform: `rotate(${bearing}deg)` }} aria-hidden>
          <i />
        </span>
      ) : null}
    </>
  ) : (
    orbIcon
  );

  const orb =
    !decorative && isToday && countdownEvent !== null ? (
      <button
        type="button"
        className={`${styles.orb} ${countdownOn ? styles.orbCountdownOn : ""}`}
        aria-pressed={countdownOn}
        aria-label={
          countdownOn
            ? `Hide countdown. ${countdownLabel}: ${formatCountdown(countdownEvent.targetSeconds - (nowSeconds ?? 0))}`
            : "Show countdown to the next prayer"
        }
        onClick={() => setCountdownOn((value) => !value)}
      >
        {orbCountdown}
      </button>
    ) : (
      <div className={`${styles.orb} ${showCountdown ? styles.orbCountdownOn : ""}`}>{orbCountdown}</div>
    );

  const chromeIcon = (content: ReactNode) => <span className={styles.chromeBtnIcon}>{content}</span>;
  const calendarIcon = chromeIcon(<CalendarDays aria-hidden />);
  const compareIcon = chromeIcon(
    <>
      <Clock aria-hidden />
      <span className={styles.chromeBadge} aria-hidden>
        <Check />
      </span>
    </>,
  );
  const settingsIcon = chromeIcon(<Settings aria-hidden />);

  const dayButton = (direction: "previous" | "next") => {
    const icon =
      direction === "previous" ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />;
    const interactive = !decorative && (direction === "previous" ? onPreviousDay : onNextDay) !== undefined;
    if (!interactive) return <span className={styles.dayButton}>{icon}</span>;
    return (
      <button
        type="button"
        className={styles.dayButton}
        aria-label={direction === "previous" ? "Previous day" : "Next day"}
        disabled={direction === "previous" ? previousDayDisabled : nextDayDisabled}
        onClick={direction === "previous" ? onPreviousDay : onNextDay}
      >
        {icon}
      </button>
    );
  };

  const chromeLink = (href: string, label: string, icon: ReactNode) =>
    decorative ? (
      <span className={styles.chromeBtn}>{icon}</span>
    ) : (
      <Link className={styles.chromeBtn} href={href} aria-label={label} prefetch={false}>
        {icon}
      </Link>
    );

  const statusTime =
    nowSeconds !== null
      ? `${Math.floor(nowSeconds / 3600) % 12 || 12}:${String(Math.floor((nowSeconds % 3600) / 60)).padStart(2, "0")}`
      : "";

  return (
    <div
      className={`${styles.home} ${decorative ? "" : styles.homeInteractive}`}
      data-tone={skyTone(prayer)}
    >
      <StatusBar time={statusTime} />

      <div className={styles.topChrome}>
        <div className={styles.chromeLeft}>
          {chromeLink(`/mosques/${mosque.slug}#timetable`, "Monthly timetable", calendarIcon)}
          {chromeLink("/compare", "Compare mosques", compareIcon)}
        </div>
        <div className={styles.dateDisplay}>
          {dayButton("previous")}
          <span className={styles.dateCapsule}>
            <span className={styles.dateMain}>{date}</span>
            {hijriDate ? <span className={styles.dateHijri}>{hijriDate}</span> : null}
          </span>
          {dayButton("next")}
        </div>
        {chromeLink(`${MASJIDLY_WEB_APP_URL}/settings`, "Settings", settingsIcon)}
      </div>

      {orb}

      <div key={`${prayer}-${mosque.slug}`} className={styles.homeTimes}>
        <strong className={parseMinutes(slot.adhan) === null ? styles.unpublished : undefined}>
          <MeridiemTime value={slot.adhan} />
        </strong>
        <span className={styles.iqLine}>{subtitle}</span>
      </div>

      <div className={styles.homeNameBlock}>
        <span className={styles.homeName}>{slot.name}</span>
        <div className={styles.picker}>
          {SKY_ORDER.map((name) => {
            const letter =
              name === "dhuhr" && mosque.isFriday ? "J" : SKY_NAMES[name][0];
            const displayName = name === "dhuhr" && mosque.isFriday ? "Jummah" : SKY_NAMES[name];
            const isCurrent = currentIndex === SKY_ORDER.indexOf(name);
            return (
              <button
                key={name}
                type="button"
                tabIndex={decorative ? -1 : undefined}
                data-on={name === prayer ? "" : undefined}
                aria-pressed={decorative ? undefined : name === prayer}
                aria-label={
                  decorative
                    ? undefined
                    : `${displayName}, ${displayName === "Jummah" ? "sitting" : "adhan"} ${slotFor(mosque, name).adhan}`
                }
                onClick={() => onPrayerChange?.(name)}
              >
                <span className={styles.pickerLetter}>{letter}</span>
                <span className={styles.pickerDot} data-on={isCurrent ? "" : undefined} aria-hidden />
              </button>
            );
          })}
        </div>
      </div>

      {mosques && mosques.length > 0 ? (
        <div className={styles.homeTabs}>
          {mosques.map((item) => (
            <span
              key={item.slug}
              className={styles.tabPill}
              data-on={item.slug === mosque.slug ? "" : undefined}
            >
              <button
                type="button"
                className={styles.tabName}
                tabIndex={decorative ? -1 : undefined}
                aria-pressed={decorative ? undefined : item.slug === mosque.slug}
                onClick={() => onMosqueChange?.(item.slug)}
              >
                {item.name}
              </button>
              {mosques.length > 1 ? (
                onCloseTab ? (
                  <button
                    type="button"
                    className={styles.tabClose}
                    aria-label={`Close ${item.name} tab`}
                    onClick={() => onCloseTab(item.slug)}
                  >
                    <X aria-hidden />
                  </button>
                ) : (
                  <span className={styles.tabClose} aria-hidden>
                    <X aria-hidden />
                  </span>
                )
              ) : null}
            </span>
          ))}
          {onAddTab ? (
            <button type="button" className={styles.tabAdd} aria-label="Add mosque tab" onClick={onAddTab}>
              <Plus aria-hidden />
            </button>
          ) : null}
        </div>
      ) : null}

      <span className={styles.homeBar} aria-hidden />
    </div>
  );
}
