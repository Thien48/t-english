// CONTENT-014: every Vietnamese/Spanish text in the bundled English content, keyed so two versions of the app can be compared.
// Loaded by scripts/content-audit/translation-review.mjs through Vite's module runner, once for the current tree and once
// for an exported base tree (for example `git archive HEAD`); never imported by the app.
import { collectUnits } from "./collect";
import { pathStages } from "@/features/toeic-path/schedule";
import { toeicParts } from "@/features/toeic-path/guide";
import { wordSetsCopy } from "@/i18n/word-sets";
import { splitSentences } from "@/features/reading/word-entries";

/** One translated text: `key` is stable across versions; `en` is the English it translates. */
export type TranslationEntry = { key: string; area: string; where: string; en: string; vi?: string; es?: string };

const text = (value: unknown) => typeof value === "string" ? value : undefined;

/** Objects with an English `en` and a `vi` and/or `es` string, anywhere in a content unit. */
function localizedObjects(data: unknown, path: string[] = []): { path: string; value: Record<string, unknown> }[] {
  const found: { path: string; value: Record<string, unknown> }[] = [];
  if (Array.isArray(data)) data.forEach((item, index) => found.push(...localizedObjects(item, [...path, String(index)])));
  else if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.en === "string" && (typeof record.vi === "string" || typeof record.es === "string")) found.push({ path: path.join("."), value: record });
    for (const [key, value] of Object.entries(record)) if (value && typeof value === "object") found.push(...localizedObjects(value, [...path, key]));
  }
  return found;
}

/** Word data is keyed by list and word, not by set: CONTENT-010 moved most words to other sets and units. */
function wordKey(unit: { area: string; id: string }) {
  const [first, , word] = unit.id.split("/");
  if (unit.area === "word-sets") return `word-sets/${first === "toeic" ? "toeic" : "general"}/${word}`;
  return `unit-words/${first}/${word}`;
}

export function collectTranslations(): TranslationEntry[] {
  const entries: TranslationEntry[] = [];
  const seen = new Map<string, number>();
  const push = (entry: TranslationEntry) => {
    const count = seen.get(entry.key) ?? 0;
    seen.set(entry.key, count + 1);
    entries.push(count ? { ...entry, key: `${entry.key}#${count + 1}` } : entry);
  };
  for (const unit of collectUnits()) {
    if (unit.area === "word-sets" || unit.area === "unit-words") {
      const word = unit.data as Record<string, unknown>;
      const key = wordKey(unit);
      // Word sets: Vietnamese meaning of the English definition, and the example's translation. Unit words: vi/es of `en`.
      const meaningEn = text(word.definition) ?? text(word.en);
      if (meaningEn && (text(word.vi) || text(word.es))) push({ key: `${key}/meaning`, area: unit.area, where: `${unit.id} · meaning`, en: meaningEn, vi: text(word.vi), es: text(word.es) });
      const example = word.example as Record<string, unknown> | undefined;
      if (example && typeof example === "object" && text(example.en) && (text(example.vi) || text(example.es))) {
        push({ key: `${key}/example`, area: unit.area, where: `${unit.id} · example`, en: text(example.en)!, vi: text(example.vi), es: text(example.es) });
      }
      continue;
    }
    // Reading lessons keep sentence translations aligned with the passage ({ vi: string[][], es: string[][] }) and example
    // translations keyed by the English sentence; neither is an { en, vi, es } object.
    const body = unit.data as { lesson?: { paragraphs?: string[] }; sentenceTranslations?: Record<string, string[][]>; exampleTranslations?: Record<string, Record<string, string>> };
    if (body?.lesson?.paragraphs && body.sentenceTranslations) {
      body.lesson.paragraphs.forEach((paragraph, p) => splitSentences(paragraph).forEach((sentence, s) => {
        const vi = body.sentenceTranslations?.vi?.[p]?.[s], es = body.sentenceTranslations?.es?.[p]?.[s];
        if (vi || es) push({ key: `${unit.area}/${unit.id}/sentence/${p}.${s}`, area: unit.area, where: `${unit.id} · paragraph ${p + 1}, sentence ${s + 1}`, en: sentence, vi, es });
      }));
    }
    for (const [sentence, value] of Object.entries(body?.exampleTranslations ?? {})) {
      push({ key: `${unit.area}/${unit.id}/example/${sentence}`, area: unit.area, where: `${unit.id} · word example`, en: sentence, vi: value.vi, es: value.es });
    }
    for (const { path, value } of localizedObjects(unit.data)) {
      push({ key: `${unit.area}/${unit.id}/${path}`, area: unit.area, where: `${unit.id} · ${path || "(root)"}`, en: value.en as string, vi: text(value.vi), es: text(value.es) });
    }
  }
  for (const stage of pathStages) for (const field of ["title", "target"] as const) {
    const value = stage[field] as unknown as Record<string, string>;
    push({ key: `toeic-guide/pathStages/${stage.id}/${field}`, area: "toeic-guide", where: `pathStages ${stage.id} · ${field}`, en: value.en, vi: value.vi, es: value.es });
  }
  for (const part of toeicParts) {
    const name = part.name as unknown as Record<string, string>;
    push({ key: `toeic-guide/toeicParts/${part.part}`, area: "toeic-guide", where: `toeicParts ${part.part} · name`, en: name.en, vi: name.vi, es: name.es });
  }
  // Word-set interface copy that depends on the level policy: rendered with sample arguments so both versions compare as text.
  const copy = wordSetsCopy as unknown as Record<string, Record<string, unknown>>;
  const render = (lang: string, key: string, args: unknown[]) => {
    const value = copy[lang][key];
    if (typeof value === "string") return value;
    if (typeof value !== "function") return undefined;
    // The base version's levelBasis took (list, from, to); the current one takes (list).
    return String((value as (...a: unknown[]) => unknown)(...args));
  };
  const samples: [string, unknown[]][] = [["levelBasis", ["general", 1, 800]], ["levelBasis", ["tsl", 1, 800]], ["cefr", ["B1", false]], ["cefr", ["B1", true]], ["license", []], ["review", []]];
  for (const [key, args] of samples) {
    const en = render("en", key, args);
    if (en === undefined) continue;
    push({ key: `ui/word-sets/${key}/${args.slice(0, 2).join(",")}`, area: "ui-word-sets", where: `i18n/word-sets.ts · ${key}(${args.slice(0, 2).map(a => JSON.stringify(a)).join(", ")})`, en, vi: render("vi", key, args), es: render("es", key, args) });
  }
  return entries;
}
