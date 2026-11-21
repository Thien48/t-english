import setIndex from '@/features/word-sets/data/sets.json';
import type { IpaGroupSlug } from '@/features/ipa/lab-catalog';
import { grammarByWeek, type GuideText } from './guide';

/**
 * TOEIC 650 path (COURSE-006): 52 weeks over the plan stages 1A–1C and 2T-a–2T-c (harness/english-path-plan.md).
 * The schedule only points at content the app already has; repeated lessons are marked as review.
 */
export const TOTAL_WEEKS = 52;
export type StageId = '1A' | '1B' | '1C' | '2T-a' | '2T-b' | '2T-c';
export type PathStage = { id: StageId; weeks: [number, number]; cefr: string; target: GuideText; title: GuideText };

export const pathStages: PathStage[] = [
  { id: '1A', weeks: [1, 8], cefr: 'A0 → A1', title: { vi: 'Nền tảng sinh tồn', en: 'Survival foundations' }, target: { vi: 'Phát âm và 500 từ đầu tiên', en: 'Sounds and the first 500 words' } },
  { id: '1B', weeks: [9, 20], cefr: 'A1 → A2', title: { vi: 'Đời sống và công việc cơ bản', en: 'Daily life and work basics' }, target: { vi: 'Khoảng 1.200 từ, hội thoại ngắn', en: 'About 1,200 words, short conversations' } },
  { id: '1C', weeks: [21, 28], cefr: 'A2 → B1−', title: { vi: 'Cầu nối bài thi', en: 'Exam bridge' }, target: { vi: 'Làm quen 7 Part · ước tính ~450', en: 'All seven parts · estimate ~450' } },
  { id: '2T-a', weeks: [29, 40], cefr: 'B1', title: { vi: 'Xây theo từng Part', en: 'Part-by-part build' }, target: { vi: 'Part 5–7 mức B1, từ vựng TOEIC', en: 'Parts 5–7 at B1, TOEIC vocabulary' } },
  { id: '2T-b', weeks: [41, 48], cefr: 'B1', title: { vi: 'Lịch 8 tuần đến 650', en: 'Eight weeks to 650' }, target: { vi: 'Bấm giờ và đề đầy đủ', en: 'Timed practice and a full test' } },
  { id: '2T-c', weeks: [49, 52], cefr: 'B1', title: { vi: 'Sửa lỗi lặp lại', en: 'Fix recurring errors' }, target: { vi: 'Đề lần hai · ước tính ~650', en: 'Second full test · estimate ~650' } },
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
export const lessonTitles: Record<string, GuideText> = {
  'fox-grapes': { vi: 'The Fox and the Grapes', en: 'The Fox and the Grapes' },
  'horse-groom': { vi: 'The Horse and the Groom', en: 'The Horse and the Groom' },
  'wind-sun': { vi: 'The North Wind and the Sun', en: 'The North Wind and the Sun' },
  'goose-golden-eggs': { vi: 'The Goose That Laid the Golden Eggs', en: 'The Goose That Laid the Golden Eggs' },
  'toeic-l-part2-office': { vi: 'Part 2 · Question–response at the office', en: 'Part 2 · Question–response at the office' },
  'toeic-l-meeting-room': { vi: 'Part 3 · Booking a meeting room', en: 'Part 3 · Booking a meeting room' },
  'toeic-l-late-delivery': { vi: 'Part 3 · A late delivery', en: 'Part 3 · A late delivery' },
  'toeic-l-store-announcement': { vi: 'Part 4 · A store announcement', en: 'Part 4 · A store announcement' },
  'morning-at-the-cafe': { vi: 'A morning at the café', en: 'A morning at the café' },
  'library-bag': { vi: 'A bag at the library', en: 'A bag at the library' },
  'a-different-way-to-travel': { vi: 'A different way to travel', en: 'A different way to travel' },
  'repair-cafe': { vi: 'Repair before you replace', en: 'Repair before you replace' },
  'garden-experiment': { vi: 'A garden that changed the plan', en: 'A garden that changed the plan' },
  'phone-free-hour': { vi: 'An hour without notifications', en: 'An hour without notifications' },
  'toeic-office-move': { vi: 'Part 7 · Moving to the fourth floor', en: 'Part 7 · Moving to the fourth floor' },
  'toeic-library-notice': { vi: 'Part 7 · Notice to library visitors', en: 'Part 7 · Notice to library visitors' },
  'toeic-bike-rental': { vi: 'Part 7 · Greenway Bicycle Rentals', en: 'Part 7 · Greenway Bicycle Rentals' },
  'toeic-cafe-waste': { vi: 'Part 7 · A café that cut its waste', en: 'Part 7 · A café that cut its waste' },
  'first-sentences': { vi: 'Chào hỏi và giới thiệu', en: 'Hello and introductions' },
  'my-day': { vi: 'Một ngày của tôi', en: 'My day' },
  'last-weekend': { vi: 'Cuối tuần trước', en: 'Last weekend' },
  'work-and-study': { vi: 'Công việc và học tập', en: 'Work and study' },
  'introduce-yourself': { vi: 'Introduce yourself', en: 'Introduce yourself' },
  'daily-routine': { vi: 'Describe your daily routine', en: 'Describe your daily routine' },
  'weekend-plans': { vi: 'Make weekend plans', en: 'Make weekend plans' },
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
 * week 9 meets the first A2 set: weeks 1–8 A1 (4 a week), 9–20 A2 (3–4), 21–52 B1 then TOEIC/B2 (5).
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
    tasks.push({ id: `w${week}-grammar`, week, kind: 'grammar', minutes: 45, ref: String(week - 1), review: false, link: null });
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

export const grammarFor = (task: PathTask) => grammarByWeek[Number(task.ref)];
export const setInfo = new Map(setIndex.map(set => [set.id, set]));

/** Word sets complete from word-set practice; lessons also complete when finished in this browser (UI-011). */
export function isTaskDone(task: PathTask, done: Record<string, boolean>, wordProgress: Record<string, { easy?: boolean }>, finished: Record<string, true> = {}) {
  if (task.kind === 'words') return Boolean(wordProgress[task.ref]?.easy);
  if ((task.kind === 'listening' || task.kind === 'reading' || task.kind === 'writing' || task.kind === 'speaking') && finished[`${task.kind}:${task.ref}`]) return true;
  return Boolean(done[task.id]);
}

/** The first week from `start` with unfinished work; the last week when everything is done. */
export function currentWeek(start: number, done: Record<string, boolean>, wordProgress: Record<string, { easy?: boolean }>, finished: Record<string, true> = {}) {
  const weeks = buildSchedule();
  for (let week = Math.max(1, start); week <= TOTAL_WEEKS; week++) if (weeks[week - 1].some(task => !isTaskDone(task, done, wordProgress, finished))) return week;
  return TOTAL_WEEKS;
}
