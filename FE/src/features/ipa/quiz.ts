import { ipaLessonGroups, type IpaGroupSlug } from "./lab-catalog";

export type IpaQuizScope = IpaGroupSlug | "all";
export type IpaQuizQuestionType = "minimal-pair" | "odd-one-out";

export const allQuizQuestionTypes: IpaQuizQuestionType[] = ["minimal-pair", "odd-one-out"];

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
  type: IpaQuizQuestionType;
}

export interface IpaQuizOption {
  word: string;
  symbol: string;
}

export interface IpaQuizAnswer {
  question: IpaQuizQuestion;
  selectedAnswer: string;
  correct: boolean;
}

const allLessons = ipaLessonGroups.flatMap(group => group.lessons.map(sound => ({ group, sound })));

export function buildQuizQuestions(scope: IpaQuizScope, count: 10 | 20, types: IpaQuizQuestionType[] = allQuizQuestionTypes): IpaQuizQuestion[] {
  if (types.length === 0) return [];
  const source = scope === "all" ? allLessons : allLessons.filter(item => item.group.slug === scope);
  return Array.from({ length: count }, (_, index) => {
    const current = source[index % source.length];
    const exampleIndex = Math.floor(index / source.length) % current.sound.examples.length;
    const word = current.sound.examples[exampleIndex];
    const type = types[index % types.length];
    if (type === "minimal-pair") {
      const distractors = takeRotated(allLessons, current.sound.symbol, index, 3)
        .map((item, distractorIndex) => ({ word: item.sound.examples[(index + distractorIndex) % item.sound.examples.length], symbol: item.sound.symbol }));
      return {
        id: `${scope}-${index}-${current.sound.symbol}`,
        group: current.group.slug,
        groupTitle: current.group.title,
        symbol: current.sound.symbol,
        prompt: `Từ nào chứa âm ${current.sound.symbol}?`,
        options: rotate([{ word, symbol: current.sound.symbol }, ...distractors], index),
        correctAnswer: word,
        answerWord: word,
        answerSymbol: current.sound.symbol,
        type,
      };
    }
    const outsider = allLessons.find((item, offset) => item.sound.symbol !== current.sound.symbol && offset >= index % allLessons.length)
      ?? allLessons.find(item => item.sound.symbol !== current.sound.symbol)!;
    const outsiderWord = outsider.sound.examples[index % outsider.sound.examples.length];
    return {
      id: `${scope}-${index}-${current.sound.symbol}`,
      group: current.group.slug,
      groupTitle: current.group.title,
      symbol: current.sound.symbol,
      prompt: `Ba từ cùng luyện âm ${current.sound.symbol}. Từ nào có âm khác?`,
      options: rotate([
        ...current.sound.examples.map(example => ({ word: example, symbol: current.sound.symbol })),
        { word: outsiderWord, symbol: outsider.sound.symbol },
      ], index),
      correctAnswer: outsiderWord,
      answerWord: outsiderWord,
      answerSymbol: outsider.sound.symbol,
      type,
    };
  });
}

function takeRotated(values: typeof allLessons, excludedSymbol: string, offset: number, count: number) {
  const unique = values.filter(item => item.sound.symbol !== excludedSymbol);
  return Array.from({ length: count }, (_, index) => unique[(offset + index) % unique.length]);
}

function rotate<T>(values: T[], offset: number) {
  const shift = offset % values.length;
  return [...values.slice(shift), ...values.slice(0, shift)];
}
