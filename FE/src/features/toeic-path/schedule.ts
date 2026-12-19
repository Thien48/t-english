import setIndex from '@/features/word-sets/data/sets.json';
import type { IpaGroupSlug } from '@/features/ipa/lab-catalog';
import { grammarByWeek, type GuideText } from './guide';
import { isSetPassed, type SetPassed } from '@/features/word-sets/set-passed';

/**
 * TOEIC 650 path (COURSE-006): 52 weeks over the plan stages 1A–1C and 2T-a–2T-c (harness/english-path-plan.md).
 * The schedule only points at content the app already has; repeated lessons are marked as review.
 */
export const TOTAL_WEEKS = 52;
export type StageId = '1A' | '1B' | '1C' | '2T-a' | '2T-b' | '2T-c';
export type PathStage = { id: StageId; weeks: [number, number]; cefr: string; target: GuideText; title: GuideText };

export const pathStages: PathStage[] = [
  { id: '1A', weeks: [1, 8], cefr: 'A0 → A1', title: { vi: 'Nền tảng sinh tồn', en: 'Survival foundations', es: 'Bases para desenvolverse' }, target: { vi: 'Phát âm và khoảng 830 từ A1', en: 'Sounds and about 830 A1 words', es: 'Sonidos y unas 830 palabras A1' } },
  { id: '1B', weeks: [9, 20], cefr: 'A1 → A2', title: { vi: 'Đời sống và công việc cơ bản', en: 'Daily life and work basics', es: 'Vida diaria y trabajo básico' }, target: { vi: 'Khoảng 1.600 từ A1–A2, hội thoại ngắn', en: 'About 1,600 A1–A2 words, short conversations', es: 'Unas 1.600 palabras A1–A2, conversaciones breves' } },
  { id: '1C', weeks: [21, 28], cefr: 'A2 → B1−', title: { vi: 'Cầu nối bài thi', en: 'Exam bridge', es: 'Puente hacia el examen' }, target: { vi: 'Làm quen 7 Part · ước tính ~450', en: 'All seven parts · estimate ~450', es: 'Las siete partes · estimación ~450' } },
  { id: '2T-a', weeks: [29, 40], cefr: 'B1', title: { vi: 'Xây theo từng Part', en: 'Part-by-part build', es: 'Avance parte por parte' }, target: { vi: 'Part 5–7 mức B1, từ vựng TOEIC', en: 'Parts 5–7 at B1, TOEIC vocabulary', es: 'Partes 5–7 de nivel B1, vocabulario TOEIC' } },
  { id: '2T-b', weeks: [41, 48], cefr: 'B1', title: { vi: 'Lịch 8 tuần đến 650', en: 'Eight weeks to 650', es: 'Ocho semanas hasta 650' }, target: { vi: 'Bấm giờ và đề đầy đủ', en: 'Timed practice and a full test', es: 'Práctica cronometrada y un examen completo' } },
  { id: '2T-c', weeks: [49, 52], cefr: 'B1', title: { vi: 'Sửa lỗi lặp lại', en: 'Fix recurring errors', es: 'Corregir errores repetidos' }, target: { vi: 'Đề lần hai · ước tính ~650', en: 'Second full test · estimate ~650', es: 'Segundo examen completo · estimación ~650' } },
];

export const stageOf = (week: number) => pathStages.find(stage => week >= stage.weeks[0] && week <= stage.weeks[1])!;

/** Start weeks per level check result (plan section 3, Stage 0). */
export const startWeekForLevel = { A0: 1, A1: 9, A2: 21, B1: 29 } as const;
export type StartLevel = keyof typeof startWeekForLevel;

export type TaskKind = 'words' | 'pronunciation' | 'listening' | 'reading' | 'writing' | 'speaking' | 'grammar' | 'strategy' | 'mock';
export type PathTask = {
  id: string; week: number; kind: TaskKind; minutes: number;
  /** Word set id, IPA group, lesson id, strategy id or grammar index. */
  ref: string;
  /** The lesson was already scheduled in an earlier week (review in another mode). */
  review: boolean;
  /** App section and query parameter that open the task; null for guidance read on the path itself. */
  link: { section: string; param: string; value: string } | null;
  external?: string;
};

// Lessons the path links to, with their titles (tests check every id against the lesson catalogs).
// Listening, reading and speaking lessons are English content: their title is one English string, shown with lang="en" in
// every locale (CONTENT-013). Writing lessons have localized titles (same text as features/writing/lessons.ts).
export const lessonTitles: Record<string, GuideText | string> = {
  'fox-grapes': 'The Fox and the Grapes',
  'horse-groom': 'The Horse and the Groom',
  'wind-sun': 'The North Wind and the Sun',
  'goose-golden-eggs': 'The Goose That Laid the Golden Eggs',
  'toeic-l-part2-office': 'Part 2 · Question–response at the office',
  'toeic-l-meeting-room': 'Part 3 · Booking a meeting room',
  'toeic-l-late-delivery': 'Part 3 · A late delivery',
  'toeic-l-store-announcement': 'Part 4 · A store announcement',
  'morning-at-the-cafe': 'A morning at the café',
  'library-bag': 'A bag at the library',
  'a-different-way-to-travel': 'A different way to travel',
  'repair-cafe': 'Repair before you replace',
  'garden-experiment': 'A garden that changed the plan',
  'phone-free-hour': 'An hour without notifications',
  'toeic-office-move': 'Part 7 · Moving to the fourth floor',
  'toeic-library-notice': 'Part 7 · Notice to library visitors',
  'toeic-bike-rental': 'Part 7 · Greenway Bicycle Rentals',
  'toeic-cafe-waste': 'Part 7 · A café that cut its waste',
  'first-sentences': { vi: 'Chào hỏi và giới thiệu', en: 'Hello and introductions', es: 'Saludos y presentaciones' },
  'my-day': { vi: 'Một ngày của tôi', en: 'My day', es: 'Mi día' },
  'last-weekend': { vi: 'Cuối tuần trước', en: 'Last weekend', es: 'El fin de semana pasado' },
  'work-and-study': { vi: 'Công việc và học tập', en: 'Work and study', es: 'Trabajo y estudios' },
  'introduce-yourself': 'Introduce yourself',
  'daily-routine': 'Describe your daily routine',
  'weekend-plans': 'Make weekend plans',
};

const ipaGroups: IpaGroupSlug[] = ['monophthongs', 'diphthongs', 'fricatives', 'plosives', 'affricates', 'approximants', 'lateral', 'nasals'];

// Skill lessons per week: L = listening, R = reading, W = writing, S = speaking. Strategy ids live in guide.ts.
type WeekRow = { skills: string[]; strategy?: string; mock?: boolean };
const weekRows: WeekRow[] = [
  // 1A · weeks 1–8 (pronunciation carries the listening work)
  { skills: ['W:first-sentences'] }, { skills: ['S:introduce-yourself'] }, { skills: ['R:morning-at-the-cafe'] }, { skills: ['W:my-day'] },
  { skills: ['R:library-bag'] }, { skills: ['S:daily-routine'] }, { skills: ['W:first-sentences'] }, { skills: ['S:introduce-yourself'] },
  // 1B · weeks 9–20
  { skills: ['L:fox-grapes', 'R:a-different-way-to-travel'] }, { skills: ['L:horse-groom', 'W:last-weekend'] }, { skills: ['R:repair-cafe', 'S:weekend-plans'] },
  { skills: ['L:fox-grapes', 'W:last-weekend'] }, { skills: ['L:horse-groom', 'R:a-different-way-to-travel'] }, { skills: ['L:wind-sun', 'S:daily-routine'] },
  { skills: ['R:garden-experiment', 'W:work-and-study'] }, { skills: ['L:goose-golden-eggs', 'S:weekend-plans'] }, { skills: ['R:phone-free-hour', 'W:work-and-study'] },
  { skills: ['L:wind-sun', 'R:repair-cafe'] }, { skills: ['L:goose-golden-eggs', 'R:garden-experiment'] }, { skills: ['L:fox-grapes', 'R:phone-free-hour'] },
  // 1C · weeks 21–28: one TOEIC part per week
  { skills: ['L:toeic-l-part2-office', 'R:toeic-office-move'], strategy: 'format' }, { skills: ['L:wind-sun', 'R:toeic-library-notice'], strategy: 'part1' },
  { skills: ['L:toeic-l-part2-office', 'W:work-and-study'], strategy: 'part2' }, { skills: ['L:toeic-l-meeting-room', 'R:toeic-office-move'], strategy: 'part3' },
  { skills: ['L:toeic-l-store-announcement', 'R:toeic-library-notice'], strategy: 'part4' }, { skills: ['L:toeic-l-late-delivery', 'R:toeic-bike-rental'], strategy: 'part5' },
  { skills: ['L:toeic-l-meeting-room', 'R:toeic-bike-rental'], strategy: 'part6' }, { skills: ['L:toeic-l-late-delivery', 'R:toeic-cafe-waste'], strategy: 'part7', mock: true },
  // 2T-a · weeks 29–40
  { skills: ['L:toeic-l-part2-office', 'R:toeic-office-move'], strategy: 'part2' }, { skills: ['L:toeic-l-meeting-room', 'R:toeic-library-notice'], strategy: 'part3' },
  { skills: ['L:toeic-l-late-delivery', 'R:toeic-bike-rental'], strategy: 'part3' }, { skills: ['L:toeic-l-store-announcement', 'R:toeic-cafe-waste'], strategy: 'part4' },
  { skills: ['L:toeic-l-part2-office', 'R:toeic-office-move'], strategy: 'part5' }, { skills: ['L:toeic-l-meeting-room', 'R:toeic-library-notice'], strategy: 'part6' },
  { skills: ['L:toeic-l-late-delivery', 'R:toeic-bike-rental'], strategy: 'part7' }, { skills: ['L:toeic-l-store-announcement', 'R:toeic-cafe-waste'], strategy: 'part7' },
  { skills: ['L:toeic-l-part2-office', 'R:toeic-library-notice'], strategy: 'part7' }, { skills: ['L:toeic-l-meeting-room', 'R:toeic-office-move'], strategy: 'part1' },
  { skills: ['L:toeic-l-late-delivery', 'R:toeic-cafe-waste'], strategy: 'timing' }, { skills: ['L:toeic-l-store-announcement', 'R:toeic-bike-rental'], strategy: 'errors' },
  // 2T-b · weeks 41–48 (eight-week schedule)
  { skills: ['L:toeic-l-part2-office'], strategy: 'format', mock: true }, { skills: ['L:toeic-l-part2-office', 'R:toeic-office-move'], strategy: 'part2' },
  { skills: ['R:toeic-library-notice'], strategy: 'part5' }, { skills: ['L:toeic-l-meeting-room', 'L:toeic-l-store-announcement'], strategy: 'part3' },
  { skills: ['R:toeic-bike-rental', 'R:toeic-cafe-waste'], strategy: 'part6' }, { skills: ['L:toeic-l-late-delivery', 'R:toeic-office-move'], strategy: 'timing', mock: true },
  { skills: ['L:toeic-l-store-announcement', 'R:toeic-library-notice'], strategy: 'errors' }, { skills: [], strategy: 'timing', mock: true },
  // 2T-c · weeks 49–52
  { skills: ['L:toeic-l-meeting-room', 'R:toeic-cafe-waste'], strategy: 'errors' }, { skills: ['L:toeic-l-late-delivery', 'R:toeic-bike-rental'], strategy: 'part7' },
  { skills: [], strategy: 'errors', mock: true }, { skills: ['L:toeic-l-part2-office'], strategy: 'format' },
];

const skillSection = { L: 'listening', R: 'reading', W: 'writing', S: 'speaking' } as const;
const skillMinutes = { listening: 45, reading: 35, writing: 30, speaking: 30 } as const;
export const ETS_FORMAT_URL = 'https://www.ets.org/toeic/about/listening-reading.html';

type SetEntry = (typeof setIndex)[number];
/**
 * Word sets in study order: A1, A2, B1, then TOEIC and B2 interleaved (TOEIC first, about 3 TOEIC sets to 2 B2).
 */
export function wordSetOrder(sets: SetEntry[] = setIndex): SetEntry[] {
  const byLevel = (level: string) => sets.filter(set => set.level === level);
  const toeic = byLevel('toeic'); const b2 = byLevel('b2'); const mixed: SetEntry[] = [];
  let t = 0; let b = 0;
  while (t < toeic.length || b < b2.length) {
    if (b >= b2.length || (t < toeic.length && (t + 1) / toeic.length <= (b + 1) / b2.length)) mixed.push(toeic[t++]);
    else mixed.push(b2[b++]);
  }
  return [...byLevel('a1'), ...byLevel('a2'), ...byLevel('b1'), ...mixed];
}

/**
 * Word sets per week. Each start week of the level check (1, 9, 21) begins a new level, so a learner who starts at
 * week 9 meets the first A2 set: weeks 1–8 A1 (6–7 a week since the CEFR-J re-level, CONTENT-010), 9–20 A2 (4), 21–52 B1 then TOEIC/B2 (5–6).
 */
function wordSetsForWeek(order: SetEntry[], week: number) {
  const segments: { from: number; to: number; sets: SetEntry[] }[] = [
    { from: 1, to: 8, sets: order.filter(set => set.level === 'a1') },
    { from: 9, to: 20, sets: order.filter(set => set.level === 'a2') },
    { from: 21, to: TOTAL_WEEKS, sets: order.filter(set => set.level !== 'a1' && set.level !== 'a2') },
  ];
  const segment = segments.find(item => week >= item.from && week <= item.to)!;
  const span = segment.to - segment.from + 1; const index = week - segment.from;
  return segment.sets.slice(Math.floor(index * segment.sets.length / span), Math.floor((index + 1) * segment.sets.length / span));
}

/** Weeks whose grammar focus has a matching point in the Grammar course (other weeks stay guidance on the path). */
export const grammarPointByWeek: Record<number, string> = {
  1: 'grammar.a1.to-be', 2: 'grammar.a1.present-simple', 3: 'grammar.a1.there-is-are', 4: 'grammar.a1.can',
  5: 'grammar.a1.articles-plurals', 6: 'grammar.a1.prepositions-time', 7: 'grammar.a1.prepositions-place', 8: 'grammar.a1.present-continuous',
  9: 'grammar.a2.past-simple', 10: 'grammar.a2.past-simple', 11: 'grammar.a2.going-to', 12: 'grammar.a2.will-going-to',
  13: 'grammar.a2.comparatives', 14: 'grammar.a2.superlatives', 15: 'grammar.a2.countable-much-many', 16: 'grammar.a2.countable-much-many',
  17: 'grammar.a1.adverbs-frequency', 18: 'grammar.a2.have-to-must', 19: 'grammar.a2.should', 20: 'grammar.a2.connectors',
  21: 'grammar.a2.present-perfect', 22: 'grammar.b1.present-perfect-vs-past-simple', 23: 'grammar.a2.conditionals-0-1', 24: 'grammar.b1.simple-passive',
  25: 'grammar.b2.relative-clauses', 33: 'grammar.b2.gerund-infinitive', 34: 'grammar.b1.second-third-conditionals', 35: 'grammar.b2.passive-all-forms',
  36: 'grammar.b2.relative-clauses', 39: 'grammar.b2.cohesion-linkers',
};

let cached: PathTask[][] | null = null;
/** All 52 weeks of tasks (index 0 = week 1). */
export function buildSchedule(): PathTask[][] {
  if (cached) return cached;
  const order = wordSetOrder();
  const seen = new Set<string>();
  const weeks: PathTask[][] = [];
  for (let week = 1; week <= TOTAL_WEEKS; week++) {
    const tasks: PathTask[] = [];
    if (week <= ipaGroups.length) tasks.push({ id: `w${week}-ipa`, week, kind: 'pronunciation', minutes: 60, ref: ipaGroups[week - 1], review: false, link: { section: 'ipa', param: 'group', value: ipaGroups[week - 1] } });
    for (const set of wordSetsForWeek(order, week)) tasks.push({ id: `w${week}-set-${set.id}`, week, kind: 'words', minutes: 20, ref: set.id, review: false, link: { section: 'word-sets', param: 'set', value: set.id } });
    tasks.push({ id: `w${week}-grammar`, week, kind: 'grammar', minutes: 45, ref: String(week - 1), review: false, link: grammarPointByWeek[week] ? { section: 'grammar', param: 'point', value: grammarPointByWeek[week] } : null });
    const row = weekRows[week - 1];
    for (const code of row.skills) {
      const [letter, lesson] = code.split(':') as [keyof typeof skillSection, string];
      const kind = skillSection[letter];
      tasks.push({ id: `w${week}-${kind}-${lesson}`, week, kind, minutes: skillMinutes[kind], ref: lesson, review: seen.has(code), link: { section: kind, param: 'lesson', value: lesson } });
      seen.add(code);
    }
    if (row.strategy) tasks.push({ id: `w${week}-strategy-${row.strategy}`, week, kind: 'strategy', minutes: 15, ref: row.strategy, review: false, link: null });
    if (row.mock) tasks.push({ id: `w${week}-mock`, week, kind: 'mock', minutes: 120, ref: week === 41 ? 'diagnostic' : week >= 48 ? 'full' : 'timed', review: false, link: null, external: ETS_FORMAT_URL });
    weeks.push(tasks);
  }
  cached = weeks;
  return weeks;
}

/** The page a task opens (null for guidance tasks without a page). */
export const taskHref = (base: string, task: PathTask) => task.link ? `${base}/${task.link.section}?${task.link.param}=${encodeURIComponent(task.link.value)}` : null;
export const grammarFor = (task: PathTask) => grammarByWeek[Number(task.ref)];
export const setInfo = new Map(setIndex.map(set => [set.id, set]));

/** Word sets complete from word-set practice; lessons also complete when finished in this browser (UI-011). */
export function isTaskDone(task: PathTask, done: Record<string, boolean>, wordProgress: Record<string, SetPassed>, finished: Record<string, true> = {}) {
  if (task.kind === 'words') return isSetPassed(wordProgress[task.ref]);
  if ((task.kind === 'listening' || task.kind === 'reading' || task.kind === 'writing' || task.kind === 'speaking') && finished[`${task.kind}:${task.ref}`]) return true;
  return Boolean(done[task.id]);
}

/** The first week from `start` with unfinished work; the last week when everything is done. */
export function currentWeek(start: number, done: Record<string, boolean>, wordProgress: Record<string, SetPassed>, finished: Record<string, true> = {}) {
  const weeks = buildSchedule();
  for (let week = Math.max(1, start); week <= TOTAL_WEEKS; week++) if (weeks[week - 1].some(task => !isTaskDone(task, done, wordProgress, finished))) return week;
  return TOTAL_WEEKS;
}
