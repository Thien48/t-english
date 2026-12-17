import { reorderOptions } from '@/lib/option-feedback';
import readingN5 from './data/minna-reading-n5.json';
import readingN4 from './data/minna-reading-n4.json';

/** `optionNotes` is aligned with `options` ($option-feedback): why each wrong option is wrong, `null` at the key. */
export type ReadingQuestion = { question: string; options: string[]; answer: number; explanation: string; optionNotes?: (string | null)[]; explanationBy?: 'ai'; optionNotesBy?: 'ai' };
export type ReadingPassage = { lesson: number; title: string; text: string; translation: string; questions: ReadingQuestion[] };

/** JPN-016 passages, one per Minna lesson, in lesson order. Text uses {漢字|よみ} furigana markup. */
export const readingPassages: ReadingPassage[] = ([...readingN5.passages, ...readingN4.passages] as ReadingPassage[]).sort((a, b) => a.lesson - b.lesson);
export const readingLessons = readingPassages.map(passage => passage.lesson);
export type ReadingLevel = 'N5' | 'N4';
/** Minna lessons 1-25 are N5, 26-50 N4; only levels that have passages are offered. */
export const levelOf = (lesson: number): ReadingLevel => lesson <= 25 ? 'N5' : 'N4';
export const readingLevels = (['N5', 'N4'] as const).filter(level => readingLessons.some(lesson => levelOf(lesson) === level));

/** Text without furigana markup, for speech and search: {漢字|よみ} -> 漢字. */
export const plainText = (text: string) => text.replace(/\{([^{}|]+)\|[^}]+\}/g, '$1');

/**
 * Options in display order. The data keeps the correct option first; a fixed rotation per question spreads the answer
 * across positions without randomness, so server and client render the same order.
 */
export function arrangeOptions(question: ReadingQuestion, lesson: number, index: number) {
  const shift = (lesson * 3 + index) % question.options.length;
  const order = question.options.map((_, i) => (i + shift) % question.options.length);
  const { options, answer, optionNotes } = reorderOptions(question, order);
  return { options, answer, ...(optionNotes ? { optionNotes } : {}) };
}
