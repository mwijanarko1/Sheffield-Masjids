import { isValidTimeForMarkup, resolveRelativeIqamah } from "@/lib/prayer-times";

/** Ports of the Masjidly app's `PrayerTimesEngine` helpers, for screens only. */

export type AsrPreference = "first" | "second";

/** "13:15 / 14:00" or "13:15 14:00" as separate sittings. */
export function splitIqamahTimes(raw: string | undefined): string[] {
  return (raw ?? "")
    .replace(/(\d{1,2}:\d{2})\s+(?=\d{1,2}:\d{2})/g, "$1,")
    .split(/[,/&|\n]/)
    .map((slot) => slot.trim())
    .filter((slot) => slot !== "" && slot !== "-" && slot.toLowerCase() !== "no iqamah");
}

export function asrIqamahSlots(iqamah: string, adhan: string): string[] {
  return splitIqamahTimes(iqamah).map((slot) =>
    slot.toLowerCase() === "entry time" ? adhan : resolveRelativeIqamah(slot, adhan),
  );
}

export function selectAsrIqamah(iqamah: string, adhan: string, preference: AsrPreference): string {
  const slots = asrIqamahSlots(iqamah, adhan);
  return (preference === "second" ? slots[1] : undefined) ?? slots[0] ?? "-";
}

export function clockToMinutes(time: string): number | null {
  if (!isValidTimeForMarkup(time)) return null;
  const [hours, minutes] = time.trim().split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToClock(total: number): string {
  const wrapped = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(wrapped % 60).padStart(2, "0")}`;
}

/** Duha begins 15 minutes after sunrise and ends 15 minutes before Dhuhr. */
export function duhaWindow(sunrise: string, dhuhr: string): { start: string; end: string } | null {
  const rise = clockToMinutes(sunrise);
  const noon = clockToMinutes(dhuhr);
  if (rise === null || noon === null) return null;
  return { start: minutesToClock(rise + 15), end: minutesToClock(noon - 15) };
}

/** Islamic midnight and the start of the last third, measured from Maghrib to the next Fajr. */
export function nightTimes(maghrib: string, nextFajr: string): { midnight: string; lastThird: string } | null {
  const sunset = clockToMinutes(maghrib);
  const dawn = clockToMinutes(nextFajr);
  if (sunset === null || dawn === null) return null;
  const night = (dawn - sunset + 1440) % 1440;
  if (night === 0) return null;
  return {
    midnight: minutesToClock(sunset + Math.floor(night / 2)),
    lastThird: minutesToClock(sunset + Math.floor((night * 2) / 3)),
  };
}
