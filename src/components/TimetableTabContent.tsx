"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Mosque } from "@/types/prayer-times";
import { usePersistedMosque } from "@/hooks/use-persisted-mosque";
import { getDateInSheffield, isDateInRamadanPeriod } from "@/lib/prayer-times";
import MasjidlyDayTimetable from "@/components/MasjidlyDayTimetable";
import MonthlyCalendarExportModal from "@/features/calendar-export/components/MonthlyCalendarExportModal";
import { useMasjidlyTheme } from "@/contexts/MasjidlyThemeContext";
import { mutedTextForTheme, textColorForTheme } from "@/lib/masjidly-theme";

const MONTH_LABELS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface TimetableTabContentProps {
  mosques: Mosque[];
  /** The directory lives on the main site; passed in so dev server and browser agree on the port. */
  directoryHref: string;
}

export default function TimetableTabContent({ mosques, directoryHref }: TimetableTabContentProps) {
  const { selectedMosque, isHydrated } = usePersistedMosque(mosques);
  const mosque = selectedMosque;
  const { theme } = useMasjidlyTheme();
  const fg = textColorForTheme(theme);
  const fgMuted = mutedTextForTheme(theme);
  const [isRamadanPeriod, setIsRamadanPeriod] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(
    () => getDateInSheffield(new Date()).month,
  );
  const [currentYear] = useState(() => getDateInSheffield(new Date()).year);

  useEffect(() => {
    if (!isHydrated || !mosque) return;

    let isMounted = true;
    const check = async () => {
      try {
        const inRange = await isDateInRamadanPeriod(mosque.slug, new Date());
        if (isMounted) setIsRamadanPeriod(inRange);
      } catch {
        if (isMounted) setIsRamadanPeriod(false);
      }
    };
    check();
    return () => {
      isMounted = false;
    };
  }, [isHydrated, mosque]);

  const heading = <h1 className="sr-only">Timetable</h1>;
  const directoryLink = (
    <a
      href={directoryHref}
      className="rounded px-2 text-sm font-medium underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47A6FF] sm:text-base"
    >
      All mosques
    </a>
  );

  if (!isHydrated || !mosque) {
    return (
      <div className="mx-auto flex h-[calc(100dvh-var(--nav-space,0px)-env(safe-area-inset-bottom,0px))] w-full max-w-5xl flex-col px-4 pt-3 sm:px-6" style={{ color: fg }}>
        {heading}
        <p className="py-16 text-center text-base" style={{ color: fgMuted }}>
          Loading your saved mosque...
        </p>
        <p className="text-center">{directoryLink}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-var(--nav-space,0px)-env(safe-area-inset-bottom,0px))] w-full max-w-5xl flex-col overflow-hidden px-4 pb-2 pt-2 sm:px-6" style={{ color: fg }}>
      {heading}
      <div className="flex min-h-0 flex-1 flex-col">
        <MasjidlyDayTimetable
          mosque={mosque}
          selectedMonth={selectedMonth}
          onSelectedMonthChange={setSelectedMonth}
        />
      </div>

      <div className="mt-2 flex shrink-0 items-center justify-center gap-2">
        <MonthlyCalendarExportModal
          key={mosque.id}
          mosque={mosque}
          mosques={mosques}
          month={selectedMonth}
          year={currentYear}
          monthLabel={MONTH_LABELS[selectedMonth - 1] ?? "Month"}
          triggerClassName="h-9 rounded-full border-0 bg-transparent px-4 text-sm font-medium shadow-none hover:opacity-90 sm:h-10 sm:text-base"
        />
        {directoryLink}
      </div>

      {isRamadanPeriod && (
        <p className="mt-1 shrink-0 text-center text-sm sm:text-base">
          <Link
            href={`/mosques/${mosque.slug}/ramadan-timetable`}
            className="underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47A6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded"
            style={{ color: "#2E8DFF" }}
          >
            View Ramadan timetable
          </Link>
        </p>
      )}
    </div>
  );
}
