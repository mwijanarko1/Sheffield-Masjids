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
 * All six gradients stacked, with one visible. Gradients cannot transition, so the
 * crossfade is on opacity, as in the app.
 */
export function SkyLayers({ sky, className }: { sky: SkyName; className?: string }) {
  return (
    <div className={`${styles.layers} ${className ?? ""}`} aria-hidden>
      {SKY_ORDER.map((name) => (
        <div
          key={name}
          data-on={name === sky ? "" : undefined}
          style={{ background: MASJIDLY_MODERN_SKIES[name].sky }}
        />
      ))}
    </div>
  );
}
