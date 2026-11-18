/** Starting levels the check can suggest. A0 means "start from the sounds and first words". */
export const startLevels = ["A0", "A1", "A2", "B1"] as const;
export type StartLevel = (typeof startLevels)[number];

type ItemLevel = Exclude<StartLevel, "A0">;
export type LevelCheckItem = {
  id: string;
  level: ItemLevel;
  kind: "grammar" | "vocabulary" | "reading";
  /** Short English text the learner reads (a notice or an email); prompts stay in English. */
  text?: string;
  prompt: string;
  options: readonly string[];
  answer: number;
};

/**
 * Eight original items: two A1, three A2 and three B1, mixing grammar, vocabulary and short reading.
 * The texts are written for this app and are not taken from any test. Options appear in this order.
 */
export const levelCheckItems: readonly LevelCheckItem[] = [
  { id: "a1-be", level: "A1", kind: "grammar", prompt: "My sister ___ a teacher.", options: ["is", "are", "am", "be"], answer: 0 },
  { id: "a1-opposite", level: "A1", kind: "vocabulary", prompt: "Which word is the opposite of “hot”?", options: ["tall", "cold", "early", "happy"], answer: 1 },
  { id: "a2-past", level: "A2", kind: "grammar", prompt: "I ___ to the cinema last Saturday.", options: ["go", "gone", "went", "going"], answer: 2 },
  {
    id: "a2-notice", level: "A2", kind: "reading",
    text: "The library is closed on Mondays. From Tuesday to Sunday, it opens at 9 a.m. and closes at 6 p.m.",
    prompt: "When can you visit the library at 10 a.m.?", options: ["On Monday", "On Tuesday", "Never", "Only at the weekend"], answer: 1,
  },
  { id: "a2-any", level: "A2", kind: "grammar", prompt: "There isn’t ___ milk in the fridge.", options: ["some", "many", "a", "any"], answer: 3 },
  { id: "b1-conditional", level: "B1", kind: "grammar", prompt: "If it rains tomorrow, we ___ the picnic.", options: ["will cancel", "cancelled", "had cancelled", "would have cancelled"], answer: 0 },
  { id: "b1-postponed", level: "B1", kind: "vocabulary", prompt: "The meeting was ___ until Friday because the manager was ill.", options: ["prevented", "postponed", "pretended", "provided"], answer: 1 },
  {
    id: "b1-email", level: "B1", kind: "reading",
    text: "Thank you for your order. Unfortunately, the blue jacket is out of stock until next month, so we have sent the other items today.",
    prompt: "What does the customer receive today?", options: ["Only the blue jacket", "Everything they ordered", "Everything except the blue jacket", "Nothing until next month"], answer: 2,
  },
];

/** An answer is an option index, or null for "I don't know yet". */
export type LevelCheckAnswer = number | null;
export type LevelCheckScore = { correct: number; total: number; byLevel: Record<ItemLevel, number>; level: StartLevel };

/**
 * Total correct decides the band, and each band also needs evidence at its own level, so lucky guesses on the
 * hardest items do not lift a beginner: B1 needs 7+ correct with 2+ B1 items, A2 needs 5+ with 2+ A2 items,
 * A1 needs 3+ correct or both A1 items. Everything else starts at A0.
 */
export function scoreLevelCheck(answers: readonly LevelCheckAnswer[], items: readonly LevelCheckItem[] = levelCheckItems): LevelCheckScore {
  const byLevel: Record<ItemLevel, number> = { A1: 0, A2: 0, B1: 0 };
  items.forEach((item, index) => { if (answers[index] === item.answer) byLevel[item.level] += 1; });
  const correct = byLevel.A1 + byLevel.A2 + byLevel.B1;
  const level: StartLevel = correct >= 7 && byLevel.B1 >= 2 ? "B1"
    : correct >= 5 && byLevel.A2 >= 2 ? "A2"
      : correct >= 3 || byLevel.A1 === 2 ? "A1"
        : "A0";
  return { correct, total: items.length, byLevel, level };
}

export type SuggestionSkill = "pronunciation" | "reading" | "listening" | "speaking";
type LessonRef = { lessonId: string; title: string; level: string };
export type Suggestion = { skill: SuggestionSkill; lessonId?: string; title?: string; level?: string };

/**
 * First lessons per level. Titles are copied here so the home page does not load whole lesson catalogs;
 * tests/unit/level-check.test.ts checks each id, title and level against the shipped catalogs.
 */
export const suggestionPlan: Record<StartLevel, { reading: LessonRef; listening?: LessonRef; speaking: LessonRef; pronunciationFirst: boolean }> = {
  A0: {
    pronunciationFirst: true,
    reading: { lessonId: "morning-at-the-cafe", title: "A morning at the café", level: "A1" },
    speaking: { lessonId: "introduce-yourself", title: "Introduce yourself", level: "A1" },
  },
  A1: {
    pronunciationFirst: true,
    reading: { lessonId: "library-bag", title: "A bag at the library", level: "A1" },
    listening: { lessonId: "fox-grapes", title: "The Fox and the Grapes", level: "A2" },
    speaking: { lessonId: "daily-routine", title: "Describe your daily routine", level: "A1" },
  },
  A2: {
    pronunciationFirst: false,
    reading: { lessonId: "a-different-way-to-travel", title: "A different way to travel", level: "A2" },
    listening: { lessonId: "horse-groom", title: "The Horse and the Groom", level: "A2" },
    speaking: { lessonId: "weekend-plans", title: "Make weekend plans", level: "A2" },
  },
  B1: {
    pronunciationFirst: false,
    reading: { lessonId: "garden-experiment", title: "A garden that changed the plan", level: "B1" },
    listening: { lessonId: "wind-sun", title: "The North Wind and the Sun", level: "B1" },
    speaking: { lessonId: "weekend-plans", title: "Make weekend plans", level: "A2" },
  },
};

/**
 * Concrete first lessons for each skill the app offers, in study order. A0 and A1 learners start with the sound
 * course; A0 skips listening until the first words are in place (the easiest listening lesson is A2).
 * Reading, listening and speaking links open the lesson directly through the `?lesson=` parameter.
 */
export function suggestionsFor(level: StartLevel): Suggestion[] {
  const plan = suggestionPlan[level];
  const lessons: Suggestion[] = [{ skill: "reading", ...plan.reading }];
  if (plan.listening) lessons.push({ skill: "listening", ...plan.listening });
  lessons.push({ skill: "speaking", ...plan.speaking });
  const sounds: Suggestion = { skill: "pronunciation" };
  return plan.pronunciationFirst ? [sounds, ...lessons] : [...lessons, sounds];
}

/** Stored locally only (ONBOARD-001 AC2). Version the shape so a later account sync can migrate it. */
export const levelCheckStorageKey = "tenglish-level-check";
export type LevelCheckRecord =
  | { version: 1; status: "skipped"; updatedAt: string }
  | { version: 1; status: "done"; level: StartLevel; source: "check" | "manual"; correct?: number; total?: number; updatedAt: string };

export function parseLevelCheckRecord(raw: string | null): LevelCheckRecord | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    if (record.version !== 1 || typeof record.updatedAt !== "string") return null;
    if (record.status === "skipped") return { version: 1, status: "skipped", updatedAt: record.updatedAt };
    if (record.status !== "done" || !startLevels.includes(record.level as StartLevel)) return null;
    if (record.source !== "check" && record.source !== "manual") return null;
    const counts = typeof record.correct === "number" && typeof record.total === "number" ? { correct: record.correct, total: record.total } : {};
    return { version: 1, status: "done", level: record.level as StartLevel, source: record.source, ...counts, updatedAt: record.updatedAt };
  } catch {
    return null;
  }
}
