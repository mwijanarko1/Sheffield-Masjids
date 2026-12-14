import type { ReactNode } from "react";
import { PublishedTime } from "@/components/TimeDisplay";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { PublishedDay } from "@/lib/city-day-times";
import { COMPARE_PRAYERS, prayerLabel } from "@/lib/compare";
import { formatDay, isFriday } from "@/lib/published-date";
import { splitIqamahTimes } from "@/lib/prayer-extras";
import { MASJIDLY_SITE_LINK } from "@/lib/site";
import type { Mosque } from "@/types/prayer-times";

/** One day's published adhan and iqamah times, rendered on the server so no script is needed. */
export default function IqamahTable({
  heading,
  mosques,
  date,
  days,
  timeNote,
  controls,
  className,
}: {
  heading: string;
  mosques: Mosque[];
  date: string;
  days: Map<string, PublishedDay>;
  timeNote: string;
  controls?: ReactNode;
  className?: string;
}) {
  const friday = isFriday(date);
  return (
    <section aria-labelledby="iqamah-times" className={className} style={{ color: "var(--theme-fg, #fff)" }}>
      <h2 id="iqamah-times" className="font-heading text-2xl font-bold sm:text-3xl">
        {heading}
      </h2>
      <p className="mt-1 text-sm opacity-75">
        <time dateTime={date}>{formatDay(date)}</time>. {timeNote} Each cell shows the adhan, then the iqamah in bold.
        {friday ? " In the Friday column, the bold times are Jummah prayer times." : ""}
      </p>
      {controls}
      <Table className="mt-3 text-xs tabular-nums sm:text-sm">
        <TableHeader>
          <TableRow className="border-current/20 hover:bg-transparent">
            <TableHead className="h-8 px-1 text-current">Mosque</TableHead>
            {COMPARE_PRAYERS.map((prayer) => (
              <TableHead key={prayer} className="h-8 px-1 text-center text-current">
                {friday && prayer === "dhuhr" ? "Dhuhr / Jummah" : prayerLabel(prayer, false)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {mosques.map((mosque) => {
            const day = days.get(mosque.slug);
            return (
              <TableRow key={mosque.id} className="border-current/10 hover:bg-transparent">
                <TableHead scope="row" className="min-w-24 px-1 py-2 whitespace-normal text-current">
                  <a href={`${MASJIDLY_SITE_LINK}/mosques/${mosque.slug}`} className="font-semibold">
                    {mosque.name}
                  </a>
                </TableHead>
                {day ? (
                  COMPARE_PRAYERS.map((prayer) => {
                    const iqamah = splitIqamahTimes(
                      friday && prayer === "dhuhr" ? day.jumuah : day.iqamah?.[prayer],
                    );
                    return (
                      <TableCell key={prayer} className="px-1 py-2 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          <PublishedTime time={day.adhan?.[prayer] ?? ""} className="opacity-70" />
                          {(iqamah.length ? iqamah : [""]).map((time) => (
                            <PublishedTime key={time} time={time} className="font-bold" />
                          ))}
                        </div>
                      </TableCell>
                    );
                  })
                ) : (
                  <TableCell colSpan={COMPARE_PRAYERS.length} className="px-1 py-2 text-center opacity-70">
                    Not published
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </section>
  );
}
