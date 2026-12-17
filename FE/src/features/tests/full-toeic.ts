import type { Segment } from "@/features/listening/use-script-speech";
import type { Localized, PartId, TestQuestion } from "./test-logic";
import { withTestNotes } from "./test-logic";

/**
 * COURSE-004-AC2: one original full-length TOEIC-format Listening & Reading practice test (200 items) in the public
 * format: Listening Parts 1–4 (6/25/39/30 items, about 45 minutes), Reading Parts 5–7 (30/16/54 items, 75 minutes).
 * The content lives in full-toeic-listening.ts and full-toeic-reading.ts and is loaded when a test starts. Results are
 * counts per part and the TEST-001 readiness label: no scaled score, because no official conversion table applies to an
 * original form. Not official ETS material.
 */
export const TOEIC_FULL_MINUTES = { listening: 45, reading: 75 } as const;
/** Items per part in the official format, Part 1 to Part 7. */
export const TOEIC_PART_COUNTS = [6, 25, 39, 30, 30, 16, 54] as const;

/** A four-option item (Part 2 items have three). `evidence` quotes the script or text that gives the answer. */
export type ToeicItem = { n: number; prompt: string; options: string[]; answer: number; evidence: string };
export type PhotoItem = { n: number; scene: string; statements: [string, string, string, string]; answer: number };
export type ResponseItem = { n: number; question: string; responses: [string, string, string]; answer: number };
/** A conversation or talk with its three questions; `graphic` is a table or list the questions refer to. */
export type ToeicSet = { title: string; lines: Segment[]; graphic?: string[]; items: ToeicItem[] };
export type ToeicListeningForm = { id: string; part1: PhotoItem[]; part2: ResponseItem[]; part3: ToeicSet[]; part4: ToeicSet[] };
/** Part 5 sentence with "-------" for the blank; `evidence` names the clue. */
export type Part5Item = ToeicItem;
/** Part 6 text: paragraphs mark each blank as "-- (131) --"; one item per blank. */
export type Part6Text = { title: string; paragraphs: string[]; items: ToeicItem[] };
/** Part 7: one to three documents (each a list of paragraphs, first line the heading) and their questions. */
export type Part7Set = { title: string; documents: string[][]; items: ToeicItem[] };
export type ToeicReadingForm = { id: string; part5: Part5Item[]; part6: Part6Text[]; part7: Part7Set[] };

const tagged = (en: string, vi: string, es: string): Localized => ({ en, vi, es });
const letters = ["A", "B", "C", "D"];
const partType = (part: number): Localized => tagged(`TOEIC Part ${part}`, `TOEIC Part ${part}`, `TOEIC Parte ${part}`);
const listen = (part: 1 | 2): Localized => part === 1
  ? tagged("Listen and choose the statement that best describes the picture.", "Nghe và chọn câu mô tả đúng nhất bức tranh.", "Escucha y elige la frase que mejor describe la imagen.")
  : tagged("Listen to the question or statement and choose the best response.", "Nghe câu hỏi hoặc câu nói và chọn câu đáp phù hợp nhất.", "Escucha la pregunta o la frase y elige la mejor respuesta.");
const sixInstruction = tagged("Choose the word, phrase or sentence that best completes the text.", "Chọn từ, cụm từ hoặc câu phù hợp nhất để hoàn thành đoạn văn.", "Elige la palabra, expresión u oración que mejor completa el texto.");

/** The 100 Listening questions in order (1–100). Part 1 and 2 options are heard, not read, as in the official test. */
export function toeicListeningQuestions(form: ToeicListeningForm): TestQuestion[] {
  const base = (n: number, part: PartId, number: number) => ({ id: `${form.id}-${n}`, skill: "listening" as const, part, type: partType(number), point: null, review: { section: "listening" as const } });
  const one = form.part1.map((item): TestQuestion => ({
    ...base(item.n, "toeic-l1", 1), kind: "choice", prompt: `${item.n}. Look at the picture.`, instruction: listen(1), scene: item.scene,
    audio: [{ speaker: "narrator", text: `Number ${item.n}. Look at the picture marked number ${item.n} in your test book.` }, ...item.statements.map((text, at) => ({ speaker: "man" as const, text: `${letters[at]}. ${text}` }))],
    options: letters.map(letter => `(${letter})`), answer: item.answer, evidence: item.statements[item.answer],
  }));
  const two = form.part2.map((item): TestQuestion => ({
    ...base(item.n, "toeic-l2", 2), kind: "choice", prompt: `${item.n}. Mark your answer.`, instruction: listen(2),
    audio: [{ speaker: "narrator", text: `Number ${item.n}.` }, { speaker: item.n % 2 ? "woman" : "man", text: item.question }, ...item.responses.map((text, at) => ({ speaker: item.n % 2 ? "man" as const : "woman" as const, text: `${letters[at]}. ${text}` }))],
    options: letters.slice(0, 3).map(letter => `(${letter})`), answer: item.answer, evidence: `${item.question} → ${item.responses[item.answer]}`,
  }));
  const sets = (list: ToeicSet[], part: 3 | 4) => list.flatMap(set => {
    const first = set.items[0].n, last = set.items.at(-1)!.n;
    const intro: Segment = { speaker: "narrator", text: `Questions ${first} through ${last} refer to the following ${part === 3 ? "conversation" : "talk"}.` };
    return set.items.map((item): TestQuestion => ({
      ...base(item.n, part === 3 ? "toeic-l3" : "toeic-l4", part), kind: "choice", prompt: `${item.n}. ${item.prompt}`, audio: [intro, ...set.lines], audioKey: `${form.id}-${first}`,
      context: set.graphic, options: item.options, answer: item.answer, evidence: item.evidence,
    }));
  });
  return [...one, ...two, ...sets(form.part3, 3), ...sets(form.part4, 4)];
}

/** The 100 Reading questions in order (101–200). */
export function toeicReadingQuestions(form: ToeicReadingForm): TestQuestion[] {
  const base = (n: number, part: PartId, number: number) => ({ id: `${form.id}-${n}`, skill: "reading" as const, part, type: partType(number), point: null, review: { section: "reading" as const } });
  const five = form.part5.map((item): TestQuestion => ({ ...base(item.n, "toeic-r5", 5), kind: "choice", prompt: `${item.n}. ${item.prompt}`, options: item.options, answer: item.answer, evidence: item.evidence }));
  const six = form.part6.flatMap(text => text.items.map((item): TestQuestion => ({ ...base(item.n, "toeic-r6", 6), kind: "choice", prompt: `${item.n}. ${item.prompt}`, instruction: sixInstruction, context: [text.title, ...text.paragraphs], options: item.options, answer: item.answer, evidence: item.evidence })));
  const seven = form.part7.flatMap(set => set.items.map((item): TestQuestion => ({ ...base(item.n, "toeic-r7", 7), kind: "choice", prompt: `${item.n}. ${item.prompt}`, context: set.documents.flatMap((document, at) => set.documents.length > 1 ? [`— Text ${at + 1} —`, ...document] : document), options: item.options, answer: item.answer, evidence: item.evidence })));
  return [...five, ...six, ...seven];
}

export async function buildToeicFullSection(section: "listening" | "reading"): Promise<TestQuestion[]> {
  const notes = (await import("@/features/option-notes/full-toeic.json")).default;
  if (section === "listening") return withTestNotes(toeicListeningQuestions((await import("./full-toeic-listening")).toeicListeningForm), notes);
  return withTestNotes(toeicReadingQuestions((await import("./full-toeic-reading")).toeicReadingForm), notes);
}
