import { buildSchedule, pathStages } from "@/features/toeic-path/schedule";
import { grammarPointById } from "@/features/grammar/points";
import type { CourseUnit, UnitLesson } from "./phase1-units";

/**
 * COURSE-004 (part 1): the TOEIC 650 track, units 29–52 (harness/english-path-plan.md, stages 2T-a–2T-c). One source of
 * content: unit N is week N of the TOEIC path (COURSE-006, features/toeic-path/schedule.ts), so word sets, listening and
 * reading lessons, part strategies and timed practice come from the same rows, ordered as the eStudyMe stages and its
 * eight-week 650 schedule (weeks 41–48). The course adds one B1 grammar point per unit in 2T-a (Part 5 and 6 work).
 * The optional TOEIC Speaking & Writing strand sits beside each unit: it is not counted in the unit's Listening & Reading
 * progress and has its own self-assessment (COURSE-004-AC3).
 */
export const TOEIC_LAST_UNIT = 52;
export const toeicStages = pathStages.filter(stage => stage.id.startsWith("2T")).map(stage => ({
  id: stage.id as "2T-a" | "2T-b" | "2T-c", units: stage.weeks, cefr: stage.cefr, title: stage.title,
}));

// Titles as published (tests check them against the lesson documents).
const titles: Record<string, string> = {
  "toeic-l-part2-office": "Question–response at the office", "toeic-l-meeting-room": "Conversation: booking a meeting room",
  "toeic-l-late-delivery": "Conversation: a late delivery", "toeic-l-store-announcement": "Talk: a store announcement",
  "toeic-office-move": "Moving to the fourth floor", "toeic-library-notice": "Notice to library visitors",
  "toeic-bike-rental": "Greenway Bicycle Rentals", "toeic-cafe-waste": "A café that cut its waste",
};
// 2T-a: Part 5 and 6 grammar at B1, one point per unit.
const grammarB1 = ["present-perfect-vs-past-simple", "simple-passive", "second-third-conditionals", "reported-speech", "obligation-modals", "past-perfect",
  "present-perfect-continuous", "future-prediction-continuous", "modals-deduction", "used-to-would", "modals-past", "question-tags"].map(id => `grammar.b1.${id}`);

type Pair = readonly [id: string, title: string];
// SPEAKING-003 and WRITING-003 TOEIC tasks at B1–B2, in the order of the official question types.
const speakingTasks: Pair[] = [
  ["speak-read-b1-office", "Read aloud: an office notice"], ["speak-picture-b1-meeting", "Describe a picture: a meeting"], ["speak-questions-b1-health", "Respond to questions: staying healthy"],
  ["speak-info-b1-conference", "Respond using information: a conference"], ["speak-opinion-b1-remote", "Express an opinion: working from home"],
  ["speak-read-b1-radio", "Read aloud: a radio advertisement"], ["speak-picture-b1-station", "Describe a picture: a train station"], ["speak-questions-b1-shopping", "Respond to questions: online shopping"],
  ["speak-info-b1-hotel", "Respond using information: hotel offers"], ["speak-opinion-b2-transport", "Express an opinion: free public transport"],
  ["speak-read-b2-museum", "Read aloud: a museum announcement"], ["speak-picture-b2-boxes", "Describe a picture: moving boxes"], ["speak-questions-b2-reading", "Respond to questions: reading habits"],
  ["speak-info-b2-course", "Respond using information: a training course"], ["speak-opinion-b2-screens", "Express an opinion: children and screens"],
];
const writingTasks: Pair[] = [
  ["w3-picture-work", "Picture sentences: people at work and on the move"], ["w3-email-conference", "Email: registering for a conference"], ["w3-essay-toeic-remote", "Opinion essay: working from home or at the office"],
  ["w3-email-office-move", "Email: the office is moving"], ["w3-picture-describe", "Picture sentences: linking ideas"], ["w3-email-supplier", "Email: problems with an order from a supplier"],
  ["w3-essay-toeic-training", "Opinion essay: should companies pay for training?"],
];
const minutes = { listening: 45, reading: 35, speaking: 30, writing: 30, grammar: 45, words: 20, strategy: 15, practice: 120 };

/** A strategy row opens the part tips on the unit card; timed practice opens the TEST-001 TOEIC mock. */
export const isStrategy = (lesson: UnitLesson) => lesson.slot === "review" && lesson.id.startsWith("strategy-");
export const isTimed = (lesson: UnitLesson) => lesson.slot === "review" && lesson.id.startsWith("timed-");
export type TimedKind = "diagnostic" | "timed" | "full";

/** Units 29–52. `seen` holds activity keys met in units 1–28, so repeats are marked review. */
export function toeicTrackUnits(seenBefore: ReadonlySet<string>): CourseUnit[] {
  const seen = new Set(seenBefore);
  const weeks = buildSchedule();
  const units: CourseUnit[] = [];
  for (let number = 29; number <= TOEIC_LAST_UNIT; number++) {
    const stage = toeicStages.find(item => number >= item.units[0] && number <= item.units[1])!.id;
    const lessons: UnitLesson[] = [];
    let grammar: string | undefined;
    for (const task of weeks[number - 1]) {
      if (task.kind === "words") lessons.push({ slot: "vocabulary", section: "word-sets", id: task.ref, minutes: minutes.words, review: false });
      else if (task.kind === "listening" || task.kind === "reading") {
        const key = `${task.kind}:${task.ref}`;
        lessons.push({ slot: task.kind, section: task.kind, id: task.ref, title: titles[task.ref], minutes: minutes[task.kind], review: seen.has(key) });
        seen.add(key);
      } else if (task.kind === "strategy") lessons.push({ slot: "review", section: "tests", id: `strategy-${task.ref}`, minutes: minutes.strategy, review: false });
      else if (task.kind === "mock") lessons.push({ slot: "review", section: "tests", id: `timed-${task.ref}`, minutes: minutes.practice, review: false });
    }
    if (stage === "2T-a") {
      grammar = grammarB1[number - 29];
      const at = lessons.findIndex(lesson => lesson.slot !== "vocabulary");
      lessons.splice(at, 0, { slot: "grammar", section: "grammar", id: grammar, minutes: minutes.grammar, review: false });
    }
    // Timed practice is what its unit is for, so Continue opens it first.
    const timed = lessons.findIndex(isTimed);
    if (timed > 0) lessons.unshift(...lessons.splice(timed, 1));
    const offset = number - 29;
    const strand: UnitLesson[] = [
      { slot: "speaking", section: "speaking", id: speakingTasks[offset % speakingTasks.length][0], title: speakingTasks[offset % speakingTasks.length][1], minutes: minutes.speaking, review: offset >= speakingTasks.length },
      { slot: "writing", section: "writing", id: writingTasks[offset % writingTasks.length][0], title: writingTasks[offset % writingTasks.length][1], minutes: minutes.writing, review: offset >= writingTasks.length },
    ];
    units.push({ number, stage, cefr: "B1", title: titleFor(number, stage, grammar, lessons), lessons, checkpoint: false, strand });
  }
  return units;
}

const timedTitles: Record<TimedKind, CourseUnit["title"]> = {
  diagnostic: { en: "Diagnostic test", vi: "Bài kiểm tra đầu vào", es: "Prueba de diagnóstico" },
  timed: { en: "Timed practice", vi: "Luyện có bấm giờ", es: "Práctica cronometrada" },
  full: { en: "Full test", vi: "Làm đề đầy đủ", es: "Examen completo" },
};
/** 2T-a units are named after their grammar point; later units after their timed practice or the part they work on. */
function titleFor(number: number, stage: string, grammar: string | undefined, lessons: UnitLesson[]): CourseUnit["title"] {
  if (grammar) { const title = grammarPointById.get(grammar)!.title; return { en: title.en, vi: title.vi, es: title.es }; }
  const timed = lessons.find(isTimed);
  if (timed) return number === TOEIC_LAST_UNIT - 1 ? { en: "Second full test", vi: "Làm đề đầy đủ lần hai", es: "Segundo examen completo" } : timedTitles[timed.id.slice(6) as TimedKind];
  const week = stage === "2T-b" ? number - 40 : number - 48;
  return stage === "2T-b" ? { en: `Week ${week} of 8`, vi: `Tuần ${week}/8`, es: `Semana ${week} de 8` } : { en: `Fix recurring errors ${week}`, vi: `Sửa lỗi lặp lại ${week}`, es: `Corregir errores repetidos ${week}` };
}
