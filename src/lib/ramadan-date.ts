const hijri = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function hijriDate(date: Date) {
  const parts = Object.fromEntries(hijri.formatToParts(date).map((part) => [part.type, part.value]));
  return { day: Number(parts.day), month: Number(parts.month), year: parseInt(parts.year, 10) };
}

export type Ramadan =
  | { status: "now"; year: number; day: number }
  | { status: "ahead"; year: number; start: Date };

/**
 * The Ramadan in progress on `today` (`YYYY-MM-DD`), or the next one, by the
 * Umm al-Qura calendar. The real first day depends on the moon sighting.
 */
export function getRamadan(today: string): Ramadan {
  const date = new Date(`${today}T00:00:00Z`);
  const current = hijriDate(date);
  if (current.month === 9) return { status: "now", year: current.year, day: current.day };

  // A lunar year is at most 355 days, so this always finds one.
  for (;;) {
    date.setUTCDate(date.getUTCDate() + 1);
    const { month, year } = hijriDate(date);
    if (month === 9) return { status: "ahead", year, start: date };
  }
}
