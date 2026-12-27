"use client";

import { useCallback, useSyncExternalStore } from "react";

const CHANGE = "masjidly:url-param";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

/**
 * One query parameter as state, so a filtered view can be shared, reloaded and
 * reached with Back. The server renders without it, which keeps every link in
 * the page HTML. Use "replace" for typing: the first letter adds one history
 * entry and the rest overwrite it, so Back returns to the view before typing.
 */
export function useUrlParam(key: string, mode: "push" | "replace" = "push", hash?: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(key),
    () => null,
  );
  const setValue = useCallback(
    (next: string | null) => {
      const url = new URL(window.location.href);
      // Compared before writing: rewriting re-encodes the query, which looks like a change.
      if (url.searchParams.get(key) === (next || null) && (!hash || url.hash === `#${hash}`)) return;
      if (next) url.searchParams.set(key, next);
      else url.searchParams.delete(key);
      if (hash) url.hash = hash;
      if (mode === "push") {
        window.history.pushState(null, "", url);
      } else {
        // The entry this field typed into is marked, so it is only added once.
        const mark = { typedParam: key };
        if (window.history.state?.typedParam === key) window.history.replaceState(mark, "", url);
        else window.history.pushState(mark, "", url);
      }
      window.dispatchEvent(new Event(CHANGE));
    },
    [key, mode, hash],
  );
  return [value, setValue] as const;
}
