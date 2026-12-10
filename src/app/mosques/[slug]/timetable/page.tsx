import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MonthlyTimetable from "@/components/MonthlyTimetable";
import { MosqueSheet } from "@/components/marketing/PageShells";
import { getMosqueBySlug } from "@/lib/mosques";
import { SITE_NAME } from "@/lib/site";

interface TimetablePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: TimetablePageProps): Promise<Metadata> {
  const { slug } = await params;
  const mosque = await getMosqueBySlug(slug);

  if (!mosque) {
    return { title: "Not Found" };
  }

  const title = `${mosque.name} Monthly Timetable in ${mosque.cityName}`;
  const fullTitle = `${title} | ${SITE_NAME}`;
  const description = `Full monthly prayer times and iqamah times for ${mosque.name} in ${mosque.cityName}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/mosques/${mosque.slug}/timetable`,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: `/mosques/${mosque.slug}/timetable`,
      type: "website",
    },
    robots: { index: true, follow: true },
  };
}

export default async function TimetablePage({ params }: TimetablePageProps) {
  const { slug } = await params;
  const mosque = await getMosqueBySlug(slug);
  if (!mosque) {
    notFound();
  }

  return (
    <MosqueSheet
      title={mosque.name}
      backHref={`/mosques/${mosque.slug}`}
      backLabel={`${mosque.name} prayer times`}
      below={<p className="mt-3">Full monthly timetable</p>}
    >
      <MonthlyTimetable mosque={mosque} />
    </MosqueSheet>
  );
}
