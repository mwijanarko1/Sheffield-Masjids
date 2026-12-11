import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RamadanTimetable from "@/components/RamadanTimetable";
import { MosqueSheet } from "@/components/marketing/PageShells";
import { getMosqueBySlug } from "@/lib/mosques";
import { isCityCalendar } from "@/lib/mosque-cities";
import { SITE_NAME } from "@/lib/site";

interface RamadanTimetablePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: RamadanTimetablePageProps): Promise<Metadata> {
  const { slug } = await params;
  const mosque = await getMosqueBySlug(slug);

  // City calendars publish no Ramadan timetable: keep direct visits out of the index.
  if (!mosque || isCityCalendar(mosque)) {
    return { title: "Not Found", robots: { index: false, follow: false } };
  }

  const title = `${mosque.name} Ramadan Timetable in ${mosque.cityName}`;
  const fullTitle = `${title} | ${SITE_NAME}`;
  const description = `Ramadan adhan and iqamah times for ${mosque.name} in ${mosque.cityName}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/mosques/${mosque.slug}/ramadan-timetable`,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: `/mosques/${mosque.slug}/ramadan-timetable`,
      type: "website",
    },
    robots: { index: true, follow: true },
  };
}

export default async function RamadanTimetablePage({ params }: RamadanTimetablePageProps) {
  const { slug } = await params;
  const mosque = await getMosqueBySlug(slug);
  if (!mosque || isCityCalendar(mosque)) {
    notFound();
  }

  return (
    <MosqueSheet
      title={mosque.name}
      backHref={`/mosques/${mosque.slug}`}
      backLabel={`${mosque.name} prayer times`}
      below={<p className="mt-3">Ramadan timetable</p>}
    >
      <RamadanTimetable mosque={mosque} />
    </MosqueSheet>
  );
}
