import React from 'react';
import type { Metadata } from "next";
import { notFound } from 'next/navigation';
import PrayerTimesEnhancer from '@/components/PrayerTimesEnhancer';
import StaticPrayerTimesWidget from '@/components/StaticPrayerTimesWidget';
import MosqueMap from '@/components/MosqueMap';
import MosqueJsonLd from '@/components/MosqueJsonLd';
import Link from 'next/link';
import { MosqueSheet } from '@/components/marketing/PageShells';
import { Card, CardContent } from '@/components/ui/card';
import { getMosqueBySlug } from '@/lib/mosques';
import {
  getDateInSheffield,
  getIqamahTimesForSpecificDate,
  getPrayerTimesForDate,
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

  const title = `${mosque.name} Prayer Times in ${mosque.cityName}`;
  const fullTitle = `${title} | ${SITE_NAME}`;
  const description = `Prayer times and iqamah for ${mosque.name} in ${mosque.cityName}: today's adhan, monthly timetable, Ramadan times, and address.`;

  return {
    title,
    description,
    keywords: [
      `${mosque.name} prayer times`,
      `${mosque.name} ${mosque.cityName}`,
      `${mosque.name} iqamah times`,
      `${mosque.cityName} mosque prayer times`,
    ],
    alternates: {
      canonical: `/mosques/${mosque.slug}`,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: `/mosques/${mosque.slug}`,
      type: "website",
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

  const initialPrayerWidgetData = await getInitialPrayerWidgetData(mosque);

  return (
    <MosqueSheet
      title={`${mosque.name} Prayer Times in ${mosque.cityName}`}
      backHref="/prayer-times"
      backLabel="Back"
      above={
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap gap-2 text-sm underline underline-offset-4">
          <Link href="/mosques">All mosques</Link>
          <span aria-hidden>/</span>
          <Link href={`/cities/${mosque.countryCode.toLowerCase()}/${mosque.citySlug}`}>
            Mosques in {mosque.cityName}
          </Link>
        </nav>
      }
      below={
        <div className="mt-4 space-y-2">
          <p className="break-words">{mosque.address}</p>
          {mosque.website && (
            <a
              href={mosque.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Visit website
            </a>
          )}
        </div>
      }
    >
      <MosqueJsonLd mosque={mosque} />
      <div className="space-y-8 sm:space-y-12">
        <section>
          <h2 className="mb-4 text-lg font-bold text-foreground">Location</h2>
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <MosqueMap mosque={mosque} />
            </CardContent>
          </Card>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-bold text-foreground">Prayer times</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Adhan and iqamah times for {mosque.name} in {mosque.cityName}. Check the date shown and confirm any last-minute changes with the mosque.
          </p>
          <Link href={`/mosques/${mosque.slug}/timetable`} className="mb-4 inline-flex min-h-11 items-center text-sm text-[var(--theme-highlight)] underline underline-offset-4">
            {mosque.name} monthly prayer timetable
          </Link>
          {initialPrayerWidgetData ? (
            <div id={`mosque-prayer-times-static-${mosque.id}`}>
              <StaticPrayerTimesWidget
                mosque={mosque}
                prayerTimes={initialPrayerWidgetData.prayerTimes}
                iqamahTimes={initialPrayerWidgetData.iqamahTimes}
                selectedDate={new Date(initialPrayerWidgetData.selectedDate)}
              />
            </div>
          ) : null}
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
      </div>
    </MosqueSheet>
  );
}
