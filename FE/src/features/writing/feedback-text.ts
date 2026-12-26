import type { FeedbackCorrection } from "./feedback-contract";

/** Applies one located correction and keeps all remaining UTF-16 offsets aligned. */
export function applyFeedbackCorrection(text: string, corrections: readonly FeedbackCorrection[], id: string) {
  const selected = corrections.find(item => item.id === id);
  if (!selected || selected.start === null || selected.end === null || text.slice(selected.start, selected.end) !== selected.quote) return null;
  const start = selected.start, end = selected.end;
  const nextText = text.slice(0, start) + selected.corrected + text.slice(end);
  const shift = selected.corrected.length - (end - start);
  const nextCorrections = corrections.filter(item => item.id !== id).map(item => {
    if (item.start === null || item.end === null || item.start < end) return item;
    return { ...item, start: item.start + shift, end: item.end + shift };
  });
  return { text: nextText, corrections: nextCorrections };
}
