// Rules between the fields of a lesson document: an answer key inside its options, a reference to a passage that exists.
// They run at import only. The content API re-checks shape and hash on read, so a stricter rule here can refuse a new
// document but can never make a lesson that is already published unreadable.
import { examReadingFormats } from "@/features/reading/exam-reading";
import { documentIssues } from "./document-schemas";
import type { LessonDocument } from "./lesson-documents";

type Node = Record<string, unknown>;
const isNode = (value: unknown): value is Node => typeof value === "object" && value !== null && !Array.isArray(value);
const nodes = (value: unknown): Node[] => (Array.isArray(value) ? value.filter(isNode) : []);
const size = (value: unknown): number => (Array.isArray(value) ? value.length : 0);

export const lessonFormats: Readonly<Record<LessonDocument["section"], ReadonlySet<string>>> = {
  reading: new Set(["story", "toeic", "ielts", ...examReadingFormats]),
  listening: new Set(["recorded", "toeic-part1", "toeic-part2", "toeic-part3", "toeic-part4", "listening-everyday", "listening-dictation",
    "ielts-section1-form", "ielts-listening-match", "ielts-listening-multi", "ielts-listening-notes"]),
  speaking: new Set(["topic", "exam-speaking"]),
  writing: new Set(["practice", "exam-writing"]),
};

/** What each speaking task shows the learner; without it the task cannot be done. */
const speakingNeeds: Readonly<Record<string, string>> = { "read-aloud": "text", "describe-picture": "scene", "respond-info": "info", "ielts-part2": "cue" };

function nodeIssues(node: Node, at: string): string[] {
  const issues: string[] = [];
  const options = node.options ?? node.responses ?? node.statements;
  if (typeof node.correctIndex === "number" && Array.isArray(options)) {
    if (node.correctIndex >= options.length) issues.push(`${at}: correctIndex is out of range`);
    if (Array.isArray(node.optionNotes) && (node.optionNotes.length !== options.length || (node.optionNotes[node.correctIndex] ?? null) !== null))
      issues.push(`${at}: optionNotes must match the options, with null at the correct one`);
  }
  if (Array.isArray(node.answers) && new Set(node.answers).size !== node.answers.length) issues.push(`${at}: answers repeat an option`);
  if (typeof node.start === "number" && typeof node.end === "number" && node.end <= node.start) issues.push(`${at}: end must be after start`);
  if (typeof node.duration === "number") {
    const duration = node.duration;
    if ([...nodes(node.cues), ...nodes(node.transcript)].some(cue => (cue.end as number) > duration)) issues.push(`${at}: a cue ends after the audio`);
  }
  if (Array.isArray(node.categories) && nodes(node.series).some(series => size(series.values) !== size(node.categories))) issues.push(`${at}: a series does not match the categories`);
  if (Array.isArray(node.headers) && Array.isArray(node.rows) && node.rows.some(row => size(row) !== size(node.headers))) issues.push(`${at}: a row does not match the headers`);
  if (typeof node.minWords === "number" && typeof node.maxWords === "number" && node.maxWords < node.minWords) issues.push(`${at}: maxWords is below minWords`);
  return issues;
}

function walk(value: unknown, at: string): string[] {
  if (Array.isArray(value)) return value.flatMap((item, index) => walk(item, `${at}.${index}`));
  if (!isNode(value)) return [];
  return [...nodeIssues(value, at), ...Object.entries(value).flatMap(([key, item]) => walk(item, `${at}.${key}`))];
}

function setIssues(set: Node): string[] {
  const issues: string[] = [];
  if (set.kind === "multi" && Array.isArray(set.passages)) {
    for (const question of nodes(set.questions)) for (const evidence of nodes(question.evidence))
      if ((evidence.passage as number) >= size(set.passages)) issues.push(`${String(question.id)}: evidence points to a missing passage`);
  }
  if (set.kind === "ielts") for (const group of nodes(set.groups)) {
    if (group.type === "completion") continue; // typed answers, no key to bound
    const choices = group.type === "headings" ? size(group.headings) : group.type === "features" ? size(group.features)
      : group.type === "information" ? size(set.paragraphs) : 3; // True / False / Not Given and Yes / No / Not Given
    for (const item of nodes(group.items)) {
      if ((item.answer as number) >= choices) issues.push(`${String(item.id)}: answer is out of range`);
      if (typeof item.paragraph === "number" && item.paragraph >= size(set.paragraphs)) issues.push(`${String(item.id)}: paragraph does not exist`);
    }
  }
  return issues;
}

/** Everything a document must satisfy before it is imported: its shape, then the rules between its fields. */
export function sourceIssues(document: LessonDocument): string[] {
  const shape = documentIssues(document);
  if (shape.length) return shape; // the rules below rely on the shape
  const issues = walk(document.body, "body");
  if (document.key.split(":").length !== 2) issues.push("key must have exactly one colon");
  if (!lessonFormats[document.section].has(document.format)) issues.push(`unknown ${document.section} format ${document.format}`);
  const { lesson, set, task, topic } = document.body;
  const item = [lesson, set, task, topic].find(isNode);
  // The editorial "A2+" tag is stored as A2.
  if (typeof item?.level === "string" && item.level.replace("+", "") !== document.cefr) issues.push(`CEFR ${document.cefr} differs from the lesson level ${item.level}`);
  if (isNode(set)) issues.push(...setIssues(set));
  if (document.format === "exam-speaking" && isNode(task)) {
    const need = speakingNeeds[String(task.kind)];
    if (need && task[need] === undefined) issues.push(`${String(task.kind)} needs ${need}`);
  }
  return issues;
}
