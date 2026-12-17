"use client";

import type { ReactNode } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { optionFeedbackCopy } from "@/i18n/option-feedback";
import { optionFeedback, type OptionFeedbackItem } from "@/lib/option-feedback";
import styles from "./option-feedback.module.css";

/**
 * Body of the answer feedback for a multiple-choice item ($option-feedback). Correct pick, or no note: the explanation only.
 * Wrong pick with a note: "why your answer is not right" + the note, then "why the correct answer is right" + the explanation.
 * `render` turns a stored value (string or localized object) into text; `lang` is the language of that text (omit to inherit).
 */
export function OptionFeedbackText<T>({ item, chosen, render, lang, className }: {
  item: OptionFeedbackItem<T> & { explanationBy?: "ai"; optionNotesBy?: "ai" }; chosen: number;
  render: (value: T) => ReactNode; lang?: string; className?: string;
}) {
  const { locale } = useLocale();
  const copy = optionFeedbackCopy[locale];
  const explanationSuffix = item.explanationBy === "ai" ? ` (${copy.aiWritten})` : undefined;
  const feedback = optionFeedback(item, chosen), { explanation } = feedback;
  // A localized note without the reader's language (Vietnamese is written first) is no note: never an empty heading.
  const note = feedback.note !== null && typeof feedback.note === "object" && "vi" in feedback.note && !(learningContentLocale(locale) in feedback.note) ? undefined : feedback.note;
  // AI-written text is labelled next to it ($option-feedback): the whole item, or this stored note.
  const byAi = item.optionNotesBy === "ai" || (note !== null && typeof note === "object" && "by" in note && note.by === "ai");
  const noteSuffix = byAi ? ` (${copy.aiWritten})` : undefined;
  const explanationText = explanation !== undefined ? <>{render(explanation)}{explanationSuffix}</> : null;
  if (note === undefined) return explanationText ? <p lang={lang} className={className}>{explanationText}</p> : null;
  return <>
    <div className={styles.part}>
      <p className={styles.label}>{copy.whyWrong}</p>
      <p lang={lang} className={`${styles.text} ${className ?? ""}`}>{render(note)}{noteSuffix}</p>
    </div>
    {explanationText && <div className={styles.part}>
      <p className={styles.label}>{copy.whyRight}</p>
      <p lang={lang} className={`${styles.text} ${className ?? ""}`}>{explanationText}</p>
    </div>}
  </>;
}
