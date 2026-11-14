"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./lesson-back-bar.module.css";

/** Shared sticky exit area for inline lessons; dialogs keep their own navigation. */
export function LessonBackBar({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = ref.current;
    const main = bar?.closest<HTMLElement>(".learning-main");
    if (!bar || !main) return;
    const measure = () => main.style.setProperty("--lesson-navigation-height", `${bar.getBoundingClientRect().height}px`);
    measure();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(bar);
    return () => { observer?.disconnect(); main.style.removeProperty("--lesson-navigation-height"); };
  }, []);
  return <div ref={ref} className={styles.bar} data-lesson-back-bar>{children}</div>;
}
