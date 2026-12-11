"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { SkyLayers, skyTone, type SkyName } from "./skies";
import styles from "./story.module.css";

const SetSkyContext = createContext<(sky: SkyName) => void>(() => {});

export const useSetSky = () => useContext(SetSkyContext);

/**
 * One sky behind the whole page. The section (`data-sky`) crossing a line down
 * the screen (`line`, percent from the top) picks it, and the text colour follows,
 * so sections have no edges.
 */
export default function SkyStage({
  children,
  initial = "fajr",
  line = 50,
}: {
  children: ReactNode;
  initial?: SkyName;
  line?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [sky, setSky] = useState<SkyName>(initial);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setSky((entry.target as HTMLElement).dataset.sky as SkyName);
        }
      },
      { rootMargin: `-${line}% 0px -${100 - line}% 0px` },
    );
    rootRef.current?.querySelectorAll("[data-sky]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [line]);

  return (
    <SetSkyContext.Provider value={setSky}>
      <div ref={rootRef} className={styles.stage} data-stage data-tone={skyTone(sky)}>
        <SkyLayers sky={sky} className={styles.backdrop} />
        {children}
      </div>
    </SetSkyContext.Provider>
  );
}
