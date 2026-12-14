import Link from "next/link";
import { ContentPage } from "@/components/marketing/PageShells";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";

export default function NotFoundPage() {
  return (
    <ContentPage title="Page not found" backHref="/" backLabel="Back to Masjidly">
      <p>
        This Sheffield Masjids page does not exist. Return to today&apos;s prayer times or browse the available mosque timetables.
      </p>
      <nav aria-label="Helpful links">
        <Link href={MASJIDLY_WEB_APP_URL}>Today&apos;s prayer times</Link>
        <Link href={`${MASJIDLY_WEB_APP_URL}/timetable`}>Mosque timetables</Link>
        <Link href="/sitemap.xml">Sitemap</Link>
      </nav>
    </ContentPage>
  );
}
