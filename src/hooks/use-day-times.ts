import { useCallback, useEffect, useRef, useState } from "react";
import { getIqamahTimesForSpecificDate, getPrayerTimesForDate } from "@/lib/prayer-times";
import type { DailyIqamahTimes, DailyPrayerTimes, Mosque } from "@/types/prayer-times";

export type DayState =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "loaded"; adhan: DailyPrayerTimes; iqamah: DailyIqamahTimes };

const CONCURRENCY = 6;

/** One day's times for many mosques, loaded a few at a time and kept per day. */
export function useDayTimes(mosques: Mosque[], date: Date) {
  const [states, setStates] = useState<Record<string, DayState>>({});
  const [attempt, setAttempt] = useState(0);
  const requested = useRef(new Set<string>());
  const day = date.toISOString().slice(0, 10);
  const slugs = mosques.map((mosque) => mosque.slug).join(",");

  useEffect(() => {
    const queue = slugs.split(",").filter((slug) => slug && !requested.current.has(`${slug}:${day}`));
    for (const slug of queue) requested.current.add(`${slug}:${day}`);
    const at = new Date(`${day}T12:00:00Z`);

    async function worker() {
      for (let slug = queue.shift(); slug; slug = queue.shift()) {
        const key = `${slug}:${day}`;
        let next: DayState;
        try {
          const [adhan, iqamah] = await Promise.all([
            getPrayerTimesForDate(slug, at),
            getIqamahTimesForSpecificDate(slug, at),
          ]);
          next = { status: "loaded", adhan, iqamah };
        } catch {
          next = { status: "failed" };
        }
        setStates((previous) => ({ ...previous, [key]: next }));
      }
    }

    for (let i = 0; i < CONCURRENCY; i += 1) void worker();
  }, [slugs, day, attempt]);

  const stateFor = useCallback(
    (mosque: Mosque): DayState => states[`${mosque.slug}:${day}`] ?? { status: "loading" },
    [states, day],
  );

  const retry = useCallback(() => {
    setStates((previous) => {
      const kept = Object.entries(previous).filter(([key, state]) => {
        if (state.status !== "failed") return true;
        requested.current.delete(key);
        return false;
      });
      return Object.fromEntries(kept);
    });
    setAttempt((value) => value + 1);
  }, []);

  return { stateFor, retry };
}
