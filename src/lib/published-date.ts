/** Today as YYYY-MM-DD where the mosques are. */
export function todayKey(timeZone = "Europe/London", now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
}

const noon = (date: string) => new Date(`${date}T12:00:00Z`);

export function isFriday(date: string): boolean {
  return noon(date).getUTCDay() === 5;
}

export function addDays(date: string, days: number): string {
  const day = noon(date);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

export type YearMonth = { year: number; month: number };

/** The month before or after, moving the year with it at either end. */
export function shiftMonth({ year, month }: YearMonth, delta: 1 | -1): YearMonth {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

/** The date itself when it is a Friday, otherwise the Friday after it. */
export function fridayFrom(date: string): string {
  return addDays(date, (5 - noon(date).getUTCDay() + 7) % 7);
}

/** The requested YYYY-MM-DD when it is a real date inside the range, otherwise the fallback. */
export function dateWithin(value: string | string[] | undefined, min: string, max: string, fallback: string): string {
  const date = String(value ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(noon(date).getTime())) return fallback;
  // addDays(date, 0) differs for a date that rolls over, such as 30 February.
  return date >= min && date <= max && addDays(date, 0) === date ? date : fallback;
}

export function formatDay(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(noon(date));
}

/** Says whose clock the times are on. */
export function localTimeNote(timeZone: string, cityName: string, date: string): string {
  if (timeZone !== "Europe/London") return `Times are local to ${cityName} (${timeZone}).`;
  const zone = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "short" })
    .formatToParts(noon(date))
    .find((part) => part.type === "timeZoneName")?.value;
  return `UK local time (${timeZone}, ${zone}).`;
}
