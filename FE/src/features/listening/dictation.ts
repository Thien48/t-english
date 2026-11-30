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

export { matchesDictation, normalizeDictation } from "./dictation-logic";
