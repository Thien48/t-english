"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";

/**
 * Phone lesson tabs share one page scroll. Remember the scroll offset of the tab being left and restore the
 * offset of the tab being opened (instantly, so reduced-motion users never see a smooth jump). A tab opened
 * for the first time starts at `fallback`, usually the lesson heading.
 */
export function useTabScroll<T extends string>(tab: T, fallback: RefObject<HTMLElement | null>) {
  const positions = useRef<Partial<Record<T, number>>>({});
  const pending = useRef(false);
  const remember = useCallback(() => {
    positions.current[tab] = window.scrollY;
    pending.current = true;
  }, [tab]);
  useLayoutEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    const top = positions.current[tab];
    if (top === undefined) fallback.current?.scrollIntoView({ block: "start" });
    else document.scrollingElement?.scrollTo?.({ top, behavior: "instant" });
  }, [tab, fallback]);
  return remember;
}
