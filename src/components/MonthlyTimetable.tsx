"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { loadMonthlyPrayerTimes } from "@/lib/prayer-times";
import { useUrlParam } from "@/lib/use-url-param";
import { isFriday, shiftMonth, type YearMonth } from "@/lib/published-date";
import PrayerTimetable, { type TimetableDay } from "@/components/PrayerTimetable";
import { MonthlyPrayerTimes, Mosque } from "@/types/prayer-times";
import { buildMonthlyTimetableRows } from "@/features/calendar-export/lib/build-monthly-calendar-events";
import { isCityCalendar } from "@/lib/mosque-cities";
/** `data` is null when the month is not published. */
export type LoadedMonth = { month: number; data: MonthlyPrayerTimes | null };

interface MonthlyTimetableProps {
  mosque: Mosque;
  /** The current month, loaded on the server so its rows are in the initial HTML. */
  initialMonth: LoadedMonth;
  /** The server's London date, so hydration renders the same day and year. */
  today: { year: number; month: number; day: number };
}

const MONTH_OPTIONS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export default function MonthlyTimetable({
  mosque,
  initialMonth,
  today,
}: MonthlyTimetableProps) {
  const [monthParam, setMonthParam] = useUrlParam("month", "push", "timetable");
  const [, paramYear, paramMonth] = monthParam?.match(/^(20\d{2})-(0[1-9]|1[0-2])$/) ?? [];
  const year = Number(paramYear ?? today.year);
  const month = Number(paramMonth ?? initialMonth.month);
  const active: YearMonth = useMemo(() => ({ year, month }), [year, month]);
  const [loaded, setLoaded] = useState<LoadedMonth & YearMonth>({ ...initialMonth, year: today.year });
  const hasLeftInitialMonth = useRef(false);
  const isLoading = loaded.year !== active.year || loaded.month !== active.month;

  useEffect(() => {
    // The server's answer saves a read on arrival. A missing month is asked
    // again when the visitor comes back to it, in case that read had failed.
    if (active.year !== today.year || active.month !== initialMonth.month) hasLeftInitialMonth.current = true;
    else if (initialMonth.data || !hasLeftInitialMonth.current) {
      setLoaded({ ...initialMonth, year: today.year });
      return;
    }

    let isMounted = true;

    loadMonthlyPrayerTimes(mosque.slug, active.month, active.year)
      .then((data) => {
        if (isMounted) setLoaded({ ...active, data });
      })
      .catch(() => {
        if (isMounted) setLoaded({ ...active, data: null });
      });

    return () => {
      isMounted = false;
    };
  }, [mosque.slug, active, today.year, initialMonth]);

  const rows = loaded.data
    ? buildMonthlyTimetableRows({
        slug: mosque.slug,
        year: loaded.year,
        monthlyData: loaded.data,
        selectedMonth: loaded.month,
        today,
      })
    : [];
  const rowsByDay = new Map(rows.map((row) => [row.day, row]));
  const days = Array.from(
    { length: new Date(Date.UTC(active.year, active.month, 0)).getUTCDate() },
    (_, index) => index + 1,
  );
  // City calendars publish adhan only, so they have no iqamah line to label.
  const showIqamah = !isCityCalendar(mosque);

  const goTo = (shown: YearMonth) => setMonthParam(`${shown.year}-${String(shown.month).padStart(2, "0")}`);
  const goToPreviousMonth = () => goTo(shiftMonth(active, -1));
  const goToNextMonth = () => goTo(shiftMonth(active, 1));

  const selectedMonthName =
    MONTH_OPTIONS.find((option) => option.value === active.month)?.label ?? "Month";

  const timetableDays: TimetableDay[] = days.map((day) => {
    const row = rowsByDay.get(day);
    const friday = isFriday(`${active.year}-${String(active.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
    return {
      key: `${active.month}-${day}`,
      label: row?.dayLabel ?? `${day} ${selectedMonthName.slice(0, 3)}`,
      isToday: row?.isToday ?? false,
      entries: row
        ? [
            { name: "Fajr", adhan: row.fajrAdhan, iqamah: row.fajrIqamah },
            { name: "Sunrise", adhan: row.sunrise },
            { name: "Dhuhr", adhan: row.dhuhrAdhan, iqamah: row.dhuhrIqamah },
            { name: "Asr", adhan: row.asrAdhan, iqamah: row.asrIqamah },
            { name: "Maghrib", adhan: row.maghribAdhan, iqamah: row.maghribIqamah },
            { name: "Isha", adhan: row.ishaAdhan, iqamah: row.ishaIqamah },
          ]
        : null,
      // Jumu'ah can be published for a Friday that has no adhan row.
      jummah: friday ? (row?.jummahIqamah ?? loaded.data?.jummah_iqamah ?? "") : undefined,
    };
  });

  return (
    <section
      className="text-[var(--theme-fg,#fff)]"
      aria-label="Monthly prayer timetable"
    >
      <div>
        <div className="mb-6 flex items-center justify-between gap-3 md:mb-8">
          <button
            type="button"
            onClick={goToPreviousMonth}
            aria-label="Previous month"
            className="liquid-glass inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full touch-manipulation"
          >
            <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="min-w-0 break-words text-center">
            <h3 className="text-2xl font-bold md:text-3xl">
              {selectedMonthName} {active.year}
            </h3>
            <p className="mt-1 text-sm">{mosque.name}</p>
          </div>

          <button
            type="button"
            onClick={goToNextMonth}
            aria-label="Next month"
            className="liquid-glass inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full touch-manipulation"
          >
            <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {isLoading && (
          <div className="rounded-xl border border-white/5 bg-white/5 p-12 text-center text-[var(--theme-text-muted)] animate-pulse">
            Loading timetable…
          </div>
        )}

        {!isLoading && !loaded.data && (
          <div className="rounded-xl border border-white/5 bg-white/5 p-12 text-center text-[var(--theme-text-muted)]">
            Monthly timetable is not available for this mosque in the selected month.
          </div>
        )}

        {!isLoading && loaded.data && (
          <PrayerTimetable
            days={timetableDays}
            showIqamah={showIqamah}
            caption={`${mosque.name} prayer times, ${selectedMonthName} ${active.year}`}
          />
        )}
      </div>
    </section>
  );
}
