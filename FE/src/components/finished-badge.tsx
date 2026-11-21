"use client";

import { Check } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { useFinishedLessons, type LessonSection } from "./use-finished-lessons";
import styles from "./finished-badge.module.css";

/** "Finished" mark on a lesson card, from lessons finished in this browser (icon + text, not color alone). */
export function FinishedBadge({ section, id }: { section: LessonSection; id: string }) {
  const { t } = useLocale();
  const { isFinished } = useFinishedLessons();
  if (!isFinished(section, id)) return null;
  return <span className={styles.badge} data-lesson-finished><Check size={14} aria-hidden="true" />{t.lessonFinished}</span>;
}
