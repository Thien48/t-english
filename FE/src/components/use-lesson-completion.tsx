"use client";

import Link from "next/link";
import { useEffect } from "react";
import { LogIn } from "lucide-react";
import { useGuest } from "@/features/guest/guest-context";
import { useLocale } from "@/i18n/locale-provider";
import { apiWrite } from "@/lib/api-client";
import { lessonKey, markLessonFinished, type LessonSection } from "./use-finished-lessons";
import { PathNext } from "./path-next";
import styles from "./finished-badge.module.css";

/**
 * PROGRESS-005: when a lesson ends, mark it finished in this browser and, for a signed-in learner, ask the server for
 * the day's streak credit. The server stores completion only (never a score) and ignores replays, so this sends at
 * most once per lesson per page view and a failure stays silent: the local "finished" mark still shows.
 */
const sent = new Set<string>();

export function recordLessonActivity(section: LessonSection, id: string) {
  const key = lessonKey(section, id);
  if (sent.has(key)) return;
  sent.add(key);
  apiWrite("POST", "/api/v1/me/lesson-activities", { lessonKey: key }, { response: "none" }).catch(() => { sent.delete(key); });
}

/** Test hook. */
export function resetLessonActivitySends() { sent.clear(); }

/** Runs the finish side effects once `done` turns true and returns what the finish screen adds: the guest sign-in hint and, for a lesson opened from a path, the next step. */
export function useLessonCompletion(section: LessonSection, id: string, done: boolean) {
  const guest = useGuest();
  const { t } = useLocale();
  useEffect(() => {
    if (!done) return;
    markLessonFinished(section, id);
    if (!guest) recordLessonActivity(section, id);
  }, [done, guest, section, id]);
  if (!done) return null;
  // COURSE-007: a lesson opened from a learning path also offers the path's next task.
  return <>
    {guest && <p className={styles.creditHint}><LogIn size={16} aria-hidden="true" /><Link href="/login" prefetch={false}>{t.lessonCreditSignIn}</Link></p>}
    <PathNext section={section} id={id} />
  </>;
}
