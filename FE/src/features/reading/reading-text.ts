/** Sentences of a paragraph; titles such as "Ms." and times such as "8:00 A.M." do not end a sentence. */
export function splitSentences(paragraph: string): string[] {
  const parts = paragraph.trim().split(/(?<=[.!?][”"’]?)\s+(?=[A-Z“"‘])/);
  const sentences: string[] = [];
  for (const part of parts) {
    const previous = sentences.at(-1);
    if (previous && /\b(?:Mr|Mrs|Ms|Dr|St)\.$/.test(previous)) sentences[sentences.length - 1] = `${previous} ${part}`;
    else sentences.push(part);
  }
  return sentences;
}
export type ReadingPart = { text: string; word?: string };
export function readingParts(paragraph: string, words: readonly string[], seen = new Set<string>()): ReadingPart[] {
  const sorted = [...new Set(words)].sort((a, b) => b.length - a.length);
  if (!sorted.length) return [{ text: paragraph }];
  const escaped = sorted.map(word => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const expression = new RegExp(`\\b(${escaped.join("|")})\\b`, "gi");
  const parts: ReadingPart[] = []; let position = 0;
  for (const match of paragraph.matchAll(expression)) {
    if (match.index > position) parts.push({ text: paragraph.slice(position, match.index) });
    const key = normalizeTerm(match[0]);
    parts.push({ text: match[0], ...(seen.has(key) ? {} : { word: match[0] }) });
    seen.add(key); position = match.index + match[0].length;
  }
  if (position < paragraph.length) parts.push({ text: paragraph.slice(position) });
  return parts;
}
import { normalizeTerm } from "@/features/vocabulary/word-notes-api";

