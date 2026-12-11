import type { Metadata } from "next";
import MasjidSelectSettings from "@/components/MasjidSelectSettings";
import { AppPage } from "@/components/marketing/PageShells";
import { getMosques } from "@/lib/mosques";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";
const description = "Choose your preferred mosque for prayer times.";

export const metadata: Metadata = {
  title: "Settings",
  description,
  robots: { index: false, follow: true },
  alternates: {
    canonical: `${MASJIDLY_WEB_APP_URL}/settings`,
  },
};

export const revalidate = 3600;

export default async function SettingsPage() {
  const mosques = await getMosques();

  return (
    <AppPage>
      <MasjidSelectSettings mosques={mosques} />
    </AppPage>
  );
}
