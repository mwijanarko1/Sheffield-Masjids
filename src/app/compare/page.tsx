import type { Metadata } from "next";
import CompareScreen from "@/components/compare/CompareScreen";
import { AppPage } from "@/components/marketing/PageShells";
import { getMosques } from "@/lib/mosques";
import { MASJIDLY_WEB_APP_URL, SITE_NAME } from "@/lib/site";

const title = "Compare Mosque Prayer Times";
const shareTitle = `${title} | ${SITE_NAME}`;
const description =
  "Compare published adhan and iqamah times side by side for mosques in the Masjidly directory.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${MASJIDLY_WEB_APP_URL}/compare`,
  },
  openGraph: {
    title: shareTitle,
    description,
    url: `${MASJIDLY_WEB_APP_URL}/compare`,
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description,
  },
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
