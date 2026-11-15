"use client";

import { LessonBackBar } from "@/components/lesson-back-bar";

import { AppCard } from "@/components/app-card";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, RotateCcw, Check, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { readingLessons, type ReadingLesson } from "../catalog";
import { ReadingPassage } from "./reading-passage";
import styles from "./reading-practice.module.css";

export function ReadingPractice() {
  const { t } = useLocale();
  const [level, setLevel] = useState<"all" | "A1" | "A2" | "B1">("all");
  const [lesson, setLesson] = useState<ReadingLesson | null>(null);
  const libraryTitle = useRef<HTMLHeadingElement>(null);
  const [returned, setReturned] = useState(false);
  useEffect(() => { if (returned && !lesson) libraryTitle.current?.focus(); }, [returned, lesson]);
  if (lesson) return <ReadingSession key={lesson.id} lesson={lesson} onExit={() => { setLesson(null); setReturned(true); }} />;
  return <section className={styles.panel} aria-labelledby="reading-title">
    <header className={styles.heading}>
      <p className="eyebrow">{t.readingEyebrow}</p>
      <h1 id="reading-title" ref={libraryTitle} tabIndex={-1}>{t.readingTitle}</h1>
      <p>{t.readingDescription}</p>
    </header>
    <details className={styles.notice}><summary>ⓘ {t.readingEyebrow}</summary><p>{t.readingLocalNotice}</p></details>
    <fieldset className={styles.filters}><legend>{t.readingLevel}</legend>
      {(["all", "A1", "A2", "B1"] as const).map(value => <label key={value}><input type="radio" name="reading-level" checked={level === value} onChange={() => setLevel(value)} />{value === "all" ? t.readingAll : value}</label>)}
    </fieldset>
    <div className={styles.cards}>{readingLessons.filter(item => level === "all" || item.level === level).toSorted((a, b) => a.level.localeCompare(b.level)).map(item => <AppCard className={styles.card} key={item.id}>
      <BookOpen aria-hidden="true" size={24} /><span className={styles.level}>{item.level}</span>
      <h2 lang="en">{item.title}</h2><p>{item.questions.length} {t.readingQuestionsCount} · ~{Math.max(1, Math.ceil(item.paragraphs.join(" ").split(/\s+/).length / 180))} min · {item.vocabulary.length} {t.readingVocabulary.toLowerCase()}</p>
      <button type="button" onClick={() => setLesson(item)} aria-label={`${t.readingStart}: ${item.title}`}>{t.readingStart}<ArrowRight size={17} aria-hidden="true" /></button>
    </AppCard>)}</div>
  </section>;
}

function ReadingSession({ lesson, onExit }: { lesson: ReadingLesson; onExit: () => void }) {
  const { t, locale } = useLocale();
  const contentLocale = learningContentLocale(locale);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const answered = lesson.questions.filter(question => answers[question.id] !== undefined).length;
  const correct = lesson.questions.filter(question => answers[question.id] === question.correctIndex).length;

  function retry() {
    setAnswers({});
    setSubmitted(false);
    heading.current?.focus();
  }

  return <section className={styles.panel} aria-labelledby="reading-lesson-title">
    <LessonBackBar><button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" />{t.readingBack}</button></LessonBackBar>
    <header className={styles.heading}><p className="eyebrow">{t.readingEyebrow} · {lesson.level}</p><h1 lang="en" id="reading-lesson-title" ref={heading} tabIndex={-1}>{lesson.title}</h1></header>
    <details className={styles.notice}><summary>ⓘ {t.readingEyebrow}</summary><p>{t.readingLocalNotice}</p></details>
    <div className={styles.layout}>
      <article className={styles.passage} aria-label={t.readingPassage}>
        <ReadingPassage lesson={lesson} />
        <details><summary>{locale === "en" ? t.readingSummary : t.readingTranslation}</summary><p lang={contentLocale}>{lesson.translation[contentLocale]}</p></details>
        <details><summary>{t.readingVocabulary} · {lesson.vocabulary.length}</summary><dl>{lesson.vocabulary.map(item => <div key={item.word}><dt lang="en">{item.word}</dt><dd>{item.meaning[contentLocale]}</dd></div>)}</dl></details>
      </article>
      <form className={styles.questions} onSubmit={event => { event.preventDefault(); if (!submitted && answered === lesson.questions.length) setSubmitted(true); }}>
        <h2 id="reading-questions-title">{t.readingQuestions}</h2>
        <p className={styles.counter} aria-live="polite">{t.readingAnswered}: {answered}/{lesson.questions.length}</p>
        <div className={styles.questionBody} role="region" aria-labelledby="reading-questions-title" tabIndex={0}>{lesson.questions.map((question, index) => <fieldset className={styles.question} key={question.id} disabled={submitted}>
          <legend lang="en">{index + 1}. {question.prompt}</legend>
          {question.options.map((option, optionIndex) => <label key={option}>
            <input type="radio" name={question.id} value={optionIndex} checked={answers[question.id] === optionIndex} onChange={() => setAnswers(current => ({ ...current, [question.id]: optionIndex }))} />
            <span lang="en">{option}</span>
          </label>)}
        </fieldset>)}</div>
        {!submitted && <div className={styles.questionActions}><p className={styles.hint}>{t.readingAnswerAll}</p><button className={styles.primary} type="submit" disabled={answered !== lesson.questions.length}>{t.readingCheck}</button></div>}
      </form>
    </div>
    {submitted && <section className={styles.results} aria-labelledby="reading-result-title">
      <h2 id="reading-result-title" ref={result} tabIndex={-1}>{t.readingResult}: {correct}/{lesson.questions.length}</h2>
      <p>{t.readingReview}</p>
      {lesson.questions.map((question, index) => <article key={question.id} className={styles.review}>
        <h3 lang="en">{index + 1}. {question.prompt}</h3>
        <strong>{answers[question.id] === question.correctIndex ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{answers[question.id] === question.correctIndex ? t.readingCorrect : t.readingIncorrect}</strong>
        <p>{t.readingYourAnswer}: <span lang="en">{question.options[answers[question.id]]}</span></p>
        <p>{t.readingCorrectAnswer}: <span lang="en">{question.options[question.correctIndex]}</span></p>
        <p>{question.explanation[contentLocale]}</p>
      </article>)}
      <button className={styles.primary} type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{t.readingRetry}</button>
    </section>}
  </section>;
}
