import type { CourseContent } from "./model";
import { englishPhases, englishStages } from "./path";

/**
 * The shipped English course. Content features append their units, lessons, stimuli and items here (or in modules
 * spread into these arrays); tests/unit/course-validator.test.ts validates this object on every run.
 * Authoring rules: harness/course-authoring.md.
 */
export const englishCourse: CourseContent = {
  phases: [...englishPhases],
  stages: [...englishStages],
  units: [],
  lessons: [],
  stimuli: [],
  items: [],
};
