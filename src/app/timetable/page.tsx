import type { Metadata } from "next";
import { AppPage } from "@/components/marketing/PageShells";
import TimetableTabContent from "@/components/TimetableTabContent";
import { getMosques } from "@/lib/mosques";
import { MASJIDLY_SITE_LINK, MASJIDLY_WEB_APP_URL, SITE_NAME } from "@/lib/site";

const title = "Mosque Prayer Timetables";
const shareTitle = `${title} | ${SITE_NAME}`;
const description =
  "View or download your mosque's published monthly adhan and iqamah timetable. Ramadan schedules are available for mosques that publish them.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title: shareTitle,
    description,
    url: `${MASJIDLY_WEB_APP_URL}/timetable`,
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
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
      <TimetableTabContent mosques={mosques} directoryHref={`${MASJIDLY_SITE_LINK}/mosques`} />
    </AppPage>
  );
}
