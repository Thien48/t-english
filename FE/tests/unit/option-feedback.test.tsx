import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OptionFeedbackText } from '@/components/option-feedback';
import { LocaleProvider } from '@/i18n/locale-provider';
import { hasOptionNotes, optionFeedback, reorderOptions } from '@/lib/option-feedback';
import { buildQuiz, buildSectionQuiz, conjugationNote, grammarSections, quizKinds, lessons } from '@/features/japanese/minna-content';
import { buildRound } from '@/features/japanese/kana-quiz';
import { choiceQuestions, rikiExercises, rikiPassages, rikiTests } from '@/features/japanese/riki-n5';
import { createQuiz } from '@/features/vocabulary/word-quiz';
import { buildQuizQuestions } from '@/features/ipa/quiz';
import { quizOptionNote } from '@/i18n/ipa';
import { listeningDialogues } from '@/features/japanese/minna-listening';
import { arrangeOptions, readingPassages } from '@/features/japanese/minna-reading';
import grammarN5 from '@/features/japanese/data/minna-grammar.json';
import grammarN4 from '@/features/japanese/data/minna-grammar-n4.json';

import { readingLessons } from '@/features/reading/catalog';
import { toeicReadingLessons } from '@/features/reading/toeic-lessons';
import { ieltsReadingLessons } from '@/features/reading/ielts-lessons';
import { examReadingSets } from '@/features/reading/exam-reading-sets';
import { listeningLessons } from '@/features/listening/catalog';
import { extraListeningQuestions } from '@/features/listening/extra-questions';
import { toeicListeningSets } from '@/features/listening/toeic-listening';
import { starterToeicSets } from '@/features/listening/starter-toeic-sets';
import { graphicToeicSets } from '@/features/listening/toeic-graphic-sets';
import { everydayListeningSets } from '@/features/listening/everyday-sets';
import { photoSets } from '@/features/listening/exam-starter-sets';
import { allGrammarPoints } from '@/features/grammar/points';
import { buildToeicFullSection } from '@/features/tests/full-toeic';
import { buildFullSection } from '@/features/tests/full-ielts';
// $option-feedback (CONTENT-018): a wrong pick shows why that option is wrong, then why the key is right.
const seeded = (seed = 7) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

describe('option feedback helper', () => {
  const item = { answer: 1, explanation: 'key', optionNotes: ['a is wrong', null, 'c is wrong'] };
  it('returns the chosen note only for a wrong pick', () => {
    expect(optionFeedback(item, 0)).toEqual({ correct: false, note: 'a is wrong', explanation: 'key' });
    expect(optionFeedback(item, 1)).toEqual({ correct: true, note: undefined, explanation: 'key' });
    expect(optionFeedback({ answer: 0, explanation: 'key' }, 1).note).toBeUndefined();
  });
  it('keeps notes aligned when options are reordered', () => {
    const moved = reorderOptions({ ...item, options: ['a', 'b', 'c'] }, [2, 0, 1]);
    expect(moved.options).toEqual(['c', 'a', 'b']);
    expect(moved.answer).toBe(2);
    expect(moved.optionNotes).toEqual(['c is wrong', 'a is wrong', null]);
  });
  it('checks that every wrong option has a note and the key has none', () => {
    expect(hasOptionNotes({ ...item, options: ['a', 'b', 'c'] })).toBe(true);
    expect(hasOptionNotes({ options: ['a', 'b'], answer: 0, optionNotes: [null, ''] })).toBe(false);
    expect(hasOptionNotes({ options: ['a', 'b'], answer: 0 })).toBe(false);
  });
  it('renders why the pick is wrong, then why the key is right', () => {
    render(<LocaleProvider initialLocale="vi"><OptionFeedbackText item={{ ...item, optionNotesBy: 'ai' }} chosen={0} render={text => text} lang="vi" /></LocaleProvider>);
    const wrong = screen.getByText('Vì sao đáp án bạn chọn chưa đúng'), right = screen.getByText('Vì sao đáp án kia mới đúng');
    expect(wrong.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('a is wrong (giải thích do AI viết)')).toBeInTheDocument();
    expect(screen.getByText('key')).toBeInTheDocument();
  });
  it('shows only the explanation for a right pick or a missing note', () => {
    const { rerender } = render(<LocaleProvider initialLocale="en"><OptionFeedbackText item={item} chosen={1} render={text => text} /></LocaleProvider>);
    expect(screen.queryByText('Why your answer is not right')).not.toBeInTheDocument();
    expect(screen.getByText('key')).toBeInTheDocument();
    rerender(<LocaleProvider initialLocale="en"><OptionFeedbackText item={{ answer: 0, explanation: 'key' }} chosen={1} render={text => text} /></LocaleProvider>);
    expect(screen.queryByText('Why your answer is not right')).not.toBeInTheDocument();
  });
});

describe('generated quizzes compute a note for every distractor', () => {
  it('Minna practice kinds (all lessons) and section quizzes', () => {
    const generated = quizKinds.filter(kind => kind !== 'grammar');
    const round = buildQuiz({ lessons, kinds: generated, count: 2000, random: seeded() });
    expect(round.length).toBeGreaterThan(500);
    for (const question of round) { expect(hasOptionNotes(question), question.id).toBe(true); expect(question.explanation, question.id).toBeTruthy(); }
    for (const section of grammarSections) for (const question of buildSectionQuiz(section, 40, seeded()).filter(q => q.kind !== 'grammar'))
      expect(hasOptionNotes(question), question.id).toBe(true);
  });
  it('names the other verb form a wrong conjugation is', () => {
    expect(conjugationNote({ kana: 'かきます', group: '1' }, 'te', 'かいた')).toMatch(/thể た/);
  });
  it('kana, meaning and IPA quizzes', () => {
    for (const question of buildRound('mixed', 'all', [], 200, seeded()))
      question.options.forEach((_, at) => at === question.answer ? expect(question.optionKana[at]).toBeNull() : expect(question.optionKana[at]?.kana).toMatch(/^[ぁ-ゖァ-ヺー]+$/));
    const words = Array.from({ length: 8 }, (_, i) => ({ id: String(i), term: `w${i}`, ipa: '', meaning: `m${i}` }));
    for (const question of createQuiz(words, 8, 'choice', seeded()))
      question.options.forEach((option, at) => expect(question.optionTerms![at]).toBe(option === question.meaning ? null : `w${option.slice(1)}`));
    for (const question of buildQuizQuestions('all', 20, undefined, seeded()))
      for (const option of question.options) if (option.word !== question.correctAnswer) expect(quizOptionNote('vi', question, option.word)).toBeTruthy();
  });
});

describe('stored multiple-choice banks have a note per wrong option', () => {
  it('Minna grammar, reading and listening', () => {
    const grammar = [...grammarN5.questions, ...grammarN4.questions];
    expect(grammar).toHaveLength(68 + 75);
    for (const item of grammar) expect(hasOptionNotes(item), item.question).toBe(true);
    for (const question of buildQuiz({ lessons, kinds: ['grammar'], count: 2000, random: seeded() })) expect(hasOptionNotes(question), question.id).toBe(true);
    const comprehension = [...readingPassages, ...listeningDialogues].flatMap(source => source.questions.map((question, index) => ({ ...question, ...arrangeOptions(question, source.lesson, index) })));
    expect(comprehension).toHaveLength(150 + 100);
    for (const item of comprehension) { expect(hasOptionNotes(item), item.question).toBe(true); expect(item.explanation, item.question).toBeTruthy(); }
  });
  it('Riki exercises, tests and reading', () => {
    const items = [...rikiExercises, ...rikiTests].flatMap(set => set.groups.flatMap(group => group.questions));
    expect(items).toHaveLength(1274 + 209);
    for (const item of items) { expect(hasOptionNotes(item), item.question).toBe(true); expect(item.explanation, item.question).toBeTruthy(); }
    const reading = rikiPassages.flatMap(passage => choiceQuestions(passage.questions));
    expect(reading).toHaveLength(48);
    for (const item of reading) { expect(hasOptionNotes(item), item.question).toBe(true); expect(item.explanation).not.toBe(''); }
  });
});

// CONTENT-018: English notes are written in Vietnamese first, so `vi` is required for every wrong option.
type English = { options: readonly string[]; answer: number; optionNotes?: readonly unknown[] };
const lacking = (items: [string, English][]) => items.flatMap(([id, item]) => item.options.flatMap((option, at) => {
  const note = item.optionNotes?.[at] as { vi?: string } | string | null | undefined;
  const written = typeof note === 'string' ? note : note?.vi;
  return (at === item.answer ? note == null : Boolean(written?.trim())) ? [] : [`${id}: ${option}`];
}));
type Keyed = { id: string; options?: readonly string[]; responses?: readonly string[]; statements?: readonly string[]; correctIndex: number; optionNotes?: readonly unknown[] };
const keyed = (set: string, list: readonly Keyed[]) =>
  list.map((item): [string, English] => [`${set}/${item.id}`, { options: item.options ?? item.responses ?? item.statements!, answer: item.correctIndex, optionNotes: item.optionNotes }]);

describe('every English multiple-choice item has a Vietnamese note per wrong option', () => {
  it('reading lessons and exam reading sets', () => {
    const items = [...readingLessons, ...toeicReadingLessons, ...ieltsReadingLessons].flatMap(lesson => keyed(lesson.id, lesson.questions));
    for (const set of examReadingSets) {
      if (set.kind === 'part5') items.push(...keyed(set.id, set.items));
      else if (set.kind === 'part6') items.push(...keyed(set.id, set.blanks));
      else if (set.kind === 'passage' || set.kind === 'multi') items.push(...keyed(set.id, set.questions));
    }
    expect(items.length).toBeGreaterThan(550);
    expect(lacking(items)).toEqual([]);
  });
  it('listening lessons and sets', () => {
    const items = listeningLessons.flatMap(lesson => keyed(lesson.id, lesson.questions));
    items.push(...Object.entries(extraListeningQuestions).flatMap(([id, list]) => keyed(id, list)));
    for (const set of [...toeicListeningSets, ...starterToeicSets, ...graphicToeicSets, ...everydayListeningSets, ...photoSets]) items.push(...keyed(set.id, 'items' in set ? set.items : set.questions));
    expect(items.length).toBeGreaterThan(150);
    expect(lacking(items)).toEqual([]);
  });
  it('grammar choice drills', () => {
    const items = allGrammarPoints.flatMap(point => point.drills.flatMap(drill => drill.mode !== 'error' && drill.item.body.kind === 'choice' ? [[drill.item.id, drill.item.body] as [string, English]] : []));
    expect(items.length).toBeGreaterThanOrEqual(150);
    expect(lacking(items)).toEqual([]);
  });
  it('full TOEIC and full IELTS choice questions', async () => {
    const questions = [...await buildToeicFullSection('listening'), ...await buildToeicFullSection('reading'), ...await buildFullSection('academic', 'listening'),
      ...await buildFullSection('academic', 'reading'), ...await buildFullSection('general_training', 'reading')].filter(question => question.kind === 'choice');
    expect(questions).toHaveLength(200 + 75);
    expect(lacking(questions.map(question => [question.id, question as English]))).toEqual([]);
  });
});
