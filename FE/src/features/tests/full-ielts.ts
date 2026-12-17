import type { WordLimit } from "@/features/listening/exam-listening-logic";
import type { Segment } from "@/features/listening/use-script-speech";
import type { Localized, PartId, TestQuestion } from "./test-logic";
import { withTestNotes } from "./test-logic";

/**
 * TEST-002: full-length IELTS-format practice tests. One Listening form (4 parts, 40 items) and one Reading form per variant
 * (3 sections, 40 items). The content lives in full-ielts-listening.ts and full-ielts-reading.ts and is loaded when a test
 * starts. Results are counts per part and the TEST-001 readiness label: no band, because no official raw-score table is
 * cited for these forms.
 */
export type FullVariant = "academic" | "general_training";
export const fullVariants = ["academic", "general_training"] as const;

/** Official timing: Listening about 30 minutes plus 2 minutes to check (computer-delivered); Reading 60 minutes. */
export const FULL_MINUTES = { listening: 32, reading: 60 } as const;
export const FULL_ITEMS = 40;

export type FullItem =
  | { id: string; kind: "choice"; prompt: string; options?: string[]; answer: number; evidence: string }
  | { id: string; kind: "gap"; prompt: string; accepted: string[]; limit: WordLimit; evidence: string };
/** Items that share an instruction; matching items share one option list (`shared`). */
export type FullGroup = { instruction: Localized; shared?: string[]; items: FullItem[] };
export type FullListeningPart = { id: "s1" | "s2" | "s3" | "s4"; title: string; lines: Segment[]; groups: FullGroup[] };
export type FullListeningForm = { id: string; parts: FullListeningPart[] };
export type FullReadingSection = { id: "p1" | "p2" | "p3"; title: string; paragraphs: string[]; groups: FullGroup[] };
export type FullReadingForm = { id: string; variant: FullVariant; sections: FullReadingSection[] };

const tagged = (en: string, vi: string, es: string): Localized => ({ en, vi, es });
const listeningPart: Record<FullListeningPart["id"], PartId> = { s1: "ielts-s1", s2: "ielts-s2", s3: "ielts-s3", s4: "ielts-s4" };
const readingPart: Record<FullReadingSection["id"], PartId> = { p1: "ielts-p1", p2: "ielts-p2", p3: "ielts-p3" };

/** The options of a choice item: its own, or the group's shared list. */
export const optionsOf = (group: FullGroup, item: FullItem) => item.kind === "choice" ? item.options ?? group.shared ?? [] : [];

function toQuestion(item: FullItem, group: FullGroup, base: Pick<TestQuestion, "skill" | "part" | "type" | "review" | "audio" | "audioKey" | "context">, prefix: string): TestQuestion {
  const number = Number(item.id.slice(1));
  const shared = { ...base, id: `${prefix}-${item.id}`, prompt: `${number}. ${item.prompt}`, instruction: group.instruction, point: null, evidence: item.evidence };
  return item.kind === "choice"
    ? { ...shared, kind: "choice", options: optionsOf(group, item), answer: item.answer }
    : { ...shared, kind: "gap", accepted: item.accepted, limit: item.limit };
}

export function fullListeningQuestions(form: FullListeningForm): TestQuestion[] {
  return form.parts.flatMap((part, at) => part.groups.flatMap(group => group.items.map(item => toQuestion(item, group, {
    skill: "listening", part: listeningPart[part.id], audio: part.lines, audioKey: `${form.id}-${part.id}`,
    type: tagged(`IELTS Listening · Part ${at + 1}`, `IELTS Listening · Part ${at + 1}`, `IELTS Listening · Parte ${at + 1}`), review: { section: "listening" },
  }, form.id))));
}

export function fullReadingQuestions(form: FullReadingForm): TestQuestion[] {
  return form.sections.flatMap((section, at) => section.groups.flatMap(group => group.items.map(item => toQuestion(item, group, {
    skill: "reading", part: readingPart[section.id], context: [section.title, ...section.paragraphs],
    type: tagged(`IELTS Reading · Section ${at + 1}`, `IELTS Reading · Section ${at + 1}`, `IELTS Reading · Sección ${at + 1}`), review: { section: "reading" },
  }, form.id))));
}

/** Loads the forms on demand: Listening is shared, Reading depends on the variant. */
export async function buildFullSection(variant: FullVariant, section: "listening" | "reading"): Promise<TestQuestion[]> {
  const notes = (await import("@/features/option-notes/full-ielts.json")).default;
  if (section === "listening") return withTestNotes(fullListeningQuestions((await import("./full-ielts-listening")).fullListeningForm), notes);
  const { fullReadingForms } = await import("./full-ielts-reading");
  return withTestNotes(fullReadingQuestions(fullReadingForms[variant]), notes);
}
