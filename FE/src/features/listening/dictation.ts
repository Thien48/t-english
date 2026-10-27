import { additionalDictationSentences } from "./additional-lessons";
export const dictationSentences: Record<string, readonly string[]> = {
  ...additionalDictationSentences,
  "fox-grapes": [
    "A hungry Fox saw some fine bunches of Grapes",
    "But it was all in vain, for they were just out of reach:",
    "I thought those Grapes were ripe, but I see now they are quite sour."
  ],
  "wind-sun": [
    "A dispute arose between the North Wind and the Sun, each claiming that he was stronger than the other.",
    "Then came the turn of the Sun.",
    "Persuasion is better than force."
  ]
};

export function normalizeDictation(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/['’‘]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
export function matchesDictation(answer: string, sentence: string) {
  return answer.length <= 500 && normalizeDictation(answer) !== "" && normalizeDictation(answer) === normalizeDictation(sentence);
}
