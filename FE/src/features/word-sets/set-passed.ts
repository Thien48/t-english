/** A word set's practice record: which modes the learner has passed. */
export type SetPassed = { easy?: boolean; hard?: boolean };

/** COURSE-007: a path counts a word set as done once either practice mode is passed (Hard is the stricter one). */
export const isSetPassed = (record: SetPassed | undefined) => Boolean(record?.easy || record?.hard);
