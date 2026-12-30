import React, { cache } from 'react';
import type { Metadata } from "next";
import { notFound } from 'next/navigation';
import AppHomePage from '@/components/AppHomePage';
import MosqueMap from '@/components/MosqueMap';
import MonthlyTimetable, { type LoadedMonth } from '@/components/MonthlyTimetable';
import MosqueJsonLd from '@/components/MosqueJsonLd';
import MosqueYearChart from '@/components/MosqueYearChart';
import SkipPageCache from '@/components/SkipPageCache';
import { MosqueSheet } from '@/components/marketing/PageShells';
import styles from '@/components/marketing/pages.module.css';
import { getMosqueBySlug } from '@/lib/mosques';
import { isCityCalendar } from '@/lib/mosque-cities';
import {
  getDateInSheffield,
  getIqamahTimesForSpecificDate,
  getPrayerTimesForDate,
  loadMonthlyPrayerTimes,
  formatTo12Hour,
} from '@/lib/prayer-times';
import { displayIqamah } from '@/lib/display-iqamah';
import type { DailyIqamahTimes, DailyPrayerTimes, Mosque } from '@/types/prayer-times';
import { pageMetadata } from "@/lib/page-metadata";

interface MosquePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

type TodayTimes = {
  prayerTimes: DailyPrayerTimes;
  iqamahTimes: DailyIqamahTimes;
  selectedDate: string;
};

// Cached so the search description and the page share one read.
const getInitialPrayerWidgetData = cache(async (slug: string): Promise<TodayTimes | null> => {
  try {
    const { year, month, day } = getDateInSheffield(new Date());
    const selectedDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
    const [prayerTimes, iqamahTimes] = await Promise.all([
      getPrayerTimesForDate(slug, selectedDate),
      getIqamahTimesForSpecificDate(slug, selectedDate),
    ]);

    return {
      prayerTimes,
      iqamahTimes,
      selectedDate: selectedDate.toISOString(),
    };
  } catch (error) {
    console.error(`Could not prepare initial prayer widget data for ${slug}:`, error);
    return null;
  }
});

/**
 * The published times for one day, for the search description. It names the date
 * so an old search snippet cannot pass for today's times.
 */
function timesDescription(mosque: Mosque, { prayerTimes, iqamahTimes, selectedDate }: TodayTimes): string | null {
  const date = new Date(selectedDate);
  const iqamah = displayIqamah(iqamahTimes, prayerTimes);
  const isTime = (value: string) => /^\d{1,2}:\d{2}$/.test(value.trim());
  const prayers = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
  const hasIqamah = !isCityCalendar(mosque) && prayers.some((prayer) => isTime(iqamah[prayer]));
  const source = hasIqamah ? iqamah : prayerTimes;
  // As on the page: on Friday, Jumu'ah replaces the Dhuhr jamaat, published or not.
  const friday = hasIqamah && date.getUTCDay() === 5;
  const jummah = iqamah.jummah?.match(/\d{1,2}:\d{2}/g);
  const listed = prayers.flatMap((prayer) => {
    if (prayer === "dhuhr" && friday) return jummah ? [`Jumu'ah ${jummah.map(formatTo12Hour).join(" and ")}`] : [];
    if (!isTime(source[prayer])) return [];
    return [`${prayer[0].toUpperCase()}${prayer.slice(1)} ${formatTo12Hour(source[prayer])}`];
  });
  if (listed.length === 0) return null;

  const place = isCityCalendar(mosque) ? mosque.cityName : mosque.name;
  const day = date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `${place} ${hasIqamah ? "iqamah" : "adhan"} times, ${day}: ${listed.join(", ")}.`;
}

async function getInitialMonth(mosque: Mosque, { year, month }: { year: number; month: number }): Promise<LoadedMonth> {
  try {
    return { month, data: await loadMonthlyPrayerTimes(mosque.slug, month, year) };
  } catch {
    // loadMonthlyPrayerTimes already logged it; the table says the month is not available.
    return { month, data: null };
  }
}

export async function generateMetadata({
  params,
}: MosquePageProps): Promise<Metadata> {
  const { slug } = await params;
  const mosque = await getMosqueBySlug(slug);

  if (!mosque) {
    return {
      title: "Mosque Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const cityCalendar = isCityCalendar(mosque);
  // City entries are named "<City> Prayer Times", so appending the city again
  // would repeat it ("Dubai Prayer Times · Dubai Prayer Times").
  const title = cityCalendar
    ? mosque.name === `${mosque.cityName} Prayer Times`
      ? mosque.name
      : `${mosque.name} · ${mosque.cityName} Prayer Times`
    : `${mosque.name} Prayer Times in ${mosque.cityName}`;
  const todayTimes = await getInitialPrayerWidgetData(mosque.slug);
  const fallback = cityCalendar
    ? `Adhan prayer times for ${mosque.cityName}, ${mosque.countryName}, from the official city timetable, with monthly schedules.`
    : `Adhan and iqamah times for ${mosque.name} in ${mosque.cityName}: today's adhan, monthly timetable, and address.`;
  const description = (todayTimes && timesDescription(mosque, todayTimes)) || fallback;

  return pageMetadata(title, description, `/mosques/${mosque.slug}`);
}

export default async function MosquePage({ params }: MosquePageProps) {
  const { slug } = await params;
  const mosque = await getMosqueBySlug(slug);

  if (!mosque) {
    notFound();
  }

  const today = getDateInSheffield(new Date());
  // Together, so both share one in-flight month read even when it is unpublished.
  const [initialPrayerWidgetData, initialMonth] = await Promise.all([
    getInitialPrayerWidgetData(mosque.slug),
    getInitialMonth(mosque, today),
  ]);

  const cityCalendar = isCityCalendar(mosque);
  // Many mosque names already carry their city; the heading need not repeat it.
  const namesCity = mosque.name.toLowerCase().includes(mosque.cityName.toLowerCase());
  const heading = cityCalendar
    ? `${mosque.cityName} Prayer Times`
    : `${mosque.name} Prayer Times${namesCity ? "" : ` in ${mosque.cityName}`}`;
  return (
    <MosqueSheet
      title={heading}
      backHref={`/cities/${mosque.countryCode.toLowerCase()}/${mosque.citySlug}`}
      backLabel={cityCalendar ? `Prayer times in ${mosque.cityName}` : `Mosques in ${mosque.cityName}`}
      below={
        <>
          {cityCalendar ? (
            <p className={`${styles.lead} break-words`}>
              Official city timetable for {mosque.cityName}, {mosque.countryName}, published per city rather than per mosque.
            </p>
          ) : null}
          <div className={styles.actions}>
            <a href="#timetable" className={`liquid-glass ${styles.button}`}>
              Monthly timetable
            </a>
            {mosque.website && (
              <a
                href={mosque.website}
                target="_blank"
                rel="noopener noreferrer"
                className={`liquid-glass ${styles.button}`}
              >
                Visit website
              </a>
            )}
          </div>
        </>
      }
    >
      <MosqueJsonLd mosque={mosque} />
      <div className={styles.mosque}>
        <section>
          <h2 className="mb-4 text-3xl">Prayer times</h2>
          {initialPrayerWidgetData ? null : <SkipPageCache />}
          {/* The id tells the cache check that the page was built with times in it. */}
          <div id={initialPrayerWidgetData ? `mosque-prayer-times-static-${mosque.id}` : undefined}>
            <AppHomePage
              embedded
              mosques={[mosque]}
              initialPrayerWidgetData={initialPrayerWidgetData ? { mosque, ...initialPrayerWidgetData } : null}
            />
          </div>
        </section>

        {cityCalendar ? null : (
          <section>
            <h2 className="mb-4 text-3xl">Location</h2>
            <div className={styles.map}>
              <MosqueMap mosque={mosque} />
            </div>
          </section>
        )}
      </div>
      <section id="timetable" className="mt-14 scroll-mt-24">
        <h2 className="mb-4 text-3xl">Full monthly timetable</h2>
        <MonthlyTimetable mosque={mosque} initialMonth={initialMonth} today={today} />
      </section>
      <MosqueYearChart mosque={mosque} today={today} />
    </MosqueSheet>
  );
}
