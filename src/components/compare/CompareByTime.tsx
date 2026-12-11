"use client";

import { useState } from "react";
import { ChevronsUpDown, Minus, Plus } from "lucide-react";
import type { CompareViewProps } from "@/components/compare/CompareScreen";
import { GlassSelect } from "@/components/ui/glass-select";
import { useMasjidlyTheme } from "@/contexts/MasjidlyThemeContext";
import { useDayTimes } from "@/hooks/use-day-times";
import {
  COMPARE_PRAYERS,
  findTimes,
  prayerLabel,
  resolveCompareDay,
  type CompareDirection,
  type CompareHit,
  type ComparePrayer,
  type CompareTimeType,
} from "@/lib/compare";
import { clockToMinutes, minutesToClock } from "@/lib/prayer-extras";
import { getDateInSheffield } from "@/lib/prayer-times";
import { isCityCalendar } from "@/lib/mosque-cities";
import type { Mosque } from "@/types/prayer-times";

const cityKeyOf = (mosque: Mosque) => `${mosque.countryCode}/${mosque.citySlug}`;

function nowMinutes(): number {
  const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/London" }).format(new Date());
  return clockToMinutes(clock) ?? 0;
}

/** Matches the app's `TextTabs`: dimmed labels, a capsule underline hugging the chosen label. */
function Tabs<T extends string>({
  label,
  options,
  value,
  onChange,
  equalWidth = false,
  fontClass = "text-base",
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Prayer row spans the width; Adhan/Before stay content-sized. */
  equalWidth?: boolean;
  fontClass?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`flex ${equalWidth ? "w-full gap-0" : "gap-4"}`}>
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`flex items-center justify-center py-1 ${fontClass} ${equalWidth ? "min-w-0 flex-1" : ""} ${selected ? "font-semibold" : "font-normal opacity-55"}`}
          >
            {/* Inner stack sizes to the label so the capsule matches text width (iOS TextTabs). */}
            <span className="inline-flex max-w-full flex-col items-center gap-1">
              <span className="truncate">{option.label}</span>
              <span className={`h-0.5 w-full rounded-full ${selected ? "bg-current" : "bg-transparent"}`} aria-hidden />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** "Which mosque in this city has a jamaat after 7pm?" */
export default function CompareByTime({ mosques, home, date, isToday, isFriday, formatTime, onOpen }: CompareViewProps) {
  const { asrPreference } = useMasjidlyTheme();
  const [cityKey, setCityKey] = useState(() => cityKeyOf(home));
  const [type, setType] = useState<CompareTimeType>("iqamah");
  const [direction, setDirection] = useState<CompareDirection>("after");
  const [prayer, setPrayer] = useState<ComparePrayer | "any">("any");
  const [chosenMinutes, setChosenMinutes] = useState<number | null>(null);
  const [revealedAt, setRevealedAt] = useState("");
  // Until you pick a time: the next five minute mark today, midday on other days.
  const minutes = chosenMinutes ?? (isToday ? Math.min(1435, (Math.floor(nowMinutes() / 5) + 1) * 5) : 720);

  const cities = Array.from(
    new Map(mosques.map((mosque) => [cityKeyOf(mosque), mosque.countryCode === "GB" ? mosque.cityName : `${mosque.cityName}, ${mosque.countryName}`])),
    ([id, name]) => ({ id, name }),
  ).sort((a, b) => a.name.localeCompare(b.name));
  const inCity = mosques.filter((mosque) => cityKeyOf(mosque) === cityKey);
  const { stateFor, retry } = useDayTimes([home, ...inCity.filter((mosque) => mosque.id !== home.id)], date);

  const resolve = (mosque: Mosque) => {
    const state = stateFor(mosque);
    return state.status === "loaded"
      ? resolveCompareDay(state.adhan, state.iqamah, isFriday, asrPreference, mosque.kind)
      : null;
  };
  const entries = inCity.flatMap((mosque) => {
    const day = resolve(mosque);
    return day ? [{ mosque, day }] : [];
  });
  const query = { prayer: prayer === "any" ? null : prayer, type, direction, minutes };
  const { hits, atTime, noFixedMosqueCount, noFixedCityCount } = findTimes(entries, query);
  const loading = inCity.filter((mosque) => stateFor(mosque).status === "loading").length;
  const failed = inCity.filter((mosque) => stateFor(mosque).status === "failed").length;
  const yourTime = prayer === "any" ? null : clockToMinutes(resolve(home)?.main[prayer] ?? "");
  const time = formatTime(minutesToClock(minutes));
  const cityName = cities.find((city) => city.id === cityKey)?.name ?? "";
  const queryKey = JSON.stringify(query);

  const renderHit = (hit: CompareHit) => {
    const away = hit.minutes - nowMinutes();
    return (
      <li key={`${hit.mosque.id}-${hit.prayer}-${hit.time}`} className="border-b border-current/10 last:border-b-0">
        <button type="button" onClick={() => onOpen(hit.mosque)} className="flex min-h-16 w-full items-center gap-5 py-3 text-left sm:min-h-20 sm:gap-6">
          <span className="w-24 shrink-0 sm:w-28">
            {prayer === "any" ? <span className="block text-sm opacity-60">{prayerLabel(hit.prayer, isFriday)}</span> : null}
            <span className="text-2xl font-semibold tabular-nums sm:text-3xl">{formatTime(hit.time)}</span>
          </span>
          <span>
            <span className="font-heading block text-lg font-bold sm:text-xl">
              {hit.mosque.name}
              {isCityCalendar(hit.mosque) ? (
                <span className="ml-2 align-middle text-sm font-medium opacity-60">city prayer times</span>
              ) : null}
            </span>
            {isToday ? <span className="text-sm opacity-60 sm:text-base">{away >= 0 ? `in ${away} min` : `${-away} min ago`}</span> : null}
          </span>
        </button>
      </li>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5">
      <GlassSelect options={cities} value={cityKey} onChange={setCityKey} ariaLabel="City" searchPlaceholder="Search cities…" />
      <div className="flex items-start justify-between gap-10">
        <Tabs label="Time type" value={type} onChange={setType} options={[{ id: "adhan", label: "Adhan" }, { id: "iqamah", label: "Iqamah" }]} />
        <Tabs label="Direction" value={direction} onChange={setDirection} options={[{ id: "before", label: "Before" }, { id: "after", label: "After" }]} />
      </div>
      <Tabs
        label="Prayer"
        value={prayer}
        onChange={setPrayer}
        equalWidth
        fontClass="text-sm"
        options={[
          { id: "any" as const, label: "Any" },
          ...COMPARE_PRAYERS.map((id) => ({ id, label: prayerLabel(id, isFriday) })),
        ]}
      />

      <div className="flex items-center justify-center gap-3">
        <button type="button" aria-label="5 minutes earlier" onClick={() => setChosenMinutes(Math.max(0, minutes - 5))} className="flex h-11 w-11 items-center justify-center opacity-75">
          <Minus size={20} strokeWidth={2.5} aria-hidden />
        </button>
        <label className="relative flex min-h-14 min-w-[9.5rem] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-current/25 bg-current/10 px-4">
          <span className="text-[2.5rem] font-semibold leading-none tabular-nums">{time}</span>
          <ChevronsUpDown size={13} strokeWidth={2.5} className="opacity-60" aria-hidden />
          <input
            type="time"
            aria-label="Time"
            value={minutesToClock(minutes)}
            onChange={(event) => {
              const next = clockToMinutes(event.target.value);
              if (next !== null) setChosenMinutes(next);
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
        <button type="button" aria-label="5 minutes later" onClick={() => setChosenMinutes(Math.min(1439, minutes + 5))} className="flex h-11 w-11 items-center justify-center opacity-75">
          <Plus size={20} strokeWidth={2.5} aria-hidden />
        </button>
      </div>

      {yourTime !== null ? (
        <button
          type="button"
          className="text-base underline opacity-75"
          onClick={() => {
            setType("iqamah");
            setDirection("after");
            setChosenMinutes(Math.min(1439, yourTime + 1));
          }}
        >
          Later than yours ({formatTime(minutesToClock(yourTime))})
        </button>
      ) : null}

      <h2 className="font-heading text-xl font-bold sm:text-2xl">
        {type === "iqamah" ? "Iqamah times" : "Adhans"} {direction} {time} in {cityName}
      </h2>

      <ul>{hits.map(renderHit)}</ul>

      {hits.length === 0 && loading === 0 ? (
        <div className="text-base opacity-75 sm:text-lg">
          <p>None found</p>
          {atTime.length > 0 ? (
            revealedAt === queryKey ? (
              <ul>{atTime.map(renderHit)}</ul>
            ) : (
              <button type="button" onClick={() => setRevealedAt(queryKey)} className="mt-2 font-semibold underline">
                Show times at {time}
              </button>
            )
          ) : null}
        </div>
      ) : null}

      <div className="text-sm opacity-65 sm:text-base">
        {noFixedMosqueCount > 0 || noFixedCityCount > 0 ? (
          <p>
            {[
              noFixedMosqueCount > 0
                ? `${noFixedMosqueCount} ${noFixedMosqueCount === 1 ? "mosque" : "mosques"}`
                : null,
              noFixedCityCount > 0
                ? `${noFixedCityCount} ${noFixedCityCount === 1 ? "city" : "cities"}`
                : null,
            ]
              .filter(Boolean)
              .join(" and ")}{" "}
            have no fixed time
          </p>
        ) : null}
        {loading > 0 ? <p>Loading {inCity.length - loading} of {inCity.length} entries</p> : null}
        {failed > 0 && loading === 0 ? (
          <p>
            {failed} {failed === 1 ? "entry" : "entries"} couldn&apos;t load{" "}
            <button type="button" onClick={retry} className="font-semibold underline">Retry</button>
          </p>
        ) : null}
      </div>
    </div>
  );
}
