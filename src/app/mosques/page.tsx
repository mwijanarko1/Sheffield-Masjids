import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/PageShells";
import { getMosques } from "@/lib/mosques";
import { getMosqueCities } from "@/lib/mosque-cities";

export const dynamic = "force-dynamic";

const directoryMetadata: Metadata = {
  title: "Mosque Directory: Prayer Times by City",
  description: "Browse mosques by city and country. Find local mosque prayer times, adhan and iqamah schedules, monthly timetables and addresses.",
  alternates: { canonical: "/mosques" },
  openGraph: {
    title: "Mosque Directory: Prayer Times by City",
    description: "Find local mosques and their prayer timetables by city and country.",
    url: "/mosques",
  },
};

interface MosqueDirectoryProps {
  searchParams: Promise<{ q?: string | string[] }>;
}

async function readQuery(searchParams: MosqueDirectoryProps["searchParams"]) {
  const { q } = await searchParams;
  return typeof q === "string" ? q.trim().slice(0, 80) : "";
}

export async function generateMetadata({ searchParams }: MosqueDirectoryProps): Promise<Metadata> {
  return (await readQuery(searchParams))
    ? { ...directoryMetadata, robots: { index: false, follow: true } }
    : directoryMetadata;
}

export default async function MosqueDirectoryPage({ searchParams }: MosqueDirectoryProps) {
  const query = await readQuery(searchParams);
  const mosques = await getMosques();
  const cities = getMosqueCities(mosques);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = query
    ? mosques.filter((mosque) => {
        const text = `${mosque.name} ${mosque.cityName} ${mosque.address}`.toLowerCase();
        return words.every((word) => text.includes(word));
      })
    : [];
  return (
    <ContentPage title="Mosques and prayer times by city">
        <p>
          Browse {mosques.length} mosques across {cities.length} cities, including Sheffield.
          Choose a city, then a mosque to see its prayer times, iqamah schedule and address.
          Congregation times vary between mosques, so check the timetable for the mosque you plan to visit.
        </p>
        <form action="/mosques" method="get" role="search" className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            aria-label="Mosque name or city"
            placeholder="Mosque or city"
            className="min-h-11 w-full min-w-0 rounded-full bg-white px-4 text-neutral-900"
          />
          <button type="submit" className="liquid-glass min-h-11 shrink-0 rounded-full px-5 text-sm font-semibold">
            Search
          </button>
        </form>
        {query ? (
          <section>
            <h2>
              {matches.length} {matches.length === 1 ? "mosque matches" : "mosques match"} &ldquo;{query}&rdquo;
            </h2>
            {matches.length === 0 ? <p>Try a shorter name, or the city.</p> : null}
            <ul className="space-y-4">
              {matches.slice(0, 50).map((mosque) => (
                <li key={mosque.slug}>
                  <Link href={`/mosques/${mosque.slug}`} prefetch={false}>{mosque.name}</Link>
                  <p className="text-sm">{mosque.address}</p>
                </li>
              ))}
            </ul>
            {matches.length > 50 ? <p>Showing the first 50. Add a word to narrow the search.</p> : null}
            <Link href="/mosques">Show all cities</Link>
          </section>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {cities.map((city) => (
              <li key={city.href}>
                <Link href={city.href} prefetch={false}>{city.name} mosques and prayer times</Link>
                <p className="text-sm">{city.countryName} · {city.mosques.length} {city.mosques.length === 1 ? "mosque" : "mosques"}</p>
              </li>
            ))}
          </ul>
        )}
      </ContentPage>
  );
}
