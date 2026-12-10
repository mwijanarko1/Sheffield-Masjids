import type { DailyIqamahTimes, DailyPrayerTimes } from "@/types/prayer-times";

type Adhan = Pick<DailyPrayerTimes, "fajr" | "asr" | "maghrib" | "isha">;

const normalise = (value: string | undefined) => value?.trim().toLowerCase() ?? "";

/**
 * Iqamah as the Masjidly app shows it (`PrayerTimesEngine.getIqamahTime`). For
 * screens only: the data layer, public API and calendar export keep exactly what
 * the mosque published.
 */
export function displayIqamah(iqamah: DailyIqamahTimes, adhan: Adhan): DailyIqamahTimes {
  const adhanOnly = [iqamah.fajr, iqamah.dhuhr, iqamah.asr, iqamah.isha].every(
    (time) => ["", "-"].includes(normalise(time)),
  );
  // No separate Maghrib iqamah means the jamaat is at the adhan.
  const maghribAtAdhan = !adhanOnly && ["", "-", "sunset"].includes(normalise(iqamah.maghrib));
  const isha = normalise(iqamah.isha);

  return {
    ...iqamah,
    fajr: normalise(iqamah.fajr) === "various" ? adhan.fajr : iqamah.fajr,
    asr: normalise(iqamah.asr) === "entry time" ? adhan.asr : iqamah.asr,
    maghrib: maghribAtAdhan ? adhan.maghrib : iqamah.maghrib,
    isha:
      isha === "entry time" ? adhan.isha : isha === "straight after maghrib" ? adhan.maghrib : iqamah.isha,
  };
}
