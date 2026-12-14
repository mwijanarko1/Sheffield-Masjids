"use client";

import { useEffect, useRef, useState } from "react";
import { loadMonthlyPrayerTimes } from "@/lib/prayer-times";
import { cn } from "@/lib/utils";
import { isFriday } from "@/lib/published-date";
import { PublishedTime } from "@/components/TimeDisplay";
import { MonthlyPrayerTimes, Mosque } from "@/types/prayer-times";
import { buildMonthlyTimetableRows } from "@/features/calendar-export/lib/build-monthly-calendar-events";
import { isCityCalendar } from "@/lib/mosque-cities";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** `data` is null when the month is not published. */
export type LoadedMonth = { month: number; data: MonthlyPrayerTimes | null };

interface MonthlyTimetableProps {
  mosque: Mosque;
  /** The current month, loaded on the server so its rows are in the initial HTML. */
  initialMonth: LoadedMonth;
  /** The server's London date, so hydration renders the same day and year. */
  today: { year: number; month: number; day: number };
  selectedMonth?: number;
  onSelectedMonthChange?: (month: number) => void;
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
  selectedMonth,
  onSelectedMonthChange,
}: MonthlyTimetableProps) {
  const [internalSelectedMonth, setInternalSelectedMonth] = useState(initialMonth.month);
  const [loaded, setLoaded] = useState<LoadedMonth>(initialMonth);
  const hasLeftInitialMonth = useRef(false);
  const currentYear = today.year;
  const activeMonth = selectedMonth ?? internalSelectedMonth;
  const setActiveMonth = onSelectedMonthChange ?? setInternalSelectedMonth;
  const isLoading = loaded.month !== activeMonth;

  useEffect(() => {
    // The server's answer saves a read on arrival. A missing month is asked
    // again when the visitor comes back to it, in case that read had failed.
    if (initialMonth.month !== activeMonth) hasLeftInitialMonth.current = true;
    else if (initialMonth.data || !hasLeftInitialMonth.current) {
      setLoaded(initialMonth);
      return;
    }

    let isMounted = true;

    loadMonthlyPrayerTimes(mosque.slug, activeMonth, currentYear)
      .then((data) => {
        if (isMounted) setLoaded({ month: activeMonth, data });
      })
      .catch(() => {
        if (isMounted) setLoaded({ month: activeMonth, data: null });
      });

    return () => {
      isMounted = false;
    };
  }, [mosque.slug, activeMonth, currentYear, initialMonth]);

  const rows = loaded.data
    ? buildMonthlyTimetableRows({
        slug: mosque.slug,
        year: currentYear,
        monthlyData: loaded.data,
        selectedMonth: loaded.month,
        today,
      })
    : [];
  const rowsByDay = new Map(rows.map((row) => [row.day, row]));
  const days = Array.from(
    { length: new Date(Date.UTC(currentYear, activeMonth, 0)).getUTCDate() },
    (_, index) => index + 1,
  );
  // City calendars publish adhan only, so they have no iqamah line to label.
  const showIqamah = !isCityCalendar(mosque);

  const goToPreviousMonth = () => {
    setActiveMonth(activeMonth === 1 ? 12 : activeMonth - 1);
  };

  const goToNextMonth = () => {
    setActiveMonth(activeMonth === 12 ? 1 : activeMonth + 1);
  };

  const selectedMonthName =
    MONTH_OPTIONS.find((option) => option.value === activeMonth)?.label ?? "Month";

  return (
    <section
      className="overflow-hidden rounded-xl border border-white/20 bg-gradient-to-b from-white/10 via-white/5 via-[15%] to-transparent text-[var(--theme-fg,#fff)] shadow-lg backdrop-blur-md sm:rounded-2xl sm:border-2 sm:shadow-xl xl:rounded-3xl"
      aria-label="Monthly prayer timetable"
    >
      <div className="px-4 pb-6 pt-6 md:px-6 md:pb-8 md:pt-8">
        <div className="mb-6 flex items-center justify-between gap-3 md:mb-8">
          <button
            type="button"
            onClick={goToPreviousMonth}
            aria-label="Previous month"
            className="liquid-glass inline-flex min-h-11 min-w-11 items-center justify-center rounded-full touch-manipulation"
          >
            <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="text-center">
            <span className="mb-2 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--theme-text-muted)] shadow-sm">
              Monthly Schedule
            </span>
            <h2 className="text-2xl font-black tracking-tight text-[var(--theme-fg,#fff)] md:text-3xl">
              {selectedMonthName} {currentYear}
            </h2>
            <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
              {mosque.name}
            </p>
          </div>

          <button
            type="button"
            onClick={goToNextMonth}
            aria-label="Next month"
            className="liquid-glass inline-flex min-h-11 min-w-11 items-center justify-center rounded-full touch-manipulation"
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
          <div className="overflow-x-auto rounded-xl border border-white/20 bg-black/10">
            <Table className="min-w-[1000px] text-sm text-[var(--theme-fg,#fff)] md:text-base">
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/5 hover:bg-white/5">
                  <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text-muted)]">Date</TableHead>
                  <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text-muted)]">Fajr</TableHead>
                  <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text-muted)]">Sunrise</TableHead>
                  <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text-muted)]">Dhuhr</TableHead>
                  <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text-muted)]">Asr</TableHead>
                  <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text-muted)]">Maghrib</TableHead>
                  <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text-muted)]">Isha</TableHead>
                  <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text-muted)]">Jummah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {days.map((day) => {
                  const row = rowsByDay.get(day);
                  const friday = isFriday(`${currentYear}-${String(activeMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
                  if (!row) {
                    return (
                      <TableRow key={`${activeMonth}-${day}`} className="h-12 border-white/5 hover:bg-white/10">
                        <TableCell className="font-bold text-[var(--theme-fg,#fff)]/90">
                          {day} {selectedMonthName.slice(0, 3)}
                        </TableCell>
                        <TableCell colSpan={friday ? 6 : 7} className="text-[var(--theme-text-muted)]">
                          Not published
                        </TableCell>
                        {/* Jumu'ah can be published for a Friday that has no adhan row. */}
                        {friday && (
                          <TableCell className="font-mono tabular-nums">
                            <PublishedTime time={loaded.data?.jummah_iqamah ?? ""} className="font-bold text-[var(--theme-accent-countdown)]" />
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  }
                  return (
                    <TableRow
                      key={`${activeMonth}-${day}`}
                      className={cn(
                        "border-white/5 transition-colors h-12",
                        row.isToday
                          ? "bg-gradient-to-r from-[#47A6FF]/35 to-[#2E8DFF]/25 hover:brightness-105"
                          : "hover:bg-white/10",
                      )}
                      aria-current={row.isToday ? "date" : undefined}
                    >
                      <TableCell className="font-bold text-[var(--theme-fg,#fff)]/90">{row.dayLabel}</TableCell>
                      <TableCell className="font-mono tabular-nums">
                        <div className="flex flex-col gap-0.5">
                          <PublishedTime time={row.fajrAdhan} className="text-[var(--theme-fg,#fff)]/90" />
                          {showIqamah && <PublishedTime time={row.fajrIqamah} className="text-[10px] text-[var(--theme-fg-muted)]" />}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        <PublishedTime time={row.sunrise} className="text-[var(--theme-fg-muted)]" />
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        <div className="flex flex-col gap-0.5">
                          <PublishedTime time={row.dhuhrAdhan} className="text-[var(--theme-fg,#fff)]/90" />
                          {showIqamah && <PublishedTime time={row.dhuhrIqamah} className="text-[10px] text-[var(--theme-fg-muted)]" />}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        <div className="flex flex-col gap-0.5">
                          <PublishedTime time={row.asrAdhan} className="text-[var(--theme-fg,#fff)]/90" />
                          {showIqamah && <PublishedTime time={row.asrIqamah} className="text-[10px] text-[var(--theme-fg-muted)]" />}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        <div className="flex flex-col gap-0.5">
                          <PublishedTime time={row.maghribAdhan} className="text-[var(--theme-fg,#fff)]/90" />
                          {showIqamah && <PublishedTime time={row.maghribIqamah} className="text-[10px] text-[var(--theme-fg-muted)]" />}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        <div className="flex flex-col gap-0.5">
                          <PublishedTime time={row.ishaAdhan} className="text-[var(--theme-fg,#fff)]/90" />
                          {showIqamah && <PublishedTime time={row.ishaIqamah} className="text-[10px] text-[var(--theme-fg-muted)]" />}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {friday && (
                          <PublishedTime time={row.jummahIqamah} className="font-bold text-[var(--theme-accent-countdown)]" />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </section>
  );
}
