"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { GlassSelect, type GlassSelectOption } from "@/components/ui/glass-select";
import { displayIqamah } from "@/lib/display-iqamah";
import { formatTo12Hour, getIqamahTimesForSpecificDate, getPrayerTimesForDate } from "@/lib/prayer-times";
import type { DailyIqamahTimes, DailyPrayerTimes } from "@/types/prayer-times";
import Phone from "./Phone";
import styles from "./story.module.css";
import TimetableScreen, { type ScreenCalendar } from "./TimetableScreen";

const PRAYERS = [
  ["fajr", "Fajr"],
  ["dhuhr", "Dhuhr"],
  ["asr", "Asr"],
  ["maghrib", "Maghrib"],
  ["isha", "Isha"],
] as const;

type Day = { prayerTimes: DailyPrayerTimes; iqamahTimes: DailyIqamahTimes };

function showTime(time: string | undefined) {
  return time && time !== "-" ? formatTo12Hour(time) : "Not listed";
}

/** One day's times, in a table and on a phone, for whichever mosque the visitor picks. */
export default function HomeTimetable({
  mosques,
  initialSlug,
  initialDay,
  date,
  dateLabel,
  calendar,
  children,
}: {
  mosques: GlassSelectOption[];
  initialSlug: string;
  initialDay: Day;
  date: string;
  dateLabel: string;
  calendar: ScreenCalendar;
  children: ReactNode;
}) {
  const [slug, setSlug] = useState(initialSlug);
  // `day: null` means this mosque has nothing published for the date.
  const [loaded, setLoaded] = useState<{ slug: string; day: Day | null }>();
  const day = slug === initialSlug ? initialDay : loaded?.slug === slug ? loaded.day : undefined;
  const name = mosques.find((mosque) => mosque.id === slug)?.name;
  const iqamah = day ? displayIqamah(day.iqamahTimes, day.prayerTimes) : undefined;

  useEffect(() => {
    if (slug === initialSlug) return;
    let stale = false;
    const when = new Date(date);
    Promise.all([getPrayerTimesForDate(slug, when), getIqamahTimesForSpecificDate(slug, when)])
      .then(([prayerTimes, iqamahTimes]) => {
        if (!stale) setLoaded({ slug, day: { prayerTimes, iqamahTimes } });
      })
      .catch(() => {
        if (!stale) setLoaded({ slug, day: null });
      });
    return () => {
      stale = true;
    };
  }, [slug, initialSlug, date]);

  return (
    <>
      <div className={styles.monthCopy}>
        {children}
        <div className={styles.timetable}>
          <GlassSelect
            liquid
            options={mosques}
            value={slug}
            onChange={setSlug}
            ariaLabel="Choose a mosque for this timetable"
            searchPlaceholder="Search mosques or cities"
            triggerClassName="h-12 w-auto max-w-full rounded-full px-5 text-base font-semibold"
          />
          <p className={styles.timetableDate}>{dateLabel}</p>

          {day === null ? (
            <p role="status">No times are published for this mosque on this date.</p>
          ) : (
            <table aria-busy={!day}>
              <caption className="sr-only">
                {name}, {dateLabel}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Prayer</th>
                  <th scope="col">Adhan</th>
                  <th scope="col">Iqamah</th>
                </tr>
              </thead>
              <tbody>
                {PRAYERS.map(([key, label]) => (
                  <tr key={key}>
                    <th scope="row">{label}</th>
                    <td>{day ? showTime(day.prayerTimes[key]) : "…"}</td>
                    <td>{iqamah ? showTime(iqamah[key]) : "…"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <Link href={`/mosques/${slug}#timetable`} prefetch={false}>
            See the monthly timetable
          </Link>
        </div>
      </div>

      <div className={styles.tilt}>
        <div className={styles.rise}>
          <Phone label={`Masjidly timetable screen for ${name}`}>
            <TimetableScreen mosqueName={name} calendar={calendar} day={day} iqamah={iqamah} />
          </Phone>
        </div>
      </div>
    </>
  );
}
