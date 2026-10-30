import { ipaLessonGroups, type IpaGroupSlug, type IpaLessonGroup } from "./lab-catalog";
import { quizLexicon, type QuizWord } from "./quiz-lexicon";

export type IpaSoundQuizScope = { kind: "sound"; soundKey: string; contrastSoundKey?: string };
export type IpaQuizScope = IpaGroupSlug | "all" | IpaSoundQuizScope;
export type IpaQuizQuestionType = "sound-identification" | "odd-one-out";
export const allQuizQuestionTypes: IpaQuizQuestionType[] = ["sound-identification", "odd-one-out"];
export type IpaQuizOption = QuizWord;
export interface IpaQuizQuestion {
  id: string;
  group: IpaGroupSlug;
  groupTitle: string;
  symbol: string;
  prompt: string;
  options: IpaQuizOption[];
  correctAnswer: string;
  answerWord: string;
  answerSymbol: string;
  contrastSymbol?: string;
  type: IpaQuizQuestionType;
  explanation: string;
}
export interface IpaQuizAnswer { question: IpaQuizQuestion; selectedAnswer: string; correct: boolean }
export type QuizRandom = () => number;

export function targetPhoneme(symbol: string): string { return symbol === "/e/ or /ɛ/" ? "e" : symbol.replaceAll("/", ""); }
export function containsSound(word: QuizWord, symbol: string): boolean { return word.phonemes.includes(targetPhoneme(symbol)); }
export function shuffle<T>(values: readonly T[], random: QuizRandom): T[] {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function answerSlots(count: number, random: QuizRandom) { return shuffle(Array.from({ length: count }, (_, i) => i % 4), random); }
function placeAnswer(options: readonly QuizWord[], correct: string, slot: number, random: QuizRandom): QuizWord[] {
  const distractors = shuffle(options.filter(option => option.word !== correct), random);
  distractors.splice(slot, 0, options.find(option => option.word === correct)!);
  return distractors;
}

export function buildQuizQuestions(scope: IpaQuizScope, count: 10 | 20, types: IpaQuizQuestionType[] = allQuizQuestionTypes, random: QuizRandom = Math.random): IpaQuizQuestion[] {
  if (!types.length) return [];
  let scopedGroups: IpaLessonGroup[];
  let contrastSymbol: string | undefined;
  if (scope === "all") scopedGroups = ipaLessonGroups;
  else if (typeof scope === "string") scopedGroups = ipaLessonGroups.filter(group => group.slug === scope);
  else {
    scopedGroups = ipaLessonGroups.flatMap(group => {
      const selected = group.lessons.find(lesson => lesson.key === scope.soundKey);
      return selected ? [{ ...group, lessons: [selected] }] : [];
    });
    contrastSymbol = ipaLessonGroups.flatMap(group => group.lessons).find(lesson => lesson.key === scope.contrastSoundKey)?.symbol;
  }
  const groups = shuffle(scopedGroups, random);
  if (!groups.length) return [];
  const sounds = new Map(groups.map(group => [group.slug, shuffle(group.lessons, random)]));
  const questionTypes = shuffle(Array.from({ length: count }, (_, i) => types[i % types.length]), random);
  const slots = answerSlots(count, random);
  const used = new Set<string>();
  return Array.from({ length: count }, (_, index) => {
    const group = groups[index % groups.length];
    const lessons = sounds.get(group.slug)!;
    const sound = lessons[Math.floor(index / groups.length) % lessons.length];
    const type = questionTypes[index];
    const matches = quizLexicon.filter(word => containsSound(word, sound.symbol));
    const outsiders = quizLexicon.filter(word => !containsSound(word, sound.symbol));
    const contrastOutsiders = contrastSymbol ? outsiders.filter(word => containsSound(word, contrastSymbol)) : [];
    if (matches.length < 3 || outsiders.length < 3) throw new Error(`Incomplete quiz lexicon for ${sound.symbol}`);
    for (let attempt = 0; attempt < 200; attempt++) {
      const selected = shuffle(matches, random).slice(0, type === "odd-one-out" ? 3 : 1);
      const preferred = shuffle(contrastOutsiders, random);
      const preferredWords = new Set(preferred.map(word => word.word));
      const other = [...preferred, ...shuffle(outsiders.filter(word => !preferredWords.has(word.word)), random)]
        .slice(0, type === "odd-one-out" ? 1 : 3);
      const answer = type === "odd-one-out" ? other[0] : selected[0];
      const signature = `${type}:${sound.symbol}:${[...selected, ...other].map(word => word.word).sort().join("|")}`;
      if (used.has(signature)) continue;
      used.add(signature);
      return {
        id: signature, group: group.slug, groupTitle: group.title, symbol: sound.symbol, contrastSymbol, type,
        prompt: type === "sound-identification" ? `Bạn nghe thấy từ nào? Nghe từ có âm ${sound.symbol}.` : `Ba trong bốn từ chứa âm ${sound.symbol}. Hãy chọn từ khác biệt.`,
        options: placeAnswer([...selected, ...other], answer.word, slots[index], random),
        correctAnswer: answer.word, answerWord: answer.word, answerSymbol: answer.transcription,
        explanation: type === "sound-identification"
          ? `Từ được phát là ${answer.word} ${answer.transcription}; từ này chứa âm ${sound.symbol}.`
          : `${answer.word} ${answer.transcription} không chứa âm ${sound.symbol}. Ba từ còn lại đều chứa âm này theo phiên âm dùng trong bài.`,
      };
    }
    throw new Error("Unable to produce a distinct quiz question");
  });
}

export function reshuffleQuestions(questions: readonly IpaQuizQuestion[], random: QuizRandom = Math.random): IpaQuizQuestion[] {
  const slots = answerSlots(questions.length, random);
  return shuffle(questions, random).map((question, index) => ({ ...question, options: placeAnswer(question.options, question.correctAnswer, slots[index], random) }));
}
