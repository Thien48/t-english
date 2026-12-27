"use client";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/messages";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import type { FeedbackCorrection } from "./feedback-contract";
import styles from "./writing-feedback.module.css";

export function CorrectionCard({ correction, number, locale, stale, onApply, onDismiss, onLookUp, active, focusSerial }: {
  correction: FeedbackCorrection; number: number; locale: Locale; stale: boolean; active: boolean; focusSerial: number;
  onApply: (id: string) => void; onDismiss: (id: string) => void; onLookUp?: (word: string) => void;
}) {
  const copy = writingFeedbackCopy[locale];
  const [shown, setShown] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (active) heading.current?.focus(); }, [active, focusSerial]);
  return <article className={styles.correction} data-active={active || undefined}>
    <h4 ref={heading} tabIndex={-1}>{number}. {copy.category[correction.category]}</h4>
    <p><strong>{copy.original}:</strong> <span lang="en" className={styles.wrong}>{correction.quote}</span></p>
    {!shown ? <button type="button" className={styles.secondary} onClick={() => setShown(true)}>{copy.showFix}</button> : <>
      <p><strong>{copy.corrected}:</strong> <span lang="en">{correction.corrected}</span></p>
      <p><strong>{copy.explanation}:</strong> {correction.explanation}</p>
      {correction.category === "word_choice" && onLookUp && <div className={styles.actions}>
        {[correction.quote, correction.corrected].filter((word, index, values) => !/\s/.test(word.trim()) && values.indexOf(word) === index).map(word =>
          <button key={word} type="button" className={styles.secondary} onClick={() => onLookUp(word)}>{copy.lookUp(word)}</button>)}</div>}
      <div className={styles.actions}>
        {correction.start !== null && correction.end !== null && <button type="button" className={styles.primary} disabled={stale} onClick={() => onApply(correction.id)}>{copy.apply}</button>}
        <button type="button" className={styles.secondary} onClick={() => onDismiss(correction.id)}>{copy.dismiss}</button>
      </div>
    </>}
  </article>;
}
