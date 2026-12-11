import type { Metadata } from "next";
import CompareScreen from "@/components/compare/CompareScreen";
import { AppPage } from "@/components/marketing/PageShells";
import { getMosques } from "@/lib/mosques";
import { MASJIDLY_WEB_APP_URL, SITE_NAME } from "@/lib/site";

const title = `Compare Sheffield Mosque Prayer Times | ${SITE_NAME}`;
const description =
  "Compare adhan and iqamah times across all Sheffield mosques. Madina Masjid, Sheffield Grand Mosque, Al-Huda Academy, and more.";

export const metadata: Metadata = {
  title: "Compare Sheffield Mosque Prayer Times",
  description,
  alternates: {
    canonical: `${MASJIDLY_WEB_APP_URL}/compare`,
  },
  openGraph: {
    title,
    description,
    url: `${MASJIDLY_WEB_APP_URL}/compare`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  keywords: [
    "compare Sheffield mosque prayer times",
    "Sheffield mosque prayer times comparison",
    "Sheffield masjid iqamah times",
  ],
};

export const revalidate = 3600;

export default async function ComparePage() {
  const mosques = await getMosques();

  return (
    <AppPage>
      <CompareScreen mosques={mosques} />
    </AppPage>
  );
}
