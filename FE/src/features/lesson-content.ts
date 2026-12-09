"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import type { LearningContentLocale } from "@/i18n/messages";

type Section = "reading" | "listening" | "speaking" | "writing";
type LessonRow = { key: string; section: Section; format: string; body: Record<string, unknown> };
type LessonPage = { items: LessonRow[]; nextCursor: string | null };
const locales: readonly LearningContentLocale[] = ["en", "vi", "es"];

async function fetchLocale(section: Section, locale: LearningContentLocale, signal: AbortSignal): Promise<LessonRow[]> {
  const rows: LessonRow[] = [];
  let cursor: string | undefined;
  do {
    const query = new URLSearchParams({ section, locale, size: "50" });
    if (cursor) query.set("cursor", cursor);
    const page = await apiGet<LessonPage>(`/api/v1/lessons?${query}`, signal);
    if (!page || !Array.isArray(page.items) || !(page.nextCursor === null || typeof page.nextCursor === "string")) {
      throw new Error("Lesson content response is invalid");
    }
    rows.push(...page.items);
    cursor = page.nextCursor ?? undefined;
  } while (cursor);
  return rows;
}

function combine(values: unknown[], localeValues: readonly LearningContentLocale[], path = "body"): unknown {
  if (values.every(value => typeof value === "string")) {
    const texts = values as string[];
    return texts.every(value => value === texts[0])
      ? texts[0]
      : Object.fromEntries(localeValues.map((locale, index) => [locale, texts[index]]));
  }
  if (values.every(Array.isArray) && values.every(value => (value as unknown[]).length === (values[0] as unknown[]).length)) {
    const arrays = values as unknown[][];
    return arrays[0].map((_, index) => combine(arrays.map(array => array[index]), localeValues, `${path}[${index}]`));
  }
  if (values.every(value => value !== null && typeof value === "object" && !Array.isArray(value))) {
    const records = values as Record<string, unknown>[];
    const keys = Object.keys(records[0]);
    if (!records.every(record => keys.length === Object.keys(record).length && keys.every(key => key in record))) {
      throw new Error(`Lesson content locales do not match at ${path}`);
    }
    return Object.fromEntries(keys.map(key => [key, combine(records.map(record => record[key]), localeValues, `${path}.${key}`)]));
  }
  if (values.every(value => value === values[0])) return values[0];
  throw new Error(`Lesson content locales do not match at ${path}`);
}

async function fetchSection(section: Section, signal: AbortSignal): Promise<LessonRow[]> {
  const localizedRows = await Promise.all(locales.map(locale => fetchLocale(section, locale, signal)));
  const base = localizedRows[0];
  if (!localizedRows.every(rows => rows.length === base.length && rows.every((row, index) => row.key === base[index].key))) {
    throw new Error("Lesson content locales do not match");
  }
  return base.map((row, index) => {
    const matches = localizedRows.map(rows => rows[index]);
    return { ...row, body: combine(matches.map(item => item.body), locales) as Record<string, unknown> };
  });
}

export function useLessonContent(section: Section) {
  return useQuery({
    queryKey: ["lesson-content", section],
    queryFn: ({ signal }) => fetchSection(section, signal),
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

export function lessonFromRow<T>(row: LessonRow): T {
  const candidate = row.section === "speaking" || row.section === "writing" ? (row.body.topic ?? row.body.task ?? row.body.lesson) : (row.section === "listening" || row.section === "reading") && "set" in row.body ? row.body.set : row.body.lesson;
  if (!candidate || typeof candidate !== "object") throw new Error("Lesson content is invalid");
  if (row.section === "listening" && "lesson" in row.body) {
    return { ...(candidate as Record<string, unknown>), gapExercises: row.body.gaps ?? [], dictationSentences: row.body.dictation ?? [] } as T;
  }
  if (row.section === "reading") {
    return {
      ...(candidate as Record<string, unknown>),
      authoredWords: row.body.authoredWords ?? {},
      sentenceTranslations: row.body.sentenceTranslations ?? {},
      exampleTranslations: row.body.exampleTranslations ?? {},
    } as T;
  }
  return candidate as T;
}

export function lessonExtras<T>(row: LessonRow, name: string): T {
  const value = row.body[name];
  return (Array.isArray(value) ? value : []) as T;
}


/**
 * Text for one locale from lesson content. `combine` keeps a string as-is when every locale has the same text, so a
 * localized field such as an explanation can arrive either as `{ en, vi, es }` or as one shared string.
 */
export function localizedText(value: string | Partial<Record<LearningContentLocale, string>> | undefined, locale: LearningContentLocale): string {
  if (typeof value === "string") return value;
  return value?.[locale] ?? value?.en ?? "";
}
