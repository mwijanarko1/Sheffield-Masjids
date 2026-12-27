"use client";

import Link from "next/link";
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { CalendarRange, Check, ChevronLeft, ChevronRight, Clock, Navigation2, Settings } from "lucide-react";
import PrayerSunPhaseIcon from "@/components/PrayerSunPhaseIcon";
import type { MasjidlyTimeTheme } from "@/lib/masjidly-theme";

export type HeroPrayerItem = {
  id: string;
  label: string;
  adhan: string;
  iqamah: string | null;
  /** Replaces the iqamah line: the Duha window, or a second Jummah. */
  note?: string | null;
  theme: MasjidlyTimeTheme;
};

interface MasjidlyHomeHeroProps {
  fg: string;
  fgMuted: string;
  skyTheme: MasjidlyTimeTheme;
  gregorianDate: string;
  hijriDate: string;
  onPrevDay: () => void;
  onNextDay: () => void;
  prayers: HeroPrayerItem[];
  selectedIndex: number;
  onSelectPrayer: (index: number) => void;
  showCountdown: boolean;
  onToggleCountdown: () => void;
  countdownLabel: string | null;
  countdownClock: string | null;
  isToday: boolean;
  selectedDate: string;
  onDateChange: (value: string) => void;
  onToday: () => void;
  showIqamahTime: boolean;
  formatTime: (hhmm: string) => string;
  /** Degrees to turn the Qibla pointer from the top of the screen. */
  qiblaRotation?: number | null;
  /** Present when the device needs a tap before it shares its compass. */
  onEnableQibla?: () => void;
  /** Shown instead of a time when there is nothing published for the day. */
  notice?: ReactNode;
  /** Saved mosque tabs, pinned to the bottom. */
  tabs?: ReactNode;
  /** A card inside another page: no app links, and only as tall as its content. */
  embedded?: boolean;
}

export default function MasjidlyHomeHero({
  fg,
  fgMuted,
  skyTheme,
  gregorianDate,
  hijriDate,
  onPrevDay,
  onNextDay,
  prayers,
  selectedIndex,
  onSelectPrayer,
  showCountdown,
  onToggleCountdown,
  countdownLabel,
  countdownClock,
  isToday,
  selectedDate,
  onDateChange,
  onToday,
  showIqamahTime,
  formatTime,
  qiblaRotation = null,
  onEnableQibla,
  notice,
  tabs,
  embedded = false,
}: MasjidlyHomeHeroProps) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const selected = prayers[selectedIndex] ?? prayers[0];
  const tabsId = useId();

  // Arrow keys move between tabs; only the selected one is in the Tab order.
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = prayers.length;
    let next: number;
    if (event.key === "ArrowRight") next = (index + 1) % count;
    else if (event.key === "ArrowLeft") next = (index - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else return;
    event.preventDefault();
    onSelectPrayer(next);
    document.getElementById(`${tabsId}-tab-${next}`)?.focus();
  };
  const iqamahLine =
    showIqamahTime && selected && selected.id !== "sunrise" && selected.iqamah && selected.iqamah !== "-"
      ? `Iqamah: ${formatTime(selected.iqamah)}`
      : null;
  const detailLine = selected?.note ?? iqamahLine;

  return (
    <div
      className={`relative flex w-full flex-col font-sans ${embedded ? "" : "min-h-[calc(100dvh-var(--nav-space,0px))]"}`}
      style={{ color: fg }}
    >
      {/* Top chrome: calendar | date | settings (Masjidly HomeTopChrome) */}
      <div className="relative z-20 flex items-start justify-between gap-2 px-4 pt-3 sm:px-6">
        {embedded ? null : (
          <div className="flex shrink-0 flex-col gap-2">
            <Link
              href="/timetable"
              aria-label="Open timetable"
              className="liquid-glass inline-flex h-11 w-11 items-center justify-center rounded-full"
            >
              <CalendarRange size={20} strokeWidth={1.8} aria-hidden />
            </Link>
            <Link
              href="/compare"
              aria-label="Compare masjids"
              className="liquid-glass inline-flex h-11 w-11 items-center justify-center rounded-full"
            >
              {/* Matches the app's `clock.badge.checkmark`. */}
              <span className="relative inline-flex">
                <Clock size={20} strokeWidth={1.8} aria-hidden />
                <Check size={10} strokeWidth={3.5} className="absolute -bottom-1 -right-1" aria-hidden />
              </span>
            </Link>
          </div>
        )}

        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onPrevDay}
            aria-label="Previous day"
            className="liquid-glass inline-flex h-9 w-9 items-center justify-center rounded-full"
          >
            <ChevronLeft size={18} strokeWidth={1.8} aria-hidden />
          </button>
          <label className="liquid-glass relative min-w-0 rounded-full px-4 py-2 text-center">
            <div className="truncate text-[13px] font-semibold tracking-[0.08em]">
              {gregorianDate}
            </div>
            <div className="truncate text-[10px] font-medium tracking-[0.08em] opacity-70">
              {hijriDate}
            </div>
            <input
              type="date"
              aria-label="Choose prayer date"
              value={selectedDate}
              onChange={(event) => onDateChange(event.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
          <button
            type="button"
            onClick={onNextDay}
            aria-label="Next day"
            className="liquid-glass inline-flex h-9 w-9 items-center justify-center rounded-full"
          >
            <ChevronRight size={18} strokeWidth={1.8} aria-hidden />
          </button>
        </div>

        {embedded ? null : (
          <Link
            href="/settings"
            aria-label="Open settings"
            className="liquid-glass inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            <Settings size={20} strokeWidth={1.8} aria-hidden />
          </Link>
        )}
      </div>

      {/* Hero (Masjidly MinimalistPrayerPage) */}
      <div
        className={`relative z-10 flex flex-1 touch-pan-y flex-col items-center px-5 pb-6 ${embedded ? "pt-8" : "pt-10 sm:pt-14"}`}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchCancel={() => { touchStart.current = null; }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          const touch = event.changedTouches[0];
          touchStart.current = null;
          if (!start || !touch) return;
          const horizontal = touch.clientX - start.x;
          const vertical = touch.clientY - start.y;
          if (Math.abs(horizontal) <= 56 || Math.abs(horizontal) <= Math.abs(vertical)) return;
          if (horizontal > 0) onPrevDay();
          else onNextDay();
        }}
      >
        {!isToday && (
          <button type="button" onClick={onToday} className="liquid-glass absolute top-1 rounded-full px-4 py-1 text-xs">
            Back to today
          </button>
        )}
        <button
          type="button"
          onClick={onToggleCountdown}
          className="liquid-glass relative mb-10 flex h-[7.5rem] w-[7.5rem] items-center justify-center rounded-full"
          aria-label={
            showCountdown
              ? "Hide countdown"
              : isToday
                ? "Show countdown"
                : "Prayer icon"
          }
          disabled={!isToday}
        >
          <span
            className="absolute inset-1 rounded-full"
            style={{
              border: `1px solid rgba(255,255,255,${showCountdown ? 0.42 : 0.24})`,
              boxShadow: "inset 0 0 0 4px rgba(255,255,255,0.08)",
            }}
            aria-hidden
          />
          {qiblaRotation !== null ? (
            <span className="absolute inset-0" style={{ transform: `rotate(${qiblaRotation}deg)` }}>
              <Navigation2 size={18} fill="currentColor" className="absolute -top-2.5 left-1/2 -translate-x-1/2" aria-hidden />
              <span className="sr-only">Qibla direction</span>
            </span>
          ) : null}
          {showCountdown && countdownClock ? (
            <span className="flex flex-col items-center gap-1 px-2 text-center">
              {countdownLabel ? (
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] opacity-80">
                  {countdownLabel}
                </span>
              ) : null}
              <span className="text-xl font-light tabular-nums tracking-tight">{countdownClock}</span>
            </span>
          ) : (
            <PrayerSunPhaseIcon theme={skyTheme} color="#ffffff" className={skyTheme === "sunrise" || skyTheme === "maghrib" || skyTheme === "tahajjud" ? "-translate-y-1.5" : undefined} />
          )}
        </button>

        {onEnableQibla ? (
          <button type="button" onClick={onEnableQibla} className="liquid-glass -mt-6 mb-6 rounded-full px-4 py-1.5 text-xs">
            Show Qibla
          </button>
        ) : null}

        <div
          id={`${tabsId}-panel`}
          role="tabpanel"
          aria-labelledby={`${tabsId}-tab-${selectedIndex}`}
          className="flex w-full max-w-lg flex-col items-center gap-1.5 text-center"
        >
          <div
            className="w-full text-[clamp(3.25rem,14vw,5.5rem)] font-sans font-light leading-none tabular-nums"
            style={{ textShadow: `0 5px 10px ${fg}1A` }}
          >
            {selected?.adhan ? formatTime(selected.adhan) : "-"}
          </div>
          {detailLine ? (
            <div
              className="max-w-[20rem] font-sans text-[clamp(1rem,4vw,1.625rem)] font-normal"
              style={{ color: fg, opacity: 0.78 }}
            >
              {detailLine}
            </div>
          ) : null}
        </div>
        {/* Outside the panel: it can hold a link, which comes before the tabs as it does on screen. */}
        {notice ? <div className="mt-1.5 w-full max-w-lg text-center">{notice}</div> : null}

        <div className={`mt-auto flex w-full flex-col items-center gap-6 pb-2 ${embedded ? "pt-8" : "pt-16"}`}>
          <div className="font-heading text-[clamp(1.75rem,6vw,2.25rem)] font-bold">
            {selected?.label ?? ""}
          </div>

          <div
            className="grid w-full max-w-md grid-cols-3 gap-2 sm:max-w-xl sm:grid-cols-6"
            role="tablist"
            aria-label="Prayers"
          >
            {prayers.map((prayer, index) => {
              const selectedPrayer = index === selectedIndex;
              return (
                <button
                  key={prayer.id}
                  id={`${tabsId}-tab-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={selectedPrayer}
                  aria-controls={`${tabsId}-panel`}
                  aria-describedby={selectedPrayer ? `${tabsId}-panel` : undefined}
                  tabIndex={selectedPrayer ? 0 : -1}
                  onClick={() => onSelectPrayer(index)}
                  onKeyDown={(event) => onTabKeyDown(event, index)}
                  className={`min-h-11 rounded-full border px-2 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${selectedPrayer ? "border-current font-bold" : "border-transparent font-medium"}`}
                  style={{ color: fg }}
                >
                  {prayer.label}
                </button>
              );
            })}
          </div>
          {tabs ? (
            <div className="flex w-full justify-center sm:justify-start" onTouchStart={(event) => event.stopPropagation()} onTouchEnd={(event) => event.stopPropagation()}>
              {tabs}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
