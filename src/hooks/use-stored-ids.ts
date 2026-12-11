import { useCallback, useEffect, useState } from "react";

/** A list of ids kept in localStorage. `null` until it has been read. */
export function useStoredIds(key: string) {
  const [ids, setIds] = useState<string[] | null>(null);

  useEffect(() => {
    let stored: unknown = [];
    try {
      stored = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    } catch {
      // Blocked or corrupt storage reads as empty.
    }
    setIds(Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : []);
  }, [key]);

  const save = useCallback(
    (next: string[]) => {
      setIds(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // The list still works for this visit.
      }
    },
    [key],
  );

  return [ids, save] as const;
}
