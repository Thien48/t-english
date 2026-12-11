import type { ExamTag, ItemBody, ItemTypeCode, Skill } from "./model";

type Kind = ItemBody["kind"];
/**
 * "item" types are authored as Items. "lesson" types are activities built from other items (timed sections,
 * spaced review, error log, placement, checkpoints) and are declared on lessons, never on items.
 */
export type ItemTypeDefinition = {
  code: ItemTypeCode;
  name: string;
  skill: Skill;
  level: "item" | "lesson";
  kinds: readonly Kind[];
  /** Exam tags this type may carry; foundation types accept only { exam: "general" }. */
  accepts: (tag: ExamTag) => boolean;
  /** Reading/listening comprehension types must quote their evidence (except "Not Given" answers). */
  evidence: boolean;
  introducedIn: "1A" | "1B" | "1C" | "2T" | "2I";
  /** App coverage on 2026-11-18 and the backlog feature that builds the rest. */
  status: "available" | "partial" | "missing";
  feature: string;
};

const general = (tag: ExamTag) => tag.exam === "general";
const toeicPart = (...parts: number[]) => (tag: ExamTag) => tag.exam === "toeic" && "part" in tag && parts.includes(tag.part);
const toeicSpeaking = (from: number, to: number) => (tag: ExamTag) => tag.exam === "toeic" && tag.section === "speaking" && tag.question >= from && tag.question <= to;
const toeicWriting = (from: number, to: number) => (tag: ExamTag) => tag.exam === "toeic" && tag.section === "writing" && tag.question >= from && tag.question <= to;
const ieltsListening = (...sections: number[]) => (tag: ExamTag) => tag.exam === "ielts" && tag.module === "listening" && sections.includes(tag.section);
const ieltsReading = (tag: ExamTag) => tag.exam === "ielts" && tag.module === "reading";
const ieltsWriting = (task: 1 | 2, variant?: "academic" | "general_training") => (tag: ExamTag) => tag.exam === "ielts" && tag.module === "writing" && tag.task === task && (!variant || tag.variant === variant);
const ieltsSpeaking = (...parts: number[]) => (tag: ExamTag) => tag.exam === "ielts" && tag.module === "speaking" && parts.includes(tag.part);
const toeicSinglePassage = (tag: ExamTag) => tag.exam === "toeic" && tag.section === "reading" && tag.part === 7 && (tag.passages ?? 1) === 1;
const toeicMultiPassage = (tag: ExamTag) => tag.exam === "toeic" && tag.section === "reading" && tag.part === 7 && (tag.passages === 2 || tag.passages === 3);
const anyOf = (...tests: ((tag: ExamTag) => boolean)[]) => (tag: ExamTag) => tests.some(test => test(tag));
const none = () => false;

const def = (d: ItemTypeDefinition) => d;

/** Item-type catalog from harness/english-path-plan.md section 4. */
export const itemTypes: readonly ItemTypeDefinition[] = [
  def({ code: "L01", name: "Minimal-pair sound discrimination", skill: "listening", level: "item", kinds: ["choice"], accepts: general, evidence: false, introducedIn: "1A", status: "available", feature: "IPA-004" }),
  def({ code: "L02", name: "Numbers, times, dates and spelling dictation", skill: "listening", level: "item", kinds: ["gap"], accepts: anyOf(general, ieltsListening(1)), evidence: true, introducedIn: "1A", status: "available", feature: "LISTENING-009" }),
  def({ code: "L03", name: "Sentence dictation", skill: "listening", level: "item", kinds: ["gap"], accepts: general, evidence: true, introducedIn: "1A", status: "available", feature: "LISTENING-002" }),
  def({ code: "L04", name: "Lesson choice and gap questions", skill: "listening", level: "item", kinds: ["choice", "gap"], accepts: general, evidence: true, introducedIn: "1B", status: "available", feature: "LISTENING-003" }),
  def({ code: "L05", name: "Shadowing with self-assessment", skill: "listening", level: "item", kinds: ["speaking-task"], accepts: general, evidence: false, introducedIn: "1A", status: "partial", feature: "LISTENING-008" }),
  def({ code: "L06", name: "Photographs", skill: "listening", level: "item", kinds: ["choice"], accepts: toeicPart(1), evidence: true, introducedIn: "1B", status: "available", feature: "LISTENING-009" }),
  def({ code: "L07", name: "Question–response", skill: "listening", level: "item", kinds: ["choice"], accepts: toeicPart(2), evidence: true, introducedIn: "1B", status: "available", feature: "LISTENING-009" }),
  def({ code: "L08", name: "Form and note completion", skill: "listening", level: "item", kinds: ["gap"], accepts: ieltsListening(1, 2), evidence: true, introducedIn: "1B", status: "available", feature: "LISTENING-009" }),
  def({ code: "L09", name: "Short conversation or talk, three questions", skill: "listening", level: "item", kinds: ["choice"], accepts: toeicPart(3, 4), evidence: true, introducedIn: "1C", status: "available", feature: "LISTENING-009" }),
  def({ code: "L10", name: "Conversation or talk with a graphic or implied meaning", skill: "listening", level: "item", kinds: ["choice"], accepts: toeicPart(3, 4), evidence: true, introducedIn: "2T", status: "available", feature: "LISTENING-010" }),
  def({ code: "L11", name: "Map, plan or diagram labelling", skill: "listening", level: "item", kinds: ["match"], accepts: ieltsListening(2, 3), evidence: true, introducedIn: "2I", status: "available", feature: "LISTENING-010" }),
  def({ code: "L12", name: "Matching and multiple-answer choice", skill: "listening", level: "item", kinds: ["match", "multi-choice"], accepts: ieltsListening(2, 3), evidence: true, introducedIn: "2I", status: "available", feature: "LISTENING-010" }),
  def({ code: "L13", name: "Note, table or flow-chart completion (lecture)", skill: "listening", level: "item", kinds: ["gap"], accepts: ieltsListening(3, 4), evidence: true, introducedIn: "2I", status: "available", feature: "LISTENING-010" }),
  def({ code: "R01", name: "Signs and short messages, true or false", skill: "reading", level: "item", kinds: ["choice"], accepts: general, evidence: true, introducedIn: "1A", status: "available", feature: "READING-004" }),
  def({ code: "R02", name: "Passage multiple choice with lookup", skill: "reading", level: "item", kinds: ["choice"], accepts: general, evidence: true, introducedIn: "1A", status: "available", feature: "READING-001" }),
  def({ code: "R03", name: "Incomplete sentences", skill: "reading", level: "item", kinds: ["choice"], accepts: toeicPart(5), evidence: false, introducedIn: "1B", status: "available", feature: "READING-004" }),
  def({ code: "R04", name: "Text completion (with sentence insertion from 2T)", skill: "reading", level: "item", kinds: ["choice"], accepts: toeicPart(6), evidence: true, introducedIn: "1C", status: "available", feature: "READING-004" }),
  def({ code: "R05", name: "Single passage", skill: "reading", level: "item", kinds: ["choice"], accepts: toeicSinglePassage, evidence: true, introducedIn: "1C", status: "available", feature: "READING-004" }),
  def({ code: "R06", name: "Double and triple passages", skill: "reading", level: "item", kinds: ["choice"], accepts: toeicMultiPassage, evidence: true, introducedIn: "2T", status: "available", feature: "READING-005" }),
  def({ code: "R07", name: "True / False / Not Given", skill: "reading", level: "item", kinds: ["choice"], accepts: ieltsReading, evidence: true, introducedIn: "1C", status: "available", feature: "READING-004" }),
  def({ code: "R08", name: "Yes / No / Not Given", skill: "reading", level: "item", kinds: ["choice"], accepts: ieltsReading, evidence: true, introducedIn: "2I", status: "available", feature: "READING-005" }),
  def({ code: "R09", name: "Matching headings, information or features", skill: "reading", level: "item", kinds: ["match"], accepts: ieltsReading, evidence: true, introducedIn: "2I", status: "available", feature: "READING-005" }),
  def({ code: "R10", name: "Sentence, summary, table or flow-chart completion; short answer", skill: "reading", level: "item", kinds: ["gap"], accepts: ieltsReading, evidence: true, introducedIn: "2I", status: "available", feature: "READING-005" }),
  def({ code: "R11", name: "Find the evidence sentence", skill: "reading", level: "item", kinds: ["choice"], accepts: anyOf(general, toeicSinglePassage, toeicMultiPassage, ieltsReading), evidence: true, introducedIn: "1A", status: "available", feature: "READING-004" }),
  def({ code: "R12", name: "Timed reading section", skill: "reading", level: "lesson", kinds: [], accepts: none, evidence: false, introducedIn: "1C", status: "missing", feature: "TEST-001" }),
  def({ code: "W01", name: "Word order", skill: "writing", level: "item", kinds: ["order"], accepts: general, evidence: false, introducedIn: "1A", status: "missing", feature: "WRITING-001" }),
  def({ code: "W02", name: "Vietnamese-to-English sentence translation", skill: "writing", level: "item", kinds: ["gap"], accepts: general, evidence: false, introducedIn: "1A", status: "missing", feature: "WRITING-001" }),
  def({ code: "W03", name: "Listen and write", skill: "writing", level: "item", kinds: ["gap"], accepts: general, evidence: false, introducedIn: "1A", status: "missing", feature: "WRITING-001" }),
  def({ code: "W04", name: "Short message or email (40–80 words)", skill: "writing", level: "item", kinds: ["open-writing"], accepts: general, evidence: false, introducedIn: "1B", status: "available", feature: "WRITING-003" }),
  def({ code: "W05", name: "Sentence from a picture with two given words", skill: "writing", level: "item", kinds: ["open-writing"], accepts: anyOf(general, toeicWriting(1, 5)), evidence: false, introducedIn: "1B", status: "available", feature: "WRITING-003" }),
  def({ code: "W06", name: "Email or letter response", skill: "writing", level: "item", kinds: ["open-writing"], accepts: anyOf(toeicWriting(6, 7), ieltsWriting(1, "general_training")), evidence: false, introducedIn: "1C", status: "available", feature: "WRITING-003" }),
  def({ code: "W07", name: "Chart or process description", skill: "writing", level: "item", kinds: ["open-writing"], accepts: ieltsWriting(1, "academic"), evidence: false, introducedIn: "1C", status: "available", feature: "WRITING-003" }),
  def({ code: "W08", name: "Opinion essay", skill: "writing", level: "item", kinds: ["open-writing"], accepts: anyOf(toeicWriting(8, 8), ieltsWriting(2)), evidence: false, introducedIn: "1C", status: "available", feature: "WRITING-003" }),
  def({ code: "S01", name: "Read aloud", skill: "speaking", level: "item", kinds: ["speaking-task"], accepts: anyOf(general, toeicSpeaking(1, 2)), evidence: false, introducedIn: "1A", status: "partial", feature: "SPEAKING-003" }),
  def({ code: "S02", name: "Describe a picture", skill: "speaking", level: "item", kinds: ["speaking-task"], accepts: toeicSpeaking(3, 4), evidence: false, introducedIn: "1B", status: "missing", feature: "SPEAKING-003" }),
  def({ code: "S03", name: "Answer personal questions", skill: "speaking", level: "item", kinds: ["speaking-task"], accepts: anyOf(general, toeicSpeaking(5, 7), ieltsSpeaking(1)), evidence: false, introducedIn: "1B", status: "partial", feature: "SPEAKING-003" }),
  def({ code: "S04", name: "Respond using given information", skill: "speaking", level: "item", kinds: ["speaking-task"], accepts: toeicSpeaking(8, 10), evidence: false, introducedIn: "2T", status: "missing", feature: "SPEAKING-003" }),
  def({ code: "S05", name: "Express an opinion", skill: "speaking", level: "item", kinds: ["speaking-task"], accepts: toeicSpeaking(11, 11), evidence: false, introducedIn: "1C", status: "missing", feature: "SPEAKING-003" }),
  def({ code: "S06", name: "Cue card long turn", skill: "speaking", level: "item", kinds: ["speaking-task"], accepts: ieltsSpeaking(2), evidence: false, introducedIn: "1C", status: "missing", feature: "SPEAKING-003" }),
  def({ code: "S07", name: "Discussion", skill: "speaking", level: "item", kinds: ["speaking-task"], accepts: ieltsSpeaking(3), evidence: false, introducedIn: "2I", status: "missing", feature: "SPEAKING-003" }),
  def({ code: "F02", name: "Word stress, sentence stress and linking", skill: "pronunciation", level: "item", kinds: ["choice", "speaking-task"], accepts: general, evidence: false, introducedIn: "1B", status: "missing", feature: "IPA-009" }),
  def({ code: "F03", name: "Grammar drill", skill: "grammar", level: "item", kinds: ["choice", "gap", "order"], accepts: anyOf(general, toeicPart(5)), evidence: false, introducedIn: "1A", status: "missing", feature: "GRAMMAR-001" }),
  def({ code: "F04", name: "Vocabulary set practice", skill: "vocabulary", level: "item", kinds: ["choice", "gap"], accepts: general, evidence: false, introducedIn: "1A", status: "missing", feature: "VOCAB-009" }),
  def({ code: "F05", name: "Spaced repetition review", skill: "vocabulary", level: "lesson", kinds: [], accepts: none, evidence: false, introducedIn: "1A", status: "missing", feature: "VOCAB-008" }),
  def({ code: "F06", name: "Error log review", skill: "assessment", level: "lesson", kinds: [], accepts: none, evidence: false, introducedIn: "1C", status: "missing", feature: "TEST-001" }),
  def({ code: "F07", name: "Placement check", skill: "assessment", level: "lesson", kinds: [], accepts: none, evidence: false, introducedIn: "1A", status: "missing", feature: "ONBOARD-001" }),
  def({ code: "F08", name: "Checkpoint or mock test", skill: "assessment", level: "lesson", kinds: [], accepts: none, evidence: false, introducedIn: "1A", status: "missing", feature: "TEST-001" }),
];

export const itemTypeByCode = new Map(itemTypes.map(type => [type.code, type]));
