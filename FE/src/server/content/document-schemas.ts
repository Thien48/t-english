// CONTENT-004: shape of each section's lesson document body, version 1. The import validates every document with
// these before it touches the database; the content API (CONTENT-005) will reuse them on read.
import { z } from "zod";
import type { LessonDocument } from "./lesson-documents";

const text = z.string().trim().min(1);
// English is required as the public API's fallback; other locale copies may be absent in a published version.
const localized = z.strictObject({ en: text, vi: text.optional(), es: text.optional() });
// CONTENT-018: why each wrong option is wrong, aligned with the options; Vietnamese is written first.
const optionNotes = z.array(z.strictObject({ vi: text, en: text.optional(), es: text.optional(), by: z.literal("ai").optional() }).nullable()).optional();
const id = z.string().regex(/^[a-z0-9-]{1,80}$/);
const index = z.number().int().nonnegative();
const seconds = z.number().finite().nonnegative();

const readingLesson = z.strictObject({
  id, level: z.enum(["A1", "A2", "B1", "B2", "C1"]), title: text,
  format: z.enum(["story", "toeic", "ielts"]).optional(),
  textType: z.enum(["email", "notice", "advertisement", "article", "essay"]).optional(),
  heading: z.array(text).optional(),
  paragraphs: z.array(text).min(1),
  translation: localized,
  vocabulary: z.array(z.strictObject({ word: text, meaning: localized })),
  questions: z.array(z.strictObject({ id: text, prompt: text, options: z.array(text).min(2), correctIndex: index, explanation: localized, optionNotes })).min(1),
}).refine(lesson => lesson.questions.every(question => question.correctIndex < question.options.length), "correctIndex is out of range");

const cue = z.strictObject({ text, start: seconds, end: seconds });
const listeningWord = z.strictObject({ word: text, ipa: text, meaning: localized, clip: text, start: seconds, end: seconds, reference: text });
const listeningQuestion = z.strictObject({
  id: text, prompt: text, options: z.tuple([text, text, text]), correctIndex: z.number().int().min(0).max(2), evidence: text, explanation: localized, optionNotes,
});
const recordedListening = z.strictObject({
  lesson: z.strictObject({
    id, level: z.enum(["A2", "B1"]), title: text, script: text, vocabulary: z.array(listeningWord), support: localized,
    audio: z.strictObject({ src: text, duration: seconds, reader: text, source: text, rights: text, cues: z.array(cue), transcript: z.array(cue) }),
    questions: z.array(listeningQuestion).min(1),
  }),
  gaps: z.array(z.strictObject({ id: text, clip: text, sentence: text, answer: text, acceptedAnswers: z.array(text).optional() })),
  dictation: z.array(text),
  extraQuestions: z.array(listeningQuestion),
});

// LISTENING-009: A1–A2+ sets share the TOEIC-style shapes. "A2+" is an editorial tag kept in the body; the lessons.cefr column stays A2.
const setLevel = z.enum(["A1", "A2", "A2+", "B1", "B2"]);
const starterLevel = z.enum(["A1", "A2", "A2+"]);
const audioSource = z.literal("browser-voice");
const toeicQuestion = z.strictObject({
  id: text, prompt: text, options: z.tuple([text, text, text, text]), correctIndex: z.number().int().min(0).max(3), explanation: localized, optionNotes, evidence: text.optional(),
  kind: z.enum(["detail", "graphic", "implied"]).optional(), graphicEvidence: text.optional(),
});
// LISTENING-010: a plan is drawn in a 100-wide box; every plan and table keeps a text version.
const planArea = z.strictObject({ key: text, name: text, x: z.number().min(0).max(100), y: z.number().min(0).max(120), w: z.number().min(1).max(100), h: z.number().min(1).max(120), where: text });
const plan = z.strictObject({
  caption: text, height: z.number().min(20).max(120), showNames: z.boolean(), areas: z.array(planArea).min(4).max(12),
  fixtures: z.array(z.strictObject({ label: text, x: z.number().min(0).max(100), y: z.number().min(0).max(120), w: z.number().min(1).max(100), h: z.number().min(1).max(120) })).max(12),
  notes: z.array(text).min(1).max(8),
});
const graphic = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("table"), caption: text, headers: z.array(text).min(2).max(6), rows: z.array(z.array(text).min(2).max(6)).min(2).max(12) }),
  z.strictObject({ kind: z.literal("plan"), plan }),
]);
const segment = z.strictObject({ text, speaker: z.enum(["man", "woman", "narrator"]).optional() });
const toeicListening = z.strictObject({
  set: z.union([
    z.strictObject({
      id, level: setLevel, title: text, part: z.literal(2), audioSource: audioSource.optional(),
      items: z.array(z.strictObject({ id: text, prompt: text, responses: z.tuple([text, text, text]), correctIndex: z.number().int().min(0).max(2), explanation: localized, optionNotes })).min(1),
    }),
    z.strictObject({ id, level: setLevel, title: text, part: z.union([z.literal(3), z.literal(4)]), audioSource: audioSource.optional(), graphic: graphic.optional(), style: z.literal("everyday").optional(), lines: z.array(segment).min(1), questions: z.array(toeicQuestion).min(1) }),
  ]),
});

const dictationListening = z.strictObject({
  set: z.strictObject({
    id, level: starterLevel, kind: z.literal("dictation"), title: text, audioSource,
    items: z.array(z.strictObject({ id: text, kind: z.enum(["number", "spelling", "time", "date"]), label: localized, say: text, accepted: z.array(text).min(1) })).min(1),
  }),
});
const photoListening = z.strictObject({
  set: z.strictObject({
    id, level: starterLevel, kind: z.literal("photo"), part: z.literal(1), title: text, audioSource,
    items: z.array(z.strictObject({ id: text, scene: z.string().regex(/^[a-z0-9-]{1,40}$/), description: localized, statements: z.tuple([text, text, text, text]), correctIndex: z.number().int().min(0).max(3), optionNotes })).min(1),
  }),
});
const formListening = z.strictObject({
  set: z.strictObject({
    id, level: starterLevel, kind: z.literal("form"), title: text, audioSource, lines: z.array(segment).min(1),
    fields: z.array(z.strictObject({
      id: text, label: text, before: text.optional(), after: text.optional(), accepted: z.array(text).min(1),
      limit: z.strictObject({ words: z.number().int().min(0).max(3), number: z.boolean() }), evidence: text,
    })).min(1),
  }),
});

// LISTENING-010: B1–B2 IELTS-style sets. Every set says how it is voiced; the plan of a labelling set hides its place names.
const ieltsBase = { id, level: z.enum(["B1", "B2"]), section: z.union([z.literal(2), z.literal(3), z.literal(4)]), title: text, audioSource, lines: z.array(segment).min(1) };
const optionKey = z.string().regex(/^[A-J]$/);
const matchOption = z.strictObject({ key: optionKey, text: z.string().max(200) });
const matchListening = z.strictObject({
  set: z.strictObject({
    ...ieltsBase, kind: z.literal("match"), plan: plan.optional(), reuse: z.boolean(), options: z.array(matchOption).min(3).max(10),
    items: z.array(z.strictObject({ id: text, prompt: text, answer: optionKey, evidence: text })).min(5),
  }).refine(set => set.items.every(item => set.options.some(option => option.key === item.answer)), "an answer is not one of the options"),
});
const multiListening = z.strictObject({
  set: z.strictObject({
    ...ieltsBase, kind: z.literal("multi"),
    items: z.array(z.strictObject({ id: text, prompt: text, options: z.array(matchOption).min(4).max(10), answers: z.array(optionKey).min(2).max(4), evidence: z.array(text).min(2).max(4) })).min(2),
  }).refine(set => set.items.every(item => item.evidence.length === item.answers.length && item.answers.every(key => item.options.some(option => option.key === key))), "answers and evidence do not line up with the options"),
});
const completionListening = z.strictObject({
  set: z.strictObject({
    ...ieltsBase, kind: z.literal("completion"), heading: text,
    structure: z.discriminatedUnion("layout", [
      z.strictObject({ layout: z.literal("notes"), groups: z.array(z.strictObject({ title: text, rows: z.array(text).min(1) })).min(1) }),
      z.strictObject({ layout: z.literal("table"), headers: z.array(text).min(2).max(6), rows: z.array(z.array(text).min(2).max(6)).min(2) }),
      z.strictObject({ layout: z.literal("flow"), steps: z.array(text).min(3) }),
    ]),
    fields: z.array(z.strictObject({
      id: text, label: text, before: text.optional(), after: text.optional(), accepted: z.array(text).min(1),
      limit: z.strictObject({ words: z.number().int().min(0).max(3), number: z.boolean() }), evidence: text,
    })).min(5),
  }),
});

// READING-004: A1–A2+ exam-style reading sets. "A2+" is an editorial tag kept in the body; the lessons.cefr column stays A2.
// READING-005 adds B1–B2 sets, four B1 grammar points, the Part 6 sentence blank and more text types.
const examLevel = z.enum(["A1", "A2", "A2+", "B1", "B2"]);
const examPoint = z.enum(["word-form", "tense", "preposition", "conjunction", "pronoun", "vocabulary", "passive", "relative-clause", "gerund-infinitive", "comparison"]);
const examTextType = z.enum(["email", "notice", "advertisement", "article", "message", "memo", "schedule", "form", "review", "webpage", "invoice"]);
const four = z.tuple([text, text, text, text]);
const examPart5 = z.strictObject({
  set: z.strictObject({
    id, kind: z.literal("part5"), level: examLevel, title: text,
    items: z.array(z.strictObject({ id: text, point: examPoint, sentence: text, options: four, correctIndex: z.number().int().min(0).max(3), clue: text, optionNotes })).min(1),
  }),
});
const examPart6 = z.strictObject({
  set: z.strictObject({
    id, kind: z.literal("part6"), level: examLevel, title: text, textType: examTextType, heading: z.array(text).optional(), paragraphs: z.array(text).min(1),
    blanks: z.array(z.strictObject({ id: text, point: z.union([examPoint, z.literal("sentence")]), options: four, correctIndex: z.number().int().min(0).max(3), clue: text, optionNotes })).min(1),
  }),
});
const phase2Level = z.enum(["B1", "B2"]);
const examMulti = z.strictObject({
  set: z.strictObject({
    id, kind: z.literal("multi"), level: phase2Level, title: text,
    passages: z.array(z.strictObject({ textType: examTextType, heading: z.array(text).optional(), paragraphs: z.array(text).min(1) })).min(2).max(3),
    questions: z.array(z.strictObject({ id: text, prompt: text, options: four, correctIndex: z.number().int().min(0).max(3), optionNotes, evidence: z.array(z.strictObject({ passage: z.number().int().min(0).max(2), text })).min(1).max(2) })).min(1),
  }),
});
const choiceItem = z.strictObject({ id: text, prompt: text, answer: z.number().int().nonnegative(), evidence: text.nullable() });
const ieltsGroup = z.discriminatedUnion("type", [
  z.strictObject({ type: z.enum(["tfng", "ynng"]), items: z.array(choiceItem).min(1) }),
  z.strictObject({ type: z.literal("headings"), headings: z.array(text).min(2).max(10), items: z.array(choiceItem.extend({ paragraph: z.number().int().nonnegative() })).min(1) }),
  z.strictObject({ type: z.literal("information"), items: z.array(choiceItem).min(1) }),
  z.strictObject({ type: z.literal("features"), features: z.array(text).min(2).max(8), items: z.array(choiceItem).min(1) }),
  z.strictObject({
    type: z.literal("completion"), form: z.enum(["sentence", "summary", "table", "flow-chart", "short-answer"]),
    limit: z.strictObject({ words: z.number().int().min(0).max(3), number: z.boolean() }),
    context: z.discriminatedUnion("kind", [
      z.strictObject({ kind: z.literal("table"), headers: z.array(text).min(2), rows: z.array(z.array(text).min(2)).min(1) }),
      z.strictObject({ kind: z.literal("flow"), steps: z.array(text).min(2) }),
      z.strictObject({ kind: z.literal("summary"), title: text, text }),
    ]).optional(),
    items: z.array(z.strictObject({ id: text, prompt: text.optional(), accepted: z.array(text).min(1), evidence: text })).min(1),
  }),
]);
const examIelts = z.strictObject({
  set: z.strictObject({ id, kind: z.literal("ielts"), module: z.enum(["academic", "general"]), level: phase2Level, title: text, paragraphs: z.array(text).min(2).max(10), groups: z.array(ieltsGroup).min(1) }),
});
const examPassage = z.strictObject({
  set: z.strictObject({
    id, kind: z.literal("passage"), variant: z.enum(["part7", "notice", "tfng"]), level: examLevel, title: text, textType: examTextType, heading: z.array(text).optional(), paragraphs: z.array(text).min(1),
    questions: z.array(z.strictObject({ id: text, prompt: text, options: z.array(text).min(2).max(4), correctIndex: z.number().int().nonnegative(), evidence: text.nullable(), explanation: localized, optionNotes })).min(1),
  }),
});

const speaking = z.strictObject({
  topic: z.strictObject({ id, level: z.enum(["A1", "A2"]), title: text, prompt: text, guidance: z.array(localized).min(1), sample: text }),
});

// SPEAKING-003: exam-format speaking tasks.
const examSpeaking = z.strictObject({
  task: z.strictObject({
    id, kind: z.enum(["read-aloud", "describe-picture", "respond-questions", "respond-info", "opinion", "ielts-part1", "ielts-part2", "ielts-part3"]),
    level: z.enum(["A2", "B1", "B2"]), phase: z.union([z.literal(1), z.literal(2)]), title: text,
    text: text.optional(), scene: z.string().regex(/^[a-z0-9-]{1,40}$/).optional(),
    info: z.strictObject({ title: text, lines: z.array(text).min(1) }).optional(),
    cue: z.strictObject({ topic: text, points: z.array(text).min(1) }).optional(),
    questions: z.array(text), modelAnswers: z.array(text).min(1), phrases: z.array(text).min(1),
  }),
});

const accepted = z.array(text).min(1);
const writing = z.strictObject({
  lesson: z.strictObject({
    id, level: z.enum(["A0", "A1", "A2", "B1"]), title: localized, focus: localized,
    tasks: z.array(z.discriminatedUnion("kind", [
      z.strictObject({ id: text, kind: z.literal("order"), words: z.array(text).min(2), meaning: z.strictObject({ vi: text, es: text }), accepted }),
      z.strictObject({ id: text, kind: z.literal("translate"), source: text, gloss: z.strictObject({ es: text }), accepted }),
      z.strictObject({ id: text, kind: z.literal("dictation"), accepted }),
    ])).min(1),
  }),
});

// WRITING-003: exam-format writing tasks (TOEIC Writing questions 1–8, IELTS Task 1 and Task 2, short messages).
const writingFormat = z.discriminatedUnion("exam", [
  z.strictObject({ exam: z.literal("general") }),
  z.strictObject({ exam: z.literal("toeic"), questions: z.tuple([z.number().int().min(1).max(8), z.number().int().min(1).max(8)]) }),
  z.strictObject({ exam: z.literal("ielts"), task: z.union([z.literal(1), z.literal(2)]), variant: z.enum(["academic", "general_training"]) }),
]);
const writingBase = {
  id, level: z.enum(["A2", "B1", "B2"]), phase: z.union([z.literal(1), z.literal(2)]), title: text,
  brief: localized, format: writingFormat, minutes: z.number().int().positive().max(60),
};
const chart = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("bar"), caption: text, unit: z.string(), categories: z.array(text).min(2), series: z.array(z.strictObject({ name: text, values: z.array(z.number().finite()) })).min(1).max(3) }),
  z.strictObject({ kind: z.literal("table"), caption: text, headers: z.array(text).min(2), rows: z.array(z.array(text)).min(1) }),
  z.strictObject({ kind: z.literal("process"), caption: text, steps: z.array(text).min(3) }),
]);
const examWriting = z.strictObject({
  task: z.discriminatedUnion("kind", [
    z.strictObject({
      ...writingBase, kind: z.literal("picture"),
      items: z.array(z.strictObject({ id: text, scene: z.string().regex(/^[a-z0-9-]{1,40}$/), alt: text, words: z.tuple([text, text]), models: z.array(text).min(1) })).length(5),
    }),
    z.strictObject({
      ...writingBase, kind: z.enum(["message", "email", "letter", "chart", "essay"]),
      prompt: z.array(text).min(1), points: z.array(text).min(1),
      email: z.strictObject({ from: text, to: text, subject: text, body: z.array(text).min(1) }).optional(), chart: chart.optional(),
      minWords: z.number().int().positive(), maxWords: z.number().int().positive().optional(), formal: z.boolean(), paragraphs: z.number().int().positive(),
      model: z.array(text).min(1),
    }),
  ]),
});

export const MAX_DOCUMENT_BYTES = 256 * 1024;

export function documentIssues(document: LessonDocument): string[] {
  const issues: string[] = [];
  const [section, lessonId] = document.key.split(":");
  if (section !== document.section || !/^[a-z0-9-]{1,80}$/.test(lessonId ?? "") || document.key.length > 96) issues.push("key must be <section>:<id> with [a-z0-9-], at most 96 characters");
  if (!["A0", "A1", "A2", "B1", "B2", "C1", "C2"].includes(document.cefr)) issues.push(`unknown CEFR level ${document.cefr}`);
  if (!/^[a-z0-9-]{1,24}$/.test(document.format)) issues.push("format must be [a-z0-9-], at most 24 characters");
  const bytes = Buffer.byteLength(JSON.stringify(document.body));
  if (bytes > MAX_DOCUMENT_BYTES) issues.push(`body is ${bytes} bytes; the limit is ${MAX_DOCUMENT_BYTES}`);
  const authoredWord = z.strictObject({
    term: text, ipa: z.string(), meaningEn: text, meaningVi: text, meaningEs: text, example: z.string(), sourceTitle: text,
    sourceUrl: z.string(), licenseName: z.string(), licenseUrl: z.string(), translationSource: z.literal("authored"), partial: z.boolean(),
    searchedTerm: text, resolvedTerm: text, exampleTranslation: z.string(),
  });
  const examReading = document.section === "reading" && document.format.startsWith("exam-");
  const schema = examReading ? (document.format === "exam-part5" ? examPart5 : document.format === "exam-part6" ? examPart6 : document.format === "exam-part7-multi" ? examMulti : document.format === "exam-ielts" ? examIelts : examPassage) : document.section === "reading" ? z.strictObject({
    lesson: readingLesson,
    authoredWords: z.record(z.string(), authoredWord),
    sentenceTranslations: z.strictObject({ vi: z.array(z.array(text)).optional(), es: z.array(z.array(text)).optional() }),
    exampleTranslations: z.record(z.string(), z.strictObject({ vi: text, es: text })),
  })
    : document.section === "speaking" ? (document.format === "exam-speaking" ? examSpeaking : speaking)
      : document.section === "writing" ? (document.format === "exam-writing" ? examWriting : writing)
        : document.format === "recorded" ? recordedListening
          : document.format === "ielts-listening-match" ? matchListening
            : document.format === "ielts-listening-multi" ? multiListening
              : document.format === "ielts-listening-notes" ? completionListening
          : document.format === "listening-dictation" ? dictationListening
            : document.format === "ielts-section1-form" ? formListening
              : document.format === "toeic-part1" ? photoListening : toeicListening;
  const parsed = schema.safeParse(document.body);
  if (!parsed.success) for (const issue of parsed.error.issues.slice(0, 5)) issues.push(`${issue.path.join(".") || "body"}: ${issue.message}`);
  return issues;
}
