import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/PageShells";

export const metadata: Metadata = {
  title: "New Domain | Sheffield Masjids",
  description: "Sheffield Masjids has moved to a new domain.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NewDomainPage() {
  const newDomain = "https://masjidly.com";
  const host = newDomain.replace("https://", "");

  return (
    <ContentPage title="New Domain" backHref="/" backLabel="Back to Masjidly">
      <p>Sheffield Masjids has moved to a more permanent home.</p>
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
