import type { Metadata } from "next";
import AppHomePage from "@/components/AppHomePage";
import { AppPage } from "@/components/marketing/PageShells";
import SkipPageCache from "@/components/SkipPageCache";
import { getInitialHomePrayerWidgetData } from "@/lib/home-prayer-widget-data";
import { getMosques } from "@/lib/mosques";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/page-metadata";

const homeTitle = "Mosque Prayer Times Today";
const homeDescription =
  "Find today's published adhan and iqamah times for mosques around the world. Browse by city or country and choose your mosque.";

export const metadata: Metadata = pageMetadata(homeTitle, homeDescription, MASJIDLY_WEB_APP_URL);

export const revalidate = 3600;

export default async function PrayerTimesPage() {
  const mosques = await getMosques();
  const initialPrayerWidgetData = await getInitialHomePrayerWidgetData(mosques);

  return (
    <AppPage>
      {initialPrayerWidgetData ? null : <SkipPageCache />}
      <AppHomePage
        mosques={mosques}
        initialPrayerWidgetData={initialPrayerWidgetData}
      />
    </AppPage>
  );
}
