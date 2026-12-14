import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DateStepper from "@/components/compare/DateStepper";
import IqamahTable from "@/components/compare/IqamahTable";
import marketing from "@/components/marketing/marketing.module.css";
import { PageHead, SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
import { PublishedTime } from "@/components/TimeDisplay";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getPublishedDays } from "@/lib/city-day-times";
import { getCompareCities } from "@/lib/mosque-cities";
import { getMosques } from "@/lib/mosques";
import { splitIqamahTimes } from "@/lib/prayer-extras";
import { dateWithin, formatDay, fridayFrom, localTimeNote, todayKey } from "@/lib/published-date";
import coverage from "../../../../../public/data/timetable-coverage.json";

interface ComparePageProps {
  params: Promise<{ country: string; city: string }>;
  searchParams: Promise<{ date?: string | string[] }>;
}

// Both tables print dates, so the page must not come from an earlier day's build.
export const dynamic = "force-dynamic";

async function getCity(params: ComparePageProps["params"]) {
  const { country, city } = await params;
  const match = getCompareCities(await getMosques()).find((item) => item.href === `/compare/${country}/${city}`);
  if (!match) return undefined;
  const countryCode = country.toUpperCase();
  // A bare city name is ambiguous abroad: Nottingham and Cambridge exist twice.
  const place = countryCode === "GB" ? match.name : `${match.name}, ${match.countryName}`;
  return { ...match, countryCode, place };
}

export async function generateMetadata({ params }: ComparePageProps): Promise<Metadata> {
  const city = await getCity(params);
  if (!city) return { title: "City Not Found", robots: { index: false, follow: false } };
  const title = `Compare Prayer Times in ${city.place}: Iqamah and Jummah`;
  const description = `Compare today's iqamah times and Jumu'ah prayer times at ${city.mosques.length} mosques in ${city.place}, from each mosque's published timetable.`;
  return {
    title,
    description,
    alternates: { canonical: city.href },
    openGraph: { title, description, url: city.href, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CompareCityPage({ params, searchParams }: ComparePageProps) {
  const city = await getCity(params);
  if (!city) notFound();

  const { timezone } = city.mosques[0];
  const today = todayKey(timezone);
  const friday = fridayFrom(today);
  // The published years, stretched to include today if the next year is not listed yet.
  const first = `${Math.min(...coverage.years)}-01-01`;
  const last = `${Math.max(...coverage.years)}-12-31`;
  const min = today < first ? today : first;
  const max = today > last ? today : last;
  const shown = dateWithin((await searchParams).date, min, max, today);
  const [shownDays, fridayDays] = await getPublishedDays(
    city.mosques.map((mosque) => mosque.slug),
    [shown, friday],
  );
  // Earliest first, which is what someone choosing a sitting wants. Unpublished last.
  const order = ([time]: string[]) => (time && /^\d/.test(time) ? time.padStart(5, "0") : "99:99");
  const jumuah = city.mosques
    .map((mosque) => ({ mosque, times: splitIqamahTimes(fridayDays.get(mosque.slug)?.jumuah) }))
    .sort((a, b) => order(a.times).localeCompare(order(b.times)) || a.mosque.name.localeCompare(b.mosque.name));

  return (
    <SkyPage>
      <PageHead
        title={`Compare Prayer Times in ${city.place}`}
        backHref="/compare"
        backLabel="All cities"
        compact
        below={
          <p className={styles.lead}>
            Iqamah and Jumu&apos;ah prayer times at {city.mosques.length} mosques, as each mosque publishes them.
          </p>
        }
      />
      <div data-sky="isha" className={marketing.nightBody}>
        <IqamahTable
          heading={shown === today ? "Iqamah times today" : "Iqamah times"}
          mosques={city.mosques}
          date={shown}
          days={shownDays}
          timeNote={localTimeNote(timezone, city.name, shown)}
          controls={<DateStepper path={city.href} date={shown} today={today} min={min} max={max} />}
        />
        <section aria-labelledby="jumuah-times" className="mt-10">
          <h2 id="jumuah-times" className="font-heading text-2xl font-bold sm:text-3xl">
            Jummah prayer times
          </h2>
          <p className="mt-1 text-sm opacity-75">
            <time dateTime={friday}>{formatDay(friday)}</time>. {localTimeNote(timezone, city.name, friday)}{" "}
            Khutbah start times are not listed separately, so check with the mosque.
          </p>
          <Table className="mt-3 text-sm tabular-nums">
            <TableHeader>
              <TableRow className="border-current/20 hover:bg-transparent">
                <TableHead className="h-8 px-1 text-current">Mosque</TableHead>
                <TableHead className="h-8 px-1 text-right text-current">Jumu&apos;ah</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jumuah.map(({ mosque, times }) => (
                <TableRow key={mosque.id} className="border-current/10 hover:bg-transparent">
                  <TableHead scope="row" className="px-1 py-2 whitespace-normal text-current">
                    <Link href={`/mosques/${mosque.slug}`} prefetch={false} className="font-semibold">
                      {mosque.name}
                    </Link>
                  </TableHead>
                  <TableCell className="px-1 py-2 text-right">
                    <div className="flex flex-wrap justify-end gap-x-3 font-bold">
                      {(times.length ? times : [""]).map((time) => (
                        <PublishedTime key={time} time={time} />
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
        <p className="mt-6 text-sm">
          <Link href={city.cityHref} className="underline">
            All mosques in {city.name}
          </Link>
        </p>
      </div>
    </SkyPage>
  );
}
