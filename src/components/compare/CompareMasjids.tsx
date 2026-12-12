"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, MinusCircle, Plus } from "lucide-react";
import type { CompareViewProps } from "@/components/compare/CompareScreen";
import CompareMosquePickerDialog from "@/components/mosque-picker/CompareMosquePickerDialog";
import { useMasjidlyTheme } from "@/contexts/MasjidlyThemeContext";
import { useDayTimes } from "@/hooks/use-day-times";
import { useStoredIds } from "@/hooks/use-stored-ids";
import {
  COMPARE_PRAYERS,
  MAX_COMPARE_MOSQUES,
  compareDelta,
  earliestMinutes,
  formatDelta,
  prayerLabel,
  resolveCompareDay,
  type ComparePrayer,
  type CompareTimeType,
} from "@/lib/compare";
import { isCityCalendar } from "@/lib/mosque-cities";
import type { Mosque } from "@/types/prayer-times";

const COMPARE_IDS_KEY = "masjidly-compare-mosques";
const TYPES: { id: CompareTimeType; label: string }[] = [
  { id: "adhan", label: "Adhan" },
  { id: "iqamah", label: "Iqamah" },
];

/** Your mosque pinned first, then the ones you add, side by side for one day. */
export default function CompareMasjids({ mosques, home, date, isFriday, color, formatTime, onOpen }: CompareViewProps) {
  const { asrPreference } = useMasjidlyTheme();
  const [ids, saveIds] = useStoredIds(COMPARE_IDS_KEY);
  const [type, setType] = useState<CompareTimeType>("iqamah");
  const [sort, setSort] = useState<{ prayer: ComparePrayer; ascending: boolean } | null>(null);
  const [editing, setEditing] = useState(false);
  const [picking, setPicking] = useState(false);

  const others = (ids ?? []).flatMap((id) => (id === home.id ? [] : mosques.find((mosque) => mosque.id === id) ?? []));
  const listed = [home, ...others];
  const { stateFor, retry } = useDayTimes(listed, date);

  const rows = listed.map((mosque) => {
    const state = stateFor(mosque);
    const day =
      state.status === "loaded"
        ? resolveCompareDay(state.adhan, state.iqamah, isFriday, asrPreference, mosque.kind)
        : null;
    return { mosque, state, day };
  });
  const yours = rows[0].day;

  if (sort) {
    const key = (row: (typeof rows)[number]) => (row.day ? earliestMinutes(row.day, sort.prayer, type) : null);
    const sorted = rows.slice(1).sort((a, b) => {
      const x = key(a);
      const y = key(b);
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      return sort.ascending ? x - y : y - x;
    });
    rows.splice(1, sorted.length, ...sorted);
  }

  const tapHeader = (prayer: ComparePrayer) => {
    if (sort?.prayer !== prayer) setSort({ prayer, ascending: true });
    else setSort(sort.ascending ? { prayer, ascending: false } : null);
  };

  const remove = (mosque: Mosque) => saveIds(others.filter((item) => item.id !== mosque.id).map((item) => item.id));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mt-1 flex items-center gap-4">
        {TYPES.map((option) => {
          const selected = type === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setType(option.id)}
              className={`flex flex-col items-center gap-1 py-2 text-base ${selected ? "font-semibold" : "font-normal opacity-55"}`}
            >
              <span>{option.label}</span>
              <span className={`h-0.5 w-full rounded-full ${selected ? "bg-current" : "bg-transparent"}`} aria-hidden />
            </button>
          );
        })}
        <span className="flex-1" />
        {others.length > 0 ? (
          <button type="button" onClick={() => setEditing(!editing)} className="h-10 px-2 text-[15px] font-semibold">
            {editing ? "Done" : "Edit"}
          </button>
        ) : null}
        <button type="button" aria-label="Add masjid" onClick={() => setPicking(true)} className="flex h-10 w-10 items-center justify-center">
          <Plus size={20} aria-hidden />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-5">
        {COMPARE_PRAYERS.map((prayer) => (
          <button
            key={prayer}
            type="button"
            onClick={() => tapHeader(prayer)}
            className={`flex h-9 items-center justify-center gap-0.5 text-[13px] ${sort?.prayer === prayer ? "font-semibold" : "opacity-55"}`}
            aria-label={`Sort by ${prayerLabel(prayer, isFriday)}`}
          >
            {prayerLabel(prayer, isFriday)}
            {sort?.prayer === prayer ? (
              sort.ascending ? <ArrowUp size={10} aria-hidden /> : <ArrowDown size={10} aria-hidden />
            ) : null}
          </button>
        ))}
      </div>

      <ul className={others.length > 0 ? "min-h-0 flex-1 overflow-y-auto" : undefined}>
        {rows.map(({ mosque, state, day }) => (
          <li key={mosque.id} className="border-b border-current/10 py-5 last:border-b-0 sm:py-6">
            <div className="flex items-center gap-2">
              {editing && mosque.id !== home.id ? (
                <button type="button" aria-label={`Remove ${mosque.name}`} onClick={() => remove(mosque)} className="flex h-10 w-10 items-center justify-center text-red-500">
                  <MinusCircle size={24} aria-hidden />
                </button>
              ) : null}
              <button type="button" onClick={() => onOpen(mosque)} className="min-h-10 text-left">
                <span className="font-heading text-2xl font-bold sm:text-3xl">{mosque.name}</span>
                <span className="ml-2 text-sm opacity-60 sm:text-base">
                  {[
                    mosque.id === home.id ? "(yours)" : "",
                    mosque.citySlug !== home.citySlug ? mosque.cityName : "",
                    isCityCalendar(mosque) ? "city prayer times" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                </span>
              </button>
            </div>

            {day ? (
              <div className="mt-4 grid grid-cols-5 text-center tabular-nums">
                {COMPARE_PRAYERS.map((prayer) => {
                  // Times in different timezones are not comparable.
                  const delta =
                    yours && mosque.id !== home.id && mosque.timezone === home.timezone
                      ? compareDelta(yours, day, prayer, type)
                      : null;
                  const adhan = (
                    <span className={type === "adhan" ? "text-2xl font-semibold sm:text-3xl" : "text-base opacity-55 sm:text-lg"}>
                      {formatTime(day.adhan[prayer])}
                    </span>
                  );
                  const iqamah = (day.iqamah[prayer].length ? day.iqamah[prayer] : ["-"]).map((time) => (
                    <span key={time} className={type === "iqamah" ? "text-2xl font-semibold sm:text-3xl" : "text-base opacity-55 sm:text-lg"}>
                      {formatTime(time)}
                    </span>
                  ));
                  return (
                    <div key={prayer} className="flex min-w-0 flex-col items-center gap-1 break-words">
                      {adhan}
                      {iqamah}
                      {delta !== null ? (
                        <span
                          className="mt-1 rounded-full px-2 py-0.5 text-sm font-bold sm:text-base"
                          style={{
                            background:
                              delta < 0 ? "rgba(34,197,94,0.35)" : delta > 0 ? "rgba(249,115,22,0.35)" : "rgba(127,127,127,0.2)",
                          }}
                          title={`${formatDelta(delta)} compared with yours`}
                        >
                          {formatDelta(delta)}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : state.status === "failed" ? (
              <button type="button" onClick={retry} className="mt-2 text-base font-semibold">
                Couldn&apos;t load. Retry
              </button>
            ) : (
              <p className="mt-2 text-base opacity-60">Loading...</p>
            )}
          </li>
        ))}
      </ul>

      {others.length === 0 ? (
        <div className="mt-8 flex flex-1 flex-col items-center justify-center text-center">
          <p className="text-base opacity-75 sm:text-lg">Add masjids to see their times side by side.</p>
          <button
            type="button"
            onClick={() => setPicking(true)}
            className="liquid-glass mt-4 inline-flex h-12 items-center gap-2 rounded-full px-6 text-base font-semibold sm:h-14 sm:text-lg"
            style={{ color }}
          >
            <Plus size={18} aria-hidden /> Add masjid
          </button>
        </div>
      ) : null}

      <CompareMosquePickerDialog
        open={picking}
        onOpenChange={setPicking}
        mosques={mosques}
        home={home}
        selectedIds={listed.map((mosque) => mosque.id)}
        onToggle={(mosque) => {
          if (others.some((item) => item.id === mosque.id)) remove(mosque);
          else saveIds([...others.map((item) => item.id), mosque.id]);
        }}
      />
    </div>
  );
}
