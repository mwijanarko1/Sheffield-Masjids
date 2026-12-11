import { displayIqamah } from "@/lib/display-iqamah";
import {
  asrIqamahSlots,
  clockToMinutes,
  selectAsrIqamah,
  splitIqamahTimes,
  type AsrPreference,
} from "@/lib/prayer-extras";
import type { DailyIqamahTimes, DailyPrayerTimes, Mosque } from "@/types/prayer-times";

/** Port of the Masjidly app's `CompareModels.swift`. */

export const COMPARE_PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
export type ComparePrayer = (typeof COMPARE_PRAYERS)[number];
export type CompareTimeType = "adhan" | "iqamah";
export type CompareDirection = "before" | "after";

export const MAX_COMPARE_MOSQUES = 10;

export function prayerLabel(prayer: ComparePrayer, isFriday: boolean): string {
  if (prayer === "dhuhr" && isFriday) return "Jummah";
  return prayer.charAt(0).toUpperCase() + prayer.slice(1);
}

export type CompareDay = {
  adhan: Record<ComparePrayer, string>;
  /** Every sitting the mosque publishes. */
  iqamah: Record<ComparePrayer, string[]>;
  /** The one iqamah Home shows. Differences are measured from yours. */
  main: Record<ComparePrayer, string | undefined>;
};

export function resolveCompareDay(
  adhan: DailyPrayerTimes,
  published: DailyIqamahTimes,
  isFriday: boolean,
  asrPreference: AsrPreference,
  kind?: Mosque["kind"],
): CompareDay {
  const iqamah = displayIqamah(published, adhan);
  const isCity = kind === "city";
  const jummah = splitIqamahTimes(iqamah.jummah);
  const slots = isCity
    ? // City calendars publish adhan only, no iqamah slots at all. In
      // particular, never substitute the Dhuhr adhan for a blank Jumu'ah.
      { fajr: [], dhuhr: [], asr: [], maghrib: [], isha: [] }
    : {
        fajr: splitIqamahTimes(iqamah.fajr),
        dhuhr: isFriday ? (jummah.length ? jummah : [adhan.dhuhr]) : splitIqamahTimes(iqamah.dhuhr),
        asr: asrIqamahSlots(iqamah.asr, adhan.asr),
        maghrib: splitIqamahTimes(iqamah.maghrib),
        isha: splitIqamahTimes(iqamah.isha),
      };

  return {
    adhan: { fajr: adhan.fajr, dhuhr: adhan.dhuhr, asr: adhan.asr, maghrib: adhan.maghrib, isha: adhan.isha },
    iqamah: slots,
    main: {
      fajr: slots.fajr[0],
      dhuhr: slots.dhuhr[0],
      asr: slots.asr.length ? selectAsrIqamah(iqamah.asr, adhan.asr, asrPreference) : undefined,
      maghrib: slots.maghrib[0],
      isha: slots.isha[0],
    },
  };
}

export function earliestMinutes(day: CompareDay, prayer: ComparePrayer, type: CompareTimeType): number | null {
  const times = type === "adhan" ? [day.adhan[prayer]] : day.iqamah[prayer];
  const minutes = times.map(clockToMinutes).filter((value) => value !== null);
  return minutes.length ? Math.min(...minutes) : null;
}

/** Minutes the other mosque is after yours (negative means earlier). */
export function compareDelta(
  yours: CompareDay,
  other: CompareDay,
  prayer: ComparePrayer,
  type: CompareTimeType,
): number | null {
  const base = clockToMinutes((type === "adhan" ? yours.adhan[prayer] : yours.main[prayer]) ?? "");
  const value = earliestMinutes(other, prayer, type);
  return base === null || value === null ? null : value - base;
}

export function formatDelta(minutes: number): string {
  if (minutes === 0) return "0";
  const sign = minutes > 0 ? "+" : "-";
  const size = Math.abs(minutes);
  if (size < 60) return `${sign}${size}m`;
  const rest = size % 60;
  return `${sign}${Math.floor(size / 60)}h${rest ? String(rest).padStart(2, "0") : ""}`;
}

export type CompareQuery = {
  /** null searches every prayer. */
  prayer: ComparePrayer | null;
  type: CompareTimeType;
  direction: CompareDirection;
  minutes: number;
};

export type CompareHit = { mosque: Mosque; prayer: ComparePrayer; time: string; minutes: number };

export function findTimes(entries: { mosque: Mosque; day: CompareDay }[], query: CompareQuery) {
  const hits: CompareHit[] = [];
  /** Times exactly on the chosen minute, which "before" leaves out. */
  const atTime: CompareHit[] = [];
  let noFixedTimeCount = 0;
  let noFixedMosqueCount = 0;
  let noFixedCityCount = 0;

  for (const { mosque, day } of entries) {
    let hasNoFixedTime = false;
    for (const prayer of query.prayer ? [query.prayer] : COMPARE_PRAYERS) {
      const times = query.type === "adhan" ? [day.adhan[prayer]] : day.iqamah[prayer];
      // Empty slots count as "no fixed time" too, that's every iqamah search
      // over a city calendar, which publishes adhan only.
      if (!times.length || times.every((time) => clockToMinutes(time) === null)) hasNoFixedTime = true;
      for (const time of times) {
        const minutes = clockToMinutes(time);
        if (minutes === null) continue;
        const hit = { mosque, prayer, time, minutes };
        if (query.direction === "after" ? minutes >= query.minutes : minutes < query.minutes) hits.push(hit);
        else if (query.direction === "before" && minutes === query.minutes) atTime.push(hit);
      }
    }
    if (hasNoFixedTime) {
      noFixedTimeCount += 1;
      if (mosque.kind === "city") noFixedCityCount += 1;
      else noFixedMosqueCount += 1;
    }
  }

  const byName = (a: CompareHit, b: CompareHit) => a.mosque.name.localeCompare(b.mosque.name);
  hits.sort((a, b) => (query.direction === "after" ? a.minutes - b.minutes : b.minutes - a.minutes) || byName(a, b));
  atTime.sort(byName);
  return { hits, atTime, noFixedTimeCount, noFixedMosqueCount, noFixedCityCount };
}
