"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { useLocale } from "@/i18n/locale-provider";
import { courseCopy } from "@/i18n/courses";
import { availableSections, isJapaneseSection } from "../navigation";
import { LevelCheckGate } from "@/features/onboarding/level-check-panel";
import { DueWordsLink } from "@/features/vocabulary/components/due-summary";
import styles from "./english-home.module.css";

export function EnglishHome() {
  const { locale, t } = useLocale();
  const copy = courseCopy[locale].englishHome;
  const available = availableSections.filter(item => item.slug !== "ipa" && !isJapaneseSection(item.slug));

  return <div className={styles.page} lang={locale}><LevelCheckGate intro={<header className={styles.intro}>
      <h1>{courseCopy[locale].englishTitle}</h1>
      <p>{courseCopy[locale].englishIntro}</p>
      <DueWordsLink />
    </header>}>

    <div className={styles.layout}>
      <section aria-labelledby="english-course-title" className={styles.courseSection}>
        <p className={styles.sectionLabel}>{copy.pathLabel}</p>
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

      <section aria-labelledby="english-skills-title" className={styles.skillsSection}>
        <h2 id="english-skills-title">{copy.skillsTitle}</h2>
        <ul className={styles.skillList}>
          {available.map(item => <li key={item.slug}>
            <Link href={`/home/${item.slug}`}>
              <span className={styles.skillText}>
                <strong>{t[item.labelKey]}</strong>
                <span>{t[item.descriptionKey]}</span>
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </li>)}
        </ul>

      </section>
    </div>
  </LevelCheckGate></div>;
}
