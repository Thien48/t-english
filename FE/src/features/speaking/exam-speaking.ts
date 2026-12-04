// SPEAKING-003: exam-format speaking practice (TOEIC Speaking questions 1–11 and IELTS Speaking Parts 1–3). No content lives in
// this module, so the browser can import it; the tasks are in exam-speaking-tasks.ts (server and tests only).
// Everything here is original practice material in the style of public task formats. Not official test material, no upload,
// no automated scoring (SPEAKING-002 stays blocked): the self-check is a self-assessment, never a score.
export type SpeakingTaskType = "read-aloud" | "describe-picture" | "respond-questions" | "respond-info" | "opinion" | "ielts-part1" | "ielts-part2" | "ielts-part3";
export const speakingTaskTypes: readonly SpeakingTaskType[] = ["read-aloud", "describe-picture", "respond-questions", "respond-info", "opinion", "ielts-part1", "ielts-part2", "ielts-part3"];
export type SpeakingLevel = "A2" | "B1" | "B2";

export type SpeakingTask = {
  id: string; kind: SpeakingTaskType; level: SpeakingLevel;
  /** Phase 1 (A2, TOEIC 450 / IELTS 4.0–4.5) or Phase 2 (B1–B2, TOEIC 650 / IELTS 6.5). */
  phase: 1 | 2;
  title: string;
  /** read-aloud: the text to read. */
  text?: string;
  /** describe-picture: id of an original illustration (see listening/components/photo-scenes.tsx). */
  scene?: string;
  /** respond-info: the information the questions are about. */
  info?: { title: string; lines: string[] };
  /** ielts-part2: the cue card. */
  cue?: { topic: string; points: string[] };
  /** respond-questions, respond-info, opinion (one), ielts-part1 and ielts-part3 (several). */
  questions: string[];
  /** Original model answer(s): one per question, or one for read-aloud, describe-picture and the Part 2 cue card. */
  modelAnswers: string[];
  /** Useful phrases for this task (English). */
  phrases: string[];
};

/** Seconds to prepare and to respond. `official: false` means a practice guide because the exam publishes no limit. */
export type Timing = { prep: number; response: number; official: boolean };

// Checked against the public ETS and IELTS format pages on 2026-12-02; see harness/speaking-timings-check.md.
// TOEIC Speaking: Q1–2 read aloud 45 s prep / 45 s; Q3–4 describe a picture 45 s / 30 s; Q5–7 respond to questions 3 s prep and
// 15 / 15 / 30 s; Q8–10 respond using information: 45 s to read, then 3 s prep and 15 / 15 / 30 s; Q11 express an opinion 45 s / 60 s.
// IELTS Speaking: Part 2 gives 1 minute to prepare and up to 2 minutes to speak; Parts 1 and 3 have no per-answer limit.
export const READ_INFO_SECONDS = 45;
export function timingFor(kind: SpeakingTaskType, index: number): Timing {
  switch (kind) {
    case "read-aloud": return { prep: 45, response: 45, official: true };
    case "describe-picture": return { prep: 45, response: 30, official: true };
    case "respond-questions": case "respond-info": return { prep: 3, response: [15, 15, 30][Math.min(index, 2)], official: true };
    case "opinion": return { prep: 45, response: 60, official: true };
    case "ielts-part1": return { prep: 0, response: 30, official: false };
    case "ielts-part2": return { prep: 60, response: 120, official: true };
    case "ielts-part3": return { prep: 0, response: 45, official: false };
  }
}
/** Without time limits (practice mode) a recording still stops at this cap so one take stays small. */
export const PRACTICE_CAP_SECONDS = 180;

/** What each kind of task asks for: how many questions, and whether the answer is one model or one per question. */
export const taskShape: Record<SpeakingTaskType, { questions: number; models: number }> = {
  "read-aloud": { questions: 0, models: 1 }, "describe-picture": { questions: 0, models: 1 },
  "respond-questions": { questions: 3, models: 3 }, "respond-info": { questions: 3, models: 3 }, opinion: { questions: 1, models: 1 },
  "ielts-part1": { questions: 4, models: 4 }, "ielts-part2": { questions: 0, models: 1 }, "ielts-part3": { questions: 4, models: 4 },
};
/** Number of steps a learner works through: one per question, otherwise one. */
export const stepCount = (task: SpeakingTask) => Math.max(1, task.questions.length);

/** Self-check criteria. IELTS tasks use the four public band-descriptor areas; TOEIC tasks use task-specific areas. */
export type CriterionId = "fluency" | "lexis" | "grammar" | "pronunciation" | "intonation" | "content" | "relevance" | "accuracy" | "organisation" | "language" | "delivery";
export const criteriaFor: Record<SpeakingTaskType, readonly CriterionId[]> = {
  "read-aloud": ["pronunciation", "intonation", "delivery"],
  "describe-picture": ["content", "language", "delivery"],
  "respond-questions": ["relevance", "language", "delivery"],
  "respond-info": ["accuracy", "relevance", "delivery"],
  opinion: ["relevance", "organisation", "language", "delivery"],
  "ielts-part1": ["fluency", "lexis", "grammar", "pronunciation"],
  "ielts-part2": ["fluency", "lexis", "grammar", "pronunciation"],
  "ielts-part3": ["fluency", "lexis", "grammar", "pronunciation"],
};
export const isIelts = (kind: SpeakingTaskType) => kind.startsWith("ielts-");

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
/** Generous speaking rate (words per second) used to check that a model answer fits its response time. */
const MAX_WORDS_PER_SECOND = 3.4;

export type SpeakingIssue = { id: string; message: string };
export function validateSpeakingTasks(tasks: readonly SpeakingTask[], knownScenes: readonly string[]): SpeakingIssue[] {
  const issues: SpeakingIssue[] = [];
  const report = (id: string, message: string) => issues.push({ id, message });
  const seen = new Set<string>();
  for (const task of tasks) {
    const { id } = task;
    if (seen.has(id)) report(id, "duplicate id"); seen.add(id);
    if (!/^[a-z0-9-]{1,80}$/.test(id)) report(id, "id must be [a-z0-9-]");
    if ((task.level === "A2") !== (task.phase === 1)) report(id, "phase 1 is A2; phase 2 is B1–B2");
    const shape = taskShape[task.kind];
    if (task.questions.length !== shape.questions) report(id, `needs ${shape.questions} questions`);
    if (task.modelAnswers.length !== shape.models) report(id, `needs ${shape.models} model answer(s)`);
    if (task.phrases.length < 4) report(id, "needs at least four useful phrases");
    if (task.kind === "read-aloud" && !(task.text && wordCount(task.text) >= 40)) report(id, "read-aloud needs a text of at least 40 words");
    if (task.kind === "describe-picture" && !(task.scene && knownScenes.includes(task.scene))) report(id, "describe-picture needs a known scene");
    if (task.kind === "respond-info" && !(task.info && task.info.lines.length >= 3)) report(id, "respond-info needs information lines");
    if (task.kind === "ielts-part2" && !(task.cue && task.cue.points.length >= 3)) report(id, "Part 2 needs a cue card with at least three points");
    if (task.kind !== "read-aloud" && task.kind !== "describe-picture" && task.kind !== "ielts-part2") task.modelAnswers.forEach((answer, index) => {
      const limit = timingFor(task.kind, index).response * MAX_WORDS_PER_SECOND;
      if (wordCount(answer) > limit) report(id, `model answer ${index + 1} has ${wordCount(answer)} words; at most ${Math.floor(limit)} fit in ${timingFor(task.kind, index).response} s`);
    });
    task.modelAnswers.forEach((answer, index) => {
      if (task.kind === "ielts-part2" && wordCount(answer) > 120 * MAX_WORDS_PER_SECOND) report(id, "Part 2 model answer is too long for two minutes");
      if (task.kind === "describe-picture" && wordCount(answer) > 30 * MAX_WORDS_PER_SECOND) report(id, "picture model answer is too long for 30 seconds");
      if (task.kind === "read-aloud" && wordCount(answer) > 45 * MAX_WORDS_PER_SECOND) report(id, "read-aloud text is too long for 45 seconds");
      if (!answer.trim()) report(id, `model answer ${index + 1} is empty`);
    });
  }
  return issues;
}
