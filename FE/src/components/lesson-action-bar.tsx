"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./lesson-action-bar.module.css";

const BAR = "[data-lesson-action-bar]";

/** Publish the tallest visible fixed action bar so page padding and focus scrolling clear it. */
function syncActionBarHeight(main: HTMLElement) {
  let height = 0;
  for (const bar of main.querySelectorAll<HTMLElement>(BAR)) {
    if (bar.dataset.contained !== undefined || !bar.getClientRects().length) continue;
    if (getComputedStyle(bar).position !== "fixed") continue;
    height = Math.max(height, bar.getBoundingClientRect().height);
  }
  main.style.setProperty("--lesson-action-bar-height", `${height}px`);
}

/**
 * Primary lesson actions. On phones (≤760px) the bar is fixed in the thumb zone above the safe area;
 * elsewhere it stays inline below the task. `contained` keeps it sticky inside a scrolling dialog instead.
 * Mark the main action with data-action="primary" so it takes the remaining width.
 */
export function LessonActionBar({ children, label, contained = false, className }: { children: ReactNode; label: string; contained?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = ref.current;
    const main = bar?.closest<HTMLElement>(".learning-main");
    if (!bar || !main || contained) return;
    const sync = () => syncActionBarHeight(main);
    sync();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(sync);
    observer?.observe(bar);
    const media = window.matchMedia?.("(max-width: 760px)");
    media?.addEventListener?.("change", sync);
    return () => {
      observer?.disconnect();
      media?.removeEventListener?.("change", sync);
      // Run after this bar leaves the DOM so a remaining bar (if any) is measured instead.
      queueMicrotask(() => main.isConnected ? syncActionBarHeight(main) : undefined);
    };
  }, [contained]);
  return <div ref={ref} role="group" aria-label={label} data-lesson-action-bar="" data-contained={contained ? "" : undefined}
    className={`${styles.bar} ${contained ? styles.contained : ""} ${className ?? ""}`}>{children}</div>;
}
