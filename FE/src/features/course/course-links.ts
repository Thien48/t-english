import trackTitles from "@/features/word-sets/data/track-titles.json";
import { grammarPointById } from "@/features/grammar/points";
import { setInfo } from "@/features/toeic-path/schedule";
import { strategyTips } from "@/features/toeic-path/guide";
import type { CoursePathCopy } from "@/i18n/course-path";
import type { LearningContentLocale } from "@/i18n/messages";
import { isMock, type CourseUnit, type ExamFocus, type IeltsVariant, type UnitLesson } from "./phase1-units";
import { isPractice, isSelfReview } from "./ielts-track-units";
import { isStrategy, isTimed, type TimedKind } from "./toeic-track-units";

/** Where a path lesson opens and how it is named; shared by the course path and its next-step block (COURSE-007). */
const params: Record<UnitLesson["section"], string | null> = { listening: "lesson", reading: "lesson", speaking: "lesson", writing: "lesson", grammar: "point", ipa: "group", "word-sets": "set", "unit-words": "unit", tests: null };
export const hrefOf = (base: string, lesson: UnitLesson, variant: IeltsVariant) => { if (isMock(lesson)) return `${base}/tests?mock=${lesson.id.slice(5)}`; if (isTimed(lesson)) return `${base}/tests?${lesson.id === "timed-full" ? "full" : "mock"}=toeic`; if (isStrategy(lesson)) return "#course-strategy"; if (isPractice(lesson)) return `${base}/tests?full=${variant}`; if (isSelfReview(lesson)) return "#course-self-review"; const param = params[lesson.section]; return `${base}/${lesson.section}${param ? `?${param}=${encodeURIComponent(lesson.id)}` : ""}`; };

/** Label and its language: lesson titles are English content; the rest follows the learning-content locale. */
export function labelOf(lesson: UnitLesson, unit: CourseUnit, t: CoursePathCopy, content: LearningContentLocale, ipaLabels: Record<string, string>, wordsLabel: (topic: string, n: number) => string): { text: string; lang?: string } {
  switch (lesson.slot) {
    case "vocabulary": { if (lesson.section === "unit-words") { const title = trackTitles.ielts[lesson.id.slice(6) as keyof typeof trackTitles.ielts]; return { text: title ? wordsLabel(content === "vi" ? title.vi : title.en, Number(lesson.id.slice(6))) : lesson.id }; } const info = setInfo.get(lesson.id); return { text: info ? wordsLabel(content === "vi" ? info.titleVi : info.titleEn, info.number) : lesson.id }; }
    case "pronunciation": return { text: ipaLabels[lesson.id] ?? lesson.id };
    case "grammar": { const point = grammarPointById.get(lesson.id); return { text: point ? point.title[content] ?? point.title.en : lesson.id }; }
    case "review": if (isTimed(lesson)) return { text: t.timed[lesson.id.slice(6) as TimedKind] };
      if (isStrategy(lesson)) { const tip = strategyTips[lesson.id.slice(9)]; return { text: t.strategyLabel(tip ? tip.title[content] : lesson.id) }; }
      return { text: isMock(lesson) ? t.mock(lesson.id.slice(5) as ExamFocus) : isPractice(lesson) ? t.practiceTest : isSelfReview(lesson) ? t.selfReviewLabel : t.checkpoint(unit.number) };
    default: return { text: lesson.title, lang: "en" };
  }
}
