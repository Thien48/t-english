"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { useLocale } from "@/i18n/locale-provider";
import { courseCopy } from "@/i18n/courses";
import { LevelCheckGate } from "@/features/onboarding/level-check-panel";
import { DueWordsLink } from "@/features/vocabulary/components/due-summary";
import { ToeicPathCard } from "@/features/toeic-path/toeic-path-card";
import { DailyGoalCard } from "@/features/progress/components/daily-goal-card";
import styles from "./english-home.module.css";

export function EnglishHome() {
  const { locale } = useLocale();
  const copy = courseCopy[locale].englishHome;

  return <div className={styles.page} lang={locale}><LevelCheckGate intro={<header className={styles.intro}>
      <h1>{courseCopy[locale].englishTitle}</h1>
      <p>{courseCopy[locale].englishIntro}</p>
      <DueWordsLink />
    </header>}>

    {/* Today first (UX review 2026-11-20, proposal 1): the path with its next tasks; the skill list lives in the sidebar. */}
    <div className={styles.layout}>
      <section aria-labelledby="english-today-title" className={styles.courseSection}>
        <h2 id="english-today-title" className={styles.sectionLabel}>{copy.pathLabel}</h2>
        <DailyGoalCard />
        <ToeicPathCard base="/home" />
      </section>

      <section aria-labelledby="english-course-title" className={styles.courseSection}>
        <p className={styles.sectionLabel}>{copy.foundationLabel}</p>
        <AppCard as="article" className={styles.featuredCourse}>
          <Link className={styles.featuredCourseLink} href="/home/ipa">
            <span className={styles.soundMark} aria-hidden="true">/iː/</span>
            <span className={styles.courseContent}>
              <span className={styles.courseType}>{copy.courseType}</span>
              <h2 id="english-course-title" className={styles.courseTitle}>{copy.courseTitle}</h2>
              <span className={styles.courseDescription}>{copy.courseDescription}</span>
              <span className={styles.courseMeta}>{copy.groupCount}<span aria-hidden="true">·</span>{copy.soundCount}</span>
              <span className={styles.courseAction}>{copy.openCourse}<ArrowRight size={18} aria-hidden="true" /></span>
            </span>
          </Link>
        </AppCard>
      </section>
    </div>
  </LevelCheckGate></div>;
}
