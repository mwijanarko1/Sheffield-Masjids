import type { Metadata } from "next";
import Link from "next/link";
import MarketingShell from "@/components/marketing/MarketingShell";
import { PageHead } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/marketing.module.css";
import { getMosqueCities } from "@/lib/mosque-cities";
import { getMosques } from "@/lib/mosques";
import { compassPoint, qiblaBearing } from "@/lib/qibla";
import QiblaFinder from "./QiblaFinder";

const title = "Qibla Finder: Direction to the Kaaba";
const description =
  "Find the qibla direction from your location, in degrees from true north. See qibla bearings for Sheffield, London, Birmingham and other cities.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/qibla" },
  openGraph: { title, description, url: "/qibla", type: "website" },
};

export const revalidate = 3600;

export default async function QiblaPage() {
  const cities = getMosqueCities(await getMosques())
    .sort((a, b) => b.mosques.length - a.mosques.length)
    .slice(0, 16)
    .map((city) => ({
      ...city,
      bearing: qiblaBearing(city.mosques[0].lat, city.mosques[0].lng),
    }));

  return (
    <MarketingShell header={false}>
      <PageHead title="Qibla finder" />
      <div className={styles.pageBody}>
        <QiblaFinder />
        <section style={{ marginTop: 40 }}>
          <h2>Qibla direction by city</h2>
          <p>
            Bearings are measured clockwise from true north. A phone compass may show magnetic north, so check its
            setting before you line up.
          </p>
          <ul className={styles.linkList}>
            {cities.map((city) => (
              <li key={city.href}>
                <Link href={city.href} prefetch={false}>
                  {city.name} prayer times
                </Link>
                <span>
                  {Math.round(city.bearing)}° ({compassPoint(city.bearing)})
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </MarketingShell>
  );
}
