import type { ReactNode } from "react";
import Image from "next/image";
import Phone from "./Phone";
import PrayerIcon from "./PrayerIcon";
import Reels from "./Reels";
import type { DemoMosque } from "./PrayerDemo";
import { SKY_NAMES, SKY_ORDER, SkyLayers, type SkyName } from "./skies";
import StatusBar from "./StatusBar";
import styles from "./story.module.css";

/*
 * The widgets below copy the app's current designs:
 * MasjidlyHomeScreenWidgets.swift and MasjidlyLockScreenWidgets.swift.
 * Both mockups are frozen 20 minutes before Asr.
 */
const FIVE: SkyName[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
const NEXT: SkyName = "asr";
const PROGRESS = 78;

const next = (prayer: SkyName) => (prayer === NEXT ? "" : undefined);
const clockOnly = (value: string | null) => value?.match(/^[\d:]+/)?.[0] ?? "-";

function minutesBefore(time: string, minutes: number) {
  const [hours = 0, mins = 0] = time.match(/\d+/g)?.map(Number) ?? [];
  const total = ((hours % 12) * 60 + mins - minutes + 720) % 720;
  return `${Math.floor(total / 60) || 12}:${String(total % 60).padStart(2, "0")}`;
}

/** A time as the app sets it: the digits, then a smaller AM/PM. */
function Time({ value }: { value: string | null }) {
  return (
    <span className={styles.time}>
      {clockOnly(value)}
      <small>{value?.match(/[ap]m$/i)?.[0].toUpperCase()}</small>
    </span>
  );
}

function Ring({ width, children }: { width: number; children: ReactNode }) {
  const circle = { cx: 50, cy: 50, r: 50 - width / 2, fill: "none", stroke: "currentColor", strokeWidth: width };
  return (
    <span className={styles.ring}>
      <svg viewBox="0 0 100 100" aria-hidden>
        <circle {...circle} strokeOpacity={0.2} />
        <circle
          {...circle}
          pathLength={100}
          strokeDasharray={`${PROGRESS} 100`}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
        />
      </svg>
      {children}
    </span>
  );
}

/** "Masjid Card", the large widget. */
function MasjidCard({ mosque, date }: { mosque: DemoMosque; date: string }) {
  return (
    <div className={`${styles.widget} ${styles.cardWidget}`}>
      <SkyLayers sky={NEXT} />
      <div className={styles.widgetBody}>
        <div className={styles.cardHeader}>
          <span>{mosque.name}</span>
          <small>{date}</small>
        </div>
        <div className={styles.countdown}>
          <Ring width={4.2}>
            <PrayerIcon prayer={NEXT} />
          </Ring>
          <div>
            <span>The Adhan of {SKY_NAMES[NEXT]} is in</span>
            <strong>00:20:00</strong>
            <small>
              <i>HRS</i>
              <i>MIN</i>
              <i>SEC</i>
            </small>
          </div>
        </div>
        <div className={styles.cardColumns}>
          <span>ADHAN</span>
          <span>IQAMAH</span>
        </div>
        {FIVE.map((prayer) => (
          <div key={prayer} className={styles.cardRow} data-next={next(prayer)}>
            <PrayerIcon prayer={prayer} />
            <span>{SKY_NAMES[prayer]}</span>
            <Time value={mosque.times[prayer].adhan} />
            <Time value={mosque.times[prayer].iqamah} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** "Prayer Row", the medium widget. */
function PrayerRow({ mosque }: { mosque: DemoMosque }) {
  return (
    <div className={`${styles.widget} ${styles.rowWidget}`}>
      <SkyLayers sky={NEXT} />
      <div className={styles.widgetBody}>
        <div className={styles.rowHeader}>
          <i />
          <b>{SKY_NAMES[NEXT]}</b>
          <span>adhan in 20m</span>
          <small>{mosque.name}</small>
        </div>
        <div className={styles.rowColumns}>
          {FIVE.map((prayer) => (
            <div key={prayer} data-next={next(prayer)}>
              {prayer === NEXT ? (
                <Ring width={5.4}>
                  <PrayerIcon prayer={prayer} />
                </Ring>
              ) : (
                <span className={styles.ring}>
                  <PrayerIcon prayer={prayer} />
                </span>
              )}
              <span>{SKY_NAMES[prayer]}</span>
              <Time value={mosque.times[prayer].adhan} />
              <Time value={mosque.times[prayer].iqamah} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WidgetsPhone({ mosque, date }: { mosque: DemoMosque; date: string }) {
  return (
    <Phone label={`Masjidly home screen widgets showing prayer times for ${mosque.name}`}>
      <div className={styles.wallpaper}>
        <StatusBar time={minutesBefore(mosque.times[NEXT].adhan, 20)} />
        <div className={styles.springboard}>
          <MasjidCard mosque={mosque} date={date} />
          <PrayerRow mosque={mosque} />
          <div className={styles.appRow}>
            <i />
            <i />
            <Image src="/masjidly/app-icon.png" alt="" width={62} height={62} />
            <i />
          </div>
        </div>
        <div className={styles.dock}>
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className={styles.homeBar} />
      </div>
    </Phone>
  );
}

/** "Prayer List", a rectangular lock screen widget. A filled dot marks a prayer that has passed. */
function LockList({ mosque, prayers }: { mosque: DemoMosque; prayers: SkyName[] }) {
  return (
    <div className={styles.lockList}>
      <small>{mosque.name}</small>
      {prayers.map((prayer) => {
        const { adhan, iqamah } = mosque.times[prayer];
        const state = SKY_ORDER.indexOf(prayer) < SKY_ORDER.indexOf(NEXT) ? "passed" : prayer === NEXT ? "next" : "";
        return (
          <div key={prayer} data-state={state}>
            <i />
            <span>{SKY_NAMES[prayer]}</span>
            <span>{clockOnly(adhan)}</span>
            <span>{iqamah ? clockOnly(iqamah) : ""}</span>
          </div>
        );
      })}
    </div>
  );
}

export function LockPhone({ mosque, date }: { mosque: DemoMosque; date: string }) {
  const { adhan } = mosque.times[NEXT];

  return (
    <Phone label={`Lock screen with Masjidly widgets listing today's prayer times for ${mosque.name}`}>
      <div className={styles.wallpaper}>
        <StatusBar />
        <div className={styles.lock}>
          <span className={styles.lockDate}>
            {date} · {SKY_NAMES[NEXT]} {adhan}
          </span>
          <span className={styles.lockClock}>{minutesBefore(adhan, 20)}</span>
          <div className={styles.lockWidgets}>
            <LockList mosque={mosque} prayers={["fajr", "sunrise", "dhuhr"]} />
            <LockList mosque={mosque} prayers={["asr", "maghrib", "isha"]} />
          </div>
        </div>
        <span className={styles.homeBar} />
      </div>
    </Phone>
  );
}

/**
 * A feed scrolls, then the prayer shield drops over it. Loops in CSS. As in the app,
 * the shield takes the prayer's colours: Maghrib, like the section around it.
 */
export function FocusPhone() {
  return (
    <Phone label="Prayer Focus covering a video feed with a reminder to pray Maghrib">
      <Reels />
      <div className={styles.shield}>
        <StatusBar time="3:52" />
        <PrayerIcon prayer="maghrib" />
        <strong>Maghrib Prayer Focus</strong>
        <p>Take a few minutes for Maghrib. Tap I&apos;ve prayed when you&apos;re finished.</p>
        <span className={styles.shieldOk}>OK</span>
        <span>I&apos;ve prayed</span>
        <span className={styles.homeBar} />
      </div>
    </Phone>
  );
}
