import type { Metadata } from "next";
import { AppPage } from "@/components/marketing/PageShells";
import TimetableTabContent from "@/components/TimetableTabContent";
import { getMosques } from "@/lib/mosques";
import { MASJIDLY_SITE_LINK, MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/page-metadata";

const title = "Mosque Prayer Timetables";
const description =
  "View or download your mosque's published monthly adhan and iqamah timetable. Ramadan schedules are available for mosques that publish them.";

export const metadata: Metadata = pageMetadata(title, description, `${MASJIDLY_WEB_APP_URL}/timetable`);

export const revalidate = 3600;

export default async function TimetablePage() {
  const mosques = await getMosques();

  return (
    <AppPage>
      <TimetableTabContent mosques={mosques} directoryHref={`${MASJIDLY_SITE_LINK}/mosques`} />
    </AppPage>
  );
}
