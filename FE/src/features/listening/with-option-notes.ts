import table from "@/features/option-notes/listening-exam.json";
import { notesFor } from "../../lib/option-notes";

type Item = { id: string; correctIndex?: number; options?: readonly string[]; responses?: readonly string[]; statements?: readonly string[] };

/** Attaches the stored wrong-option notes to every multiple-choice item of a listening set ($option-feedback). */
export function withOptionNotes<S extends { id: string }>(sets: readonly S[]): S[] {
  const attach = (set: string) => (item: Item) => {
    const options = item.options ?? item.responses ?? item.statements;
    const optionNotes = options && item.correctIndex !== undefined ? notesFor(table, `${set}/${item.id}`, options, item.correctIndex) : undefined;
    return optionNotes ? { ...item, optionNotes } : item;
  };
  return sets.map(set => {
    const { questions, items } = set as { questions?: Item[]; items?: Item[] };
    return { ...set, ...(questions ? { questions: questions.map(attach(set.id)) } : {}), ...(items ? { items: items.map(attach(set.id)) } : {}) };
  });
}
