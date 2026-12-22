/**
 * Friday remap for repeated-year timetables.
 *
 * Month files are published for one Gregorian year. When a later year is
 * served from an earlier year's row (the 12 files repeat yearly), the
 * rows keep their source-year weekdays, so a Jumu'ah Dhuhr iqamah baked
 * into a source Friday row would land on a Saturday, and a real Friday
 * in the requested year would show the weekday time.
 *
 * This mirrors the source file's own Friday encoding onto the requested
 * year's weekdays:
 * - requested Friday (source weekday row): take the nearest source
 *   Friday's Dhuhr iqamah (falling back to the top-level jummah_iqamah),
 *   and its `jummah` field when source Fridays carry one.
 * - source Friday landing on a non-Friday: take the neighbouring
 *   weekday row's Dhuhr iqamah and drop the `jummah` field.
 *
 * Adhan times are not touched. When nothing changes for the requested
 * year's weekdays, the original ranges are returned unchanged (callers
 * and caches keep the stored shape). Mirror: convex/lib/repeatYearIqamah.ts.
 */

export type RepeatYearIqamahRange = {
  date_range: string;
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib?: string;
  isha: string;
  jummah?: string;
};

function parseRange(range: string): { start: number; end: number } | null {
  const parts = range.trim().split("-").map((p) => Number(p.trim()));
  if (parts.length === 0 || Number.isNaN(parts[0])) return null;
  const start = parts[0];
  const end = parts.length > 1 && !Number.isNaN(parts[1]) ? parts[1] : start;
  return { start, end };
}

function weekdayUTC(year: number, monthNumber: number, day: number): number {
  return new Date(Date.UTC(year, monthNumber - 1, day)).getUTCDay();
}

const FRIDAY = 5;

export function remapRepeatedYearIqamah(
  iqamahTimes: RepeatYearIqamahRange[],
  jummahIqamah: string,
  sourceYear: number,
  requestedYear: number,
  monthNumber: number,
): RepeatYearIqamahRange[] {
  if (
    requestedYear <= sourceYear ||
    iqamahTimes.length === 0 ||
    monthNumber < 1 ||
    monthNumber > 12
  ) {
    return iqamahTimes;
  }

  // Resolve each day to its source row: first covering range, like display code.
  const byDay = new Map<number, RepeatYearIqamahRange>();
  for (const range of iqamahTimes) {
    const parsed = parseRange(range.date_range);
    if (!parsed) continue;
    for (let day = parsed.start; day <= parsed.end; day++) {
      if (day >= 1 && day <= 31 && !byDay.has(day)) byDay.set(day, range);
    }
  }
  if (byDay.size === 0) return iqamahTimes;

  const sourceFridays = [...byDay.keys()]
    .filter((day) => weekdayUTC(sourceYear, monthNumber, day) === FRIDAY)
    .sort((a, b) => a - b);

  const nearestFridayValue = (
    field: "dhuhr" | "jummah",
    day: number,
  ): string | undefined => {
    let best: number | undefined;
    let bestDist = Infinity;
    for (const friday of sourceFridays) {
      const dist = Math.abs(friday - day);
      if (dist < bestDist) {
        bestDist = dist;
        best = friday;
      }
    }
    if (best === undefined) return undefined;
    const value = byDay.get(best)?.[field]?.trim();
    return value ? value : undefined;
  };

  const topLevelJummah = jummahIqamah?.trim() || undefined;
  let changed = false;
  const out: RepeatYearIqamahRange[] = [];

  for (const day of [...byDay.keys()].sort((a, b) => a - b)) {
    const row = byDay.get(day)!;
    const srcFriday = weekdayUTC(sourceYear, monthNumber, day) === FRIDAY;
    const reqFriday = weekdayUTC(requestedYear, monthNumber, day) === FRIDAY;
    let dhuhr = row.dhuhr;
    let jummah = row.jummah;

    if (reqFriday && !srcFriday) {
      dhuhr = nearestFridayValue("dhuhr", day) ?? topLevelJummah ?? dhuhr;
      const fridayJummah = nearestFridayValue("jummah", day);
      if (fridayJummah !== undefined) jummah = fridayJummah;
    } else if (srcFriday && !reqFriday) {
      const neighbour = byDay.get(day - 1) ?? byDay.get(day + 1);
      if (neighbour) dhuhr = neighbour.dhuhr;
      jummah = undefined;
    }

    if (dhuhr !== row.dhuhr || jummah !== row.jummah) changed = true;
    const next: RepeatYearIqamahRange = { ...row, date_range: String(day), dhuhr };
    if (jummah === undefined) {
      delete next.jummah;
    } else {
      next.jummah = jummah;
    }
    out.push(next);
  }

  return changed ? out : iqamahTimes;
}
