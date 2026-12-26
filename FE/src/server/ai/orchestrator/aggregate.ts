import "server-only";
import type { FeedbackResponse, MissingPart } from "@/features/writing/feedback-contract";
import { locateCorrections } from "./locate";
import type { Task } from "./planner";
import { sectionsOf } from "./planner";
import type { WorkerResult } from "./workers";

export function aggregate(text: string, tasks: readonly Task[], results: readonly WorkerResult[]): FeedbackResponse {
  const multipleSections = sectionsOf(text).length > 1;
  const missing: MissingPart[] = tasks.flatMap(task => results.some(result => result.task === task && result.value) ? [] : [task.part === "errors"
    ? { part: "errors" as const, ...(multipleSections ? { paragraph: task.section.index } : {}) } : { part: task.part }]);
  const raw = results.flatMap(result => result.value?.part === "errors" ? result.value.corrections.map(item => ({ item, section: result.task.part === "errors" ? result.task.section : undefined })) : []);
  const corrections = locateCorrections(text, raw.map(entry => entry.item), raw.map(entry => entry.section!));
  const level = results.find(result => result.value?.part === "level")?.value;
  const upgrade = results.find(result => result.value?.part === "upgrade")?.value;
  const vocabulary = results.find(result => result.value?.part === "vocabulary")?.value;
  const reviewed = { reviewedText: text, corrections, level: level?.part === "level" ? level.value : null,
    upgrade: upgrade?.part === "upgrade" ? upgrade.value : null, vocabulary: vocabulary?.part === "vocabulary" ? vocabulary.value : [] };
  const everySection = tasks.filter(task => task.part === "errors").every(task => results.some(result => result.task === task && result.value?.part === "errors"));
  if (missing.length) return { ...reviewed, status: "partial", missing };
  return { ...reviewed, status: everySection && corrections.length === 0 ? "no_errors" : "ok" };
}
