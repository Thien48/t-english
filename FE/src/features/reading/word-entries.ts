import type { ReadingLesson } from "./catalog";
import type { DictionaryEntry } from "@/features/vocabulary/word-notes-api";
import { normalizeTerm } from "@/features/vocabulary/word-notes-api";
// British English teaching transcriptions; synthesized voices may use a different accent.
const phonetics: Record<string, string> = {
  arrives: "/əˈraɪvz/", usually: "/ˈjuːʒuəli/", "look for": "/lʊk fɔː/", "instead of": "/ɪnˈsted əv/", forecast: "/ˈfɔːkɑːst/", journey: "/ˈdʒɜːni/",
  librarian: "/laɪˈbreəriən/", shelf: "/ʃelf/", missing: "/ˈmɪsɪŋ/", volunteers: "/ˌvɒlənˈtɪəz/", loose: "/luːs/", donation: "/dəʊˈneɪʃən/",
  proposal: "/prəˈpəʊzəl/", revised: "/rɪˈvaɪzd/", worthwhile: "/ˌwɜːθˈwaɪl/", urge: "/ɜːdʒ/", postponing: "/pəʊstˈpəʊnɪŋ/", distraction: "/dɪˈstrækʃən/",
  // TOEIC-style Part 7 lesson vocabulary.
  movers: "/ˈmuːvəz/", label: "/ˈleɪbəl/", fragile: "/ˈfrædʒaɪl/", installed: "/ɪnˈstɔːld/", renewed: "/rɪˈnjuːd/", inconvenience: "/ˌɪnkənˈviːniəns/",
  rentals: "/ˈrentəlz/", book: "/bʊk/", "additional fee": "/əˈdɪʃənəl fiː/", scheme: "/skiːm/", reusable: "/ˌriːˈjuːzəbəl/", approach: "/əˈprəʊtʃ/",
  // IELTS-style lesson vocabulary.
  underprivileged: "/ˌʌndəˈprɪvəlɪdʒd/", "disadvantaged backgrounds": "/ˌdɪsədˈvɑːntɪdʒd ˈbækɡraʊndz/", affluent: "/ˈæfluənt/", "financial burden": "/faɪˈnænʃəl ˈbɜːdən/",
  "career prospects": "/kəˈrɪə ˈprɒspekts/", "escape the cycle of poverty": "/ɪˈskeɪp ðə ˈsaɪkəl əv ˈpɒvəti/", arrogance: "/ˈærəɡəns/", "exercise restraint": "/ˈeksəsaɪz rɪˈstreɪnt/",
  humble: "/ˈhʌmbəl/", "comes at a price": "/kʌmz ət ə praɪs/", scrutinized: "/ˈskruːtɪnaɪzd/", "sense of belonging": "/sens əv bɪˈlɒŋɪŋ/",
  // "The lost art of doing nothing" (essay excerpt).
  bystander: "/ˈbaɪstændə/", paradox: "/ˈpærədɒks/", stimulation: "/ˌstɪmjəˈleɪʃən/", accustomed: "/əˈkʌstəmd/", intention: "/ɪnˈtenʃən/",
  "unrealistic expectations": "/ˌʌnrɪəˈlɪstɪk ˌekspekˈteɪʃənz/", "meaningful relationships": "/ˈmiːnɪŋfəl rɪˈleɪʃənʃɪps/", "genuine connection": "/ˈdʒenjuɪn kəˈnekʃən/", intentionally: "/ɪnˈtenʃənəli/",
};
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
export function authoredWord(term: string, lesson: ReadingLesson): DictionaryEntry | undefined {
  const key = normalizeTerm(term);
  const item = lesson.vocabulary.find(word => normalizeTerm(word.word) === key);
  if (!item) return;
  const example = lesson.paragraphs.flatMap(splitSentences).find(sentence => sentence.toLowerCase().includes(key))?.trim() ?? "";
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
