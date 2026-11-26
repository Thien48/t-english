import type { Locale } from "./messages";

// PERF-001: shown while a learning section's code loads after client navigation.
export const sectionLoadingCopy: Record<Locale, string> = {
  vi: "Đang tải bài học…",
  en: "Loading lesson…",
  es: "Cargando la lección…",
  ja: "レッスンを読み込み中…",
};
