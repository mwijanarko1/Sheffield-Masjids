import Link from "next/link";

import CountdownSpace from "@/components/CountdownSpace";
import JummahWidget from "@/components/JummahWidget";
import {
  formatDateForDisplay,
  formatTo12Hour,
} from "@/lib/prayer-times";
import { DailyIqamahTimes, DailyPrayerTimes, Mosque } from "@/types/prayer-times";

type StaticPrayerTimesWidgetProps = {
  mosque: Mosque;
  prayerTimes: DailyPrayerTimes;
  iqamahTimes: DailyIqamahTimes;
  selectedDate: Date;
};

function displayTime(value: string): string {
  if (!value || value === "-" || value === "--:--") return "--:--";
  return formatTo12Hour(value);
}

export default function StaticPrayerTimesWidget({
  mosque,
  prayerTimes,
  iqamahTimes,
  selectedDate,
}: StaticPrayerTimesWidgetProps) {
  const rows = [
    { id: "fajr", label: "Fajr", adhan: prayerTimes.fajr, iqamah: iqamahTimes.fajr },
    { id: "sunrise", label: "Sunrise", adhan: prayerTimes.sunrise, iqamah: "--:--" },
    { id: "dhuhr", label: "Dhuhr", adhan: prayerTimes.dhuhr, iqamah: iqamahTimes.dhuhr },
    { id: "asr", label: "Asr", adhan: prayerTimes.asr, iqamah: iqamahTimes.asr },
    { id: "maghrib", label: "Maghrib", adhan: prayerTimes.maghrib, iqamah: iqamahTimes.maghrib },
    { id: "isha", label: "Isha", adhan: prayerTimes.isha, iqamah: iqamahTimes.isha },
  ];

  const frameStyle = {
    background: "linear-gradient(180deg, rgba(255,255,255,0.1), rgba(255,255,255,0.04) 15%, rgba(255,255,255,0))",
    borderColor: "rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
  };
  const rowStyle = {
    background: "linear-gradient(145deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.02) 100%)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12), 0 0 0 1px rgba(255,255,255,0.06)",
    color: "#ffffff",
  };
  const mutedTextStyle = {
    color: "rgba(255, 255, 255, 0.72)",
  };

  return (
    <div
      className="overflow-hidden rounded-xl shadow-lg sm:rounded-2xl sm:shadow-xl xl:rounded-3xl bg-gradient-to-b from-white/10 via-white/5 via-[15%] to-transparent backdrop-blur-md border border-white/20 sm:border-2"
      style={frameStyle}
    >
      <div className="relative p-3 text-white/80 sm:p-6 xl:p-8" style={mutedTextStyle}>
        <div className="text-center text-white" style={{ color: "#ffffff" }}>
          <h2 className="mb-3 px-1 text-sm font-bold leading-tight tracking-tight sm:mb-4 sm:text-base md:text-lg xl:text-xl">
            Prayer Times for <span className="font-bold">{formatDateForDisplay(selectedDate)}</span>
          </h2>
          <CountdownSpace />
        </div>
      </div>

      <div className="p-3 sm:p-6 md:p-8 xl:p-10">
        <div className="mb-3 grid grid-cols-3 items-center border-b border-white/10 px-4 pb-2 sm:mb-4 sm:px-6 xl:px-8">
          <div className="text-left text-[10px] font-bold uppercase tracking-widest sm:text-xs" style={mutedTextStyle}>
            Prayer
          </div>
          <div className="text-center text-[10px] font-bold uppercase tracking-widest sm:text-xs" style={mutedTextStyle}>
            Adhan
          </div>
          <div className="text-right text-[10px] font-bold uppercase tracking-widest sm:text-xs" style={mutedTextStyle}>
            Iqamah
          </div>
        </div>

        <div className="mb-4 flex flex-col gap-2 sm:mb-6 sm:gap-3 xl:gap-4">
          {rows.map((row) => (
            // Sized like the live rows, so nothing moves when they take over.
            <div key={row.id} className="rounded-xl sm:rounded-2xl" style={rowStyle}>
              <div className="grid w-full grid-cols-3 items-center gap-2 px-4 py-3 sm:px-6 sm:py-4 xl:px-8 xl:py-5">
                <span className="min-w-0 truncate font-heading text-sm font-bold sm:text-base md:text-xl xl:text-2xl">
                  {row.label}
                </span>
                <span className="min-w-0 text-center text-lg font-black leading-none tracking-tighter tabular-nums sm:text-2xl md:text-3xl xl:text-4xl">
                  {displayTime(row.adhan)}
                </span>
                <span className="min-w-0 text-right text-lg font-black leading-none tracking-tighter tabular-nums sm:text-2xl md:text-3xl xl:text-4xl">
                  {displayTime(row.iqamah)}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-4 sm:mb-6">
          <JummahWidget jummahTime={iqamahTimes.jummah || ""} />
        </div>

        <Link
          href={`/mosques/${mosque.slug}#timetable`}
          className="flex h-[44px] w-full items-center justify-center rounded-full border border-white/20 px-4 text-sm font-semibold text-white"
          style={{ background: "rgba(255, 255, 255, 0.1)" }}
        >
          View full month timetable
        </Link>
      </div>
    </div>
  );
}
