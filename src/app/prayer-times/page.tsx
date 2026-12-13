import type { Metadata } from "next";
import AppHomePage from "@/components/AppHomePage";
import { AppPage } from "@/components/marketing/PageShells";
import SkipPageCache from "@/components/SkipPageCache";
import { getInitialHomePrayerWidgetData } from "@/lib/home-prayer-widget-data";
import { getMosques } from "@/lib/mosques";
import { MASJIDLY_WEB_APP_URL, SITE_NAME } from "@/lib/site";

const homeTitle = "Mosque Prayer Times Today";
const shareTitle = `${homeTitle} | ${SITE_NAME}`;
const homeDescription =
  "Find today's published adhan and iqamah times for mosques around the world. Browse by city or country and choose your mosque.";

export const metadata: Metadata = {
  title: homeTitle,
  description: homeDescription,
  alternates: {
    canonical: MASJIDLY_WEB_APP_URL,
  },
  openGraph: {
    title: shareTitle,
    description: homeDescription,
    url: MASJIDLY_WEB_APP_URL,
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: homeDescription,
  },
};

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
