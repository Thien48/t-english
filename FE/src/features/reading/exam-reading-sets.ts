import type { ExamReadingSet } from "./exam-reading";
import { part5Sets } from "./exam-reading-part5";
import { noticeSets, part6Sets, part7Sets, tfngSets } from "./exam-reading-texts";

// Server, tests and the offline import only: this module holds all the content, so client components must not import it.
export { part5Sets, part6Sets, part7Sets, noticeSets, tfngSets };
export { examReadingFormat, examReadingFormats, questionCount } from "./exam-reading";
/** Everything READING-004 adds, in listing order. */
export const examReadingSets: readonly ExamReadingSet[] = [...part5Sets, ...part6Sets, ...part7Sets, ...noticeSets, ...tfngSets];
