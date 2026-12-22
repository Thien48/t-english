import setIndex from "@/features/word-sets/data/sets.json";
import { buildSchedule } from "@/features/toeic-path/schedule";
import { grammarPointById } from "@/features/grammar/points";
import type { CourseUnit, UnitLesson } from "./phase1-units";

/**
 * COURSE-005 (part 1): the IELTS 6.5 track, units 29–72 (harness/english-path-plan.md, stage 2I). The learner picks
 * Academic or General Training at unit 29; only Reading and Writing Task 1 differ, so switching keeps every other mark.
 *  - 2I-a (29–48, B1): Listening Sections 2–3, Speaking Parts 1–3, Task 1 and Task 2 in turn, one B1 grammar point a unit.
 *  - 2I-b (49–64, B2): Section 4 and B2 sets, B2 reading, Part 3 discussion, B2 grammar, descriptor-based self-review.
 *  - 2I-c (65–72): the full-length timed IELTS practice test (TEST-002), writing and
 *    speaking with the descriptor self-review.
 * The app has only a few IELTS B1–B2 lessons per skill, so lessons repeat across these 44 units and are marked review.
 */
export type IeltsVariant = "academic" | "general_training";
type Pair = readonly [id: string, title: string];

const listeningA: Pair[] = [
  ["ielts-l-park-map", "Labelling a map: Lakeside Nature Park"], ["ielts-m-group-project", "Matching: sharing out a group project"],
  ["ielts-x-community-garden", "Multiple answers: a community garden"], ["ielts-c-class-trip", "Table completion: choosing a class trip"],
  ["ielts-l-sports-centre", "Labelling a plan: Riverside Sports Centre"], ["ielts-x-science-project", "Multiple answers: planning a science project"],
  ["ielts-m-festival", "Matching: a summer festival"], ["ielts-m-modules", "Matching: choosing university modules"], ["ielts-l-museum-plan", "Labelling a plan: City Science Museum"],
];
const listeningB: Pair[] = [
  ["ielts-x-heat-islands", "Multiple answers: urban heat islands"], ["ielts-c-honey-bees", "Note completion: a honey bee colony"], ["ielts-c-glass-recycling", "Flow-chart completion: recycling glass"],
  ["ielts-l-museum-plan", "Labelling a plan: City Science Museum"], ["ielts-m-modules", "Matching: choosing university modules"], ["ielts-m-festival", "Matching: a summer festival"],
];
const readingA: Record<IeltsVariant, Pair[]> = {
  academic: [["exam-ielts-ac-city-bees", "IELTS Academic: Bees in the city"], ["exam-ielts-ac-city-trees", "IELTS Academic: Why cities need more trees"], ["exam-ielts-ac-coffee", "IELTS Academic: Coffee from farm to cup"]],
  general_training: [["exam-ielts-gt-evening-courses", "IELTS General Training: Evening courses"], ["exam-ielts-gt-home-working", "IELTS General Training: Working from home guidelines"], ["exam-ielts-gt-gyms", "IELTS General Training: Choosing a gym"]],
};
const sharedB2Reading: Pair[] = [["ielts-confidence-arrogance", "Confidence and arrogance"], ["ielts-loneliness-paradox", "The Loneliness Paradox"]];
const readingB: Record<IeltsVariant, Pair[]> = {
  academic: [["exam-ielts-ac-bicycle", "IELTS Academic: The development of the bicycle"], ["exam-ielts-ac-glass", "IELTS Academic: How glass is recycled"], ["exam-ielts-ac-adult-language", "IELTS Academic: Learning a language as an adult"], ...sharedB2Reading],
  general_training: [["exam-ielts-gt-first-week", "IELTS General Training: Your first week at work"], ["exam-ielts-gt-kitchen", "IELTS General Training: Food safety in the staff kitchen"], ["exam-ielts-gt-volunteering", "IELTS General Training: Volunteering abroad"], ...sharedB2Reading],
};
const speakingA: Pair[] = [
  ["speak-ielts1-b1-work-study", "IELTS Part 1: work and study"], ["speak-ielts2-b1-skill", "IELTS Part 2: a skill you learned"], ["speak-ielts1-b1-technology", "IELTS Part 1: technology"],
  ["speak-ielts2-b2-journey", "IELTS Part 2: a memorable journey"], ["speak-ielts3-b2-learning", "IELTS Part 3: learning new skills"], ["speak-ielts2-b2-film", "IELTS Part 2: a film that stayed with you"],
];
const speakingB: Pair[] = [
  ["speak-ielts3-b2-technology", "IELTS Part 3: technology and society"], ["speak-ielts2-b2-help", "IELTS Part 2: a time you helped someone"], ["speak-ielts3-b2-travel", "IELTS Part 3: travel and tourism"],
  ["speak-ielts3-b2-learning", "IELTS Part 3: learning new skills"], ["speak-ielts2-b2-journey", "IELTS Part 2: a memorable journey"], ["speak-ielts2-b2-film", "IELTS Part 2: a film that stayed with you"],
];
const task1: Record<IeltsVariant, Pair[]> = {
  academic: [["w3-chart-transport", "Bar chart: how students travel to university"], ["w3-chart-spending", "Table: how families spend their money"], ["w3-chart-recycling", "Process: how paper is recycled"]],
  general_training: [["w3-letter-sports-centre", "Letter: a complaint to a sports centre"], ["w3-letter-neighbour", "Letter: asking a neighbour for help"], ["w3-letter-reference", "Letter: asking a former manager for a reference"]],
};
const task2: Pair[] = [["w3-essay-ielts-volunteer", "Task 2 opinion: unpaid community work for young people"], ["w3-essay-ielts-museums", "Task 2 discussion: should museums be free?"], ["w3-essay-ielts-traffic", "Task 2 problem and solution: traffic congestion"]];
const grammarB1 = ["present-perfect-vs-past-simple", "present-perfect-continuous", "past-perfect", "used-to-would", "future-prediction-continuous", "second-third-conditionals", "simple-passive", "reported-speech", "modals-deduction", "modals-past", "obligation-modals", "question-tags"].map(id => `grammar.b1.${id}`);
const grammarB2 = ["mixed-conditionals", "wish-if-only", "passive-all-forms", "relative-clauses", "future-perfect", "narrative-tenses", "modals-past-speculation", "reporting-verbs", "gerund-infinitive", "cohesion-linkers", "participle-clauses", "nominalisation"].map(id => `grammar.b2.${id}`);

export const ieltsStages = [
  { id: "2I-a" as const, units: [29, 48] as const, cefr: "B1", title: { en: "B1 consolidation", vi: "Củng cố B1", es: "Consolidar B1" } },
  { id: "2I-b" as const, units: [49, 64] as const, cefr: "B1 → B2", title: { en: "Reaching B2", vi: "Lên B2", es: "Alcanzar B2" } },
  { id: "2I-c" as const, units: [65, 72] as const, cefr: "B2", title: { en: "Timed practice tests", vi: "Luyện đề có bấm giờ", es: "Exámenes cronometrados" } },
];
export const IELTS_LAST_UNIT = 72;
/** The last unit that has an IELTS track word set (data/tracks.json, VOCAB-020). */
export const IELTS_LAST_WORD_UNIT = 67;
const minutes = { listening: 40, reading: 45, speaking: 30, writing: 45, grammar: 45, words: 20, selfReview: 20, practice: 90 };

/** B1 and B2 word sets the first 28 weeks did not use: B1 over units 29–48, B2 over 49–64; none in the test stage. */
function wordSetsFor(unit: number) {
  const used = new Set(buildSchedule().slice(0, 28).flat().filter(task => task.kind === "words").map(task => task.ref));
  const pool = (level: string) => setIndex.filter(set => set.level === level && !used.has(set.id)).map(set => set.id);
  const slice = (sets: string[], from: number, to: number) => { const span = to - from + 1, index = unit - from; return sets.slice(Math.floor(index * sets.length / span), Math.floor((index + 1) * sets.length / span)); };
  // 19 B1 sets are left for 20 units, so stage 2I-a also takes the first B2 set and every unit gets at least one.
  const b2 = pool("b2");
  if (unit <= 48) return slice([...pool("b1"), b2[0]], 29, 48);
  if (unit <= 64) return slice(b2.slice(1), 49, 64);
  return [];
}

/** Units 29–72 for one variant. `seen` holds activity keys met in units 1–28, so repeats are marked review. */
export function ieltsTrackUnits(variant: IeltsVariant, seenBefore: ReadonlySet<string>): CourseUnit[] {
  const seen = new Set(seenBefore);
  const skill = (slot: "listening" | "reading" | "speaking" | "writing", pair: Pair): UnitLesson => {
    const key = `${slot}:${pair[0]}`; const lesson = { slot, section: slot, id: pair[0], title: pair[1], minutes: minutes[slot], review: seen.has(key) };
    seen.add(key); return lesson;
  };
  const units: CourseUnit[] = [];
  for (let number = 29; number <= IELTS_LAST_UNIT; number++) {
    const stage = number <= 48 ? "2I-a" : number <= 64 ? "2I-b" : "2I-c";
    const lessons: UnitLesson[] = [];
    for (const id of wordSetsFor(number)) lessons.push({ slot: "vocabulary", section: "word-sets", id, minutes: minutes.words, review: false });
    // VOCAB-021: the IELTS track set of the same number (units 29-67) sits beside the general set.
    if (number <= IELTS_LAST_WORD_UNIT) lessons.push({ slot: "vocabulary", section: "unit-words", id: `ielts-${number}`, minutes: minutes.words, review: false });
    let grammar: string | undefined;
    if (stage === "2I-c") {
      lessons.push({ slot: "review", section: "tests", id: "practice-ielts", minutes: minutes.practice, review: false });
    } else {
      const index = stage === "2I-a" ? number - 29 : number - 49;
      const points = stage === "2I-a" ? grammarB1 : grammarB2;
      // One new point a unit, then the stage's points again as review in its last units.
      grammar = points[index % points.length];
      lessons.push({ slot: "grammar", section: "grammar", id: grammar, minutes: minutes.grammar, review: index >= points.length } as UnitLesson);
      lessons.push(skill("listening", (stage === "2I-a" ? listeningA : listeningB)[index % (stage === "2I-a" ? listeningA : listeningB).length]));
      const reading = stage === "2I-a" ? readingA[variant] : readingB[variant];
      lessons.push(skill("reading", reading[index % reading.length]));
    }
    const offset = number - 29;
    lessons.push(skill("speaking", (stage === "2I-a" ? speakingA : speakingB)[offset % 6]));
    // Task 1 (the variant's letter or chart) and Task 2 essays take turns.
    lessons.push(skill("writing", offset % 2 === 0 ? task1[variant][(offset / 2) % 3] : task2[((offset - 1) / 2) % 3]));
    if (stage !== "2I-a") lessons.push({ slot: "review", section: "tests", id: "self-review", minutes: minutes.selfReview, review: false });
    units.push({ number, stage, cefr: stage === "2I-a" ? "B1" : stage === "2I-b" ? (number <= 56 ? "B1–B2" : "B2") : "B2", title: titleFor(number, stage, grammar, lessons.some(lesson => lesson.slot === "grammar" && lesson.review)), lessons, checkpoint: false });
  }
  return units;
}

/** A unit is named after its grammar point (a review unit says so); test-stage units are numbered. */
function titleFor(number: number, stage: string, grammar: string | undefined, review: boolean): CourseUnit["title"] {
  if (stage === "2I-c" || !grammar) { const n = number - 64; return { en: `Practice test ${n}`, vi: `Đề luyện ${n}`, es: `Examen de práctica ${n}` }; }
  const title = grammarPointById.get(grammar)!.title;
  return review ? { en: `Review: ${title.en}`, vi: `Ôn tập: ${title.vi}`, es: `Repaso: ${title.es}` } : { en: title.en, vi: title.vi, es: title.es };
}
export const isPractice = (lesson: UnitLesson) => lesson.slot === "review" && lesson.id === "practice-ielts";
export const isSelfReview = (lesson: UnitLesson) => lesson.slot === "review" && lesson.id === "self-review";
