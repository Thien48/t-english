"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SectionDirectory } from "@/components/section-directory";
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

  return <div className={styles.page} lang={locale}><LevelCheckGate intro={<>
      <PageHeader id="english-home-title" title={courseCopy[locale].englishTitle} intro={courseCopy[locale].englishIntro} />
      <DueWordsLink />
    </>}>

    {/* Today first (UX review 2026-11-20, proposal 1): the path with its next tasks. Every section follows, grouped like the sidebar (UI-10). */}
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
    <SectionDirectory base="/home" />
  </LevelCheckGate></div>;
}
