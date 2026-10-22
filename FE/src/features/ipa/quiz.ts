import { ipaLessonGroups, type IpaGroupSlug } from "./lab-catalog";

export type IpaQuizScope = IpaGroupSlug | "all";

export interface IpaQuizQuestion {
  id: string;
  group: IpaGroupSlug;
  groupTitle: string;
  symbol: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
}

export interface IpaQuizAnswer {
  question: IpaQuizQuestion;
  selectedAnswer: string;
  correct: boolean;
}

const allLessons = ipaLessonGroups.flatMap(group => group.lessons.map(sound => ({ group, sound })));

export function buildQuizQuestions(scope: IpaQuizScope, count: 10 | 20): IpaQuizQuestion[] {
  const source = scope === "all" ? allLessons : allLessons.filter(item => item.group.slug === scope);
  return Array.from({ length: count }, (_, index) => {
    const current = source[index % source.length];
    const exampleIndex = Math.floor(index / source.length) % current.sound.examples.length;
    const word = current.sound.examples[exampleIndex];
    const askForSymbol = index % 2 === 1;
    if (askForSymbol) {
      const distractors = takeRotated(allLessons.map(item => item.sound.symbol), current.sound.symbol, index, 3);
      return {
        id: `${scope}-${index}-${current.sound.symbol}`,
        group: current.group.slug,
        groupTitle: current.group.title,
        symbol: current.sound.symbol,
        prompt: `Trong IPA Lab, từ “${word}” được dùng để luyện âm nào?`,
        options: rotate([current.sound.symbol, ...distractors], index),
        correctAnswer: current.sound.symbol,
      };
    }
    const distractorPool = [...new Set(allLessons.flatMap(item => [...item.sound.examples]))]
      .filter(option => !current.sound.examples.includes(option));
    const distractors = Array.from({ length: 3 }, (_, distractorIndex) => distractorPool[(index * 3 + distractorIndex) % distractorPool.length]);
    return {
      id: `${scope}-${index}-${current.sound.symbol}`,
      group: current.group.slug,
      groupTitle: current.group.title,
      symbol: current.sound.symbol,
      prompt: `Từ nào đang được dùng để luyện âm ${current.sound.symbol} trong IPA Lab?`,
      options: rotate([word, ...distractors], index),
      correctAnswer: word,
    };
  });
}

function takeRotated(values: string[], excluded: string, offset: number, count: number) {
  const unique = [...new Set(values)].filter(value => value !== excluded);
  return Array.from({ length: count }, (_, index) => unique[(offset + index) % unique.length]);
}

function rotate<T>(values: T[], offset: number) {
  const shift = offset % values.length;
  return [...values.slice(shift), ...values.slice(0, shift)];
}
