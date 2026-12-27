"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import RequestMosqueButton from "./RequestMosqueButton";
import styles from "./pages.module.css";
import { useUrlParam } from "@/lib/use-url-param";

type Props = {
  cityName: string;
  mosques: { slug: string; name: string; address: string; kind?: "mosque" | "city" }[];
};

/** A city's mosques (or its city calendar), filtered as you type by name or address. */
export default function CityMosques({ cityName, mosques }: Props) {
  const [param, setQuery] = useUrlParam("q", "replace");
  const query = param ?? "";
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = mosques.filter((mosque) => {
    const text = `${mosque.name} ${mosque.address}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <div data-sky="sunrise" className={styles.section}>
      <search>
        <div className={styles.filterRow}>
          <label className={`liquid-glass no-hover ${styles.filter}`}>
            <Search size={20} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={`Search mosques and city prayer times in ${cityName}`}
              placeholder="Mosque name, street or postcode"
              autoComplete="off"
            />
          </label>
          <RequestMosqueButton
            cityName={cityName}
            className={`liquid-glass ${styles.button} ${styles.requestButton}`}
          />
        </div>
      </search>
      <p role="status" className={styles.noMatch}>
        {matches.length === 0 ? `No mosques or city prayer times in ${cityName} match “${query.trim()}”.` : null}
      </p>
      <ul className={styles.rows}>
        {matches.map((mosque) => (
          <li key={mosque.slug}>
            <div>
              <h2 className={styles.rowName}>
                <Link href={`/mosques/${mosque.slug}`} prefetch={false}>{mosque.name}</Link>
              </h2>
              {mosque.kind === "city" ? (
                <p className={styles.rowDetail}>City prayer times</p>
              ) : (
                <p className={styles.rowDetail}>{mosque.address}</p>
              )}
            </div>
            <Link href={`/mosques/${mosque.slug}#timetable`} prefetch={false} className={styles.rowAction}>
              Monthly timetable<span className="sr-only"> for {mosque.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
