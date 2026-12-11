"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { LiquidGlass } from "@ybouane/liquidglass";
import styles from "./marketing.module.css";

/** Tuned against the Fajr sky. Per-element shape lives in each element's data-config. */
const GLASS_DEFAULTS = {
  floating: false,
  blurAmount: 0.08,
  refraction: 0.72,
  chromAberration: 0.06,
  edgeHighlight: 0.14,
  specular: 0,
  fresnel: 0.9,
  shadowOpacity: 0.22,
  shadowSpread: 10,
  shadowOffsetY: 4,
};

/**
 * WebGL refraction for the homepage store links
 * (docs/nimbo-reference/DESIGN.md, "Elevation & Depth"). The library samples this
 * element's children, so the sky is a child and every `data-glass` target is a
 * direct child. CSS glass renders first and stays if WebGL is unavailable.
 */
export default function LiquidHero({ children, className = "" }: { children: ReactNode; className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const sky = skyRef.current;
    if (!root || !sky) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>(":scope > [data-glass]"));
    // Nothing to refract on this header.
    if (!targets.length) return;
    let instance: LiquidGlass | undefined;
    let cancelled = false;

    async function start(rootElement: HTMLElement, skyImage: HTMLImageElement) {
      await Promise.all([document.fonts.ready, skyImage.decode()]);
      const { LiquidGlass } = await import("@ybouane/liquidglass");
      if (cancelled) return;
      const created = await LiquidGlass.init({
        root: rootElement,
        glassElements: targets,
        defaults: GLASS_DEFAULTS,
      });
      if (cancelled) {
        created.destroy();
        return;
      }
      instance = created;
      // The library disables text selection on the whole root; only dragging needs that.
      rootElement.style.removeProperty("user-select");
      rootElement.style.removeProperty("-webkit-user-select");
      targets.forEach((el) => el.setAttribute("data-liquid", ""));
    }

    start(root, sky).catch((error: unknown) => {
      console.warn("Liquid glass unavailable, keeping CSS glass.", error);
    });

    return () => {
      cancelled = true;
      targets.forEach((el) => el.removeAttribute("data-liquid"));
      instance?.destroy();
    };
  }, []);

  return (
    <div ref={rootRef} className={`${styles.glassRoot} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the shader draws this element directly */}
      <img ref={skyRef} src="/masjidly/sky-fajr.webp" alt="" aria-hidden className={styles.glassSky} />
      {children}
    </div>
  );
}
