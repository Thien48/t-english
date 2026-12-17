import type { Locale } from './messages';

type Copy = { mode: string; hint: string; show: (n: number) => string; hide: (n: number) => string };
export const japaneseSentenceTranslationCopy: Record<Locale, Copy> = {
  vi: { mode: 'Dịch từng câu', hint: 'Chọn câu để xem bản dịch tiếng Việt · Bản dịch do AI viết', show: n => `Dịch câu ${n}`, hide: n => `Ẩn dịch câu ${n}` },
  en: { mode: 'Sentence translations', hint: 'Choose a sentence to show its Vietnamese translation · AI-written translations', show: n => `Translate sentence ${n}`, hide: n => `Hide translation ${n}` },
  es: { mode: 'Traducción por oración', hint: 'Elige una oración para ver su traducción al vietnamita · Traducciones escritas por IA', show: n => `Traducir oración ${n}`, hide: n => `Ocultar traducción ${n}` },
  ja: { mode: '一文ずつ翻訳', hint: '文を選ぶとベトナム語訳を表示します · 訳はAIが作成', show: n => `${n}文目の訳を表示`, hide: n => `${n}文目の訳を隠す` },
};
