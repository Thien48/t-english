export type WordNoteInput = {
  partOfSpeech?: string; term: string; ipa: string; meaningEn: string; meaningVi: string; meaningEs: string; example: string;
  sourceTitle: string; sourceUrl: string; licenseName: string; licenseUrl: string; translationSource: string;
};
export type WordNote = WordNoteInput & { id: string; createdAt: string };
export type WordNotePage = { items: WordNote[]; page: number; size: number; hasMore: boolean };
export type DictionaryEntry = WordNoteInput & { partial: boolean; searchedTerm: string; resolvedTerm: string; exampleTranslation: string };
export class WordApiError extends Error { constructor(public status: number) { super(`Word service: ${status}`); } }
export function normalizeTerm(value: string) { return value.trim().replace(/[’]/g, "'").replace(/\s+/g, " ").toLowerCase(); }
export function validTerm(value: string) { const term = normalizeTerm(value); return term.length <= 80 && /^[a-z]+(?:['-][a-z]+)*(?: [a-z]+(?:['-][a-z]+)*){0,4}$/.test(term); }
async function read<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000) });
  if (!response.ok) throw new WordApiError(response.status);
  return response.json() as Promise<T>;
}
export function lookupWord(term: string, locale: string, signal?: AbortSignal) { return read<DictionaryEntry>(`/api/v1/dictionary?term=${encodeURIComponent(normalizeTerm(term))}&locale=${locale}`, signal); }
export function listWordNotes(page = 0, term?: string, signal?: AbortSignal) { return read<WordNotePage>(`/api/v1/me/word-notes?page=${page}&size=${term ? 1 : 50}${term ? `&term=${encodeURIComponent(normalizeTerm(term))}` : ""}`, signal); }
async function mutate<T>(method: "POST" | "DELETE", path: string, body?: WordNoteInput): Promise<T | undefined> {
  const csrf = await read<{ headerName: string; token: string }>("/api/v1/auth/csrf");
  const response = await fetch(path, { method, credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}), [csrf.headerName]: csrf.token }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new WordApiError(response.status);
  return response.status === 204 ? undefined : response.json() as Promise<T>;
}
export async function saveWordNote(entry: WordNoteInput) {
  const { term, ipa, meaningEn, meaningVi, meaningEs, example, sourceTitle, sourceUrl, licenseName, licenseUrl, translationSource, partOfSpeech = "" } = entry;
  return (await mutate<WordNote>("POST", "/api/v1/me/word-notes", { term, ipa, meaningEn, meaningVi, meaningEs, example, sourceTitle, sourceUrl, licenseName, licenseUrl, translationSource, partOfSpeech }))!;
}
export async function enrichWordPartOfSpeech(id: string) { return (await mutate<WordNote>("POST", `/api/v1/me/word-notes/${encodeURIComponent(id)}/part-of-speech`))!; }
export function removeWordNote(id: string) { return mutate("DELETE", `/api/v1/me/word-notes/${encodeURIComponent(id)}`); }
export function safeWordSource(url: string) {
  try { const value = new URL(url); return value.protocol === "https:" && !value.username && !value.password && ["dictionaryapi.dev", "api.dictionaryapi.dev", "en.wiktionary.org", "creativecommons.org", "mymemory.translated.net"].includes(value.hostname) ? value.href : undefined; } catch { return undefined; }
}
