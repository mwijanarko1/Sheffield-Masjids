import type { Metadata } from "next";
import { AppPage } from "@/components/marketing/PageShells";
import TimetableTabContent from "@/components/TimetableTabContent";
import { getMosques } from "@/lib/mosques";
import { MASJIDLY_WEB_APP_URL, SITE_NAME } from "@/lib/site";

const title = `Sheffield Prayer Timetables | Monthly & Ramadan | ${SITE_NAME}`;
const description =
  "Full-month and Ramadan prayer timetables for Sheffield mosques and masjids. Download or view iqamah and salah schedules in UK time.";

export const metadata: Metadata = {
  title: "Sheffield Prayer Timetables",
  description,
  keywords: [
    "Sheffield prayer timetable",
    "Sheffield mosque timetable",
    "Ramadan timetable Sheffield",
    "Sheffield masjid calendar",
  ],
  openGraph: {
    title,
    description,
    url: `${MASJIDLY_WEB_APP_URL}/timetable`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  alternates: {
    canonical: `${MASJIDLY_WEB_APP_URL}/timetable`,
  },
};

export const revalidate = 3600;

export default async function TimetablePage() {
  const mosques = await getMosques();

  return (
    <AppPage>
      <TimetableTabContent mosques={mosques} />
    </AppPage>
  );
}
