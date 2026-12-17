import type { ExamReadingSet } from "./exam-reading";
import { part5Sets as part5SetsSource } from "./exam-reading-part5";
import { noticeSets as noticeSetsSource, part6Sets as part6SetsSource, part7Sets as part7SetsSource, tfngSets as tfngSetsSource } from "./exam-reading-texts";
import { b1Part5Sets as b1Part5SetsSource } from "./exam-reading-b1-part5";
import { b1b2Part6Sets as b1b2Part6SetsSource, multiSets as multiSetsSource } from "./exam-reading-phase2-texts";
import { ieltsSets } from "./exam-reading-ielts";
import { notesFor, type NoteTable } from "../../lib/option-notes";
import multiNotes from "../option-notes/multi.json" with { type: "json" };
import part5Notes from "../option-notes/part5.json" with { type: "json" };
import part6Notes from "../option-notes/part6.json" with { type: "json" };
import passageNotes from "../option-notes/passage.json" with { type: "json" };

// CONTENT-018: notes for the wrong options, stored by "<set id>/<question id>" and option text.
const noteTable: NoteTable = { ...part5Notes, ...part6Notes, ...passageNotes, ...multiNotes };

function withOptionNotes<S extends ExamReadingSet>(sets: readonly S[]): S[] {
  const attach = <T extends { id: string; options: readonly string[]; correctIndex: number }>(set: string, items: readonly T[]) => items.map(item => {
    const optionNotes = notesFor(noteTable, `${set}/${item.id}`, item.options, item.correctIndex);
    return optionNotes ? { ...item, optionNotes } : item;
  });
  return sets.map(set => {
    if (set.kind === "part5") return { ...set, items: attach(set.id, set.items) };
    if (set.kind === "part6") return { ...set, blanks: attach(set.id, set.blanks) };
    if (set.kind === "passage") return { ...set, questions: attach(set.id, set.questions) };
    if (set.kind === "multi") return { ...set, questions: attach(set.id, set.questions) };
    return set;
  }) as S[];
}

const part5Sets = withOptionNotes(part5SetsSource);
const part6Sets = withOptionNotes(part6SetsSource);
const part7Sets = withOptionNotes(part7SetsSource);
const noticeSets = withOptionNotes(noticeSetsSource);
const tfngSets = withOptionNotes(tfngSetsSource);
const b1Part5Sets = withOptionNotes(b1Part5SetsSource);
const b1b2Part6Sets = withOptionNotes(b1b2Part6SetsSource);
const multiSets = withOptionNotes(multiSetsSource);

// Server, tests and the offline import only: this module holds all the content, so client components must not import it.
export { part5Sets, part6Sets, part7Sets, noticeSets, tfngSets, b1Part5Sets, b1b2Part6Sets, multiSets, ieltsSets };
export { examReadingFormat, examReadingFormats, questionCount } from "./exam-reading";
/** READING-004 (A1–A2+) sets, in listing order. */
export const starterReadingSets: readonly ExamReadingSet[] = [...part5Sets, ...part6Sets, ...part7Sets, ...noticeSets, ...tfngSets];
/** READING-005 (B1–B2) sets, in listing order. */
export const phase2ReadingSets: readonly ExamReadingSet[] = [...b1Part5Sets, ...b1b2Part6Sets, ...multiSets, ...ieltsSets];
export const examReadingSets: readonly ExamReadingSet[] = [...starterReadingSets, ...phase2ReadingSets];
