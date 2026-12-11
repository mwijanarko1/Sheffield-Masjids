import type { CSSProperties } from "react";
import { MASJIDLY_MODERN_SKIES } from "@/lib/masjidly-theme";
import styles from "./story.module.css";

/** The six prayer skies, in the order of the day (the app's F S D A M I). */
export const SKY_NAMES = {
  fajr: "Fajr",
  sunrise: "Sunrise",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

export type SkyName = keyof typeof SKY_NAMES;

export const SKY_ORDER = Object.keys(SKY_NAMES) as SkyName[];

export const skyTone = (sky: SkyName) => (MASJIDLY_MODERN_SKIES[sky].lightForeground ? "night" : "day");

/**
 * One always-opaque gradient whose two colours transition to the chosen sky, so a
 * change part way through a fade carries on from the current colours.
 */
export function SkyLayers({ sky, className }: { sky: SkyName; className?: string }) {
  const [from, to] = MASJIDLY_MODERN_SKIES[sky].sky.match(/#[0-9a-f]{6}/gi) ?? [];
  return (
    <div
      className={`${styles.layers} ${className ?? ""}`}
      style={{ "--sky-from": from, "--sky-to": to } as CSSProperties}
      aria-hidden
    />
  );
}
