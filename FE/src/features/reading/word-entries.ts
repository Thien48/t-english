import type { ReadingLesson } from "./catalog";
import type { DictionaryEntry } from "@/features/vocabulary/word-notes-api";
import { normalizeTerm } from "@/features/vocabulary/word-notes-api";
import { splitSentences } from "./reading-text";
import { everydayPhonetics } from "./everyday-lessons";
// British English teaching transcriptions; synthesized voices may use a different accent.
const phonetics: Record<string, string> = {
  ...everydayPhonetics,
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
export function authoredWord(term: string, lesson: ReadingLesson): DictionaryEntry | undefined {
  const key = normalizeTerm(term);
  const item = lesson.vocabulary.find(word => normalizeTerm(word.word) === key);
  if (!item) return;
  const example = lesson.paragraphs.flatMap(splitSentences).find(sentence => sentence.toLowerCase().includes(key))?.trim() ?? "";
  return { term: item.word, ipa: phonetics[key] ?? "", meaningEn: item.meaning.en, meaningVi: item.meaning.vi, meaningEs: item.meaning.es, example: example.slice(0, 600), sourceTitle: lesson.title, sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "authored", partial: false, searchedTerm: key, resolvedTerm: key, exampleTranslation: "" };
}
export { readingParts, splitSentences } from "./reading-text";
