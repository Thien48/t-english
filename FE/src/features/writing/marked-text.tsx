import type { FeedbackCorrection } from "./feedback-contract";
import type { Locale } from "@/i18n/messages";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import styles from "./writing-feedback.module.css";

export function MarkedText({ text, corrections, locale, selectedId, onSelect }: {
  text: string; corrections: readonly FeedbackCorrection[]; locale: Locale; selectedId?: string; onSelect: (id: string) => void;
}) {
  const copy = writingFeedbackCopy[locale];
  let position = 0;
  const segments: React.ReactNode[] = [];
  corrections.forEach((item, index) => {
    if (item.start === null || item.end === null || item.start < position || item.end > text.length || text.slice(item.start, item.end) !== item.quote) return;
    segments.push(text.slice(position, item.start));
    segments.push(<span key={item.id} role="button" tabIndex={0} className={styles.mark} data-number={index + 1}
      aria-current={selectedId === item.id ? "true" : undefined} aria-label={copy.correction(index + 1, item.quote)}
      onClick={() => onSelect(item.id)} onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(item.id); }
      }}>{text.slice(item.start, item.end)}</span>);
    position = item.end;
  });
  segments.push(text.slice(position));
  return <div className={styles.reviewed} role="group" lang="en" aria-label={copy.reviewed}>{segments}</div>;
}
