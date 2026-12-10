import type { Metadata } from "next";
import MasjidSelectSettings from "@/components/MasjidSelectSettings";
import { AppPage } from "@/components/marketing/PageShells";
import { getMosques } from "@/lib/mosques";
const description = "Choose your preferred mosque for prayer times.";

export const metadata: Metadata = {
  title: "Settings",
  description,
  alternates: {
    canonical: "/settings",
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
