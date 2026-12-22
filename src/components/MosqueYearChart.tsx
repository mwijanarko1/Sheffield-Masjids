"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TimeDisplay } from "@/components/TimeDisplay";
import { buildMonthlyTimetableRows } from "@/features/calendar-export/lib/build-monthly-calendar-events";
import { displayIqamah } from "@/lib/display-iqamah";
import { isCityCalendar } from "@/lib/mosque-cities";
import { FIRST_TIMETABLE_YEAR, getMosqueMonthlyJsonUrl, monthlyFolderYears } from "@/lib/mosque-data-path";
import { remapRepeatedYearIqamah } from "@/lib/repeat-year-iqamah";
import { formatTo12Hour, isValidTimeForMarkup } from "@/lib/prayer-times";
import type { MonthlyPrayerTimes, Mosque } from "@/types/prayer-times";

const PRAYERS = [
  { id: "fajr", label: "Fajr" },
  { id: "dhuhr", label: "Dhuhr" },
  { id: "asr", label: "Asr" },
  { id: "maghrib", label: "Maghrib" },
  { id: "isha", label: "Isha" },
] as const;

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

type Prayer = (typeof PRAYERS)[number]["id"];
/** One published day: what the mosque printed for each prayer. */
type Day = { index: number; times: Record<Prayer, { adhan: string; iqamah: string }> };
/** One prayer on its own, or all five on the same clock. */
type View = Prayer | "all";

const HEIGHT = 320;
/** Five prayers share one axis, so their lines need more room. */
const ALL_HEIGHT = 480;
const LEFT = 64;
const BOTTOM = 28;
const TOP = 8;
/** Room for the name above the top line. */
const ALL_TOP = 20;
/** A jamaat further than this from its adhan is a misprint or a label, so it is not drawn. */
const LONGEST_WAIT = 5 * 60;

const dayIndex = (year: number, month: number, day: number) =>
  Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86_400_000);

function minutes(time: string): number | null {
  if (!isValidTimeForMarkup(time)) return null;
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
}

/** Where to draw a day's two times. Iqamah is measured from the adhan, so it can pass midnight. */
function points({ adhan, iqamah }: { adhan: string; iqamah: string }) {
  const start = minutes(adhan);
  const jamaat = minutes(iqamah);
  if (start === null) return { adhan: null, iqamah: null };
  const wait = jamaat === null ? null : ((jamaat - start + 1500) % 1440) - 60;
  return { adhan: start, iqamah: wait === null || wait > LONGEST_WAIT ? null : start + wait };
}

function toDays(data: MonthlyPrayerTimes, month: number, year: number, slug: string): Day[] {
  return buildMonthlyTimetableRows({
    slug,
    year,
    monthlyData: data,
    selectedMonth: month,
    today: { month: 0, day: 0 },
  }).map((row) => {
    const adhan = {
      fajr: row.fajrAdhan,
      dhuhr: row.dhuhrAdhan,
      asr: row.asrAdhan,
      maghrib: row.maghribAdhan,
      isha: row.ishaAdhan,
    };
    const iqamah = displayIqamah(
      {
        fajr: row.fajrIqamah,
        dhuhr: row.dhuhrIqamah,
        asr: row.asrIqamah,
        maghrib: row.maghribIqamah,
        isha: row.ishaIqamah,
        jummah: row.jummahIqamah,
      },
      adhan,
    );
    // SAFETY: PRAYERS lists every Prayer key once, so the entries form a complete record.
    return {
      index: dayIndex(year, month, row.day),
      times: Object.fromEntries(
        PRAYERS.map(({ id }) => [id, { adhan: adhan[id], iqamah: iqamah[id] }]),
      ) as Day["times"],
    };
  });
}

/** Reads the published month files. A month with no file is a gap in the chart. */
async function loadYear(mosque: Mosque, year: number): Promise<Day[]> {
  const location = { countryCode: mosque.countryCode, citySlug: mosque.citySlug };
  const months = await Promise.all(
    MONTHS.map(async (name, index) => {
      try {
        // The first year lives at the yearless path; its numeric folder never
        // exists, and each miss costs a Worker request (12 per chart view).
        const folders = monthlyFolderYears(year).filter(
          (f) => f === undefined || f > FIRST_TIMETABLE_YEAR,
        );
        for (const folder of folders) {
          const response = await fetch(getMosqueMonthlyJsonUrl(location, mosque.slug, name, folder));
          if (!response.ok) continue;
          // SAFETY: month files are repository-owned JSON checked by the seed guard.
          const json = (await response.json()) as MonthlyPrayerTimes;
          json.iqamah_times = remapRepeatedYearIqamah(
            json.iqamah_times ?? [],
            json.jummah_iqamah,
            folder ?? FIRST_TIMETABLE_YEAR,
            year,
            index + 1,
          );
          return toDays(json, index + 1, year, mosque.slug);
        }
        return [];
      } catch {
        return [];
      }
    }),
  );
  return months.flat();
}

/** An SVG path that lifts the pen over missing days. */
function path(values: [number, number | null][], x: (day: number) => number, y: (value: number) => number) {
  let previous = -2;
  return values
    .map(([day, value]) => {
      if (value === null) return "";
      const command = day === previous + 1 ? "L" : "M";
      previous = day;
      return `${command}${x(day).toFixed(1)} ${y(value).toFixed(1)}`;
    })
    .join("");
}

interface MosqueYearChartProps {
  mosque: Mosque;
  today: { year: number; month: number; day: number };
}

export default function MosqueYearChart({ mosque, today }: MosqueYearChartProps) {
  const section = useRef<HTMLElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const [days, setDays] = useState<Day[] | null>(null);
  const [width, setWidth] = useState(0);
  const [view, setView] = useState<View>("fajr");
  const [picked, setPicked] = useState<number | null>(null);
  const { year } = today;
  const showIqamah = !isCityCalendar(mosque);

  // Twelve small files, so wait until the visitor gets near.
  useEffect(() => {
    const node = section.current;
    if (!node) return;
    let isMounted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        loadYear(mosque, year).then((loaded) => {
          if (isMounted) setDays(loaded);
        });
      },
      { rootMargin: "300px" },
    );
    observer.observe(node);
    return () => {
      isMounted = false;
      observer.disconnect();
    };
  }, [mosque, year]);

  useEffect(() => {
    const node = plot.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, [days]);

  const chart = useMemo(() => {
    if (!days?.length) return null;
    // Names go above each line in mid-June, where the five sit furthest apart.
    const june = dayIndex(year, 6, 15);
    const series = PRAYERS.filter(({ id }) => view === "all" || id === view).map((prayer) => {
      const drawn = days.map((day) => ({ index: day.index, ...points(day.times[prayer.id]) }));
      const named = drawn
        .filter((day) => day.adhan !== null)
        .sort((a, b) => Math.abs(a.index - june) - Math.abs(b.index - june))[0];
      return { ...prayer, drawn, named };
    });
    const all = series
      .flatMap(({ drawn }) => drawn.flatMap((day) => [day.adhan, showIqamah ? day.iqamah : null]))
      .filter((v) => v !== null);
    if (!all.length) return null;
    const range = Math.max(...all) - Math.min(...all);
    const step = range > 6 * 60 ? 120 : range > 150 ? 60 : 30;
    const low = Math.floor(Math.min(...all) / step) * step;
    const high = Math.max(Math.ceil(Math.max(...all) / step) * step, low + step);
    return {
      series,
      low,
      high,
      ticks: Array.from({ length: (high - low) / step + 1 }, (_, index) => low + index * step),
    };
  }, [days, view, showIqamah, year]);

  const isAll = view === "all";
  const height = isAll ? ALL_HEIGHT : HEIGHT;
  const top = isAll ? ALL_TOP : TOP;

  // Month 13 rolls over to next January, so this is the number of days in the year.
  const total = dayIndex(year, 13, 1);
  const x = (day: number) => LEFT + (day / (total - 1)) * (width - LEFT - 1);
  // Earliest at the top, so the chart reads in the order of the day, like a timetable.
  const y = (value: number) => top + ((value - chart!.low) / (chart!.high - chart!.low)) * (height - top - BOTTOM);
  const clock = (value: number) =>
    formatTo12Hour(
      `${String(Math.floor(value / 60) % 24).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`,
    );

  const todayIndex = dayIndex(year, today.month, today.day);
  const wanted = picked ?? todayIndex;
  // The published day nearest the one asked for, so the readout never sits in a gap.
  const selected = days?.length
    ? days.reduce((best, day) => (Math.abs(day.index - wanted) < Math.abs(best.index - wanted) ? day : best))
    : null;
  const label = PRAYERS.find(({ id }) => id === view)?.label ?? "prayer";
  const published = (time: string) =>
    ["", "-"].includes(time) ? "not published" : <TimeDisplay time={time} />;

  const pick = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left - LEFT) / (box.width - LEFT);
    setPicked(Math.round(Math.min(Math.max(ratio, 0), 1) * (total - 1)));
  };

  return (
    <section ref={section} id="through-the-year" className="mt-14 scroll-mt-24">
      <h2 className="mb-3 text-3xl">Through the year</h2>
      <p className="mb-6 max-w-[52ch]">
        How the published times move across {year}.
      </p>
      <div className="mb-6 flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label="Prayer">
        {[{ id: "all" as const, label: "All" }, ...PRAYERS].map(({ id, label: name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === view}
            onClick={() => setView(id)}
            className="liquid-glass min-h-11 min-w-11 rounded-full px-2.5 font-semibold sm:px-4"
          >
            {name}
          </button>
        ))}
      </div>

      {days === null ? (
        <p className="min-h-[320px]">Loading the year.</p>
      ) : !chart || !selected ? (
        <p>
          No {label} times are published for {year}.
        </p>
      ) : (
        <>
          <p className="flex flex-wrap gap-x-6 gap-y-1 tabular-nums" aria-live="polite">
            <strong>
              {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(
                Date.UTC(year, 0, 1 + selected.index),
              )}
            </strong>
            <span>
              <span aria-hidden>┄ </span>
              {isAll ? "Adhan" : `${label} adhan`} {isAll ? null : <TimeDisplay time={selected.times[view].adhan} />}
            </span>
            {showIqamah ? (
              <span>
                <span aria-hidden>━ </span>
                Iqamah {isAll ? null : published(selected.times[view].iqamah)}
              </span>
            ) : null}
          </p>
          {isAll ? (
            <ul className="mt-2 grid gap-x-6 gap-y-1 tabular-nums sm:flex sm:flex-wrap" aria-live="polite">
              {PRAYERS.map(({ id, label: name }) => (
                <li key={id}>
                  <strong>{name}</strong> <TimeDisplay time={selected.times[id].adhan} />
                  {showIqamah ? <>, iqamah {published(selected.times[id].iqamah)}</> : null}
                </li>
              ))}
            </ul>
          ) : null}
          <div ref={plot} className="mt-3">
            {width > 0 ? (
              <svg
                width={width}
                height={height}
                className="block touch-pan-y select-none text-xs"
                role="img"
                aria-label={`${isAll ? "All five prayers" : label}, adhan${showIqamah ? " and iqamah" : ""} times through ${year}`}
                onPointerMove={pick}
                onPointerDown={pick}
              >
                {chart.ticks.map((tick) => (
                  <g key={tick}>
                    <line x1={LEFT} x2={width} y1={y(tick)} y2={y(tick)} stroke="currentColor" opacity={0.2} />
                    <text x={0} y={y(tick) + 4} fill="currentColor">
                      {clock(tick)}
                    </text>
                  </g>
                ))}
                {MONTHS.map((name, month) => (
                  <text
                    key={name}
                    x={x(dayIndex(year, month + 1, 15))}
                    y={height - 6}
                    textAnchor="middle"
                    fill="currentColor"
                  >
                    {/* One letter where three would collide. */}
                    {name[0].toUpperCase() + (width < 560 ? "" : name.slice(1, 3))}
                  </text>
                ))}
                {chart.series.map(({ id, label: name, drawn, named }) => (
                  <g key={id}>
                    <path
                      d={path(drawn.map((day) => [day.index, day.adhan]), x, y)}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                    />
                    {showIqamah ? (
                      <path
                        d={path(drawn.map((day) => [day.index, day.iqamah]), x, y)}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinejoin="round"
                      />
                    ) : null}
                    {isAll && named ? (
                      <text
                        x={x(named.index)}
                        y={y(Math.min(named.adhan!, (showIqamah ? named.iqamah : null) ?? named.adhan!)) - 6}
                        textAnchor="middle"
                        fill="currentColor"
                        className="font-semibold"
                      >
                        {name}
                      </text>
                    ) : null}
                  </g>
                ))}
                <line x1={x(selected.index)} x2={x(selected.index)} y1={top} y2={height - BOTTOM} stroke="currentColor" />
              </svg>
            ) : null}
          </div>
          <input
            type="range"
            min={0}
            max={total - 1}
            value={selected.index}
            onChange={(event) => setPicked(Number(event.target.value))}
            aria-label="Day of the year"
            className="mt-2 min-h-11 w-full accent-white"
          />
        </>
      )}
    </section>
  );
}
