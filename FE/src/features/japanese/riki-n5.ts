import vocabularyData from './data/riki-n5-vocabulary.json';
import kanjiData from './data/riki-n5-kanji.json';
import grammarData from './data/riki-n5-grammar.json';
import readingData from './data/riki-n5-reading.json';
import exerciseData from './data/riki-n5-exercises.json';
import testData from './data/riki-n5-tests.json';

// JPN-018: the Riki Nihongo N5 course (lessons 1-25) the user bought, collected on 2026-12-17.

export type RikiWord = { lesson: number; kana: string; kanji?: string; meaning: string };
/** One kanji flashcard set: the kanji it teaches and the words Riki drills them with. */
export type RikiKanjiSet = { range: string; kanji: string[]; words: { word: string; reading: string; meaning: string; hanViet: string }[] };
export type RikiExample = { japanese: string; vietnamese: string };
export type RikiGrammarPoint = { pattern: string; meaning: string; notes: string[]; examples: RikiExample[] };
export type RikiGrammarLesson = { lesson: number; title: string; points: RikiGrammarPoint[] };
/** $option-feedback: why the key is right and, aligned with the options, why each wrong one is wrong. */
type RikiFeedback = { explanation?: string; optionNotes?: (string | null)[]; explanationBy?: 'ai'; optionNotesBy?: 'ai' };
export type RikiQuestion =
  | ({ type: 'choice'; question: string; options: string[]; answer: number } & RikiFeedback)
  | ({ type: 'truefalse'; question: string; answer: boolean } & RikiFeedback)
  | { type: 'open'; question: string; answer: string };
export type RikiPassage = { lesson: number; title: string; focus: string[]; text: string; translation: string; questions: RikiQuestion[] };

export type RikiExerciseKind = 'vocabulary' | 'kanji' | 'listening' | 'homework';
/** One answer-once item; `listen` is the transcript a listening item plays; `lang` marks a Vietnamese prompt. */
export type RikiExerciseQuestion = { question: string; options: string[]; answer: number; explanation: string; listen?: string; lang?: string; explanationBy?: 'ai'; optionNotes?: (string | null)[]; optionNotesBy?: 'ai' };
export type RikiExerciseGroup = { instruction: string; questions: RikiExerciseQuestion[] };
export type RikiExercise = { lesson: number; kind: RikiExerciseKind; title: string; groups: RikiExerciseGroup[] };

export type RikiTestKind = 'kanji' | 'review' | 'midterm';
/** A Riki ability test the owner completed; `lessons` is the covered range, null for the mid-course test. */
export type RikiTest = { id: number; title: string; kind: RikiTestKind; lessons: [number, number] | null; groups: RikiExerciseGroup[] };

export const rikiWords = vocabularyData.words as RikiWord[];
export const rikiKanji = kanjiData.lessons as { lesson: number; sets: RikiKanjiSet[] }[];
export const rikiGrammar = grammarData.lessons as RikiGrammarLesson[];
export const rikiPassages = readingData.passages as RikiPassage[];
export const rikiExercises = exerciseData.exercises as RikiExercise[];
export const rikiTests = testData.tests as RikiTest[];
export const rikiLessonTitles = new Map(vocabularyData.lessons.map(item => [item.lesson, item.title]));
export const rikiLessons = [...rikiLessonTitles.keys()].sort((a, b) => a - b);

export const wordsOf = (lesson: number) => rikiWords.filter(word => word.lesson === lesson);
export const kanjiOf = (lesson: number) => rikiKanji.find(item => item.lesson === lesson)?.sets ?? [];
export const grammarOf = (lesson: number) => rikiGrammar.find(item => item.lesson === lesson)?.points ?? [];
export const passageOf = (lesson: number) => rikiPassages.find(item => item.lesson === lesson);
export const exercisesOf = (lesson: number) => rikiExercises.filter(item => item.lesson === lesson);

/** Answer-once questions (choice and true/false) as option lists; true/false keeps 正しい first. */
export const TRUE_FALSE_OPTIONS = ['{正|ただ}しい（○）', '{正|ただ}しくない（×）'];
export function choiceQuestions(questions: RikiQuestion[]) {
  return questions.flatMap(question => {
    if (question.type === 'open') return [];
    const { explanation = '', optionNotes, explanationBy, optionNotesBy } = question;
    const feedback = { explanation, ...(optionNotes ? { optionNotes } : {}), ...(explanationBy ? { explanationBy } : {}), ...(optionNotesBy ? { optionNotesBy } : {}) };
    return question.type === 'choice'
      ? [{ question: question.question, options: question.options, answer: question.answer, ...feedback }]
      : [{ question: question.question, options: TRUE_FALSE_OPTIONS, answer: question.answer ? 0 : 1, ...feedback }];
  });
}
export const openQuestions = (questions: RikiQuestion[]) => questions.filter((question): question is Extract<RikiQuestion, { type: 'open' }> => question.type === 'open');
