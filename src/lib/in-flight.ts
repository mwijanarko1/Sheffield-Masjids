import { cache } from "react";

/**
 * Pending reads that concurrent callers can share. A Worker request that is killed never settles its
 * promises, and another request awaiting one fails, so the server shares them within one request only.
 */
export function inFlightReads<T>(): () => Map<string, Promise<T>> {
  if (typeof window !== "undefined") {
    const shared = new Map<string, Promise<T>>();
    return () => shared;
  }
  return cache(() => new Map<string, Promise<T>>());
}
