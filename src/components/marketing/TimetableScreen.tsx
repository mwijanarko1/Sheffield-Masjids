import { BatteryFull, ChevronLeft, ChevronRight, Wifi, X } from "lucide-react";
import { formatTo12Hour } from "@/lib/prayer-times";
import type { DailyIqamahTimes, DailyPrayerTimes } from "@/types/prayer-times";
import styles from "./story.module.css";

export type ScreenCalendar = {
  /** Weekday, date and Hijri date. */
  title: string;
  month: string;
  week: { weekday: string; day: number; selected: boolean }[];
};

function minutes(time: string) {
  const match = /^(\d{1,2}):(\d{2})/.exec(time);
  return match ? Number(match[1]) * 60 + Number(match[2]) : undefined;
}

/** Midnight and the start of the last third, between maghrib and fajr, as the app shows them. */
function nightTimes({ maghrib, fajr }: DailyPrayerTimes) {
  const start = minutes(maghrib);
  const end = minutes(fajr);
  if (start === undefined || end === undefined) return ["-", "-"];
  const night = (end - start + 1440) % 1440;
  return [1 / 2, 2 / 3].map((part) => {
    const at = Math.round(start + night * part) % 1440;
    return `${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}`;
  });
}

function Time({ value }: { value: string | undefined }) {
  if (!value || value === "-") return "-";
  const text = formatTo12Hour(value);
  const match = /^(\d{1,2}:\d{2})(am|pm)$/.exec(text);
  if (!match) return text;
  return (
    <>
      {match[1]}
      <small>{match[2].toUpperCase()}</small>
    </>
  );
}

/** The app's timetable screen. `day` is undefined while loading and null when nothing is published. */
export default function TimetableScreen({
  mosqueName,
  calendar,
  day,
  iqamah,
}: {
  mosqueName: string | undefined;
  calendar: ScreenCalendar;
  day: { prayerTimes: DailyPrayerTimes } | null | undefined;
  iqamah: DailyIqamahTimes | undefined;
}) {
  const times = day?.prayerTimes;
  const [midnight, lastThird] = times ? nightTimes(times) : [undefined, undefined];
  const rows = [
    ["Fajr", times?.fajr, iqamah?.fajr],
    ["Sunrise", times?.sunrise, "-"],
    ["Dhuhr", times?.dhuhr, iqamah?.dhuhr],
    ["Asr", times?.asr, iqamah?.asr],
    ["Maghrib", times?.maghrib, iqamah?.maghrib],
    ["Isha", times?.isha, iqamah?.isha],
    ["Midnight", midnight, "-"],
    ["Last Third", lastThird, "-"],
  ] as const;

  return (
    <div className={styles.sheet}>
      <div className={styles.statusBar}>
        <span>5:13</span>
        <span>
          <Wifi />
          <BatteryFull />
        </span>
      </div>

      <div className={styles.sheetHead}>
        <p>{calendar.title}</p>
        <p>{mosqueName}</p>
        <span>
          <X />
        </span>
      </div>

      <div className={styles.sheetMonth}>
        <ChevronLeft />
        <b>{calendar.month}</b>
        <ChevronRight />
      </div>

      <div className={styles.sheetWeek}>
        {calendar.week.map((item) => (
          <span key={item.weekday} data-on={item.selected ? "" : undefined}>
            <small>{item.weekday}</small>
            {item.day}
          </span>
        ))}
      </div>

      <div className={`${styles.sheetRow} ${styles.sheetLabels}`}>
        <span>Prayer</span>
        <span>Adhan</span>
        <span>Iqamah</span>
      </div>

      {day === null ? (
        <p className={styles.sheetEmpty}>No times published for this date</p>
      ) : (
        rows.map(([label, adhan, jamaat]) => (
          <div key={label} className={styles.sheetRow}>
            <span>{label}</span>
            <span>{times ? <Time value={adhan} /> : "…"}</span>
            <b>{times ? <Time value={jamaat} /> : "…"}</b>
          </div>
        ))
      )}

      <i className={styles.homeIndicator} />
    </div>
  );
}
