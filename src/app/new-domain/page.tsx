import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/PageShells";

export const metadata: Metadata = {
  title: "New Domain",
  description: "Sheffield Masjids is now Masjidly. Find us at masjidly.com.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NewDomainPage() {
  const newDomain = "https://masjidly.com";
  const host = newDomain.replace("https://", "");

  return (
    <ContentPage title="New Domain">
      <p>Sheffield Masjids is now Masjidly.</p>
      <p>
        <a
          href={newDomain}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit new site at ${host} (opens in new window)`}
        >
          Go to {host}
        </a>
      </p>
      <p>Please update your bookmarks to the new address.</p>
      <p>The old domain will remain accessible during the transition. For questions, visit the new site.</p>
    </ContentPage>
  );
}
