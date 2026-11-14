import type { ReadingLesson } from "./catalog";
import type { DictionaryEntry } from "@/features/vocabulary/word-notes-api";
import { normalizeTerm } from "@/features/vocabulary/word-notes-api";
// British English teaching transcriptions; synthesized voices may use a different accent.
const phonetics: Record<string, string> = {
  arrives: "/əˈraɪvz/", usually: "/ˈjuːʒuəli/", "look for": "/lʊk fɔː/", "instead of": "/ɪnˈsted əv/", forecast: "/ˈfɔːkɑːst/", journey: "/ˈdʒɜːni/",
  librarian: "/laɪˈbreəriən/", shelf: "/ʃelf/", missing: "/ˈmɪsɪŋ/", volunteers: "/ˌvɒlənˈtɪəz/", loose: "/luːs/", donation: "/dəʊˈneɪʃən/",
  proposal: "/prəˈpəʊzəl/", revised: "/rɪˈvaɪzd/", worthwhile: "/ˌwɜːθˈwaɪl/", urge: "/ɜːdʒ/", postponing: "/pəʊstˈpəʊnɪŋ/", distraction: "/dɪˈstrækʃən/",
};
export function authoredWord(term: string, lesson: ReadingLesson): DictionaryEntry | undefined {
  const key = normalizeTerm(term);
  const item = lesson.vocabulary.find(word => normalizeTerm(word.word) === key);
  if (!item) return;
  const example = lesson.paragraphs.flatMap(paragraph => paragraph.match(/[^.!?]+[.!?]?/g) ?? []).find(sentence => sentence.toLowerCase().includes(key))?.trim() ?? "";
  return { term: item.word, ipa: phonetics[key] ?? "", meaningEn: item.meaning.en, meaningVi: item.meaning.vi, meaningEs: item.meaning.es, example: example.slice(0, 600), sourceTitle: lesson.title, sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "authored", partial: false, searchedTerm: key, resolvedTerm: key, exampleTranslation: "" };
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
