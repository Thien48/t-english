import { describe, expect, it } from "vitest";
import { ipaContrastBySoundKey, ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { quizLexicon } from "@/features/ipa/quiz-lexicon";
import { allQuizQuestionTypes, buildQuizQuestions, containsSound, hasSpellingTell, phonemeDistance, reshuffleQuestions, type IpaQuizQuestionType } from "@/features/ipa/quiz";

function seeded(seed: number) { let state = seed; return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; }; }
const choices: IpaQuizQuestionType[][] = [["sound-identification"], ["odd-one-out"], allQuizQuestionTypes];

describe("IPA quiz validity", () => {
  it("covers every catalog sound with at least three distinct matching words", () => {
    expect(new Set(quizLexicon.map(word => word.word)).size).toBe(quizLexicon.length);
    for (const sound of ipaLessonGroups.flatMap(group => group.lessons)) expect(quizLexicon.filter(word => containsSound(word, sound.symbol)).length, sound.symbol).toBeGreaterThanOrEqual(3);
  });
  it("recognizes all phonemes in words, whole diphthongs/affricates and non-rhotic British car", () => {
    const word = (text: string) => quizLexicon.find(entry => entry.word === text)!;
    expect(containsSound(word("cat"), "/t/")).toBe(true);
    expect(containsSound(word("cat"), "/æ/")).toBe(true);
    expect(containsSound(word("sun"), "/n/")).toBe(true);
    expect(containsSound(word("sun"), "/ʌ/")).toBe(true);
    expect(containsSound(word("chair"), "/t/")).toBe(false);
    expect(containsSound(word("chair"), "/tʃ/")).toBe(true);
    expect(containsSound(word("near"), "/ə/")).toBe(false);
    expect(containsSound(word("car"), "/r/")).toBe(false);
  });
  // Exhaustive: ~1,600 generated sets. Give it room when the whole suite runs in parallel.
  it("has one valid answer, unique words/questions and balanced slots in all scope/count/type combinations across 30 seeds", { timeout: 15_000 }, () => {
    for (let seed = 1; seed <= 30; seed++) for (const scope of ["all", ...ipaLessonGroups.map(group => group.slug)] as const) for (const count of [10, 20] as const) for (const types of choices) {
      const questions = buildQuizQuestions(scope, count, types, seeded(seed));
      expect(questions).toHaveLength(count);
      expect(new Set(questions.map(question => question.id)).size).toBe(count);
      const slots = [0, 0, 0, 0];
      for (const question of questions) {
        expect(types).toContain(question.type);
        if (scope !== "all") expect(question.group).toBe(scope);
        expect(new Set(question.options.map(option => option.word)).size).toBe(4);
        const valid = question.options.filter(option => question.type === "sound-identification" ? containsSound(option, question.symbol) : !containsSound(option, question.symbol));
        expect(valid).toHaveLength(1);
        expect(valid[0].word).toBe(question.correctAnswer);
        slots[question.options.findIndex(option => option.word === question.correctAnswer)]++;
      }
      expect(Math.max(...slots) - Math.min(...slots)).toBeLessThanOrEqual(1);
      if (scope === "all") {
        const groupCounts = ipaLessonGroups.map(group => questions.filter(question => question.group === group.slug).length);
        expect(Math.min(...groupCounts)).toBeGreaterThan(0);
        expect(Math.max(...groupCounts) - Math.min(...groupCounts)).toBeLessThanOrEqual(1);
      }
      if (types.length === 2) expect(questions.filter(question => question.type === types[0])).toHaveLength(count / 2);
    }
  });
  it("keeps every sound-card quiz fixed to its selected sound", () => {
    for (const group of ipaLessonGroups) for (const lesson of group.lessons) for (const count of [10, 20] as const) for (const types of choices) {
      const contrast = ipaLessonGroups.flatMap(item => item.lessons).find(item => item.key === ipaContrastBySoundKey[lesson.key])!;
      const contrastCandidates = quizLexicon.filter(word => containsSound(word, contrast.symbol) && !containsSound(word, lesson.symbol));
      expect(contrastCandidates.length, `${lesson.symbol} vs ${contrast.symbol}`).toBeGreaterThanOrEqual(3);
      let questions: ReturnType<typeof buildQuizQuestions>;
      try {
        questions = buildQuizQuestions({ kind: "sound", soundKey: lesson.key, contrastSoundKey: contrast.key }, count, types, seeded(count + lesson.key.length + types.length));
      } catch (error) {
        throw new Error(`${lesson.symbol} vs ${contrast.symbol}, ${count} questions, ${types.join("+")}`, { cause: error });
      }
      expect(questions).toHaveLength(count);
      expect(new Set(questions.map(question => question.symbol))).toEqual(new Set([lesson.symbol]));
      expect(new Set(questions.map(question => question.contrastSymbol))).toEqual(new Set([contrast.symbol]));
      expect(new Set(questions.map(question => question.group))).toEqual(new Set([group.slug]));
      for (const question of questions) {
        const valid = question.options.filter(option => question.type === "sound-identification" ? containsSound(option, lesson.symbol) : !containsSound(option, lesson.symbol));
        expect(valid).toHaveLength(1);
        expect(valid[0].word).toBe(question.correctAnswer);
        const contrasts = question.options.filter(option => containsSound(option, contrast.symbol) && !containsSound(option, lesson.symbol));
        expect(contrasts).toHaveLength(question.type === "sound-identification" ? 3 : 1);
      }
    }
    expect(buildQuizQuestions({ kind: "sound", soundKey: "missing" }, 10)).toEqual([]);
  });
  it("defines one valid, non-self contrast for all 44 lesson videos", () => {
    const lessons = ipaLessonGroups.flatMap(group => group.lessons);
    const lessonKeys = lessons.map(lesson => lesson.key).sort();
    expect(Object.keys(ipaContrastBySoundKey).sort()).toEqual(lessonKeys);
    for (const lesson of lessons) {
      const contrast = lessons.find(candidate => candidate.key === ipaContrastBySoundKey[lesson.key]);
      expect(contrast, lesson.key).toBeDefined();
      expect(contrast?.key).not.toBe(lesson.key);
    }
  });
  it("builds advanced sets that resist spelling and use close-sounding options", () => {
    const lessons = ipaLessonGroups.flatMap(group => group.lessons);
    let tells = 0, kTells = 0, oddCount = 0, closeIdentification = 0, identificationCount = 0;
    for (const lesson of lessons) for (const seed of [3, 7]) {
      const contrast = lessons.find(item => item.key === ipaContrastBySoundKey[lesson.key])!;
      const questions = buildQuizQuestions({ kind: "sound", soundKey: lesson.key, contrastSoundKey: contrast.key }, 10, allQuizQuestionTypes, seeded(seed), "advanced");
      expect(questions).toHaveLength(10); expect(new Set(questions.map(question => question.id)).size).toBe(10);
      for (const question of questions) {
        expect(question.difficulty).toBe("advanced");
        expect(new Set(question.options.map(option => option.word)).size).toBe(4);
        expect(question.options.map(option => option.word)).toContain(question.correctAnswer);
        const withSound = question.options.filter(option => containsSound(option, lesson.symbol));
        if (question.type === "odd-one-out") {
          oddCount++;
          expect(withSound).toHaveLength(3); expect(withSound.map(option => option.word)).not.toContain(question.correctAnswer);
          const odd = question.options.find(option => option.word === question.correctAnswer)!;
          expect(containsSound(odd, contrast.symbol)).toBe(true);
          if (hasSpellingTell(withSound, odd)) { tells++; if (lesson.symbol === "/k/") kTells++; }
        } else {
          identificationCount++;
          // Both sides of the contrast appear, so the prompt's sound cannot single out the answer.
          expect(withSound.length).toBeGreaterThan(0); expect(withSound.length).toBeLessThan(4);
          for (const option of question.options.filter(item => !containsSound(item, lesson.symbol))) expect(containsSound(option, contrast.symbol)).toBe(true);
          const played = question.options.find(option => option.word === question.correctAnswer)!;
          if (question.options.some(option => option !== played && phonemeDistance(played, option) <= 2)) closeIdentification++;
        }
      }
    }
    // A few consonants (/b/, /tʃ/, /l/, /m/) are spelled so regularly that no trap word exists; the rest are clue-free.
    expect(tells / oddCount).toBeLessThan(0.15);
    expect(kTells).toBe(0);
    // The closest available word is always offered; rarer sounds (/ʒ/, /ʊə/, /ɔɪ/…) have no near neighbour in the list yet.
    expect(closeIdentification / identificationCount).toBeGreaterThan(0.75);
    // Basic mode is unchanged in shape and still offers the familiar spelling-led sets.
    expect(buildQuizQuestions("all", 10, allQuizQuestionTypes, seeded(5)).every(question => question.difficulty === undefined)).toBe(true);
    const coat = quizLexicon.find(word => word.word === "coat")!, goat = quizLexicon.find(word => word.word === "goat")!;
    expect(phonemeDistance(coat, goat)).toBe(1);
  });
  it("varies real sessions, keeps seeded runs reproducible and reshuffles only requested missed items", () => {
    const first = buildQuizQuestions("all", 20, allQuizQuestionTypes, seeded(17));
    expect(buildQuizQuestions("all", 20, allQuizQuestionTypes, seeded(17))).toEqual(first);
    expect(buildQuizQuestions("all", 20, allQuizQuestionTypes, seeded(18))).not.toEqual(first);
    const missed = first.slice(0, 3);
    const retry = reshuffleQuestions(missed, seeded(19));
    expect(retry.map(question => question.id).sort()).toEqual(missed.map(question => question.id).sort());
    expect(retry).not.toEqual(missed);
    expect(reshuffleQuestions([], seeded(1))).toEqual([]);
    expect(buildQuizQuestions("all", 10, [])).toEqual([]);
  });
});
