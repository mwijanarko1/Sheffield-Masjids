"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import styles from "./pages.module.css";
import { useUrlParam } from "@/lib/use-url-param";

export type IndexRow = { slug: string; title: string; description: string; imageSrc?: string };
export type IndexGroup = { id: string; title: string; rows: IndexRow[] };

const ALL = "all";

/** An article index split into topic sections, with a topic chip bar and a search over titles and summaries. */
export default function ArticleIndex({ basePath, groups }: { basePath: string; groups: IndexGroup[] }) {
  const [topicParam, setTopic] = useUrlParam("topic");
  const [queryParam, setQuery] = useUrlParam("q", "replace");
  const topic = groups.some((group) => group.id === topicParam) ? topicParam : ALL;
  const query = queryParam ?? "";
  const total = groups.reduce((sum, group) => sum + group.rows.length, 0);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  const visible = groups
    .filter((group) => topic === ALL || group.id === topic)
    .map((group) => ({
      ...group,
      rows: group.rows.filter((row) => {
        const text = `${row.title} ${row.description}`.toLowerCase();
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter((group) => group.rows.length > 0);
  const shown = visible.reduce((sum, group) => sum + group.rows.length, 0);

  return (
    <>
      <search>
        <div className={styles.filterRow}>
          <label className={`liquid-glass no-hover ${styles.filter}`}>
            <Search size={20} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search articles"
              placeholder="Search articles"
              autoComplete="off"
            />
          </label>
        </div>
        <div className={styles.chips} role="group" aria-label="Filter by topic">
          {[{ id: ALL, title: "All", count: total }, ...groups.map((g) => ({ id: g.id, title: g.title, count: g.rows.length }))].map(
            (chip) => (
              <button
                key={chip.id}
                type="button"
                className={`liquid-glass ${styles.chip}`}
                aria-pressed={topic === chip.id}
                onClick={() => setTopic(chip.id === ALL ? null : chip.id)}
              >
                {chip.title} <span className={styles.chipCount}>{chip.count}</span>
              </button>
            ),
          )}
        </div>
      </search>
      <p role="status" className={styles.noMatch}>
        {shown === 0 ? `No articles match “${query.trim()}”.` : null}
      </p>
      {visible.map((group) => (
        <section key={group.id} aria-labelledby={`topic-${group.id}`} className={styles.topic}>
          <h2 id={`topic-${group.id}`}>{group.title}</h2>
          <ul className={styles.rows}>
            {group.rows.map((row) => (
              <li key={row.slug} className={row.imageSrc ? styles.withThumb : undefined}>
                {row.imageSrc ? (
                  <img className={styles.thumb} src={row.imageSrc} alt="" width={160} height={90} loading="lazy" />
                ) : null}
                <p className={styles.rowName}>
                  <Link href={`${basePath}/${row.slug}`} prefetch={false}>
                    {row.title}
                    <small>{row.description}</small>
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
