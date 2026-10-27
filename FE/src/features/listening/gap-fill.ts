import { additionalGapExercises } from "./additional-lessons";
import { normalizeDictation } from "./dictation";
export type GapFillExercise = { id: string; clip: string; sentence: string; answer: string; acceptedAnswers?: readonly string[] };
// Excerpts aligned to bundled human recordings.
export const gapFillExercises: Record<string, readonly GapFillExercise[]> = {
  ...additionalGapExercises,
  "fox-grapes": [
    {
      "id": "1",
      "clip": "A hungry Fox saw some fine bunches of Grapes",
      "sentence": "A hungry Fox saw some fine bunches of Grapes",
      "answer": "Grapes"
    },
    {
      "id": "2",
      "clip": "hanging from a vine that was trained along a high trellis",
      "sentence": "hanging from a vine that was trained along a high trellis",
      "answer": "vine"
    },
    {
      "id": "3",
      "clip": "and did his best to reach them by jumping as high as he could into the air.",
      "sentence": "and did his best to reach them by jumping as high as he could into the air.",
      "answer": "jumping"
    },
    {
      "id": "4",
      "clip": "But it was all in vain, for they were just out of reach:",
      "sentence": "But it was all in vain, for they were just out of reach:",
      "answer": "reach"
    },
    {
      "id": "5",
      "clip": "I thought those Grapes were ripe, but I see now they are quite sour.",
      "sentence": "I thought those Grapes were ripe, but I see now they are quite sour.",
      "answer": "sour"
    }
  ],
  "wind-sun": [
    {
      "id": "1",
      "clip": "A dispute arose between the North Wind and the Sun, each claiming that he was stronger than the other.",
      "sentence": "A dispute arose between the North Wind and the Sun, each claiming that he was stronger than the other.",
      "answer": "stronger"
    },
    {
      "id": "2",
      "clip": "At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.",
      "sentence": "At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.",
      "answer": "cloak"
    },
    {
      "id": "3",
      "clip": "The North Wind had the first try;",
      "sentence": "The North Wind had the first try;",
      "answer": "first"
    },
    {
      "id": "4",
      "clip": "Then came the turn of the Sun.",
      "sentence": "Then came the turn of the Sun.",
      "answer": "Sun"
    },
    {
      "id": "5",
      "clip": "Persuasion is better than force.",
      "sentence": "Persuasion is better than force.",
      "answer": "force"
    }
  ]
};
export function gapParts(item: GapFillExercise) {
  const at = item.sentence.toLowerCase().indexOf(item.answer.toLowerCase());
  return { before: item.sentence.slice(0, at), after: item.sentence.slice(at + item.answer.length) };
}
export function matchesGapFill(value: string, item: GapFillExercise) {
  return value.length <= 80 && [item.answer, ...(item.acceptedAnswers ?? [])].some(answer => normalizeDictation(value) === normalizeDictation(answer));
}

export function sourceClipRange(script: string, clip: string) {
  const start = script.indexOf(clip);
  if (start < 0 || !clip.trim()) throw new Error("Listening excerpt must belong to the lesson script.");
  const sentences = [...script.matchAll(/[^.!?]+[.!?]+|[^.!?]+$/g)];
  const end = start + clip.length;
  const first = sentences.findIndex(sentence => start < sentence.index! + sentence[0].length);
  const last = sentences.findIndex(sentence => end <= sentence.index! + sentence[0].length);
  return { start, end, first: first + 1, last: last + 1, total: sentences.length };
}
