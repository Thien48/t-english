import type { FeedbackCorrection } from "./feedback-contract";
import type { Locale } from "@/i18n/messages";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import styles from "./writing-feedback.module.css";

export function MarkedText({ text, corrections, locale, onSelect }: {
  text: string; corrections: readonly FeedbackCorrection[]; locale: Locale; onSelect: (id: string) => void;
}) {
  const copy = writingFeedbackCopy[locale];
  let position = 0;
  const segments: React.ReactNode[] = [];
  corrections.forEach((item, index) => {
    if (item.start === null || item.end === null || item.start < position || item.end > text.length || text.slice(item.start, item.end) !== item.quote) return;
    segments.push(text.slice(position, item.start));
    segments.push(<button key={item.id} type="button" className={styles.mark} aria-label={copy.correction(index + 1, item.quote)} onClick={() => onSelect(item.id)}>
      <span className={styles.markNumber} aria-hidden="true">{index + 1}</span><span>{text.slice(item.start, item.end)}</span>
    </button>);
    position = item.end;
  });
  segments.push(text.slice(position));
  return <div className={styles.reviewed} role="group" lang="en" aria-label={copy.reviewed}>{segments}</div>;
}
