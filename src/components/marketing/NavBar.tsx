"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { attachLens } from "./liquid-lens";
import styles from "./marketing.module.css";

/** Time to cross the gap between a button and its menu before the menu closes. */
const CLOSE_DELAY = 80;

/** With a mouse, the menus open on hover too. Touch and keyboard still press the button. */
function attachHoverMenus(bar: HTMLElement) {
  let timer: number | undefined;
  const listeners = new AbortController();
  const { signal } = listeners;

  for (const button of bar.querySelectorAll<HTMLButtonElement>("button[popovertarget]")) {
    const menu = document.getElementById(button.getAttribute("popovertarget") ?? "");
    if (!menu) continue;
    let hovered = false;

    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(timer);
      hovered = true;
      menu.togglePopover(true);
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        hovered = false;
        menu.togglePopover(false);
      }, CLOSE_DELAY);
    };

    for (const element of [button, menu]) {
      element.addEventListener("pointerenter", enter, { signal });
      element.addEventListener("pointerleave", leave, { signal });
    }
    // A mouse click would shut the menu that hover just opened. A key press has a detail of 0.
    button.addEventListener(
      "click",
      (event) => {
        if (event.detail > 0 && hovered && menu.matches(":popover-open")) event.preventDefault();
      },
      { signal },
    );
  }

  return () => {
    window.clearTimeout(timer);
    listeners.abort();
  };
}

/** Marks the header `data-scrolled`, which turns it into a glass capsule. */
export default function NavBar({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const removeLens = attachLens(bar);
    const removeHoverMenus = attachHoverMenus(bar);
    // The page scrolls inside #main-content, so listen in the capture phase.
    const scroller = document.getElementById("main-content");
    const update = () => bar.toggleAttribute("data-scrolled", (scroller?.scrollTop ?? 0) > 24);
    document.addEventListener("scroll", update, { capture: true, passive: true });
    update();
    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      removeLens();
      removeHoverMenus();
    };
  }, []);

  return (
    <div ref={ref} className={styles.navBar}>
      {children}
    </div>
  );
}
