import type { Metadata } from "next";
import CompareScreen from "@/components/compare/CompareScreen";
import IqamahTable from "@/components/compare/IqamahTable";
import { AppPage } from "@/components/marketing/PageShells";
import { getPublishedDays } from "@/lib/city-day-times";
import { isCityCalendar } from "@/lib/mosque-cities";
import { getMosques } from "@/lib/mosques";
import { localTimeNote, todayKey } from "@/lib/published-date";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/page-metadata";

const title = "Compare Mosque Prayer Times";
const description =
  "Compare published adhan and iqamah times side by side for mosques in the Masjidly directory.";

export const metadata: Metadata = pageMetadata(title, description, `${MASJIDLY_WEB_APP_URL}/compare`);

// The table prints today's date, so it must not come from an earlier day's build.
export const dynamic = "force-dynamic";

export default async function ComparePage() {
  const mosques = await getMosques();
  const sheffield = mosques.filter(
    (mosque) => mosque.citySlug === "sheffield" && mosque.countryCode === "GB" && !isCityCalendar(mosque),
  );
  const date = todayKey();
  const [days] = await getPublishedDays(
    sheffield.map((mosque) => mosque.slug),
    [date],
  );

  return (
    <AppPage>
      <CompareScreen mosques={mosques} />
      <IqamahTable
        heading="Sheffield iqamah times"
        mosques={sheffield}
        date={date}
        days={days}
        timeNote={localTimeNote("Europe/London", "Sheffield", date)}
        className="mx-auto w-full max-w-5xl px-4 pb-8 sm:px-6"
      />
    </AppPage>
  );
}
