"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { SkyLayers, skyTone, type SkyName } from "./skies";
import styles from "./story.module.css";

const SetSkyContext = createContext<(sky: SkyName) => void>(() => {});

export const useSetSky = () => useContext(SetSkyContext);

/**
 * One sky behind the whole page. The section crossing the middle of the screen
 * (`data-sky`) picks it, and the text colour follows, so sections have no edges.
 */
export default function SkyStage({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [sky, setSky] = useState<SkyName>("fajr");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setSky((entry.target as HTMLElement).dataset.sky as SkyName);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    rootRef.current?.querySelectorAll("[data-sky]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <SetSkyContext.Provider value={setSky}>
      <div ref={rootRef} className={styles.stage} data-stage data-tone={skyTone(sky)}>
        <SkyLayers sky={sky} className={styles.backdrop} />
        {children}
      </div>
    </SetSkyContext.Provider>
  );
}
