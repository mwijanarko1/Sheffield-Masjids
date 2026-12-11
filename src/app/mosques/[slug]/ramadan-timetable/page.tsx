import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RamadanTimetable from "@/components/RamadanTimetable";
import { MosqueSheet } from "@/components/marketing/PageShells";
import { getMosqueBySlug } from "@/lib/mosques";
import { getPublishedRamadan } from "@/lib/published-ramadan";
import { SITE_NAME } from "@/lib/site";

interface RamadanTimetablePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

async function getPageData(slug: string) {
  const mosque = await getMosqueBySlug(slug);
  if (!mosque) return null;
  const ramadan = await getPublishedRamadan(mosque);
  return ramadan ? { mosque, ramadan } : null;
}

export async function generateMetadata({
  params,
}: RamadanTimetablePageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPageData(slug);

  if (!data) {
    return { title: "Not Found", robots: { index: false, follow: false } };
  }
  const { mosque } = data;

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
  const data = await getPageData(slug);
  if (!data) {
    notFound();
  }
  const { mosque, ramadan } = data;

  return (
    <MosqueSheet
      title={mosque.name}
      backHref={`/mosques/${mosque.slug}`}
      backLabel={`${mosque.name} prayer times`}
      below={<p className="mt-3">Ramadan timetable</p>}
    >
      <RamadanTimetable mosque={mosque} ramadan={ramadan} />
    </MosqueSheet>
  );
}
