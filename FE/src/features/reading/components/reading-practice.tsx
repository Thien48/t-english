"use client";

import { Emphasis } from "@/components/emphasis";
import { OptionFeedbackText } from "@/components/option-feedback";
import { FinishedBadge } from "@/components/finished-badge";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { useReportMisses } from "@/features/review/use-report-misses";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { PathBackLink } from "@/components/path-back-link";

import { AppCard } from "@/components/app-card";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, RotateCcw, Check, Timer, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale, type LearningContentLocale } from "@/i18n/messages";
import type { ReadingLesson } from "../catalog";
import { lessonFromRow, localizedText, useLessonContent } from "@/features/lesson-content";
import { optionLetter, readingToeicCopy } from "@/i18n/reading-toeic";
import { useCompactLayout } from "@/components/use-compact-layout";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useTabScroll } from "@/components/use-tab-scroll";
import { useLessonParam } from "@/components/use-lesson-param";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { ReadingPassage } from "./reading-passage";
import { ExamReadingSession } from "./exam-reading-session";
import { examReadingFormats, isPhase2, questionCount, timedMinutes, type ExamReadingSet } from "../exam-reading";
import { readingExamCopy } from "@/i18n/reading-exam";
import { readingPhase2Copy, type ReadingPhase2Filter } from "@/i18n/reading-exam-phase2";
import styles from "./reading-practice.module.css";

export function ReadingPractice() {
  const { t, locale } = useLocale(); const x = readingToeicCopy[locale];
  const content = useLessonContent("reading");
  const rows = content.data ?? [];
  const collections = {
    stories: rows.filter(row => row.format === "story").map(row => lessonFromRow<ReadingLesson>(row)),
    toeic: rows.filter(row => row.format === "toeic").map(row => lessonFromRow<ReadingLesson>(row)),
    ielts: rows.filter(row => row.format === "ielts").map(row => lessonFromRow<ReadingLesson>(row)),
  };
  // READING-004: A1–A2+ exam-style sets form the "Exam starter" collection.
  const e = readingExamCopy[locale];
  // READING-005: B1–B2 sets form the "Exam B1–B2" collection with a task-type filter and an optional timed mode.
  const p = readingPhase2Copy[locale];
  const examSets = rows.filter(row => (examReadingFormats as readonly string[]).includes(row.format)).map(row => lessonFromRow<ExamReadingSet>(row));
  const starterSets = examSets.filter(item => !isPhase2(item)); const phase2Sets = examSets.filter(isPhase2);
  const [level, setLevel] = useState<string>("all");
  const [kind, setKind] = useState<ReadingPhase2Filter>("all");
  const [collection, setCollection] = useState<"stories" | "toeic" | "ielts" | "starter" | "phase2">("stories");
  const [examSet, setExamSet] = useState<ExamReadingSet | null>(null); const [timed, setTimed] = useState(false);
  const exam = collection === "starter" || collection === "phase2";
  const examList = collection === "phase2" ? phase2Sets : starterSets;
  const source: readonly ReadingLesson[] = exam ? [] : collections[collection];
  const levels = exam ? [...new Set(examList.map(item => item.level))].toSorted() : [...new Set(source.map(item => item.level))].toSorted();
  const shownExam = examList.filter(item => (level === "all" || item.level === level) && (collection !== "phase2" || kind === "all" || item.kind === kind));
  const startExam = (item: ExamReadingSet, withClock: boolean) => { setTimed(withClock); setExamSet(item); };
  const shown = level === "all" ? source : source.filter(item => item.level === level);
  const [lesson, setLesson] = useState<ReadingLesson | null>(null);
  const libraryTitle = useRef<HTMLHeadingElement>(null);
  const [returned, setReturned] = useState(false);
  useEffect(() => { if (returned && !lesson && !examSet) libraryTitle.current?.focus(); }, [returned, lesson, examSet]);
  useLessonParam(id => {
    for (const [name, list] of [["stories", collections.stories], ["toeic", collections.toeic], ["ielts", collections.ielts]] as const) {
      const found = list.find(item => item.id === id);
      if (found) { setCollection(name); setLesson(found); return true; }
    }
    const found = examSets.find(item => item.id === id);
    if (found) { setCollection(isPhase2(found) ? "phase2" : "starter"); startExam(found, false); return true; }
    return false;
  }, "lesson", content.isSuccess);
  if (examSet) return <ExamReadingSession key={`${examSet.id}:${timed}`} set={examSet} timed={timed} onExit={() => { setExamSet(null); setReturned(true); }} />;
  if (lesson) return <ReadingSession key={lesson.id} lesson={lesson} onExit={() => { setLesson(null); setReturned(true); }} />;
  return <section className={styles.panel} aria-labelledby="reading-title">
    <header className={styles.heading}>

      <h1 id="reading-title" ref={libraryTitle} tabIndex={-1}>{t.readingTitle}</h1>
      <p>{t.readingDescription}</p>
    </header>

    {content.isPending ? <p role="status" className={styles.hint}>{locale === "vi" ? "Đang tải bài đọc…" : locale === "es" ? "Cargando lecturas…" : "Loading reading lessons…"}</p>
      : content.isError ? <p role="alert" className={styles.hint}>{locale === "vi" ? "Không thể tải bài đọc. Hãy thử tải lại trang." : locale === "es" ? "No se pudieron cargar las lecturas. Recarga la página." : "Reading lessons could not be loaded. Please reload the page."}</p>
        : rows.length === 0 ? <p role="status" className={styles.hint}>{locale === "vi" ? "Chưa có bài đọc nào được xuất bản." : locale === "es" ? "Todavía no hay lecturas publicadas." : "No reading lessons have been published yet."}</p> : null}

    <div className={styles.stickyFilters}>
      <fieldset className={styles.filters}><legend>{x.collection}</legend>
        {(["stories", "toeic", "ielts", "starter", "phase2"] as const).map(value => <label key={value}><input type="radio" name="reading-collection" checked={collection === value} onChange={() => { setCollection(value); setLevel("all"); setKind("all"); }} />{value === "starter" ? e.starter : value === "phase2" ? p.phase2 : x[value]}</label>)}
      </fieldset>
      {collection === "phase2" && <fieldset className={styles.filters}><legend>{p.typeLegend}</legend>
        {(["all", "part5", "part6", "multi", "ielts"] as const).map(value => <label key={value}><input type="radio" name="reading-kind" checked={kind === value} onChange={() => setKind(value)} />{p.filters[value]}</label>)}
      </fieldset>}
      <fieldset className={styles.filters}><legend>{t.readingLevel}</legend>
        {(["all", ...levels] as const).map(value => <label key={value}><input type="radio" name="reading-level" checked={level === value} onChange={() => setLevel(value)} />{value === "all" ? t.readingAll : value}</label>)}
      </fieldset>
    </div>
    {(collection === "toeic" || collection === "ielts") && <section className={styles.toeicIntro} aria-labelledby="reading-toeic-title"><h2 id="reading-toeic-title">{collection === "toeic" ? x.toeicTitle : x.ieltsTitle}</h2><p>{collection === "toeic" ? x.toeicNotice : x.ieltsNotice}</p></section>}
    {exam && <>
      <section className={styles.toeicIntro} aria-labelledby="reading-starter-title"><h2 id="reading-starter-title">{collection === "phase2" ? p.phase2Title : e.starterTitle}</h2><p>{collection === "phase2" ? p.phase2Notice : e.starterNotice}</p></section>
      <div key={`${collection}:${level}:${kind}`} className={styles.cards}>{content.isSuccess && shownExam.map(item => <AppCard className={styles.card} key={item.id}>
        <BookOpen aria-hidden="true" size={24} /><span className={styles.level}>{item.level}</span><FinishedBadge section="reading" id={item.id} /><span className={styles.textType}>{starterTag(item, e, p)}</span>
        <h2 lang="en">{item.title}</h2><p>{questionCount(item)} {t.readingQuestionsCount}</p>
        <button type="button" onClick={() => startExam(item, false)} aria-label={`${t.readingStart}: ${item.title}`}>{t.readingStart}<ArrowRight size={17} aria-hidden="true" /></button>
        {isPhase2(item) && <button type="button" className={styles.timedStart} onClick={() => startExam(item, true)} aria-label={`${p.timed(timedMinutes(item))}: ${item.title}`}><Timer size={17} aria-hidden="true" />{p.timed(timedMinutes(item))}</button>}
      </AppCard>)}</div></>}
    <div key={`${collection}:${level}`} className={styles.cards}>{content.isSuccess && collection !== "starter" && shown.toSorted((a, b) => a.level.localeCompare(b.level)).map(item => <AppCard className={styles.card} key={item.id}>
      <BookOpen aria-hidden="true" size={24} /><span className={styles.level}>{item.level}</span><FinishedBadge section="reading" id={item.id} />{item.textType && <span className={styles.textType}>{x[item.textType]}</span>}
      <h2 lang="en">{item.title}</h2><p>{item.questions.length} {t.readingQuestionsCount} · ~{Math.max(1, Math.ceil(item.paragraphs.join(" ").split(/\s+/).length / 180))} min · {item.vocabulary.length} {t.readingVocabulary.toLowerCase()}</p>
      <button type="button" onClick={() => setLesson(item)} aria-label={`${t.readingStart}: ${item.title}`}>{t.readingStart}<ArrowRight size={17} aria-hidden="true" /></button>
    </AppCard>)}</div>
  {/* Notes sit after the lessons so the first card is on the first screen (UI-011). */}<details className={styles.notice}><summary>ⓘ {t.readingEyebrow}</summary><p>{t.readingLocalNotice}</p></details>
  </section>;
}

function ReadingSession({ lesson, onExit }: { lesson: ReadingLesson; onExit: () => void }) {
  const { t, locale } = useLocale(); const x = readingToeicCopy[locale]; const s = lessonStepsCopy[locale];
  const exam = lesson.format === "toeic" || lesson.format === "ielts";
  // Exam sets label four-option questions (A)–(D); True / False / Not Given stays unlettered.
  const letter = (index: number, count = 4) => exam && count === 4 ? `${optionLetter(index)} ` : "";
  const compact = useCompactLayout(); const [tab, setTab] = useState<"passage" | "questions">("passage");
  const hide = (section: typeof tab) => compact && tab !== section;
  const contentLocale = learningContentLocale(locale);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const questions = lesson.questions;
  // One question per step (UI-010) so each step fits the screen; the results keep the full list.
  const stepped = questions.length > 1;
  const step = useStep(questions.length);
  const rememberScroll = useTabScroll(tab, heading);
  useEffect(() => { heading.current?.focus(); }, []);
  // Finishing the questions marks the lesson (this browser) and earns the day's streak credit when signed in (PROGRESS-005).
  const creditHint = useLessonCompletion("reading", lesson.id, submitted);
  useReportMisses("reading", lesson.id, questions, answers, submitted); // REVIEW-001: missed questions return in spaced review
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const answered = questions.filter(question => answers[question.id] !== undefined).length;
  const correct = questions.filter(question => answers[question.id] === question.correctIndex).length;
  const complete = answered === questions.length;

  function openTab(section: typeof tab) { rememberScroll(); setTab(section); }
  function retry() {
    setAnswers({});
    setSubmitted(false);
    step.reset();
    heading.current?.focus();
  }

  return <section className={styles.panel} data-fit-viewport="" aria-labelledby="reading-lesson-title">
    <LessonBackBar><button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.readingBack}</span></button><PathBackLink section="reading" id={lesson.id} />
      {compact && <nav className={styles.tabs} aria-label={x.sections}>{(["passage", "questions"] as const).map(section => <button key={section} type="button" aria-pressed={tab === section} onClick={() => openTab(section)}>{x[section]}{section === "questions" ? ` · ${answered}/${questions.length}` : ""}</button>)}</nav>}</LessonBackBar>
    {/* The question tab on phones keeps the title for screen readers but gives the screen to the question. */}
    <header className={`${styles.heading} ${hide("passage") ? styles.srOnly : ""}`}><p className="eyebrow">{t.readingEyebrow} · {lesson.format === "toeic" ? `${x.toeic} · ` : lesson.format === "ielts" ? `${x.ielts} · ` : ""}{lesson.level}{lesson.textType ? ` · ${x[lesson.textType]}` : ""}</p><h1 lang="en" id="reading-lesson-title" ref={heading} tabIndex={-1}>{lesson.title}</h1></header>
    <div className={styles.layout}>
      <article className={styles.passage} aria-label={t.readingPassage} hidden={hide("passage")}>
        {/* The local-only notice opens the passage pane so the session keeps its height for the panes. */}
        <details className={styles.notice}><summary>ⓘ {t.readingEyebrow}</summary><p>{t.readingLocalNotice}</p></details>
        <ReadingPassage lesson={lesson} />
        {/* Vietnamese and Spanish translations sit inline in the passage; English readers keep the summary. */}
        {contentLocale === "en" && <details><summary>{t.readingSummary}</summary><p lang="en">{lesson.translation.en}</p></details>}
        <details><summary>{t.readingVocabulary} · {lesson.vocabulary.length}</summary><dl>{lesson.vocabulary.map(item => <div key={item.word}><dt lang="en">{item.word}</dt><dd>{localizedText(item.meaning, contentLocale)}</dd></div>)}</dl></details>
      </article>
      <div className={styles.questions} hidden={hide("questions")}>
        {!submitted ? <form className={styles.questionForm} onSubmit={event => { event.preventDefault(); if (!submitted && complete) setSubmitted(true); }}>
          <h2 id="reading-questions-title" className={compact ? styles.srOnly : undefined}>{t.readingQuestions}</h2>
          {stepped ? <StepNavigator count={questions.length} current={step.index} onSelect={step.go} answered={questions.map(question => answers[question.id] !== undefined)} />
            : <p className={styles.counter} aria-live="polite">{t.readingAnswered}: {answered}/{questions.length}</p>}
          <div className={styles.questionBody} role="region" aria-labelledby="reading-questions-title" tabIndex={0}>{questions.map((question, index) => <fieldset className={styles.question} key={question.id}
            hidden={stepped && index !== step.index} tabIndex={-1} ref={index === step.index ? node => { step.focusRef.current = node; } : undefined}>
            <legend lang="en">{index + 1}. {question.prompt}</legend>
            {question.options.map((option, optionIndex) => <label key={option}>
              <input type="radio" name={question.id} value={optionIndex} checked={answers[question.id] === optionIndex} onChange={() => setAnswers(current => ({ ...current, [question.id]: optionIndex }))} />
              <span lang="en">{letter(optionIndex, question.options.length)}{option}</span>
            </label>)}
          </fieldset>)}</div>
          {!complete && <p className={styles.hint}>{t.readingAnswerAll}</p>}
          <LessonActionBar label={s.actions}>
            {stepped && <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>}
            {stepped && !complete && !step.last
              ? <button className={styles.primary} data-action="primary" type="button" onClick={() => step.go(step.index + 1)}>{s.next}<ArrowRight size={17} aria-hidden="true" /></button>
              : <button className={styles.primary} data-action="primary" type="submit" disabled={!complete}>{t.readingCheck}</button>}
          </LessonActionBar>
        </form> : <section className={styles.results} aria-labelledby="reading-result-title" tabIndex={0}>
          <h2 id="reading-result-title" ref={result} tabIndex={-1}>{t.readingResult}: {correct}/{questions.length}</h2>{creditHint}
          <p>{t.readingReview}</p>
          {questions.map((question, index) => <article key={question.id} className={styles.review}>
            <h3 lang="en">{index + 1}. {question.prompt}</h3>
            <strong>{answers[question.id] === question.correctIndex ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{answers[question.id] === question.correctIndex ? t.readingCorrect : t.readingIncorrect}</strong>
            <p>{t.readingYourAnswer}: <span lang="en">{letter(answers[question.id], question.options.length)}{question.options[answers[question.id]]}</span></p>
            <p>{t.readingCorrectAnswer}: <span lang="en">{letter(question.correctIndex, question.options.length)}{question.options[question.correctIndex]}</span></p>
            <OptionFeedbackText<Partial<Record<LearningContentLocale, string>>> item={{ answer: question.correctIndex, explanation: question.explanation, optionNotes: question.optionNotes }} chosen={answers[question.id]} render={text => <Emphasis text={localizedText(text, contentLocale)} />} lang={contentLocale} />
          </article>)}
          <LessonActionBar label={s.actions}><button className={styles.primary} data-action="primary" type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{t.readingRetry}</button></LessonActionBar>
        </section>}
      </div>
    </div>
  </section>;
}

function starterTag(item: ExamReadingSet, e: (typeof readingExamCopy)["en"], p: (typeof readingPhase2Copy)["en"]) {
  if (item.kind === "part5") return e.part5;
  if (item.kind === "part6") return e.part6;
  if (item.kind === "multi") return p.multi;
  if (item.kind === "ielts") return p.ielts[item.module];
  return item.variant === "part7" ? e.part7 : item.variant === "notice" ? e.notice : e.tfng;
}
