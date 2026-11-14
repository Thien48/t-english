import { apiGet, apiWrite } from "@/lib/api-client";
export { ApiError as WordApiError } from "@/lib/api-client";
export type WordNoteInput = {
  partOfSpeech?: string; term: string; ipa: string; meaningEn: string; meaningVi: string; meaningEs: string; example: string;
  sourceTitle: string; sourceUrl: string; licenseName: string; licenseUrl: string; translationSource: string;
};
export type WordNote = WordNoteInput & { id: string; createdAt: string };
export type WordNotePage = { items: WordNote[]; page: number; size: number; hasMore: boolean };
export type DictionaryEntry = WordNoteInput & { partial: boolean; searchedTerm: string; resolvedTerm: string; exampleTranslation: string };
export function normalizeTerm(value: string) { return value.trim().replace(/[’]/g, "'").replace(/\s+/g, " ").toLowerCase(); }
export function validTerm(value: string) { const term = normalizeTerm(value); return term.length <= 80 && /^[a-z]+(?:['-][a-z]+)*(?: [a-z]+(?:['-][a-z]+)*){0,4}$/.test(term); }
export function lookupWord(term: string, locale: string, signal?: AbortSignal) { return apiGet<DictionaryEntry>(`/api/v1/dictionary?term=${encodeURIComponent(normalizeTerm(term))}&locale=${locale}`, signal); }
export function listWordNotes(page = 0, term?: string, signal?: AbortSignal) { return apiGet<WordNotePage>(`/api/v1/me/word-notes?page=${page}&size=${term ? 1 : 50}${term ? `&term=${encodeURIComponent(normalizeTerm(term))}` : ""}`, signal); }
export async function saveWordNote(entry: WordNoteInput) {
  const { term, ipa, meaningEn, meaningVi, meaningEs, example, sourceTitle, sourceUrl, licenseName, licenseUrl, translationSource, partOfSpeech = "" } = entry;
  return (await apiWrite<WordNote>("POST", "/api/v1/me/word-notes", { term, ipa, meaningEn, meaningVi, meaningEs, example, sourceTitle, sourceUrl, licenseName, licenseUrl, translationSource, partOfSpeech }))!;
}
export async function enrichWordPartOfSpeech(id: string) { return (await apiWrite<WordNote>("POST", `/api/v1/me/word-notes/${encodeURIComponent(id)}/part-of-speech`))!; }
export function removeWordNote(id: string) { return apiWrite("DELETE", `/api/v1/me/word-notes/${encodeURIComponent(id)}`); }
export function safeWordSource(url: string) {
  try { const value = new URL(url); return value.protocol === "https:" && !value.username && !value.password && ["dictionaryapi.dev", "api.dictionaryapi.dev", "en.wiktionary.org", "creativecommons.org", "mymemory.translated.net"].includes(value.hostname) ? value.href : undefined; } catch { return undefined; }
}
