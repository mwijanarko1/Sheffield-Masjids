"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PublishedTime } from "@/components/TimeDisplay";
import { cn } from "@/lib/utils";

export type TimetableEntry = {
  name: string;
  adhan: string;
  /** Absent for sunrise and for calendars that publish no iqamah. */
  iqamah?: string;
};

export type TimetableDay = {
  key: string;
  label: string;
  isToday: boolean;
  /** Null when no prayer times are published for the day. */
  entries: TimetableEntry[] | null;
  /** Set on Fridays only. */
  jummah?: string;
};

const PRAYERS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
const HEAD = "px-2 py-2 text-left text-sm font-semibold";
const CELL = "px-2 py-2 align-top tabular-nums";

function Iqamah({ time }: { time: string }) {
  return (
    <>
      <span className="sr-only">Iqamah </span>
      <PublishedTime time={time} className="font-bold" />
    </>
  );
}

function Adhan({ time }: { time: string }) {
  return (
    <>
      <span className="sr-only">Adhan </span>
      <PublishedTime time={time} />
    </>
  );
}

/**
 * A month or Ramadan of times. Narrow screens get one expandable row per day,
 * with the full table a tap away.
 */
export default function PrayerTimetable({
  days,
  showIqamah,
  caption,
}: {
  days: TimetableDay[];
  showIqamah: boolean;
  caption: string;
}) {
  const [showTable, setShowTable] = useState(false);

  return (
    <div>
      {showIqamah ? (
        <p className="mb-3 text-sm">
          Each prayer shows Adhan, then{" "}
          <span className="font-bold">Iqamah in bold</span>.
        </p>
      ) : null}

      <button
        type="button"
        className="liquid-glass mb-3 min-h-11 rounded-full px-5 text-sm font-semibold md:hidden"
        aria-pressed={showTable}
        onClick={() => setShowTable((shown) => !shown)}
      >
        {showTable ? "Show day list" : "Show full table"}
      </button>

      <ul className={cn("divide-y divide-white/15 md:hidden", showTable && "hidden")}>
        {days.map((day) => (
          <li key={day.key}>
            <details open={day.isToday} className="group">
              <summary className="flex min-h-11 cursor-pointer items-center gap-2 py-2 font-semibold">
                {day.label}
                {day.isToday ? <span className="text-sm font-normal">(today)</span> : null}
                <ChevronDown className="ml-auto h-5 w-5 group-open:rotate-180" aria-hidden />
              </summary>
              {day.entries ? (
                <table className="mb-3 w-full tabular-nums">
                  <thead>
                    <tr>
                      <th scope="col" className={HEAD}>Prayer</th>
                      <th scope="col" className={HEAD}>Adhan</th>
                      {showIqamah ? <th scope="col" className={HEAD}>Iqamah</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {day.entries.map((entry) => (
                      <tr key={entry.name}>
                        <th scope="row" className={cn(CELL, "text-left font-medium")}>{entry.name}</th>
                        <td className={CELL}><PublishedTime time={entry.adhan} /></td>
                        {showIqamah ? (
                          <td className={CELL}>
                            {entry.iqamah === undefined ? null : <PublishedTime time={entry.iqamah} className="font-bold" />}
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="pb-3">Not published</p>
              )}
              {day.jummah === undefined ? null : (
                <p className="pb-3">
                  Jumu&apos;ah: <PublishedTime time={day.jummah} className="font-semibold" />
                </p>
              )}
            </details>
          </li>
        ))}
      </ul>

      <div className={cn("overflow-x-auto md:block", showTable ? "block" : "hidden")}>
        <table className="w-full min-w-[720px] text-base">
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b border-white/25">
            <tr>
              <th scope="col" className={HEAD}>Date</th>
              {PRAYERS.map((name) => (
                <th key={name} scope="col" className={HEAD}>{name}</th>
              ))}
              <th scope="col" className={HEAD}>Jumu&apos;ah</th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr
                key={day.key}
                className={cn("border-b border-white/10", day.isToday ? "bg-[#47A6FF]/30" : "hover:bg-white/10")}
                aria-current={day.isToday ? "date" : undefined}
              >
                <th scope="row" className={cn(CELL, "whitespace-nowrap text-left font-semibold")}>{day.label}</th>
                {day.entries ? (
                  day.entries.map((entry) => (
                    <td key={entry.name} className={CELL}>
                      <div className="flex flex-col gap-0.5">
                        <Adhan time={entry.adhan} />
                        {showIqamah && entry.iqamah !== undefined ? <Iqamah time={entry.iqamah} /> : null}
                      </div>
                    </td>
                  ))
                ) : (
                  <td colSpan={PRAYERS.length} className={CELL}>Not published</td>
                )}
                <td className={CELL}>
                  {day.jummah === undefined ? null : <PublishedTime time={day.jummah} className="font-semibold" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
