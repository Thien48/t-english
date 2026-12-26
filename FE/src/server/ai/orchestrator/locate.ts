import "server-only";
import type { FeedbackCorrection } from "@/features/writing/feedback-contract";
import type { Correction } from "../schemas/writing-feedback";
import type { Section } from "./planner";

export type LocatedInput = Correction & Readonly<{ context?: string }>;

/** Offsets are UTF-16, the same units used by JS slice and the browser textarea. */
export function locateCorrections(text: string, items: readonly LocatedInput[], sections: readonly Section[]): FeedbackCorrection[] {
  const candidates = items.map((item, index) => {
    const section = sections[index] ?? { start: 0, end: text.length, text };
    const positions: number[] = [];
    for (let at = text.indexOf(item.quote, section.start); at >= 0 && at + item.quote.length <= section.end; at = text.indexOf(item.quote, at + 1)) positions.push(at);
    let found = positions.length === 1 ? positions[0] : undefined;
    if (found === undefined && item.context && item.context.length <= 120) {
      const contextAt = text.indexOf(item.context, section.start);
      if (contextAt >= section.start && contextAt + item.context.length <= section.end
        && text.indexOf(item.context, contextAt + 1) === -1) {
        const matching = positions.filter(at => at >= contextAt && at + item.quote.length <= contextAt + item.context!.length);
        if (matching.length === 1) found = matching[0];
      }
    }
    const start = found !== undefined && text.slice(found, found + item.quote.length) === item.quote ? found : null;
    return { id: `c${index + 1}`, start, end: start === null ? null : start + item.quote.length,
      quote: item.quote, corrected: item.corrected, category: item.category, explanation: item.explanation };
  });
  candidates.sort((a, b) => (a.start ?? Infinity) - (b.start ?? Infinity));
  const accepted: FeedbackCorrection[] = [];
  for (const item of candidates) {
    if (item.start !== null && accepted.some(previous => previous.start !== null && previous.end !== null && item.start! < previous.end && item.end! > previous.start)) continue;
    if (item.start !== null && accepted.some(previous => previous.start === item.start && previous.quote === item.quote && previous.corrected === item.corrected)) continue;
    accepted.push(item);
  }
  return accepted;
}
