import { ipaLessonGroups, type IpaGroupSlug, type IpaLessonGroup } from "./lab-catalog";
import { quizLexicon, type QuizWord } from "./quiz-lexicon";

export type IpaSoundQuizScope = { kind: "sound"; soundKey: string; contrastSoundKey?: string };
export type IpaQuizScope = IpaGroupSlug | "all" | IpaSoundQuizScope;
export type IpaQuizQuestionType = "sound-identification" | "odd-one-out";
export type IpaQuizDifficulty = "basic" | "advanced";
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
  /** Advanced questions resist spelling clues; advanced identification may play a word without the sound. */
  difficulty?: "advanced";
  /** Advanced identification: the closest-sounding option on the other side of the contrast. */
  confusable?: { word: string; transcription: string };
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

/** k random items without shuffling the whole list (partial Fisher–Yates on a copy). */
function sample<T>(values: readonly T[], k: number, random: QuizRandom): T[] {
  const copy = [...values]; const count = Math.min(k, copy.length);
  for (let i = 0; i < count; i++) { const j = i + Math.floor(random() * (copy.length - i)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy.slice(0, count);
}
/** Phoneme-level edit distance: 1 means a minimal pair such as coat /kəʊt/ and goat /ɡəʊt/. */
export function phonemeDistance(a: QuizWord, b: QuizWord): number {
  const x = a.phonemes, y = b.phonemes; let previous = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const row = [i];
    for (let j = 1; j <= y.length; j++) row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    previous = row;
  }
  return previous[y.length];
}
const letters = (word: QuizWord) => new Set(word.word.toLowerCase().replace(/[^a-z]/g, ""));
/** True when a letter appears in all three matching words but not in the odd one, so spelling alone gives it away. */
export function hasSpellingTell(matches: readonly QuizWord[], outsider: QuizWord): boolean {
  const odd = letters(outsider); const [first, ...rest] = matches.map(letters);
  return [...first].some(letter => rest.every(set => set.has(letter)) && !odd.has(letter));
}
const partitions = new Map<string, { matches: QuizWord[]; outsiders: QuizWord[] }>();
function partition(symbol: string) {
  let cached = partitions.get(symbol);
  if (!cached) {
    cached = { matches: quizLexicon.filter(word => containsSound(word, symbol)), outsiders: quizLexicon.filter(word => !containsSound(word, symbol)) };
    partitions.set(symbol, cached);
  }
  return cached;
}

export function buildQuizQuestions(scope: IpaQuizScope, count: 10 | 20, types: IpaQuizQuestionType[] = allQuizQuestionTypes, random: QuizRandom = Math.random, difficulty: IpaQuizDifficulty = "basic"): IpaQuizQuestion[] {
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
  const advanced = difficulty === "advanced";
  return Array.from({ length: count }, (_, index) => {
    const group = groups[index % groups.length];
    const lessons = sounds.get(group.slug)!;
    const sound = lessons[Math.floor(index / groups.length) % lessons.length];
    const type = questionTypes[index];
    const { matches, outsiders } = partition(sound.symbol);
    const contrastOutsiders = contrastSymbol ? outsiders.filter(word => containsSound(word, contrastSymbol)) : [];
    if (matches.length < 3 || outsiders.length < 3) throw new Error(`Incomplete quiz lexicon for ${sound.symbol}`);
    // Words without the sound; with a contrast sound, only words that carry the contrast.
    const others = contrastOutsiders.length >= 3 ? contrastOutsiders : outsiders;
    const base = { group: group.slug, groupTitle: group.title, symbol: sound.symbol, contrastSymbol, type };
    for (let attempt = 0; attempt < 200; attempt++) {
      if (advanced && type === "sound-identification") {
        // Play a word from either side of the contrast; the options are the closest-sounding words from both sides.
        const played = random() < 0.5 ? matches[Math.floor(random() * matches.length)] : others[Math.floor(random() * others.length)];
        const pool = [...matches, ...others].filter(word => word !== played)
          .map(word => ({ word, rank: phonemeDistance(played, word) + random() * 0.5 }))
          .sort((a, b) => a.rank - b.rank).slice(0, 6 + Math.floor(attempt / 20)).map(item => item.word);
        // Always keep the closest word (often a minimal pair), then two more from the near pool.
        const distractors = [pool[0], ...sample(pool.slice(1), 2, random)];
        const options = [played, ...distractors];
        const targets = options.filter(word => containsSound(word, sound.symbol));
        if (!targets.length || targets.length === options.length) continue;
        const signature = `advanced:${type}:${sound.symbol}:${played.word}:${options.map(word => word.word).sort().join("|")}`;
        if (used.has(signature)) continue;
        used.add(signature);
        const playedHasSound = containsSound(played, sound.symbol);
        const confusable = distractors.filter(word => containsSound(word, sound.symbol) !== playedHasSound)
          .toSorted((a, b) => phonemeDistance(played, a) - phonemeDistance(played, b))[0];
        return {
          ...base, id: signature, difficulty: "advanced" as const,
          prompt: `Bạn nghe thấy từ nào? Các lựa chọn đọc gần giống nhau; chú ý âm ${sound.symbol}.`,
          options: placeAnswer(options, played.word, slots[index], random),
          correctAnswer: played.word, answerWord: played.word, answerSymbol: played.transcription,
          confusable: confusable && phonemeDistance(played, confusable) <= 2 ? { word: confusable.word, transcription: confusable.transcription } : undefined,
          explanation: `Từ được phát là ${played.word} ${played.transcription}; từ này ${playedHasSound ? "có" : "không có"} âm ${sound.symbol}.`,
        };
      }
      const selected = sample(matches, type === "odd-one-out" ? 3 : 1, random);
      const other = sample(others, type === "odd-one-out" ? 1 : 3, random);
      // Advanced odd-one-out rejects sets where a letter shared by the three matches betrays the odd word.
      if (advanced && type === "odd-one-out" && attempt < 150 && hasSpellingTell(selected, other[0])) continue;
      const answer = type === "odd-one-out" ? other[0] : selected[0];
      const signature = `${advanced ? "advanced:" : ""}${type}:${sound.symbol}:${[...selected, ...other].map(word => word.word).sort().join("|")}`;
      if (used.has(signature)) continue;
      used.add(signature);
      return {
        ...base, id: signature, ...(advanced ? { difficulty: "advanced" as const } : {}),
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
