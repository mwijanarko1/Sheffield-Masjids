import type { ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown, Minus, Plus, X } from "lucide-react";
import parseMinutes from "./parseMinutes";
import Phone from "./Phone";
import type { DemoMosque } from "./PrayerDemo";
import { SKY_NAMES, type SkyName } from "./skies";
import StatusBar from "./StatusBar";
import styles from "./story.module.css";

/*
 * The app's Compare screen in its two modes (`CompareMasjidsView` and
 * `CompareFindView` in the Masjidly app), filled with today's published times.
 */
const FIVE: SkyName[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
/** The clock on both screens, and the app's default search: the next five minutes after it. */
const NOW = "12:27";
const SEARCH = "12:30pm";

const prayerName = (mosque: DemoMosque, prayer: SkyName) =>
  prayer === "dhuhr" && mosque.isFriday ? "Jummah" : SKY_NAMES[prayer];

const iqamahOf = (mosque: DemoMosque, prayer: SkyName) =>
  prayer === "dhuhr" && mosque.isFriday
    ? (mosque.jummahAdhan ?? mosque.times.dhuhr.adhan)
    : mosque.times[prayer].iqamah;

const clock = (value: string | null) => value?.match(/^\d{1,2}:\d{2}/)?.[0] ?? "-";

/** How the app writes the gap to your mosque: "+15m", "-5m", "+1h05", "0". */
function gapLabel(minutes: number) {
  if (minutes === 0) return "0";
  const sign = minutes > 0 ? "+" : "-";
  const size = Math.abs(minutes);
  if (size < 60) return `${sign}${size}m`;
  const rest = size % 60;
  return `${sign}${Math.floor(size / 60)}h${rest ? String(rest).padStart(2, "0") : ""}`;
}

function Meridiem({ value }: { value: string }) {
  return (
    <>
      {clock(value)}
      {/* The app puts a hair space between the digits and a smaller AM/PM. */}
      <small>{`\u200A${value.match(/[ap]m$/i)?.[0].toUpperCase()}`}</small>
    </>
  );
}

function Screen({ mode, date, children }: { mode: "Masjids" | "By time"; date: string; children: ReactNode }) {
  return (
    <div className={styles.cmp}>
      <StatusBar time={NOW} />
      <div className={styles.cmpTitle}>
        <span>
          <X />
        </span>
        Compare
      </div>
      <div className={styles.cmpModes}>
        {["Masjids", "By time"].map((name) => (
          <span key={name} data-on={name === mode ? "" : undefined}>
            {name}
          </span>
        ))}
      </div>
      <div className={styles.cmpDay}>
        <ChevronLeft />
        {date}
        <ChevronRight />
      </div>
      {children}
      <span className={styles.homeBar} />
    </div>
  );
}

/** Mosques in rows, prayers in columns, each jamaat measured against the first mosque. */
function MasjidsScreen({ mosques, date }: { mosques: DemoMosque[]; date: string }) {
  const yours = mosques[0];

  return (
    <Screen mode="Masjids" date={date}>
      <div className={styles.cmpTabs}>
        <span>Adhan</span>
        <span data-on="">Iqamah</span>
        <b>Edit</b>
        <Plus />
      </div>
      <div className={`${styles.cmpCols} ${styles.cmpLabels}`}>
        {FIVE.map((prayer) => (
          <span key={prayer}>{prayerName(yours, prayer)}</span>
        ))}
      </div>
      {mosques.map((mosque, index) => (
        <div key={mosque.slug} className={styles.cmpRow}>
          <div className={styles.cmpName}>
            <span>{mosque.name}</span>
            {index === 0 ? <small>(yours)</small> : null}
          </div>
          <div className={styles.cmpCols}>
            {FIVE.map((prayer) => {
              const theirs = parseMinutes(iqamahOf(mosque, prayer));
              const mine = parseMinutes(iqamahOf(yours, prayer));
              const gap = index > 0 && theirs !== null && mine !== null ? theirs - mine : null;
              return (
                <span key={prayer}>
                  <small>{clock(mosque.times[prayer].adhan)}</small>
                  <b>{clock(iqamahOf(mosque, prayer))}</b>
                  {gap !== null ? (
                    <i data-gap={gap < 0 ? "earlier" : gap > 0 ? "later" : "same"}>{gapLabel(gap)}</i>
                  ) : null}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </Screen>
  );
}

/** Every jamaat after a chosen time, earliest first. */
function ByTimeScreen({ mosques, date }: { mosques: DemoMosque[]; date: string }) {
  const from = parseMinutes(SEARCH) ?? 0;
  const now = parseMinutes(`${NOW}pm`) ?? 0;
  const hits = mosques
    .flatMap((mosque) =>
      FIVE.flatMap((prayer) => {
        const time = iqamahOf(mosque, prayer);
        const minutes = parseMinutes(time);
        return time && minutes !== null && minutes >= from ? [{ mosque, prayer, time, minutes }] : [];
      }),
    )
    .sort((a, b) => a.minutes - b.minutes || a.mosque.name.localeCompare(b.mosque.name))
    .slice(0, 6);

  return (
    <Screen mode="By time" date={date}>
      <div className={styles.cmpCity}>
        City
        <span>
          Sheffield
          <ChevronDown />
        </span>
      </div>
      <div className={styles.cmpFilters}>
        <div className={styles.cmpTabs}>
          <span>Adhan</span>
          <span data-on="">Iqamah</span>
        </div>
        <div className={styles.cmpTabs}>
          <span>Before</span>
          <span data-on="">After</span>
        </div>
      </div>
      <div className={`${styles.cmpTabs} ${styles.cmpPrayers}`}>
        <span data-on="">Any</span>
        {FIVE.map((prayer) => (
          <span key={prayer}>{prayerName(mosques[0], prayer)}</span>
        ))}
      </div>
      <div className={styles.cmpTime}>
        <Minus />
        <span>
          <b>
            <Meridiem value={SEARCH} />
          </b>
          <ChevronsUpDown />
        </span>
        <Plus />
      </div>
      <div className={styles.cmpHeading}>
        Iqamah times after{" "}
        <span>
          <Meridiem value={SEARCH} />
        </span>{" "}
        in Sheffield
      </div>
      {hits.map((hit) => (
        <div key={`${hit.mosque.slug}-${hit.prayer}`} className={styles.cmpHit}>
          <span>
            <small>{prayerName(hit.mosque, hit.prayer)}</small>
            <b>
              <Meridiem value={hit.time} />
            </b>
          </span>
          <span>
            {hit.mosque.name}
            <small>in {hit.minutes - now} min</small>
          </span>
        </div>
      ))}
    </Screen>
  );
}

export default function CompareSection({ mosques, date }: { mosques: DemoMosque[]; date: string }) {
  return (
    <section data-sky="asr" className={`${styles.section} ${styles.compare}`}>
      <h2>Find the jamaat you can make.</h2>
      <div className={styles.compareModes}>
        <div>
          <h3>Compare masjids</h3>
          <p>See up to 10 masjids side by side, and how many minutes earlier or later each jamaat is than yours.</p>
          <div className={styles.rise}>
            <Phone label="Masjidly Compare screen showing iqamah times for several Sheffield mosques side by side">
              <MasjidsScreen mosques={mosques} date={date} />
            </Phone>
          </div>
        </div>
        <div>
          <h3>Compare by time</h3>
          <p>Missed your jamaat? Pick a time and see which masjids in your city pray after it.</p>
          <div className={styles.rise}>
            <Phone label="Masjidly Compare screen listing Sheffield jamaat times after 12:30 PM">
              <ByTimeScreen mosques={mosques} date={date} />
            </Phone>
          </div>
        </div>
      </div>
    </section>
  );
}
