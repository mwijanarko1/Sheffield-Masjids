import { getIqamahTimesForDate, getDateInSheffield } from "@/lib/prayer-times";
import PrayerTimetable, { type TimetableDay } from "@/components/PrayerTimetable";
import { isFriday } from "@/lib/published-date";
import type { RamadanData } from "@/lib/published-prayer-times";
import type { Mosque } from "@/types/prayer-times";
interface RamadanTimetableProps {
  mosque: Mosque;
  ramadan: RamadanData;
}

function formatGregorianLabel(start: Date, day: number): string {
  const d = new Date(start);
  d.setUTCDate(start.getUTCDate() + day - 1);
  if (Number.isNaN(d.getTime())) return `Day ${day}`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

function getTodayInSheffieldKey(): string {
  const { year, month, day } = getDateInSheffield(new Date());
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getRamadanDateKey(gregorianStart: string, day: number): string | null {
  const [year, month, date] = gregorianStart.split("-").map(Number);
  if (!year || !month || !date) return null;
  const rowDate = new Date(Date.UTC(year, month - 1, date + day - 1));
  return rowDate.toISOString().slice(0, 10);
}

/** A day the mosque did not publish has no entries. Times are never carried over from another day. */
function buildDays(ramadanData: RamadanData): TimetableDay[] {
  const todayKey = getTodayInSheffieldKey();
  const startDate = new Date(ramadanData.gregorian_start);
  const endDate = new Date(ramadanData.gregorian_end);
  const dayMs = 1000 * 60 * 60 * 24;
  const rangeLength = Math.floor((endDate.getTime() - startDate.getTime()) / dayMs) + 1;
  const totalDays = Number.isFinite(rangeLength) && rangeLength > 0 ? rangeLength : 30;

  return Array.from({ length: totalDays }, (_, index) => {
    const day = index + 1;
    const prayerTimes = ramadanData.prayer_times.find((row) => row.ramadan_day === day);

    let iqamahTimes;
    try {
      iqamahTimes = getIqamahTimesForDate(day, ramadanData.iqamah_times, prayerTimes);
    } catch {
      iqamahTimes = {
        fajr: "-",
        dhuhr: "-",
        asr: "-",
        maghrib: "-",
        isha: "-",
        jummah: ramadanData.jummah_iqamah,
      };
    }

    const dateKey = getRamadanDateKey(ramadanData.gregorian_start, day);
    const jummah = iqamahTimes.jummah?.trim() ? iqamahTimes.jummah : ramadanData.jummah_iqamah;

    return {
      key: `ramadan-${day}`,
      label: `${day}. ${formatGregorianLabel(startDate, day)}`,
      isToday: dateKey === todayKey,
      entries: prayerTimes
        ? [
            { name: "Fajr", adhan: prayerTimes.fajr, iqamah: iqamahTimes.fajr },
            { name: "Sunrise", adhan: prayerTimes.shurooq },
            { name: "Dhuhr", adhan: prayerTimes.dhuhr, iqamah: iqamahTimes.dhuhr },
            { name: "Asr", adhan: prayerTimes.asr, iqamah: iqamahTimes.asr },
            { name: "Maghrib", adhan: prayerTimes.maghrib, iqamah: iqamahTimes.maghrib },
            { name: "Isha", adhan: prayerTimes.isha, iqamah: iqamahTimes.isha },
          ]
        : null,
      jummah: dateKey && isFriday(dateKey) ? jummah || "-" : undefined,
    };
  });
}

export default function RamadanTimetable({ mosque, ramadan }: RamadanTimetableProps) {
  const days = buildDays(ramadan);

  return (
    <section aria-label={`${ramadan.month} timetable`}>
      <h2 className="mb-1 text-2xl font-bold">{ramadan.month}</h2>
      <p className="mb-4 text-sm">Day number and date are shown on each row.</p>
      <PrayerTimetable days={days} showIqamah caption={`${mosque.name}, ${ramadan.month}`} />
    </section>
  );
}
