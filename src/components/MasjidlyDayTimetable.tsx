"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useMasjidlyTheme } from "@/contexts/MasjidlyThemeContext";
import { displayIqamah } from "@/lib/display-iqamah";
import { nightTimes, selectAsrIqamah } from "@/lib/prayer-extras";
import {
  getDateInSheffield,
  formatTo12Hour,
  loadMonthlyPrayerTimes,
} from "@/lib/prayer-times";
import {
  mutedTextForTheme,
  textColorForTheme,
} from "@/lib/masjidly-theme";
import type { Mosque } from "@/types/prayer-times";
import { buildMonthlyTimetableRowsAsync } from "@/features/calendar-export/lib/build-monthly-calendar-events";
import type { MonthlyTimetableRow } from "@/features/calendar-export/types";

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

interface MasjidlyDayTimetableProps {
  mosque: Mosque;
  selectedMonth?: number;
  onSelectedMonthChange?: (month: number) => void;
}

/**
 * Masjidly TimetableView parity: month switcher, horizontal date strip,
 * and a vertical prayer stack for the selected day.
 */
export default function MasjidlyDayTimetable({
  mosque,
  selectedMonth,
  onSelectedMonthChange,
}: MasjidlyDayTimetableProps) {
  const { theme, uses24HourTime, asrPreference } = useMasjidlyTheme();
  const formatTime = (value: string) => uses24HourTime ? value : formatTo12Hour(value);
  const fg = textColorForTheme(theme);
  const fgMuted = mutedTextForTheme(theme);

  const [internalMonth, setInternalMonth] = useState(
    () => getDateInSheffield(new Date()).month,
  );
  const activeMonth = selectedMonth ?? internalMonth;
  const setActiveMonth = onSelectedMonthChange ?? setInternalMonth;
  const [currentYear] = useState(() => getDateInSheffield(new Date()).year);
  const [today] = useState(() => {
    const d = getDateInSheffield(new Date());
    return { day: d.day, month: d.month };
  });

  const [rows, setRows] = useState<MonthlyTimetableRow[]>([]);
  const [selectedDay, setSelectedDay] = useState(today.day);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await loadMonthlyPrayerTimes(
          mosque.slug,
          activeMonth,
          currentYear,
        );
        const built = await buildMonthlyTimetableRowsAsync({
          slug: mosque.slug,
          year: currentYear,
          monthlyData: data,
          selectedMonth: activeMonth,
          today,
        });
        if (!mounted) return;
        setRows(built);
        setSelectedDay(activeMonth === today.month && built.some((row) => row.day === today.day)
          ? today.day : (built[0]?.day ?? 1));
        if (built.length === 0) setError("Monthly timetable is not available for this mosque.");
      } catch {
        if (!mounted) return;
        setRows([]);
        setError("Monthly timetable is not available for this mosque.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [mosque.slug, activeMonth, currentYear]);

  useEffect(() => {
    const el = stripRef.current?.querySelector<HTMLElement>(
      `[data-day="${selectedDay}"]`,
    );
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [selectedDay, rows.length]);

  const selectedRow = useMemo(
    () => rows.find((r) => r.day === selectedDay) ?? null,
    [rows, selectedDay],
  );

  const prayerStack = useMemo(() => {
    if (!selectedRow) return [];
    const isFri = new Date(Date.UTC(currentYear, activeMonth - 1, selectedRow.day, 12)).getUTCDay() === 5;
    const iqamah = displayIqamah(
      {
        fajr: selectedRow.fajrIqamah,
        dhuhr: selectedRow.dhuhrIqamah,
        asr: selectedRow.asrIqamah,
        maghrib: selectedRow.maghribIqamah,
        isha: selectedRow.ishaIqamah,
        jummah: selectedRow.jummahIqamah,
      },
      {
        fajr: selectedRow.fajrAdhan,
        asr: selectedRow.asrAdhan,
        maghrib: selectedRow.maghribAdhan,
        isha: selectedRow.ishaAdhan,
      },
    );
    return [
      {
        id: "fajr",
        name: "Fajr",
        adhan: selectedRow.fajrAdhan,
        iqamah: iqamah.fajr,
      },
      {
        id: "sunrise",
        name: "Sunrise",
        adhan: selectedRow.sunrise,
        iqamah: "-",
      },
      {
        id: "dhuhr",
        name: isFri ? "Jummah" : "Dhuhr",
        adhan: selectedRow.dhuhrAdhan,
        iqamah: isFri
          ? selectedRow.jummahIqamah || iqamah.dhuhr
          : iqamah.dhuhr,
      },
      {
        id: "asr",
        name: "Asr",
        adhan: selectedRow.asrAdhan,
        iqamah: selectAsrIqamah(iqamah.asr, selectedRow.asrAdhan, asrPreference),
      },
      {
        id: "maghrib",
        name: "Maghrib",
        adhan: selectedRow.maghribAdhan,
        iqamah: iqamah.maghrib,
      },
      {
        id: "isha",
        name: "Isha",
        adhan: selectedRow.ishaAdhan,
        iqamah: iqamah.isha,
      },
    ];
  }, [selectedRow, currentYear, activeMonth, asrPreference]);

  // Needs the next day's Fajr, so the last day of a month has no night rows.
  const nextFajr = rows.find((row) => row.day === selectedDay + 1)?.fajrAdhan;
  const night = selectedRow && nextFajr ? nightTimes(selectedRow.maghribAdhan, nextFajr) : null;

  const currentDate = getDateInSheffield(now);
  const viewingToday = currentYear === currentDate.year && activeMonth === currentDate.month && selectedDay === currentDate.day;
  const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/London" }).format(now);
  const nextPrayerId = viewingToday ? prayerStack.find((row) => /^\d{2}:\d{2}$/.test(row.adhan) && row.adhan > clock)?.id : undefined;

  const monthName =
    MONTH_OPTIONS.find((m) => m.value === activeMonth)?.label ?? "Month";

  const date = new Date(Date.UTC(currentYear, activeMonth - 1, selectedDay, 12));
  const selectedDateTitle = new Intl.DateTimeFormat("en-GB", {
    weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London",
  }).format(date);
  const hijriDate = new Intl.DateTimeFormat("en-GB-u-ca-islamic-umalqura", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London",
  }).format(date);

  return (
    <section className="flex min-h-0 w-full flex-1 flex-col" style={{ color: fg }}>
      <header className="mb-3 flex shrink-0 items-start justify-between gap-3 sm:mb-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-light sm:text-xl">
            {selectedDateTitle} · {hijriDate}
          </p>
          <h2 className="mt-0.5 truncate text-sm font-normal sm:text-base" style={{ color: fgMuted }}>
            {mosque.name}
          </h2>
        </div>
        <Link href="/prayer-times" aria-label="Close timetable" className="liquid-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10">
          <X size={16} aria-hidden />
        </Link>
      </header>

      <div className="mb-3 flex shrink-0 items-center justify-between gap-3 sm:mb-4">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setActiveMonth(activeMonth === 1 ? 12 : activeMonth - 1)}
          className="liquid-glass inline-flex h-10 w-10 items-center justify-center rounded-full"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="text-center text-base font-medium sm:text-lg">
          {monthName} {currentYear}
        </div>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setActiveMonth(activeMonth === 12 ? 1 : activeMonth + 1)}
          className="liquid-glass inline-flex h-10 w-10 items-center justify-center rounded-full"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {isLoading ? (
        <p className="py-16 text-center text-base" style={{ color: fgMuted }}>
          Loading timetable...
        </p>
      ) : error ? (
        <p className="py-16 text-center text-base" style={{ color: fgMuted }}>
          {error}
        </p>
      ) : (
        <>
          <div
            ref={stripRef}
            className="mb-3 flex shrink-0 gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:mb-4 sm:gap-2.5 [&::-webkit-scrollbar]:hidden"
          >
            {rows.map((row) => {
              const selected = row.day === selectedDay;
              const isTodayRow = row.isToday;
              const weekday = new Intl.DateTimeFormat("en-GB", {
                weekday: "short",
                timeZone: "UTC",
              })
                .format(new Date(Date.UTC(currentYear, activeMonth - 1, row.day, 12, 0, 0)))
                .slice(0, 3)
                .toUpperCase();
              return (
                <button
                  key={row.day}
                  type="button"
                  data-day={row.day}
                  onClick={() => setSelectedDay(row.day)}
                  className="flex h-16 w-12 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl sm:h-[4.5rem] sm:w-14"
                  style={{ background: selected ? `${fg}1f` : "transparent" }}
                  aria-pressed={selected}
                >
                  <span
                    className="text-[10px] font-semibold"
                    style={{ opacity: selected ? 1 : 0.4 }}
                  >
                    {weekday}
                  </span>
                  <span
                    className="text-lg sm:text-xl"
                    style={{
                      fontWeight: selected ? 500 : 400,
                      opacity: selected ? 1 : 0.5,
                    }}
                  >
                    {row.day}
                  </span>
                  <span
                    className="h-1 w-1 rounded-full"
                    style={{
                      background: isTodayRow ? "currentColor" : "transparent",
                    }}
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>

          {/* Rows share leftover height so the day fits one screen. */}
          <div className="flex min-h-0 flex-1 flex-col">
            <div
              className="grid shrink-0 grid-cols-[1fr_minmax(5rem,6.5rem)_minmax(5rem,6.5rem)] gap-2 px-3 pb-1 text-xs font-medium sm:grid-cols-[1fr_minmax(6rem,7.5rem)_minmax(6rem,7.5rem)] sm:px-4 sm:text-sm"
              style={{ color: fgMuted }}
            >
              <span>Prayer</span>
              <span className="text-right">Adhan</span>
              <span className="text-right">Iqamah</span>
            </div>
            {prayerStack.map((row) => {
              const isNext = row.id === nextPrayerId;
              return (
                <div
                  key={row.id}
                  className="grid min-h-0 flex-1 grid-cols-[1fr_minmax(5rem,6.5rem)_minmax(5rem,6.5rem)] items-center gap-2 rounded-2xl px-3 text-base sm:grid-cols-[1fr_minmax(6rem,7.5rem)_minmax(6rem,7.5rem)] sm:px-4 sm:text-lg"
                  style={{
                    background: isNext ? `${fg}14` : "transparent",
                    opacity: viewingToday && /^\d{2}:\d{2}$/.test(row.adhan) && row.adhan <= clock ? 0.35 : 1,
                    fontWeight: isNext ? 600 : 400,
                  }}
                  aria-current={isNext ? "true" : undefined}
                >
                  <span className="min-w-0 truncate">{row.name}</span>
                  <span className="text-right tabular-nums opacity-75">
                    {formatTime(row.adhan || "-")}
                  </span>
                  <span className={`text-right tabular-nums ${isNext ? "font-bold" : "font-medium"}`}>
                    {formatTime(row.iqamah || "-")}
                  </span>
                </div>
              );
            })}
            {night ? (
              [
                { name: "Midnight", time: night.midnight },
                { name: "Last third", time: night.lastThird },
              ].map((row) => (
                <div
                  key={row.name}
                  className="grid min-h-0 flex-[0.7] grid-cols-[1fr_minmax(5rem,6.5rem)_minmax(5rem,6.5rem)] items-center gap-2 px-3 text-sm sm:grid-cols-[1fr_minmax(6rem,7.5rem)_minmax(6rem,7.5rem)] sm:px-4 sm:text-base"
                  style={{ color: fgMuted }}
                >
                  <span className="truncate">{row.name}</span>
                  <span className="text-right tabular-nums">{formatTime(row.time)}</span>
                  <span />
                </div>
              ))
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}
