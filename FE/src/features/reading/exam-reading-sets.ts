import type { ExamReadingSet } from "./exam-reading";
import { part5Sets } from "./exam-reading-part5";
import { noticeSets, part6Sets, part7Sets, tfngSets } from "./exam-reading-texts";
import { b1Part5Sets } from "./exam-reading-b1-part5";
import { b1b2Part6Sets, multiSets } from "./exam-reading-phase2-texts";
import { ieltsSets } from "./exam-reading-ielts";

// Server, tests and the offline import only: this module holds all the content, so client components must not import it.
export { part5Sets, part6Sets, part7Sets, noticeSets, tfngSets, b1Part5Sets, b1b2Part6Sets, multiSets, ieltsSets };
export { examReadingFormat, examReadingFormats, questionCount } from "./exam-reading";
/** READING-004 (A1–A2+) sets, in listing order. */
export const starterReadingSets: readonly ExamReadingSet[] = [...part5Sets, ...part6Sets, ...part7Sets, ...noticeSets, ...tfngSets];
/** READING-005 (B1–B2) sets, in listing order. */
export const phase2ReadingSets: readonly ExamReadingSet[] = [...b1Part5Sets, ...b1b2Part6Sets, ...multiSets, ...ieltsSets];
export const examReadingSets: readonly ExamReadingSet[] = [...starterReadingSets, ...phase2ReadingSets];
