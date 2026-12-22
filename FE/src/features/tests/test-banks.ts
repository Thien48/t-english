import { allGrammarPoints } from "@/features/grammar/points";
import { optionFeedbackCopy } from "@/i18n/option-feedback";
import { expectedAnswer } from "@/features/grammar/check";
import { gapHint } from "@/features/grammar/gap-hint";
import { grammarCopy } from "@/i18n/grammar";
import type { GrammarPoint } from "@/features/grammar/model";
import { formSets } from "@/features/listening/exam-starter-sets";
import { starterToeicSets } from "@/features/listening/starter-toeic-sets";
import { toeicListeningSets, type ToeicListeningSet } from "@/features/listening/toeic-listening";
import { renderBlanks, trueFalseNotGiven, trueFalse, fillPart5, type PassageSet } from "@/features/reading/exam-reading";
import { noticeSets, part5Sets, part6Sets, part7Sets, tfngSets } from "@/features/reading/exam-reading-sets";
import { loadUnitSets } from "@/features/unit-words/data";
import { sharesSense } from "@/lib/meaning-senses";
import { CHECKPOINT, checkpointRange, marksWrongPart, shuffle, type Localized, type MockFormat, type SectionId, type TestQuestion } from "./test-logic";

/** A note in every content language from the shared option-feedback copy. */
const localizedCopy = (make: (copy: (typeof optionFeedbackCopy)["en"], locale: "en" | "vi" | "es") => string): Localized =>
  ({ en: make(optionFeedbackCopy.en, "en"), vi: make(optionFeedbackCopy.vi, "vi"), es: make(optionFeedbackCopy.es, "es") });

// TEST-001 question banks, built from the content the English path already ships (grammar points, unit words, the
// exam-style listening and reading sets). Loaded on demand because it imports all of that content.
type Random = () => number;

const grammarType = (point: GrammarPoint): Localized => point.title;
const tagged = (en: string, vi: string, es: string): Localized => ({ en, vi, es });
const findTheMistake = tagged("Choose the part of the sentence that is wrong.", "Chọn phần sai trong câu.", "Elige la parte de la frase que es incorrecta.");

/** What to do with a typed gap, in the learner's language, plus the note for its bracket tag ("(negative)", "(100%)"). */
function gapInstruction(mode: "gap" | "transform", prompt: string): Localized {
  const hint = gapHint(prompt);
  const line = (locale: keyof Localized) => [grammarCopy[locale].instructions[mode], hint?.[locale]].filter(Boolean).join(" ");
  return { en: line("en"), vi: line("vi"), es: line("es") };
}

/** Grammar drills that the page can show: choice, error finding, gap and sentence transformation (reorder needs tiles and is left out). */
function grammarQuestions(unitFrom: number, unitTo: number, count: number, random: Random): TestQuestion[] {
  // Error items whose mistake is a missing word (no option shows it) stay in grammar practice, where the corrected sentence follows.
  const fair = (drill: GrammarPoint["drills"][number]) => drill.mode !== "order" && !(drill.mode === "error" && drill.item.body.kind === "choice" && !marksWrongPart(drill.item.body.options, drill.item.body.answer, expectedAnswer(drill)));
  const pool = allGrammarPoints.filter(point => point.unit >= unitFrom && point.unit <= unitTo).flatMap(point => point.drills.filter(fair).map(drill => ({ point, drill })));
  const picked: typeof pool = [];
  // Take turns between the points so every unit of the checkpoint is tested.
  const byPoint = shuffle([...new Set(pool.map(entry => entry.point.id))], random).map(id => shuffle(pool.filter(entry => entry.point.id === id), random));
  for (let turn = 0; picked.length < count && byPoint.some(list => list.length); turn++) { const next = byPoint[turn % byPoint.length].pop(); if (next) picked.push(next); }
  return picked.map(({ point, drill }): TestQuestion => {
    const body = drill.item.body, base = { id: drill.item.id, skill: "grammar" as const, part: "grammar" as const, type: grammarType(point), point: point.title, explanation: drill.item.explanation, review: { section: "grammar" as const, param: point.id, unit: point.unit } };
    if (body.kind === "gap") return { ...base, kind: "gap", prompt: body.prompt, instruction: gapInstruction(drill.mode === "transform" ? "transform" : "gap", body.prompt), accepted: body.accepted };
    if (body.kind !== "choice") throw new Error(`unsupported drill ${drill.item.id}`);
    // Error correction is a choice item whose options are the parts of the sentence.
    if (drill.mode === "error") return { ...base, kind: "choice", prompt: `${body.options.join(" ")}`, instruction: findTheMistake, options: body.options, answer: body.answer, evidence: expectedAnswer(drill), context: undefined,
      optionNotes: body.options.map((_, at) => at === body.answer ? null : localizedCopy(copy => copy.partIsFine)) };
    return { ...base, kind: "choice", prompt: body.prompt, options: body.options, answer: body.answer, ...(body.optionNotes ? { optionNotes: body.optionNotes } : {}) };
  });
}

async function vocabularyQuestions(unitFrom: number, unitTo: number, count: number, random: Random): Promise<TestQuestion[]> {
  const sets = await loadUnitSets();
  const inRange = sets.units.filter(set => set.unit >= unitFrom && set.unit <= unitTo);
  const pool = inRange.flatMap(set => set.words.map(word => ({ set, word })));
  const everyone = sets.units.flatMap(set => set.words);
  const picked: typeof pool = [];
  const bySet = shuffle(inRange, random).map(set => shuffle(pool.filter(entry => entry.set.unit === set.unit), random));
  for (let turn = 0; picked.length < count * 2 && bySet.some(list => list.length); turn++) { const next = bySet[turn % bySet.length].pop(); if (next) picked.push(next); }
  const questions = picked.map(({ set, word }): TestQuestion => {
    // Distractors share the part of speech when enough words do, and never repeat a meaning in any language
    // (VOCAB-018: nor share one sense of a gloss, such as "nhiều" in "nhiều (đếm được)" and "nhiều, dư dả").
    const same = (a: typeof word, b: typeof word) => a.en === b.en || sharesSense(a.vi, b.vi) || (a.es !== undefined && b.es !== undefined && sharesSense(a.es, b.es));
    const others = everyone.filter(other => other.word !== word.word && !same(other, word));
    const wrong: typeof others = [];
    for (const other of [...shuffle(others.filter(other => other.pos === word.pos), random), ...shuffle(others.filter(other => other.pos !== word.pos), random)]) {
      if (wrong.length === 3) break;
      if (!wrong.some(item => same(item, other))) wrong.push(other);
    }
    const options = shuffle([word, ...wrong], random);
    // The word stays English; the question and the meanings are in the learner's language, so an A1 learner is not
    // tested on reading English definitions harder than the word itself.
    return {
      id: `vocab-${set.unit}-${word.word}`, skill: "vocabulary", part: "vocabulary", kind: "choice", prompt: `What does “${word.word}” mean?`,
      ask: tagged(`What does “${word.word}” mean?`, `“${word.word}” nghĩa là gì?`, `¿Qué significa “${word.word}”?`),
      optionText: options.map(option => tagged(option.en, option.vi, option.es ?? option.en)),
      type: tagged(`Vocabulary · Unit ${set.unit}`, `Từ vựng · Unit ${set.unit}`, `Vocabulario · Unidad ${set.unit}`), point: null,
      options: options.map(option => option.en), answer: options.indexOf(word),
      // $option-feedback: a wrong meaning belongs to another word of the units.
      optionNotes: options.map(option => option === word ? null : localizedCopy((copy, locale) => copy.vocab.meaningOf(option[locale] ?? option.en, option.word))),
      explanation: { en: `${word.word} (${word.pos}): ${word.en}. Example: ${word.example}`, vi: `${word.word} (${word.pos}): ${word.vi}. Ví dụ: ${word.example}`, es: `${word.word} (${word.pos}): ${word.es ?? word.en}. Ejemplo: ${word.example}` },
      review: { section: "unit-words", param: String(set.unit), unit: set.unit },
    };
  }).filter(question => (question.options?.length ?? 0) === 4);
  return questions.slice(0, count);
}

/** The 20-question checkpoint after unit `unit`: 12 grammar items and 8 vocabulary items from the four units before it. */
export async function buildCheckpoint(unit: number, random: Random = Math.random): Promise<TestQuestion[]> {
  const [from, to] = checkpointRange(unit);
  const grammar = grammarQuestions(from, to, CHECKPOINT.grammar, random);
  const vocabulary = await vocabularyQuestions(from, to, CHECKPOINT.questions - grammar.length, random);
  return shuffle([...grammar, ...vocabulary], random);
}

const mockSets = [...starterToeicSets, ...toeicListeningSets.filter(set => !starterToeicSets.some(starter => starter.id === set.id))].filter(set => set.level !== "B2");

function part2Questions(count: number, random: Random): TestQuestion[] {
  const items = shuffle(mockSets.filter((set): set is Extract<ToeicListeningSet, { part: 2 }> => set.part === 2).flatMap(set => set.items.map(item => ({ set, item }))), random).slice(0, count);
  return items.map(({ item }): TestQuestion => ({
    id: `mock-l2-${item.id}`, skill: "listening", part: "toeic-l2", kind: "choice", prompt: "Listen to the question and choose the best response.", audio: [{ text: item.prompt }],
    type: tagged("TOEIC Part 2 · question–response", "TOEIC Part 2 · hỏi–đáp", "TOEIC Part 2 · pregunta–respuesta"), point: null,
    options: [...item.responses], answer: item.correctIndex, explanation: item.explanation, optionNotes: item.optionNotes, evidence: item.prompt, review: { section: "listening" },
  }));
}

function conversationQuestions(part: 3 | 4, random: Random): TestQuestion[] {
  const set = shuffle(mockSets.filter((entry): entry is Extract<ToeicListeningSet, { part: 3 | 4 }> => entry.part === part), random)[0];
  if (!set) return [];
  return set.questions.map((question): TestQuestion => ({
    id: `mock-l${part}-${set.id}-${question.id}`, skill: "listening", part: part === 3 ? "toeic-l3" : "toeic-l4", kind: "choice", prompt: question.prompt, audio: set.lines,
    type: part === 3 ? tagged("TOEIC Part 3 · conversation", "TOEIC Part 3 · hội thoại", "TOEIC Part 3 · conversación") : tagged("TOEIC Part 4 · talk", "TOEIC Part 4 · bài nói", "TOEIC Part 4 · charla"), point: null,
    options: [...question.options], answer: question.correctIndex, explanation: question.explanation, optionNotes: question.optionNotes, evidence: question.evidence, review: { section: "listening" },
  }));
}

function formQuestions(count: number, random: Random): TestQuestion[] {
  const sets = shuffle(formSets, random).slice(0, count);
  return sets.flatMap(set => set.fields.map((field): TestQuestion => ({
    id: `mock-form-${set.id}-${field.id}`, skill: "listening", part: "ielts-l1", kind: "gap", prompt: `${field.label}: ${field.before ? `${field.before} ` : ""}____${field.after ? ` ${field.after}` : ""}`, audio: set.lines,
    type: tagged("IELTS Section 1 · form completion", "IELTS Section 1 · điền biểu mẫu", "IELTS Section 1 · completar formulario"), point: null,
    accepted: field.accepted, limit: field.limit, evidence: field.evidence, review: { section: "listening" },
  })));
}

function part5Questions(count: number, random: Random): TestQuestion[] {
  return shuffle(part5Sets.flatMap(set => set.items), random).slice(0, count).map((item): TestQuestion => ({
    id: `mock-r5-${item.id}`, skill: "reading", part: "toeic-r5", kind: "choice", prompt: fillPart5(item.sentence, null),
    type: tagged("TOEIC Part 5 · incomplete sentences", "TOEIC Part 5 · điền câu", "TOEIC Part 5 · frases incompletas"), point: tagged(item.point, item.point, item.point),
    options: [...item.options], answer: item.correctIndex, explanation: { en: item.clue, vi: item.clue, es: item.clue }, optionNotes: item.optionNotes, review: { section: "reading" },
  }));
}

function part6Questions(random: Random): TestQuestion[] {
  const set = shuffle(part6Sets, random)[0];
  if (!set) return [];
  const text = [...(set.heading ?? []), ...set.paragraphs];
  return set.blanks.map((blank, index): TestQuestion => ({
    id: `mock-r6-${set.id}-${blank.id}`, skill: "reading", part: "toeic-r6", kind: "choice", prompt: `Blank (${index + 1})`, context: text.map(paragraph => renderBlanks(paragraph)),
    type: tagged("TOEIC Part 6 · text completion", "TOEIC Part 6 · điền đoạn văn", "TOEIC Part 6 · completar texto"), point: tagged(blank.point, blank.point, blank.point),
    options: [...blank.options], answer: blank.correctIndex, explanation: { en: blank.clue, vi: blank.clue, es: blank.clue }, optionNotes: blank.optionNotes, review: { section: "reading" },
  }));
}

function passageQuestions(set: PassageSet | undefined, part: "toeic-r7" | "ielts-r", typeLabel: Localized): TestQuestion[] {
  if (!set) return [];
  return set.questions.map((question): TestQuestion => ({
    id: `mock-${part}-${set.id}-${question.id}`, skill: "reading", part, kind: "choice", prompt: question.prompt, context: [...(set.heading ?? []), ...set.paragraphs],
    type: typeLabel, point: null, options: set.variant === "tfng" ? [...trueFalseNotGiven] : set.variant === "notice" ? [...trueFalse] : question.options, answer: question.correctIndex,
    explanation: question.explanation, optionNotes: question.optionNotes, evidence: question.evidence ?? undefined, review: { section: "reading" },
  }));
}

const part7Type = tagged("TOEIC Part 7 · reading passages", "TOEIC Part 7 · đọc hiểu", "TOEIC Part 7 · lectura de textos");
const tfngType = tagged("IELTS · True / False / Not Given", "IELTS · True / False / Not Given", "IELTS · True / False / Not Given");

/** One timed section of the short mock: TOEIC-format or IELTS-format Listening or Reading. */
export function buildMockSection(format: MockFormat, section: SectionId, random: Random = Math.random): TestQuestion[] {
  if (format === "toeic") return section === "listening"
    ? [...part2Questions(8, random), ...conversationQuestions(3, random), ...conversationQuestions(4, random)]
    : [...part5Questions(8, random), ...part6Questions(random), ...passageQuestions(shuffle([...part7Sets, ...noticeSets], random)[0], "toeic-r7", part7Type)];
  return section === "listening"
    ? formQuestions(2, random)
    : shuffle(tfngSets, random).slice(0, 2).flatMap(set => passageQuestions(set, "ielts-r", tfngType));
}

