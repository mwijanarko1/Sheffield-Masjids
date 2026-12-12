"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./pages.module.css";

type Heading = { id: string; text: string };

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/**
 * The article's `h2`s, listed beside it. Read from the page because a body can be
 * either stored HTML or React nodes.
 */
export default function ArticleContents() {
  const ref = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const nodes = Array.from(ref.current?.parentElement?.querySelectorAll<HTMLElement>("article h2") ?? []);
    const ids = new Set<string>();
    const found = nodes.map((node, index) => {
      const text = node.textContent?.trim() ?? "";
      node.id ||= slugify(text) || `section-${index + 1}`;
      // A body can repeat a heading, or have its own "Sources" above ours.
      while (ids.has(node.id)) node.id += `-${index + 1}`;
      ids.add(node.id);
      return { id: node.id, text };
    });
    setHeadings(found);

    // The ids did not exist when the browser first looked for the one in the address.
    const linked = nodes.find((node) => `#${encodeURIComponent(node.id)}` === window.location.hash);
    linked?.scrollIntoView();

    const track = () => {
      const passed = nodes.filter((node) => node.getBoundingClientRect().top <= 140).length;
      setCurrent(Math.max(0, passed - 1));
    };
    track();
    // The page scrolls inside the root layout's wrapper, not the window, so listen on the way down.
    document.addEventListener("scroll", track, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", track, { capture: true });
  }, []);

  return (
    <div ref={ref} className={styles.contents}>
      {headings.length > 1 ? (
        <nav aria-label="Contents">
          <ol>
            {headings.map((heading, index) => (
              <li key={heading.id}>
                <a href={`#${heading.id}`} aria-current={index === current ? "location" : undefined}>
                  {heading.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </div>
  );
}
