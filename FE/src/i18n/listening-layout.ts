import type { Locale } from "./messages";
type Copy = { sections: string; exercises: string; listen: string; quiz: string; gap: string; dock: string };
export const listeningLayoutCopy: Record<Locale, Copy> = {
  en: { sections: "Lesson sections", exercises: "Exercises", listen: "Listen", quiz: "Questions", gap: "Fill words", dock: "Lesson audio" },
  vi: { sections: "Các phần của bài", exercises: "Bài tập", listen: "Nghe", quiz: "Trắc nghiệm", gap: "Điền từ", dock: "Âm thanh bài nghe" },
  es: { sections: "Secciones de la lección", exercises: "Ejercicios", listen: "Escuchar", quiz: "Preguntas", gap: "Completar", dock: "Audio de la lección" },
  ja: { sections: "レッスンの項目", exercises: "練習問題", listen: "聞く", quiz: "選択問題", gap: "穴埋め", dock: "レッスン音声" },
};
