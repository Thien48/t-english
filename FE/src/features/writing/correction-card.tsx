"use client";
import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import type { Locale } from "@/i18n/messages";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import type { FeedbackCorrection } from "./feedback-contract";
import styles from "./writing-feedback.module.css";

export function CorrectionCard({ correction, number, locale, stale, onApply, onDismiss, onLookUp, active, focusSerial, shown, onReveal }: {
  correction: FeedbackCorrection; number: number; locale: Locale; stale: boolean; active: boolean; focusSerial: number;
  shown: boolean; onReveal: () => void;
  onApply: (id: string) => void; onDismiss: (id: string) => void; onLookUp?: (word: string) => void;
}) {
  const copy = writingFeedbackCopy[locale];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (active && focusSerial > 0) heading.current?.focus(); }, [active, focusSerial]);
  return <article className={styles.correction} data-active={active || undefined}>
    <div className={styles.correctionHeading}><h4 ref={heading} tabIndex={-1} aria-label={`${number}. ${copy.category[correction.category]}`}>{number}.</h4>
      <span className={styles.category}>{copy.category[correction.category]}</span></div>
    {!shown ? <><p lang="en" className={styles.quote}>{correction.quote}</p><button type="button" className={styles.secondary} onClick={onReveal}>{copy.showFix}</button></> : <>
      <div className={styles.comparison}>
        <p><X aria-hidden="true" size={18} /><span><span className={styles.comparisonLabel}>{copy.original}</span><span lang="en" className={styles.wrong}>{correction.quote}</span></span></p>
        <p><Check aria-hidden="true" size={18} /><span><span className={styles.comparisonLabel}>{copy.corrected}</span><strong lang="en">{correction.corrected}</strong></span></p>
      </div>
      <p className={styles.reason}><strong>{copy.explanation}:</strong> {correction.explanation}</p>
      {correction.category === "word_choice" && onLookUp && <div className={styles.actions}>
        {[correction.quote, correction.corrected].filter((word, index, values) => !/\s/.test(word.trim()) && values.indexOf(word) === index).map(word =>
          <button key={word} type="button" className={styles.secondary} onClick={() => onLookUp(word)}>{copy.lookUp(word)}</button>)}</div>}
      <div className={styles.actions}>
        {correction.start !== null && correction.end !== null && <button type="button" className={styles.primary} disabled={stale} onClick={() => onApply(correction.id)}>{copy.apply}</button>}
        <button type="button" className={styles.quiet} onClick={() => onDismiss(correction.id)}>{copy.dismiss}</button>
      </div>
    </>}
  </article>;
}
