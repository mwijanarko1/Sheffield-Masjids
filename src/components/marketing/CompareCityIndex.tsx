"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./pages.module.css";

export type CompareCountry = { name: string; cities: { href: string; name: string; mosques: number }[] };

const ALL = "all";

/** Compare cities under their country, with a chip bar that narrows to one. Every link is in the server HTML. */
export default function CompareCityIndex({ countries }: { countries: CompareCountry[] }) {
  const [selected, setSelected] = useState(ALL);
  const chips = [
    { name: ALL, label: "All", count: countries.reduce((sum, country) => sum + country.cities.length, 0) },
    ...countries.map((country) => ({ name: country.name, label: country.name, count: country.cities.length })),
  ];

  return (
    <>
      <div className={styles.section}>
        <div className={styles.chips} role="group" aria-label="Filter by country">
          {chips.map((chip) => (
            <button
              key={chip.name}
              type="button"
              className={`liquid-glass ${styles.chip}`}
              aria-pressed={selected === chip.name}
              onClick={() => setSelected(chip.name)}
            >
              {chip.label} <span className={styles.chipCount}>{chip.count}</span>
            </button>
          ))}
        </div>
      </div>
      {countries.map((country) => (
        <section key={country.name} className={styles.split} hidden={selected !== ALL && selected !== country.name}>
          <h2>{country.name}</h2>
          <ul className={styles.names}>
            {country.cities.map((city) => (
              <li key={city.href}>
                <Link href={city.href} prefetch={false}>
                  <span>
                    {city.name}
                    <span className="sr-only"> iqamah and Jumu&apos;ah prayer times</span>
                  </span>
                  <span>
                    {city.mosques}
                    <span className="sr-only"> mosques</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
