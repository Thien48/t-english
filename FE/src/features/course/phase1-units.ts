import { buildSchedule } from "@/features/toeic-path/schedule";
import { checkpointUnits } from "@/features/tests/test-logic";
import type { LessonSlot } from "./model";
import { ieltsStages, ieltsTrackUnits, type IeltsVariant } from "./ielts-track-units";
import { toeicStages, toeicTrackUnits } from "./toeic-track-units";

/**
 * COURSE-001: the general (not exam-specific) course path, Phase 1 stages 1A (units 1–8, A0→A1) and 1B (units 9–20,
 * A1→A2), harness/english-path-plan.md section 3. One source of content: word sets and IPA groups come from the same
 * week schedule as the TOEIC path (COURSE-006); every unit adds one grammar point and one lesson for each of the four
 * skills from the published catalogs. A lesson met again is marked as review. Units 21–28 (stage 1C, COURSE-003) depend on
 * the learner's exam focus and are built by examBridgeUnits below.
 */
type Text = { en: string; vi: string; es: string };
type SkillSection = "listening" | "reading" | "speaking" | "writing";
export type UnitLesson =
  | { slot: SkillSection; section: SkillSection; id: string; title: string; minutes: number; review: boolean }
  | { slot: "grammar"; section: "grammar"; id: string; minutes: number; review: false }
  | { slot: "pronunciation"; section: "ipa"; id: string; minutes: number; review: boolean }
  | { slot: "vocabulary"; section: "word-sets"; id: string; minutes: number; review: false }
  /** VOCAB-021: an IELTS track word set (`ielts-29`), opened on the unit-words page; the learner ticks it done. */
  | { slot: "vocabulary"; section: "unit-words"; id: string; minutes: number; review: false }
  | { slot: "review"; section: "tests"; id: string; minutes: number; review: false };
/** `strand`: the optional TOEIC Speaking & Writing tasks (COURSE-004), kept out of the unit's progress. */
export type CourseUnit = { number: number; stage: "1A" | "1B" | "1C" | "2I-a" | "2I-b" | "2I-c" | "2T-a" | "2T-b" | "2T-c"; cefr: string; title: Text; lessons: UnitLesson[]; checkpoint: boolean; strand?: UnitLesson[] };

export const COURSE_UNITS = 20;
/** Units 1–28: Phase 1 with the exam bridge (stage 1C). */
export const TOTAL_UNITS = 28;
export type ExamFocus = "toeic" | "ielts";
export const courseStages = [
  { id: "1A" as const, units: [1, 8] as const, cefr: "A0 → A1", title: { en: "Survival foundations", vi: "Nền tảng sinh tồn", es: "Bases para el día a día" } },
  { id: "1B" as const, units: [9, 20] as const, cefr: "A1 → A2", title: { en: "Daily life and work basics", vi: "Đời sống và công việc cơ bản", es: "Vida diaria y trabajo básico" } },
  { id: "1C" as const, units: [21, 28] as const, cefr: "A2 → B1−", title: { en: "Exam bridge", vi: "Cầu nối bài thi", es: "Puente hacia el examen" } },
];
/** Start unit per level check result (plan Stage 0): A0 → 1, A1 → 9, A2 → 21; B1 starts at the Phase 1 mock (unit 28) to choose a Phase 2 track. */
export const startUnitForLevel = { A0: 1, A1: 9, A2: 21, B1: 28 } as const;

const minutes = { listening: 30, reading: 30, speaking: 30, writing: 30, grammar: 45, pronunciation: 60, pronunciationReview: 20, words: 20, checkpoint: 30, mock: { toeic: 120, ielts: 90 } };

type Row = { title: Text; grammar: string; L: [string, string]; R: [string, string]; S: [string, string]; W: [string, string] };
// [lesson id, English title as published]. Titles are checked against the lesson documents by tests/unit/course-path.test.ts.
const rows: Row[] = [
  // 1A · A0 → A1
  { title: { en: "Hello and names", vi: "Chào hỏi và tên", es: "Saludos y nombres" }, grammar: "grammar.a1.to-be",
    L: ["starter-dict-spelling-names", "Dictation: spelling names"], R: ["exam-notice-pizza", "Sign: Mario's Pizza"], S: ["introduce-yourself", "Introduce yourself"], W: ["first-sentences", "Hello and introductions"] },
  { title: { en: "Numbers and my day", vi: "Con số và một ngày của tôi", es: "Números y mi día" }, grammar: "grammar.a1.present-simple",
    L: ["starter-dict-numbers", "Dictation: numbers"], R: ["morning-at-the-cafe", "A morning at the café"], S: ["daily-routine", "Describe your daily routine"], W: ["my-day", "My day"] },
  { title: { en: "Around town", vi: "Quanh thành phố", es: "Por la ciudad" }, grammar: "grammar.a1.there-is-are",
    L: ["starter-p2-places", "Question–response: places"], R: ["exam-part7-park-rules", "Reading: rules of a park"], S: ["introduce-yourself", "Introduce yourself"], W: ["first-sentences", "Hello and introductions"] },
  { title: { en: "What I can do", vi: "Những việc tôi làm được", es: "Lo que sé hacer" }, grammar: "grammar.a1.can",
    L: ["starter-dict-phone", "Dictation: phone and ID numbers"], R: ["exam-notice-pool", "Notice: swimming pool rules"], S: ["daily-routine", "Describe your daily routine"], W: ["my-day", "My day"] },
  { title: { en: "Things and people", vi: "Đồ vật và con người", es: "Cosas y personas" }, grammar: "grammar.a1.articles-plurals",
    L: ["starter-photo-1", "Photographs: a café and a bus stop"], R: ["exam-part7-text-messages", "Reading: text messages about dinner"], S: ["introduce-yourself", "Introduce yourself"], W: ["first-sentences", "Hello and introductions"] },
  { title: { en: "Days and times", vi: "Ngày và giờ", es: "Días y horas" }, grammar: "grammar.a1.prepositions-time",
    L: ["starter-p2-time", "Question–response: days and times"], R: ["exam-notice-yoga", "Notice: yoga class moved"], S: ["daily-routine", "Describe your daily routine"], W: ["my-day", "My day"] },
  { title: { en: "Where is it?", vi: "Nó ở đâu?", es: "¿Dónde está?" }, grammar: "grammar.a1.prepositions-place",
    L: ["starter-photo-2", "Photographs: a kitchen and a park"], R: ["library-bag", "A bag at the library"], S: ["introduce-yourself", "Introduce yourself"], W: ["first-sentences", "Hello and introductions"] },
  { title: { en: "Right now", vi: "Ngay lúc này", es: "Ahora mismo" }, grammar: "grammar.a1.present-continuous",
    L: ["starter-p2-people", "Question–response: people and jobs"], R: ["exam-part7-lost-wallet", "Reading: a lost wallet"], S: ["daily-routine", "Describe your daily routine"], W: ["my-day", "My day"] },
  // 1B · A1 → A2
  { title: { en: "Yesterday", vi: "Hôm qua", es: "Ayer" }, grammar: "grammar.a1.past-be",
    L: ["starter-p2-shopping", "Question–response: shopping"], R: ["exam-tfng-swimming", "True / False / Not Given: learning to swim"], S: ["weekend-plans", "Make weekend plans"], W: ["last-weekend", "Last weekend"] },
  { title: { en: "Last weekend", vi: "Cuối tuần trước", es: "El fin de semana pasado" }, grammar: "grammar.a2.past-simple",
    L: ["starter-p3-bus-stop", "Conversation: at the bus stop"], R: ["exam-part6-cafe-welcome", "Text completion: a café advertisement"], S: ["speak-read-a2-bus", "Read aloud: a bus announcement"], W: ["w3-message-dinner", "Message: say no to a dinner invitation"] },
  { title: { en: "Plans", vi: "Kế hoạch", es: "Planes" }, grammar: "grammar.a2.going-to",
    L: ["starter-form-course", "Form completion: an English course"], R: ["exam-notice-bus-change", "Notice: a bus route change"], S: ["speak-questions-a2-travel", "Respond to questions: getting around"], W: ["w3-picture-everyday", "Picture sentences: everyday scenes"] },
  { title: { en: "Will or going to?", vi: "Will hay going to?", es: "¿Will o going to?" }, grammar: "grammar.a2.will-going-to",
    L: ["starter-dict-times", "Dictation: times"], R: ["a-different-way-to-travel", "A different way to travel"], S: ["speak-picture-a2-shop", "Describe a picture: in a shop"], W: ["w3-message-late", "Message: you will be late for a meeting"] },
  { title: { en: "Comparing places", vi: "So sánh các nơi", es: "Comparar lugares" }, grammar: "grammar.a2.comparatives",
    L: ["starter-p2-routines", "Question–response: daily routines"], R: ["exam-part7-meeting-room", "Reading: a change of meeting room"], S: ["speak-ielts1-a2-home", "IELTS Part 1: home"], W: ["w3-email-gym", "Email: questions for a new gym"] },
  { title: { en: "The best and the worst", vi: "Nhất và kém nhất", es: "Lo mejor y lo peor" }, grammar: "grammar.a2.superlatives",
    L: ["fox-grapes", "The Fox and the Grapes"], R: ["exam-notice-school-friday", "Message: no school on Friday"], S: ["speak-read-a2-gym", "Read aloud: a gym notice"], W: ["w3-paragraph-phones", "Opinion paragraph: phones at school"] },
  { title: { en: "Food and shopping", vi: "Đồ ăn và mua sắm", es: "Comida y compras" }, grammar: "grammar.a2.countable-much-many",
    L: ["starter-p3-lunch", "Conversation: ordering lunch"], R: ["exam-part5-04", "Part 5 sentences · set 4"], S: ["speak-ielts1-a2-food", "IELTS Part 1: food"], W: ["w3-email-delivery", "Email: a late delivery"] },
  { title: { en: "Habits", vi: "Thói quen", es: "Hábitos" }, grammar: "grammar.a1.adverbs-frequency",
    L: ["starter-dict-spelling-places", "Dictation: spelling places and streets"], R: ["exam-tfng-walking", "True / False / Not Given: walking to work"], S: ["speak-picture-a2-office", "Describe a picture: in an office"], W: ["last-weekend", "Last weekend"] },
  { title: { en: "Rules at work", vi: "Quy định nơi làm việc", es: "Normas en el trabajo" }, grammar: "grammar.a2.have-to-must",
    L: ["starter-form-restaurant", "Form completion: booking a table"], R: ["exam-part7-hotel-booking", "Reading: a hotel booking e-mail"], S: ["speak-questions-a2-cinema", "Respond to questions: films"], W: ["w3-paragraph-city", "Opinion paragraph: city or countryside"] },
  { title: { en: "Giving advice", vi: "Đưa ra lời khuyên", es: "Dar consejos" }, grammar: "grammar.a2.should",
    L: ["starter-p4-train", "Talk: a train announcement"], R: ["repair-cafe", "Repair before you replace"], S: ["speak-info-a2-club", "Respond using information: a language club"], W: ["w3-letter-visit", "Letter: a friend is coming to visit"] },
  { title: { en: "Whose is it?", vi: "Của ai?", es: "¿De quién es?" }, grammar: "grammar.a2.possessive-s",
    L: ["horse-groom", "The Horse and the Groom"], R: ["exam-part6-party-message", "Text completion: a message about a party"], S: ["speak-ielts2-a2-friend", "IELTS Part 2: a friend"], W: ["w3-picture-everyday", "Picture sentences: everyday scenes"] },
  { title: { en: "Joining ideas", vi: "Nối các ý", es: "Unir ideas" }, grammar: "grammar.a2.connectors",
    L: ["starter-photo-3", "Photographs: an office and a shop"], R: ["exam-tfng-school-garden", "True / False / Not Given: a school garden"], S: ["speak-opinion-a2-films", "Express an opinion: learning with films"], W: ["w3-message-dinner", "Message: say no to a dinner invitation"] },
];

const ipaCycle = ["monophthongs", "diphthongs", "fricatives", "plosives", "affricates", "approximants", "lateral", "nasals"];

function buildUnits(): CourseUnit[] {
  const weeks = buildSchedule();
  const seen = new Set<string>();
  return rows.map((row, index) => {
    const number = index + 1;
    const stage = number <= 8 ? "1A" : "1B";
    const lessons: UnitLesson[] = [];
    for (const task of weeks[index]) if (task.kind === "words") lessons.push({ slot: "vocabulary", section: "word-sets", id: task.ref, minutes: minutes.words, review: false });
    const ipa = ipaCycle[index % ipaCycle.length];
    lessons.push(number <= 8 ? { slot: "pronunciation", section: "ipa", id: ipa, minutes: minutes.pronunciation, review: false } : { slot: "pronunciation", section: "ipa", id: ipa, minutes: minutes.pronunciationReview, review: true });
    lessons.push({ slot: "grammar", section: "grammar", id: row.grammar, minutes: minutes.grammar, review: false });
    for (const [slot, [id, title]] of [["listening", row.L], ["reading", row.R], ["speaking", row.S], ["writing", row.W]] as const) {
      const key = `${slot}:${id}`;
      lessons.push({ slot, section: slot, id, title, minutes: minutes[slot], review: seen.has(key) });
      seen.add(key);
    }
    const checkpoint = (checkpointUnits as readonly number[]).includes(number);
    if (checkpoint) lessons.push({ slot: "review", section: "tests", id: `checkpoint-${number}`, minutes: minutes.checkpoint, review: false });
    return { number, stage, cefr: stage === "1A" ? (number <= 4 ? "A0–A1" : "A1") : (number <= 14 ? "A1–A2" : "A2"), title: row.title, lessons, checkpoint };
  });
}

export const phase1Units: readonly CourseUnit[] = buildUnits();
export const slotOrder: readonly LessonSlot[] = ["vocabulary", "pronunciation", "grammar", "listening", "reading", "speaking", "writing", "review"];
export const unitMinutes = (unit: CourseUnit) => unit.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
/** A stable id for a lesson inside the path, used for manual "done" marks. */
export const lessonMark = (unit: CourseUnit, lesson: UnitLesson) => `u${unit.number}-${lesson.slot}-${lesson.id}`;
/** The "section:id" key that lesson completion uses (browser marks and server credits); null for slots without one. */
export const activityKey = (lesson: UnitLesson) => lesson.section === "listening" || lesson.section === "reading" || lesson.section === "speaking" || lesson.section === "writing" ? `${lesson.section}:${lesson.id}` : null;

// ---------------------------------------------------------------- stage 1C (COURSE-003): units 21–28 by exam focus

type Pair = [string, string];
type BridgeRow = { title: Text; grammar?: string; toeic: { L?: Pair; R?: Pair; S: Pair; W: Pair }; ielts: { L?: Pair; R?: Pair; S: Pair; W: Pair } };
// Plan 1C item types. TOEIC: Parts 1–4 short sets, Part 5 word forms/tenses, Part 6 without inserted sentences, Part 7
// single passages, Speaking/Writing questions 1–7. IELTS: Listening Sections 1–2, short reading with T/F/NG and General
// Training/Academic passages, Writing Task 1 (GT letter or simple Academic chart) and Task 2 opinion, Speaking Parts 1–2.
// Unit 28 replaces listening and reading with the TEST-001 Phase 1 mock for the chosen focus.
const bridgeRows: BridgeRow[] = [
  { title: { en: "Meet the exam", vi: "Làm quen bài thi", es: "Conocer el examen" }, grammar: "grammar.a2.past-continuous",
    toeic: { L: ["starter-photo-5", "Photographs: moving boxes and a meeting"], R: ["exam-part5-09", "Part 5 sentences · set 9"], S: ["speak-read-b1-office", "Read aloud: an office notice"], W: ["w3-picture-work", "Picture sentences: people at work and on the move"] },
    ielts: { L: ["starter-form-library", "Form completion: a library card"], R: ["exam-tfng-tea", "True / False / Not Given: tea in England"], S: ["speak-ielts1-b1-work-study", "IELTS Part 1: work and study"], W: ["w3-paragraph-city", "Opinion paragraph: city or countryside"] } },
  { title: { en: "Experiences", vi: "Trải nghiệm", es: "Experiencias" }, grammar: "grammar.a2.present-perfect",
    toeic: { L: ["starter-p2-office", "Question–response: at the office"], R: ["exam-part5-10", "Part 5 sentences · set 10"], S: ["speak-picture-b1-station", "Describe a picture: a train station"], W: ["w3-email-conference", "Email: registering for a conference"] },
    ielts: { L: ["starter-form-trip", "Form completion: a weekend trip"], R: ["exam-tfng-summer-job", "True / False / Not Given: a summer job"], S: ["speak-ielts2-a2-place", "IELTS Part 2: a place you like"], W: ["w3-letter-visit", "Letter: a friend is coming to visit"] } },
  { title: { en: "If…", vi: "Nếu…", es: "Si…" }, grammar: "grammar.a2.conditionals-0-1",
    toeic: { L: ["starter-p3-hotel", "Conversation: a hotel booking"], R: ["exam-part6-complaint", "Text completion: a complaint e-mail"], S: ["speak-questions-b1-shopping", "Respond to questions: online shopping"], W: ["w3-email-office-move", "Email: the office is moving"] },
    ielts: { L: ["starter-dict-dates", "Dictation: dates and years"], R: ["exam-ielts-gt-gyms", "IELTS General Training: Choosing a gym"], S: ["speak-ielts1-b1-technology", "IELTS Part 1: technology"], W: ["w3-chart-transport", "Bar chart: how students travel to university"] } },
  { title: { en: "Then and now", vi: "Trước đây và bây giờ", es: "Antes y ahora" }, grammar: "grammar.b1.present-perfect-vs-past-simple",
    toeic: { L: ["starter-p4-weather", "Talk: a radio weather report"], R: ["exam-part7-new-library", "Reading: a new city library"], S: ["speak-info-b1-hotel", "Respond using information: hotel offers"], W: ["w3-email-delivery", "Email: a late delivery"] },
    ielts: { L: ["ielts-l-park-map", "Labelling a map: Lakeside Nature Park"], R: ["exam-ielts-gt-evening-courses", "IELTS General Training: Evening courses"], S: ["speak-ielts2-b1-skill", "IELTS Part 2: a skill you learned"], W: ["w3-letter-neighbour", "Letter: asking a neighbour for help"] } },
  { title: { en: "Old habits", vi: "Thói quen cũ", es: "Viejas costumbres" }, grammar: "grammar.b1.used-to-would",
    toeic: { L: ["toeic-l-part2-office", "Question–response at the office"], R: ["exam-part6-job-letter", "Text completion: a job application"], S: ["speak-read-b1-radio", "Read aloud: a radio advertisement"], W: ["w3-picture-work", "Picture sentences: people at work and on the move"] },
    ielts: { L: ["starter-p4-museum", "Talk: a museum guide"], R: ["exam-ielts-ac-city-trees", "IELTS Academic: Why cities need more trees"], S: ["speak-ielts1-a2-food", "IELTS Part 1: food"], W: ["w3-paragraph-phones", "Opinion paragraph: phones at school"] } },
  { title: { en: "How long?", vi: "Bao lâu rồi?", es: "¿Cuánto tiempo?" }, grammar: "grammar.b1.present-perfect-continuous",
    toeic: { L: ["toeic-l-meeting-room", "Conversation: booking a meeting room"], R: ["exam-part7-bike-sale", "Reading: a bicycle shop sale"], S: ["speak-picture-b1-meeting", "Describe a picture: a meeting"], W: ["w3-email-gym", "Email: questions for a new gym"] },
    ielts: { L: ["ielts-l-sports-centre", "Labelling a plan: Riverside Sports Centre"], R: ["exam-ielts-gt-home-working", "IELTS General Training: Working from home guidelines"], S: ["speak-ielts2-a2-friend", "IELTS Part 2: a friend"], W: ["w3-letter-sports-centre", "Letter: a complaint to a sports centre"] } },
  { title: { en: "Looking ahead", vi: "Nhìn về phía trước", es: "Mirando al futuro" }, grammar: "grammar.b1.future-prediction-continuous",
    toeic: { L: ["starter-p4-museum", "Talk: a museum guide"], R: ["toeic-office-move", "Moving to the fourth floor"], S: ["speak-questions-b1-health", "Respond to questions: staying healthy"], W: ["w3-email-conference", "Email: registering for a conference"] },
    ielts: { L: ["starter-p4-weather", "Talk: a radio weather report"], R: ["exam-ielts-ac-city-bees", "IELTS Academic: Bees in the city"], S: ["speak-ielts1-b1-work-study", "IELTS Part 1: work and study"], W: ["w3-essay-ielts-volunteer", "Task 2 opinion: unpaid community work for young people"] } },
  { title: { en: "Phase 1 mock test", vi: "Bài thi thử chặng 1", es: "Simulacro de la fase 1" },
    toeic: { S: ["speak-info-b1-conference", "Respond using information: a conference"], W: ["w3-picture-work", "Picture sentences: people at work and on the move"] },
    ielts: { S: ["speak-ielts2-b1-skill", "IELTS Part 2: a skill you learned"], W: ["w3-chart-transport", "Bar chart: how students travel to university"] } },
];

/** Units 21–28 for one exam focus. Lessons seen earlier in the whole course (units 1–20 included) are marked review. */
export function examBridgeUnits(focus: ExamFocus): CourseUnit[] {
  const weeks = buildSchedule();
  const seen = new Set(phase1Units.flatMap(unit => unit.lessons.flatMap(lesson => { const key = activityKey(lesson); return key ? [key] : []; })));
  return bridgeRows.map((row, index) => {
    const number = 21 + index;
    const lessons: UnitLesson[] = [];
    for (const task of weeks[number - 1]) if (task.kind === "words") lessons.push({ slot: "vocabulary", section: "word-sets", id: task.ref, minutes: minutes.words, review: false });
    if (row.grammar) lessons.push({ slot: "grammar", section: "grammar", id: row.grammar, minutes: minutes.grammar, review: false });
    const skills = row[focus];
    for (const slot of ["listening", "reading", "speaking", "writing"] as const) {
      const pair = skills[slot === "listening" ? "L" : slot === "reading" ? "R" : slot === "speaking" ? "S" : "W"];
      if (!pair) continue;
      const key = `${slot}:${pair[0]}`;
      lessons.push({ slot, section: slot, id: pair[0], title: pair[1], minutes: minutes[slot], review: seen.has(key) });
      seen.add(key);
    }
    const checkpoint = (checkpointUnits as readonly number[]).includes(number);
    if (checkpoint) lessons.push({ slot: "review", section: "tests", id: `checkpoint-${number}`, minutes: minutes.checkpoint, review: false });
    // The mock is what unit 28 is for, so it comes first and Continue opens it.
    if (number === TOTAL_UNITS) lessons.unshift({ slot: "review", section: "tests", id: `mock-${focus}`, minutes: minutes.mock[focus], review: false });
    return { number, stage: "1C" as const, cefr: number <= 24 ? "A2" : "A2+–B1", title: row.title, lessons, checkpoint };
  });
}
const bridgeCache: Partial<Record<ExamFocus, CourseUnit[]>> = {};
const ieltsCache: Partial<Record<IeltsVariant, CourseUnit[]>> = {};
let toeicCache: CourseUnit[] | undefined;
/**
 * The whole course for a focus: units 1–20 (shared), 21–28 (focus-specific), then the TOEIC 650 track (29–52, COURSE-004,
 * built from the COURSE-006 weeks) or the IELTS 6.5 track (29–72, COURSE-005) in the chosen variant.
 */
export function courseUnits(focus: ExamFocus, variant: IeltsVariant = "academic"): readonly CourseUnit[] {
  const bridge = bridgeCache[focus] ??= examBridgeUnits(focus);
  const seen = new Set([...phase1Units, ...bridge].flatMap(unit => unit.lessons.flatMap(lesson => { const key = activityKey(lesson); return key ? [key] : []; })));
  if (focus === "toeic") return [...phase1Units, ...bridge, ...(toeicCache ??= toeicTrackUnits(seen))];
  return [...phase1Units, ...bridge, ...(ieltsCache[variant] ??= ieltsTrackUnits(variant, seen))];
}
/** Stages shown for a focus. */
export const stagesFor = (focus: ExamFocus) => [...courseStages, ...(focus === "ielts" ? ieltsStages : toeicStages)];
export type { IeltsVariant };
export const isMock = (lesson: UnitLesson) => lesson.slot === "review" && lesson.id.startsWith("mock-");