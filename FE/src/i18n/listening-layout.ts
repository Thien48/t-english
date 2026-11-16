import type { Locale } from "./messages";
type Copy = { sections: string; listen: string; quiz: string; gap: string; dock: string };
export const listeningLayoutCopy: Record<Locale, Copy> = {
  en: { sections: "Lesson sections", listen: "Listen", quiz: "Questions", gap: "Fill words", dock: "Lesson audio" },
  vi: { sections: "Các phần của bài", listen: "Nghe", quiz: "Trắc nghiệm", gap: "Điền từ", dock: "Âm thanh bài nghe" },
  es: { sections: "Secciones de la lección", listen: "Escuchar", quiz: "Preguntas", gap: "Completar", dock: "Audio de la lección" },
  ja: { sections: "レッスンの項目", listen: "聞く", quiz: "選択問題", gap: "穴埋め", dock: "レッスン音声" },
};
