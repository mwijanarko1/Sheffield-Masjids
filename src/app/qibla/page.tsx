import type { Metadata } from "next";
import Link from "next/link";
import { SkyPage } from "@/components/marketing/PageShells";
import styles from "@/components/marketing/pages.module.css";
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
    <SkyPage>
      <QiblaFinder />
      <section data-sky="dhuhr" className={styles.split}>
        <h2>Qibla direction by city</h2>
        <p>
          Bearings are measured clockwise from true north. A phone compass may show magnetic north, so check its
          setting before you line up.
        </p>
        <ul className={styles.rows}>
          {cities.map((city) => (
            <li key={city.href}>
              <p className={styles.rowName}>
                <Link href={city.href} prefetch={false}>
                  {city.name}
                  <span className="sr-only"> prayer times</span>
                </Link>
              </p>
              <span className={styles.figure}>
                {Math.round(city.bearing)}° {compassPoint(city.bearing)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </SkyPage>
  );
}
