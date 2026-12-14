import React from 'react';
import type { Metadata } from "next";
import { notFound } from 'next/navigation';
import PrayerTimesEnhancer from '@/components/PrayerTimesEnhancer';
import StaticPrayerTimesWidget from '@/components/StaticPrayerTimesWidget';
import MosqueMap from '@/components/MosqueMap';
import MonthlyTimetable, { type LoadedMonth } from '@/components/MonthlyTimetable';
import MosqueJsonLd from '@/components/MosqueJsonLd';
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
} from '@/lib/prayer-times';
import { SITE_NAME } from '@/lib/site';
import type { DailyIqamahTimes, DailyPrayerTimes, Mosque } from '@/types/prayer-times';

interface MosquePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

async function getInitialPrayerWidgetData(mosque: Mosque): Promise<{
  prayerTimes: DailyPrayerTimes;
  iqamahTimes: DailyIqamahTimes;
  selectedDate: string;
} | null> {
  try {
    const { year, month, day } = getDateInSheffield(new Date());
    const selectedDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
    const [prayerTimes, iqamahTimes] = await Promise.all([
      getPrayerTimesForDate(mosque.slug, selectedDate),
      getIqamahTimesForSpecificDate(mosque.slug, selectedDate),
    ]);

    return {
      prayerTimes,
      iqamahTimes,
      selectedDate: selectedDate.toISOString(),
    };
  } catch (error) {
    console.error(`Could not prepare initial prayer widget data for ${mosque.slug}:`, error);
    return null;
  }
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
  const fullTitle = `${title} | ${SITE_NAME}`;
  const description = cityCalendar
    ? `Adhan prayer times for ${mosque.cityName}, ${mosque.countryName}, from the official city timetable, with monthly schedules.`
    : `Adhan and iqamah times for ${mosque.name} in ${mosque.cityName}: today's adhan, monthly timetable, and address.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/mosques/${mosque.slug}`,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: `/mosques/${mosque.slug}`,
      type: "website",
      siteName: SITE_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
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
    getInitialPrayerWidgetData(mosque),
    getInitialMonth(mosque, today),
  ]);

  const cityCalendar = isCityCalendar(mosque);
  return (
    <MosqueSheet
      title={cityCalendar ? `${mosque.cityName} Prayer Times` : `${mosque.name} Prayer Times in ${mosque.cityName}`}
      backHref={`/cities/${mosque.countryCode.toLowerCase()}/${mosque.citySlug}`}
      backLabel={cityCalendar ? `Prayer times in ${mosque.cityName}` : `Mosques in ${mosque.cityName}`}
      below={
        <>
          {cityCalendar ? (
            <p className={`${styles.lead} break-words`}>
              Official city timetable for {mosque.cityName}, {mosque.countryName}, published per city rather than per mosque.
            </p>
          ) : (
            <p className={`${styles.lead} break-words`}>{mosque.address}</p>
          )}
          <div className={styles.actions}>
            <a href="#timetable" className={`liquid-glass ${styles.button}`}>
              {mosque.name} monthly prayer timetable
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
          <h2 className="mb-3 text-3xl">Prayer times</h2>
          <p className="mb-6 max-w-[52ch]">
            {cityCalendar
              ? `Adhan times for ${mosque.cityName} from the official city timetable.`
              : `Adhan and iqamah times for ${mosque.name} in ${mosque.cityName}.`}
          </p>
          {initialPrayerWidgetData ? (
            <div id={`mosque-prayer-times-static-${mosque.id}`}>
              <StaticPrayerTimesWidget
                mosque={mosque}
                prayerTimes={initialPrayerWidgetData.prayerTimes}
                iqamahTimes={initialPrayerWidgetData.iqamahTimes}
                selectedDate={new Date(initialPrayerWidgetData.selectedDate)}
              />
            </div>
          ) : (
            <SkipPageCache />
          )}
          <PrayerTimesEnhancer
            staticFallbackId={`mosque-prayer-times-static-${mosque.id}`}
            hasStaticFallback={Boolean(initialPrayerWidgetData)}
            initialMosque={mosque}
            showDropdown={false}
            initialPrayerTimes={initialPrayerWidgetData?.prayerTimes}
            initialIqamahTimes={initialPrayerWidgetData?.iqamahTimes}
            initialSelectedDate={initialPrayerWidgetData?.selectedDate}
          />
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
    </MosqueSheet>
  );
}
