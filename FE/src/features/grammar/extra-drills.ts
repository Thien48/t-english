import { drill, type Drill, type GrammarPoint } from "./model";

/**
 * Extra practice built from a point's own examples and learner errors: put each example back in order, and pick
 * the correct sentence of each right/wrong pair. It adds no new content to review and is not part of the course lesson,
 * so the approved lesson drills and their ids stay as they are.
 */
export function extraDrills(point: GrammarPoint): Drill[] {
  const ordered = point.examples.map((example, index) => drill(point.id, point.cefr, 100 + index, {
    mode: "order", answer: example.en,
    why: { en: `This is the model sentence from the rule: ${example.en}`, vi: `Đây là câu mẫu trong phần quy tắc: ${example.en}`, es: `Esta es la frase modelo de la regla: ${example.en}` },
  }));
  const picks = point.errors.map((error, index) => drill(point.id, point.cefr, 200 + index, {
    mode: "choice", prompt: "Which sentence is correct?",
    // Alternate the position of the right answer so it is not always first.
    options: index % 2 === 0 ? [error.right, error.wrong] : [error.wrong, error.right], answer: index % 2 === 0 ? 0 : 1,
    why: error.note,
  }));
  return [...ordered, ...picks];
}
