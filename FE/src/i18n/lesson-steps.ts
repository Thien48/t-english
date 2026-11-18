import type { Locale } from "./messages";

type Copy = {
  navigator: string;
  actions: string;
  previous: string;
  next: string;
  answered: string;
  question: (number: number) => string;
  step: (current: number, total: number) => string;
  answeredCount: (answered: number, total: number) => string;
};

export const lessonStepsCopy: Record<Locale, Copy> = {
  en: {
    navigator: "Choose a question", actions: "Lesson actions", previous: "Previous", next: "Next", answered: "answered",
    question: number => `Question ${number}`, step: (current, total) => `Question ${current} of ${total}`,
    answeredCount: (answered, total) => `${answered}/${total} answered`,
  },
  vi: {
    navigator: "Chọn câu hỏi", actions: "Thao tác bài học", previous: "Câu trước", next: "Câu tiếp", answered: "đã trả lời",
    question: number => `Câu ${number}`, step: (current, total) => `Câu ${current}/${total}`,
    answeredCount: (answered, total) => `Đã trả lời ${answered}/${total}`,
  },
  es: {
    navigator: "Elegir pregunta", actions: "Acciones de la lección", previous: "Anterior", next: "Siguiente", answered: "respondida",
    question: number => `Pregunta ${number}`, step: (current, total) => `Pregunta ${current} de ${total}`,
    answeredCount: (answered, total) => `${answered}/${total} respondidas`,
  },
  ja: {
    navigator: "問題を選ぶ", actions: "レッスン操作", previous: "前へ", next: "次へ", answered: "回答済み",
    question: number => `問題 ${number}`, step: (current, total) => `問題 ${current} / ${total}`,
    answeredCount: (answered, total) => `回答済み ${answered}/${total}`,
  },
};
