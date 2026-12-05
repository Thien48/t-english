import { describe, expect, it } from "vitest";
import type { CourseContent, Item, Localized } from "@/features/course/model";
import { itemTypes } from "@/features/course/item-types";
import { englishPhases, englishStages } from "@/features/course/path";
import { englishCourse } from "@/features/course/content";
import { countWords, validateCourse, type CourseRule } from "@/features/course/validate";

const text = (en: string): Localized => ({ en, vi: `VI: ${en}`, es: `ES: ${en}` });
const reviewed = { status: "reviewed", reviewer: "Fixture reviewer", reviewedOn: "2026-11-18" } as const;
const essay = Array.from({ length: 260 }, (_, index) => (index % 12 === 11 ? "ideas." : "word")).join(" ");
const base = { cefr: "A2", basis: "original", explanation: text("Because the text says so."), review: reviewed } as const;

/** A small but complete course that must validate without issues. */
function validCourse(): CourseContent {
  const items: Item[] = [
    { ...base, id: "r-when", type: "R02", exam: { exam: "general" }, body: { kind: "choice", prompt: "When does Mia arrive?", options: ["At eight", "At nine o'clock", "At ten"], answer: 1 }, evidence: { stimulusId: "s-cafe", quote: "She arrives at nine o'clock" } },
    { ...base, id: "r-tfng", type: "R07", basis: "format-adapted", exam: { exam: "ielts", module: "reading", variant: "academic" }, body: { kind: "choice", prompt: "Mia owns the café.", options: ["True", "False", "Not Given"], answer: 2 } },
    { ...base, id: "l-form", type: "L08", exam: { exam: "ielts", module: "listening", section: 1 }, body: { kind: "gap", prompt: "Street: ____", accepted: ["Baker Street"], wordLimit: 2 }, evidence: { stimulusId: "s-call", quote: "My address is 12 Baker Street." } },
    { ...base, id: "l-map", type: "L11", exam: { exam: "ielts", module: "listening", section: 2 }, body: { kind: "match", prompt: "Label the map.", items: ["Café", "Bank"], targets: ["A", "B", "C"], answers: [0, 2] }, evidence: { stimulusId: "s-call", quote: "The café is next to the bank." } },
    { ...base, id: "l-two", type: "L12", exam: { exam: "ielts", module: "listening", section: 3 }, body: { kind: "multi-choice", prompt: "Choose TWO.", options: ["Tea", "Juice", "Cake", "Bread", "Soup"], answers: [0, 2] }, evidence: { stimulusId: "s-call", quote: "We serve tea and cake." } },
    {
      ...base, id: "l-photo", type: "L06", exam: { exam: "toeic", section: "listening", part: 1 }, body: { kind: "choice", prompt: "Choose the statement that matches the photo.", options: ["A man is reading.", "A man is cooking.", "A man is running."], answer: 0 },
      evidence: { stimulusId: "s-call", quote: "A man is reading." },
      assets: [
        { id: "a-photo", kind: "image", src: "/images/course/reading-man.webp", rights: { source: "third-party", license: "CC0 1.0", attribution: "Example Photographer", url: "https://example.org/photo" }, alt: text("A man reading a newspaper at a desk") },
        { id: "a-voice", kind: "audio", src: "speech:l-photo", rights: { source: "browser-speech", disclosed: true } },
      ],
    },
    { ...base, id: "w-essay", type: "W08", cefr: "B2", exam: { exam: "ielts", module: "writing", task: 2, variant: "academic" }, body: { kind: "open-writing", prompt: "Some people think…", minWords: 250, modelAnswer: essay, checklist: [text("Answer every part of the question.")] } },
    { ...base, id: "w-order", type: "W01", cefr: "A1", exam: { exam: "general" }, body: { kind: "order", prompt: "Make a sentence.", tokens: ["I", "like", "tea"], accepted: [["I", "like", "tea"]] } },
    { ...base, id: "s-cue", type: "S06", exam: { exam: "ielts", module: "speaking", part: 2 }, body: { kind: "speaking-task", prompt: "Describe a café you like.", prepSeconds: 60, responseSeconds: 120, modelAnswer: "I often go to a small café.", checklist: [text("Talk for the whole time.")] } },
    { ...base, id: "s-read", type: "S01", exam: { exam: "toeic", section: "speaking", question: 1 }, body: { kind: "speaking-task", prompt: "Read the notice aloud.", prepSeconds: 45, responseSeconds: 45, modelAnswer: "Welcome to the café.", checklist: [text("Pause at commas.")] } },
  ];
  return {
    phases: [...englishPhases], stages: [...englishStages],
    stimuli: [
      { id: "s-cafe", kind: "passage", cefr: "A1", text: "Mia walks to a small café near her home. She arrives at nine o’clock and orders a cup of tea." },
      { id: "s-call", kind: "transcript", cefr: "A2", text: "My address is 12 Baker Street. The café is next to the bank. We serve tea and cake. A man is reading.", assets: [{ id: "a-call", kind: "audio", src: "/audio/course/call.mp3", rights: { source: "original", author: "T-English" } }] },
    ],
    items,
    lessons: [
      { id: "les-read", slot: "reading", title: text("At the café"), cefr: "A1", stimulusIds: ["s-cafe"], itemIds: ["r-when", "r-tfng"], minutes: 60, published: true },
      { id: "les-listen", slot: "listening", title: text("A phone call"), cefr: "A2", stimulusIds: ["s-call"], itemIds: ["l-form", "l-map", "l-two", "l-photo"], minutes: 60, published: true },
      { id: "les-write", slot: "writing", title: text("Opinions"), cefr: "B1", stimulusIds: [], itemIds: ["w-essay", "w-order"], minutes: 60, published: true },
      { id: "les-speak", slot: "speaking", title: text("Talk about places"), cefr: "A2", stimulusIds: [], itemIds: ["s-cue", "s-read"], minutes: 45, published: true },
      { id: "les-check", slot: "review", activity: "F08", title: text("Checkpoint"), cefr: "A2", stimulusIds: [], itemIds: ["r-when", "l-form"], minutes: 30, published: true },
    ],
    units: [{ number: 1, stageId: "1A", title: text("Hello"), published: true, lessons: { reading: ["les-read"], listening: ["les-listen"], writing: ["les-write"], speaking: ["les-speak"], review: ["les-check"] } }],
  };
}

function rulesAfter(mutate: (course: CourseContent) => void) {
  const course = structuredClone(validCourse());
  mutate(course);
  return validateCourse(course).map(issue => issue.rule);
}
const item = (course: CourseContent, id: string) => course.items.find(entry => entry.id === id)!;

describe("course content model and validator", () => {
  it("accepts the English path skeleton and a complete fixture course", () => {
    expect(validateCourse({ phases: [...englishPhases], stages: [...englishStages], units: [], lessons: [], stimuli: [], items: [] })).toEqual([]);
    expect(validateCourse(validCourse())).toEqual([]);
  });

  it("validates the shipped English course content", () => {
    // Every content feature adds to englishCourse; a failure here names the rule and path to fix.
    expect(validateCourse(englishCourse)).toEqual([]);
  });

  it("covers every catalog code in the plan and keeps lesson-level activities out of items", () => {
    const codes = itemTypes.map(type => type.code);
    const expected = [
      ...Array.from({ length: 13 }, (_, i) => `L${String(i + 1).padStart(2, "0")}`),
      ...Array.from({ length: 12 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`),
      ...Array.from({ length: 8 }, (_, i) => `W${String(i + 1).padStart(2, "0")}`),
      ...Array.from({ length: 7 }, (_, i) => `S${String(i + 1).padStart(2, "0")}`),
      ...Array.from({ length: 7 }, (_, i) => `F${String(i + 2).padStart(2, "0")}`),
    ];
    expect(codes.toSorted()).toEqual(expected.toSorted());
    for (const type of itemTypes) expect(type.level === "item" ? type.kinds.length > 0 : type.kinds.length === 0).toBe(true);
  });

  it("counts words by letters and digits, not punctuation", () => {
    expect(countWords("  Hello,   world — 2026! ")).toBe(3);
    expect(countWords(essay)).toBe(260);
  });

  const cases: [CourseRule, string, (course: CourseContent) => void][] = [
    ["duplicate-id", "two items share an id", course => { course.items.push({ ...item(course, "w-order") }); }],
    ["duplicate-id", "two units use the same number in one phase", course => { course.units.push({ ...course.units[0] }); }],
    ["answer-out-of-range", "choice answer outside the options", course => { const body = item(course, "r-when").body; if (body.kind === "choice") body.answer = 3; }],
    ["answer-out-of-range", "matching target outside the targets", course => { const body = item(course, "l-map").body; if (body.kind === "match") body.answers = [0, 5]; }],
    ["answer-out-of-range", "multiple choice repeats an answer", course => { const body = item(course, "l-two").body; if (body.kind === "multi-choice") body.answers = [0, 0]; }],
    ["answer-out-of-range", "word-order answer uses other tokens", course => { const body = item(course, "w-order").body; if (body.kind === "order") body.accepted = [["I", "love", "tea"]]; }],
    ["evidence-not-found", "quote missing from the passage", course => { item(course, "r-when").evidence = { stimulusId: "s-cafe", quote: "She arrives at ten" }; }],
    ["evidence-missing", "comprehension item without evidence", course => { delete item(course, "r-when").evidence; }],
    ["missing-translation", "explanation without Spanish", course => { item(course, "r-when").explanation.es = " "; }],
    ["missing-translation", "lesson title without Vietnamese", course => { course.lessons[0].title.vi = ""; }],
    ["invalid-exam-tag", "T/F/NG tagged as a TOEIC part", course => { item(course, "r-tfng").exam = { exam: "toeic", section: "reading", part: 5 }; }],
    ["invalid-exam-tag", "TOEIC Speaking question beyond 11", course => { item(course, "s-read").exam = { exam: "toeic", section: "speaking", question: 12 }; }],
    ["invalid-exam-tag", "academic chart task tagged General Training", course => { const essayItem = item(course, "w-essay"); essayItem.type = "W07"; essayItem.exam = { exam: "ielts", module: "writing", task: 1, variant: "general_training" }; }],
    ["invalid-cefr", "unknown CEFR level", course => { (item(course, "r-when") as { cefr: string }).cefr = "B3"; }],
    ["word-limit", "IELTS Task 2 minimum below 250", course => { const body = item(course, "w-essay").body; if (body.kind === "open-writing") body.minWords = 200; }],
    ["word-limit", "model answer shorter than the minimum", course => { const body = item(course, "w-essay").body; if (body.kind === "open-writing") body.modelAnswer = "Too short."; }],
    ["word-limit", "accepted answer over the word limit", course => { const body = item(course, "l-form").body; if (body.kind === "gap") body.accepted = ["number twelve Baker Street"]; }],
    ["word-limit", "IELTS completion without a stated limit", course => { const body = item(course, "l-form").body; if (body.kind === "gap") delete body.wordLimit; }],
    ["task-timing", "TOEIC read-aloud with the wrong response time", course => { const body = item(course, "s-read").body; if (body.kind === "speaking-task") body.responseSeconds = 30; }],
    ["task-timing", "TOEIC question 5 without the 3-second preparation (CONTENT-013)", course => { const read = item(course, "s-read"); read.exam = { exam: "toeic", section: "speaking", question: 5 }; if (read.body.kind === "speaking-task") { read.body.prepSeconds = 0; read.body.responseSeconds = 15; } }],
    ["task-timing", "IELTS cue card without one minute to prepare", course => { const body = item(course, "s-cue").body; if (body.kind === "speaking-task") body.prepSeconds = 30; }],
    ["asset-rights", "third-party image without a licence", course => { const asset = item(course, "l-photo").assets![0]; asset.rights = { source: "third-party", license: "", attribution: "Someone", url: "https://example.org" }; }],
    ["asset-rights", "synthesized voice not disclosed", course => { item(course, "l-photo").assets![1].rights = { source: "browser-speech", disclosed: false as true }; }],
    ["asset-alt", "image without alternative text", course => { delete item(course, "l-photo").assets![0].alt; }],
    ["review-record", "reviewed item without a reviewer", course => { item(course, "r-when").review = { status: "reviewed", reviewer: "", reviewedOn: "2026-11-18" }; }],
    ["unreviewed-published", "published lesson with a draft item", course => { item(course, "r-tfng").review = { status: "draft" }; }],
    ["unreviewed-published", "published unit with an unpublished lesson", course => { course.lessons[2].published = false; }],
    ["unknown-reference", "lesson points to a missing item", course => { course.lessons[0].itemIds.push("missing-item"); }],
    ["unknown-reference", "evidence points to a missing stimulus", course => { item(course, "r-when").evidence = { stimulusId: "nowhere", quote: "x" }; }],
    ["stage-range", "unit outside its stage", course => { course.units[0].number = 9; }],
    ["stage-range", "stages leave a gap in the phase", course => { course.stages.find(stage => stage.id === "1B")!.units = [10, 20]; }],
    ["slot-mismatch", "listening item in a reading lesson", course => { course.lessons[0].itemIds.push("l-form"); }],
    ["kind-mismatch", "R02 written as a gap item", course => { item(course, "r-when").body = { kind: "gap", prompt: "When?", accepted: ["nine"] }; }],
    ["kind-mismatch", "lesson activity that is an item type", course => { course.lessons[4].activity = "R02"; }],
    ["unknown-type", "item type outside the catalog", course => { (item(course, "w-order") as { type: string }).type = "Z99"; }],
  ];
  it.each(cases)("reports %s when %s", (rule, _description, mutate) => {
    expect(rulesAfter(mutate)).toContain(rule);
  });

  it("accepts a Not Given answer without evidence but not a True answer", () => {
    expect(rulesAfter(() => {})).toEqual([]);
    expect(rulesAfter(course => { const body = item(course, "r-tfng").body; if (body.kind === "choice") body.answer = 0; })).toContain("evidence-missing");
  });
});
