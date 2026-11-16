"use client";
import { useCallback, useSyncExternalStore } from "react";

/** Live media-query match; server render and environments without matchMedia report false. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback((change: () => void) => {
    if (typeof window === "undefined" || !window.matchMedia) return () => {};
    const media = window.matchMedia(query); media.addEventListener?.("change", change); return () => media.removeEventListener?.("change", change);
  }, [query]);
  return useSyncExternalStore(subscribe, () => Boolean(window.matchMedia?.(query).matches), () => false);
}
/** Phone layout switch for lesson pages (one section at a time). */
export function useCompactLayout() { return useMediaQuery("(max-width: 760px)"); }
