import type { LearningContentLocale } from "@/i18n/messages";

/**
 * English path content model (COURSE-002). Storage-agnostic: today the data is static FE modules; CONTENT-002 may
 * move it later without changing these shapes. Plan: harness/english-path-plan.md; authoring: harness/course-authoring.md.
 */
export type Localized = Record<LearningContentLocale, string>;

export const cefrLevels = ["A0", "A1", "A2", "B1", "B2", "C1"] as const;
export type Cefr = (typeof cefrLevels)[number];

export type Skill = "listening" | "reading" | "writing" | "speaking" | "vocabulary" | "grammar" | "pronunciation" | "assessment";

/** Item-type codes from the plan catalog (section 4). W09 and S08 (AI scoring) are blocked features, not item types. */
export type ItemTypeCode =
  | "L01" | "L02" | "L03" | "L04" | "L05" | "L06" | "L07" | "L08" | "L09" | "L10" | "L11" | "L12" | "L13"
  | "R01" | "R02" | "R03" | "R04" | "R05" | "R06" | "R07" | "R08" | "R09" | "R10" | "R11" | "R12"
  | "W01" | "W02" | "W03" | "W04" | "W05" | "W06" | "W07" | "W08"
  | "S01" | "S02" | "S03" | "S04" | "S05" | "S06" | "S07"
  | "F02" | "F03" | "F04" | "F05" | "F06" | "F07" | "F08";

export type IeltsVariant = "academic" | "general_training";

/** Which official exam task an item imitates. "general" is foundation practice outside any exam format. */
export type ExamTag =
  | { exam: "general" }
  | { exam: "toeic"; section: "listening"; part: 1 | 2 | 3 | 4 }
  | { exam: "toeic"; section: "reading"; part: 5 | 6 | 7; passages?: 1 | 2 | 3 }
  | { exam: "toeic"; section: "speaking"; question: number }
  | { exam: "toeic"; section: "writing"; question: number }
  | { exam: "ielts"; module: "listening"; section: 1 | 2 | 3 | 4 }
  | { exam: "ielts"; module: "reading"; variant: IeltsVariant }
  | { exam: "ielts"; module: "writing"; task: 1 | 2; variant: IeltsVariant }
  | { exam: "ielts"; module: "speaking"; part: 1 | 2 | 3 };

/** Where a recording or image comes from. Third-party sources must name a licence and attribution. */
export type AssetRights =
  | { source: "original"; author: string }
  | { source: "browser-speech"; disclosed: true }
  | { source: "third-party"; license: string; attribution: string; url: string };

export type Asset = { id: string; kind: "audio" | "image"; src: string; rights: AssetRights; alt?: Localized };

/** Passage, transcript or script that items quote as evidence. */
export type Stimulus = {
  id: string;
  kind: "passage" | "transcript" | "chart" | "letter-prompt";
  cefr: Cefr;
  title?: string;
  /** Exact English text; evidence spans must appear in it verbatim. */
  text: string;
  assets?: Asset[];
};

export type ReviewRecord =
  | { status: "draft" }
  | { status: "reviewed" | "published"; reviewer: string; reviewedOn: string; notes?: string };

/** The interaction shape decides how an item is checked. */
export type ItemBody =
  /** `optionNotes`: why each wrong option is wrong, aligned with `options`, `null` at the key ($option-feedback). */
  | { kind: "choice"; prompt: string; options: string[]; answer: number; optionNotes?: (import('@/lib/option-notes').LocalizedNote | null)[] }
  | { kind: "multi-choice"; prompt: string; options: string[]; answers: number[] }
  | { kind: "gap"; prompt: string; accepted: string[]; wordLimit?: number }
  | { kind: "match"; prompt: string; items: string[]; targets: string[]; answers: number[] }
  | { kind: "order"; prompt: string; tokens: string[]; accepted: string[][] }
  | { kind: "open-writing"; prompt: string; minWords: number; maxWords?: number; modelAnswer: string; checklist: Localized[] }
  | { kind: "speaking-task"; prompt: string; prepSeconds: number; responseSeconds: number; modelAnswer: string; checklist: Localized[] };

export type Item = {
  id: string;
  type: ItemTypeCode;
  cefr: Cefr;
  exam: ExamTag;
  /** "format-adapted" items mirror a public task format; content itself is still original. */
  basis: "original" | "format-adapted";
  body: ItemBody;
  explanation: Localized;
  /** Reading/listening items quote the stimulus text that justifies the answer (omit only for "Not Given"). */
  evidence?: { stimulusId: string; quote: string };
  assets?: Asset[];
  review: ReviewRecord;
};

export type LessonSlot = "vocabulary" | "grammar" | "pronunciation" | "listening" | "reading" | "speaking" | "writing" | "review";

export type Lesson = {
  id: string;
  slot: LessonSlot;
  title: Localized;
  cefr: Cefr;
  stimulusIds: string[];
  itemIds: string[];
  /** Estimated minutes, used for the weekly unit budget (about 6.5–7 hours per unit). */
  minutes: number;
  /** Published lessons may only contain reviewed or published items. */
  published: boolean;
  /** Lesson-level activity built from items (R12 timed section, F05–F08); see item-types.ts. */
  activity?: ItemTypeCode;
};

export type Unit = {
  number: number;
  stageId: string;
  title: Localized;
  /** Lesson ids by slot; a unit covers the four skills plus foundations (plan section 3). */
  lessons: Partial<Record<LessonSlot, string[]>>;
  checkpoint?: boolean;
  published: boolean;
};

export type PhaseId = "1" | "2T" | "2I";
export type Stage = { id: string; phase: PhaseId; title: Localized; from: Cefr; to: Cefr; units: [first: number, last: number] };
export type Phase = {
  id: PhaseId;
  title: Localized;
  /** Targets are guidance only; the product never promises or converts scores. */
  targets: { toeicListeningReading?: number; ieltsOverall?: number[] };
  stageIds: string[];
};

export type CourseContent = {
  phases: Phase[];
  stages: Stage[];
  units: Unit[];
  lessons: Lesson[];
  stimuli: Stimulus[];
  items: Item[];
};
