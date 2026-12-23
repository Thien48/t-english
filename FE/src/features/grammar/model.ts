import grammarNotes from "../option-notes/grammar.json" with { type: "json" };
import { notesFor, type LocalizedNote } from "../../lib/option-notes";
import type { Cefr, ExamTag, Item, Lesson, Localized, ReviewRecord } from "@/features/course/model";

/**
 * GRAMMAR-001: A1–A2 grammar points. Each point is a course lesson (slot "grammar") whose drills are F03 items in
 * englishCourse, so the COURSE-002 validator checks them. Levels were checked against the British Council/EAQUALS
 * Core Inventory for General English (record: harness/grammar-core-inventory-check.md).
 */

/** How a drill is presented. "error" is error correction: pick the wrong part of the sentence (a choice item). */
/** "transform" is sentence transformation (GRAMMAR-002): finish a second sentence so it means the same; it is checked like a gap. */
export type DrillMode = "choice" | "gap" | "order" | "error" | "transform";

export type GrammarExample = { en: string; vi: string; es: string };
/** A typical Vietnamese-learner error and its fix. */
export type LearnerError = { wrong: string; right: string; note: Localized };

export type GrammarPoint = {
  id: string;
  /** Suggested Phase 1 unit (harness/english-path-plan.md); COURSE-001 links units to these lesson ids. */
  unit: number;
  cefr: Extract<Cefr, "A1" | "A2" | "B1" | "B2">;
  /** The Core Inventory level and its exact wording for this point. */
  coreInventory: { level: Cefr; wording: string };
  title: Localized;
  /** Short rule, one paragraph per locale. */
  rule: Localized;
  /** Form patterns shown as a small table, for example "I am / you are". */
  forms: string[];
  examples: GrammarExample[];
  errors: LearnerError[];
  drills: Drill[];
  /** Optional standalone practice; Easy/course drills and publication checks remain in `drills`. */
  advanced?: Drill[];
};

export type Drill = { mode: DrillMode; item: Item };

/**
 * Every drill is original content. The project owner approved all 208 GRAMMAR-001 drills on 2026-11-30 (GRAMMAR-001-V3);
 * new or changed drills must go back to { status: "draft" } until they are reviewed again.
 */
export const grammarReview: ReviewRecord = {
  status: "reviewed", reviewer: "Project owner", reviewedOn: "2026-11-30",
  notes: "GRAMMAR-001-V3: approved all 208 drills, answer keys, explanations and levels as presented; no issues reported. CONTENT-012-V2 (2026-12-05): the owner approved the reworded explanations, notes, rules and titles (harness/content-audit/content-012-changes.md).",
};
/** The project owner approved all 240 GRAMMAR-002 (B1–B2) drills on 2026-12-04 (GRAMMAR-002-V3); their lessons are published. */
export const grammarReviewB1B2: ReviewRecord = {
  status: "reviewed", reviewer: "Project owner", reviewedOn: "2026-12-04",
  notes: "GRAMMAR-002-V3: approved all 240 B1–B2 drills, answer keys, explanations, levels and the Core Inventory check as presented; no issues reported. CONTENT-012-V2 (2026-12-05): the owner approved the reworded explanations, notes, rules and titles (harness/content-audit/content-012-changes.md).",
};
/** New or changed drills go back to this record until the owner reviews them again. */
export const grammarDraft: ReviewRecord = { status: "draft" };
const base = (id: string, cefr: Cefr, explanation: Localized, exam: ExamTag = { exam: "general" }, review: ReviewRecord = grammarReview) =>
  ({ id, type: "F03" as const, cefr, exam, basis: exam.exam === "toeic" ? "format-adapted" as const : "original" as const, explanation, review });

export type DrillSpec =
  /** Multiple choice; `toeic` marks a TOEIC Part 5-style incomplete sentence. */
  | { mode: "choice"; prompt: string; options: string[]; answer: number; why: Localized; toeic?: boolean; optionNotes?: (LocalizedNote | null)[] }
  /** Gap fill: the prompt contains "___"; any accepted answer is correct (case and spacing ignored). */
  | { mode: "gap"; prompt: string; accepted: string[]; why: Localized }
  /** Sentence transformation: the prompt gives the original sentence and a second sentence with one "___"; any accepted answer is correct. */
  | { mode: "transform"; prompt: string; accepted: string[]; why: Localized }
  /** Sentence reorder: `answer` is the correct sentence; tiles are its words in a fixed scrambled order. */
  | { mode: "order"; answer: string; why: Localized; also?: string[] }
  /** Error correction: the sentence split into parts; `wrong` is the index of the incorrect part. */
  | { mode: "error"; parts: string[]; wrong: number; fix: string; why: Localized };

/** Deterministic scramble so the tiles never start in the right order and the page renders the same on server and client. */
export function scramble(words: string[]): string[] {
  if (words.length < 2) return words;
  const odd = words.filter((_, index) => index % 2 === 1), even = words.filter((_, index) => index % 2 === 0);
  const mixed = [...odd.reverse(), ...even];
  return mixed.join("\u0000") === words.join("\u0000") ? [...words.slice(1), words[0]] : mixed;
}
const tokens = (sentence: string) => sentence.split(" ");
const withNotes = (optionNotes: (LocalizedNote | null)[] | undefined) => optionNotes ? { optionNotes } : {};

export function drill(pointId: string, cefr: Cefr, index: number, spec: DrillSpec, review: ReviewRecord = grammarReview, namespace = ""): Drill {
  const id = `${pointId}.${namespace}${String(index + 1).padStart(2, "0")}`;
  switch (spec.mode) {
    case "choice":
      return { mode: "choice", item: { ...base(id, cefr, spec.why, spec.toeic ? { exam: "toeic", section: "reading", part: 5 } : undefined, review), body: { kind: "choice", prompt: spec.prompt, options: spec.options, answer: spec.answer, ...withNotes(spec.optionNotes ?? notesFor(grammarNotes, id, spec.options, spec.answer)) } } };
    case "gap":
      return { mode: "gap", item: { ...base(id, cefr, spec.why, undefined, review), body: { kind: "gap", prompt: spec.prompt, accepted: spec.accepted } } };
    case "transform":
      return { mode: "transform", item: { ...base(id, cefr, spec.why, undefined, review), body: { kind: "gap", prompt: spec.prompt, accepted: spec.accepted } } };
    case "order": {
      const words = tokens(spec.answer);
      return { mode: "order", item: { ...base(id, cefr, spec.why, undefined, review), body: { kind: "order", prompt: "", tokens: scramble(words), accepted: [words, ...(spec.also ?? []).map(tokens)] } } };
    }
    case "error":
      return { mode: "error", item: { ...base(id, cefr, spec.why, undefined, review), body: { kind: "choice", prompt: spec.fix, options: spec.parts, answer: spec.wrong } } };
  }
}

type PointSpec = Omit<GrammarPoint, "drills" | "advanced"> & { drills: DrillSpec[]; advanced?: DrillSpec[]; advancedCefr?: Cefr };
export const point = (spec: PointSpec, review: ReviewRecord = grammarReview): GrammarPoint => {
  const { advanced, advancedCefr, ...easy } = spec;
  return { ...easy, drills: spec.drills.map((d, index) => drill(spec.id, spec.cefr, index, d, review)),
    ...(advanced ? { advanced: advanced.map((d, index) => drill(spec.id, advancedCefr ?? spec.cefr, index, d, grammarDraft, "advanced.")) } : {}) };
};

/** A point is reviewed when none of its drills is still a draft. */
export const isReviewed = (point: GrammarPoint) => point.drills.every(d => d.item.review.status !== "draft");

/** The course lesson for a point: published only once every drill is reviewed, so drafts never ship. */
export const lessonOf = (point: GrammarPoint): Lesson => ({
  id: point.id, slot: "grammar", title: point.title, cefr: point.cefr, stimulusIds: [], itemIds: point.drills.map(d => d.item.id), minutes: 45, published: isReviewed(point),
});
