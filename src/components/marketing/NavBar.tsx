"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { attachLens } from "./liquid-lens";
import styles from "./marketing.module.css";

/** Marks the header `data-scrolled`, which turns it into a glass capsule. */
export default function NavBar({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const removeLens = attachLens(bar);
    // The page scrolls inside #main-content, so listen in the capture phase.
    const scroller = document.getElementById("main-content");
    const update = () => bar.toggleAttribute("data-scrolled", (scroller?.scrollTop ?? 0) > 24);
    document.addEventListener("scroll", update, { capture: true, passive: true });
    update();
    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      removeLens();
    };
  }, []);

  return (
    <div ref={ref} className={styles.navBar}>
      {children}
    </div>
  );
}
