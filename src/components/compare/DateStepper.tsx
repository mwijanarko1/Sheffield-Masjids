"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays } from "@/lib/published-date";

const ROUND = "liquid-glass inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full";

/**
 * Picks the date of a server-rendered table through `?date=`. The arrows are
 * plain links, not prefetched and not followed by crawlers, so no date is read
 * until someone asks for it.
 */
export default function DateStepper({
  path,
  date,
  today,
  min,
  max,
}: {
  path: string;
  date: string;
  today: string;
  min: string;
  max: string;
}) {
  const router = useRouter();
  const href = (value: string) => (value === today ? path : `${path}?date=${value}`);
  const arrow = (offset: number, label: string, Icon: typeof ChevronLeft) => {
    const target = addDays(date, offset);
    if (target < min || target > max) {
      return (
        <span aria-hidden className={`${ROUND} opacity-40`}>
          <Icon size={20} />
        </span>
      );
    }
    return (
      <Link href={href(target)} aria-label={label} className={ROUND} scroll={false} prefetch={false} rel="nofollow">
        <Icon size={20} aria-hidden />
      </Link>
    );
  };

  return (
    <nav aria-label="Choose date" className="mt-3 flex flex-wrap items-center gap-2">
      {arrow(-1, "Previous day", ChevronLeft)}
      {/* Uncontrolled, so a half typed year is left alone; the key resets it after a move. */}
      <input
        key={date}
        type="date"
        aria-label="Date"
        defaultValue={date}
        min={min}
        max={max}
        onChange={(event) => {
          const value = event.target.value;
          if (value >= min && value <= max) router.push(href(value), { scroll: false });
        }}
        className="liquid-glass no-hover h-11 rounded-full px-4 text-sm font-semibold [color-scheme:dark]"
      />
      {arrow(1, "Next day", ChevronRight)}
      {date !== today && (
        <Link href={path} scroll={false} prefetch={false} className="liquid-glass inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold">
          Today
        </Link>
      )}
    </nav>
  );
}
