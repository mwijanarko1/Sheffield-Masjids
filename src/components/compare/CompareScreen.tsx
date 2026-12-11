"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import CompareByTime from "@/components/compare/CompareByTime";
import CompareMasjids from "@/components/compare/CompareMasjids";
import { useMasjidlyTheme } from "@/contexts/MasjidlyThemeContext";
import { rememberSelectedMosque, usePersistedMosque } from "@/hooks/use-persisted-mosque";
import { formatTo12Hour, getDateInSheffield } from "@/lib/prayer-times";
import { MASJIDLY_MODERN_SKIES, textColorForTheme } from "@/lib/masjidly-theme";
import type { Mosque } from "@/types/prayer-times";

const MODE_KEY = "masjidly-compare-mode";
const MODES = [
  { id: "masjids", label: "Masjids" },
  { id: "byTime", label: "By time" },
] as const;
type Mode = (typeof MODES)[number]["id"];

export type CompareViewProps = {
  mosques: Mosque[];
  home: Mosque;
  date: Date;
  isToday: boolean;
  isFriday: boolean;
  color: string;
  /** Text colour on a filled control. */
  inverse: string;
  formatTime: (time: string) => string;
  onOpen: (mosque: Mosque) => void;
};

function today(): Date {
  const { year, month, day } = getDateInSheffield(new Date());
  return new Date(Date.UTC(year, month - 1, day, 12));
}

export default function CompareScreen({ mosques }: { mosques: Mosque[] }) {
  const router = useRouter();
  const { selectedMosque, isHydrated } = usePersistedMosque(mosques);
  const { theme, uses24HourTime } = useMasjidlyTheme();
  const [mode, setMode] = useState<Mode>("masjids");
  const [date, setDate] = useState(today);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(MODE_KEY) === "byTime") setMode("byTime");
    } catch {
      // Default mode.
    }
  }, []);

  const chooseMode = (next: Mode) => {
    setMode(next);
    try {
      window.localStorage.setItem(MODE_KEY, next);
    } catch {
      // Applies for this visit only.
    }
  };

  const color = textColorForTheme(theme);
  const inverse = MASJIDLY_MODERN_SKIES[theme].lightForeground ? "#111111" : "#FFFFFF";

  const stepDay = (delta: number) => {
    const next = new Date(date);
    next.setUTCDate(next.getUTCDate() + delta);
    setDate(next);
  };

  const view: CompareViewProps | null =
    isHydrated && selectedMosque
      ? {
          mosques,
          home: selectedMosque,
          date,
          isToday: date.getTime() === today().getTime(),
          isFriday: date.getUTCDay() === 5,
          color,
          inverse,
          formatTime: (time) => (uses24HourTime ? time : formatTo12Hour(time)),
          onOpen: (mosque) => {
            rememberSelectedMosque(mosque);
            router.push("/prayer-times");
          },
        }
      : null;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-var(--nav-space,0px))] w-full max-w-5xl flex-col px-4 pb-8 pt-3 sm:px-6" style={{ color }}>
      <div className="relative flex h-12 items-center justify-center sm:h-14">
        <Link href="/prayer-times" aria-label="Close compare" className="liquid-glass absolute left-0 flex h-10 w-10 items-center justify-center rounded-full sm:h-11 sm:w-11">
          <X size={18} aria-hidden />
        </Link>
        <h1 className="font-heading text-3xl font-bold sm:text-4xl">Compare</h1>
      </div>

      <div className="mt-4 flex gap-1 rounded-full p-1.5" style={{ background: "rgba(127,127,127,0.18)" }}>
        {MODES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            onClick={() => chooseMode(option.id)}
            className="h-11 flex-1 rounded-full text-base font-semibold sm:h-12 sm:text-lg"
            style={mode === option.id ? { background: color, color: inverse } : undefined}
          >
            {option.label}
          </button>
        ))}
      </div>

      {view ? (
        <>
          <div className="mt-3 flex items-center justify-between">
            <button type="button" aria-label="Previous day" onClick={() => stepDay(-1)} className="flex h-12 w-12 items-center justify-center">
              <ChevronLeft size={22} aria-hidden />
            </button>
            <span className="text-lg font-semibold sm:text-xl">
              {new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(date)}
            </span>
            <button type="button" aria-label="Next day" onClick={() => stepDay(1)} className="flex h-12 w-12 items-center justify-center">
              <ChevronRight size={22} aria-hidden />
            </button>
          </div>
          <div className="mt-2 flex min-h-0 flex-1 flex-col">
            {mode === "masjids" ? <CompareMasjids {...view} /> : <CompareByTime {...view} />}
          </div>
        </>
      ) : (
        <p className="py-16 text-center text-base">Loading your saved mosque...</p>
      )}
    </div>
  );
}
