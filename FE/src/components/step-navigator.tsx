"use client";

import { Check } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import styles from "./step-navigator.module.css";

/**
 * One-item-per-step state. `go` clamps the index and, after a user-initiated move, focuses the element
 * registered with `focusRef` so screen readers announce the new question.
 */
export function useStep(count: number) {
  const [index, setIndex] = useState(0);
  const focusRef = useRef<HTMLElement | null>(null);
  const moved = useRef(false);
  const go = useCallback((next: number) => {
    moved.current = true;
    setIndex(Math.max(0, Math.min(count - 1, next)));
  }, [count]);
  const reset = useCallback(() => { moved.current = false; setIndex(0); }, []);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    focusRef.current?.focus();
  }, [index]);
  return { index, go, reset, focusRef, first: index === 0, last: index === count - 1 };
}

type Props = {
  count: number;
  current: number;
  answered: readonly boolean[];
  onSelect: (index: number) => void;
  /** Visible question number of the first item (for example 6 when gaps follow five choice questions). */
  firstNumber?: number;
};

/** Step status plus a keyboard-accessible question grid; answered state uses an icon and text, not color alone. */
export function StepNavigator({ count, current, answered, onSelect, firstNumber = 1 }: Props) {
  const { locale } = useLocale();
  const s = lessonStepsCopy[locale];
  const done = answered.filter(Boolean).length;
  return <nav className={styles.nav} aria-label={s.navigator}>
    {/* Sets numbered after another set (gaps 6–10) show the real question number plus the position in this set. */}
    <p className={styles.status} aria-live="polite"><strong>{firstNumber === 1 ? s.step(current + 1, count) : `${s.question(firstNumber + current)} (${current + 1}/${count})`}</strong><span>{s.answeredCount(done, count)}</span></p>
    <ol className={styles.list}>{Array.from({ length: count }, (_, index) => <li key={index}>
      <button type="button" aria-current={index === current ? "step" : undefined} data-answered={answered[index] ? "" : undefined}
        aria-label={`${s.question(firstNumber + index)}${answered[index] ? `, ${s.answered}` : ""}`} onClick={() => onSelect(index)}>
        {firstNumber + index}{answered[index] && <Check aria-hidden="true" />}
      </button>
    </li>)}</ol>
  </nav>;
}
