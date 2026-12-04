"use client";

import { localizedText } from "@/features/lesson-content";
import { Emphasis } from "@/components/emphasis";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Highlighter, RotateCcw, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { optionLetter, readingToeicCopy } from "@/i18n/reading-toeic";
import { readingExamCopy } from "@/i18n/reading-exam";
import { useCompactLayout } from "@/components/use-compact-layout";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useTabScroll } from "@/components/use-tab-scroll";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import type { ReadingLesson } from "../catalog";
import { blankSentence, fillPart5, renderBlanks, type ExamReadingSet, type GrammarPoint } from "../exam-reading";
import { ReadingPassage, type EvidenceMark } from "./reading-passage";
import styles from "./reading-practice.module.css";

type Q = { id: string; prompt: string; promptLang: "en" | "ui"; options: readonly string[]; correctIndex: number; explanation: string; evidence: string | null; point?: GrammarPoint; clue?: string; lettered: boolean; completed?: string };

/** One session for every READING-004 set: Part 5 sentences (no passage), Part 6 text completion and passage-based sets. */
export function ExamReadingSession({ set, onExit }: { set: ExamReadingSet; onExit: () => void }) {
  const { t, locale } = useLocale(); const x = readingToeicCopy[locale]; const e = readingExamCopy[locale]; const s = lessonStepsCopy[locale]; const content = learningContentLocale(locale);
  const compact = useCompactLayout(); const [tab, setTab] = useState<"passage" | "questions">("passage");
  const hasPassage = set.kind !== "part5"; const hide = (section: typeof tab) => hasPassage && compact && tab !== section;
  const [answers, setAnswers] = useState<Record<string, number>>({}); const [submitted, setSubmitted] = useState(false);
  const [active, setActive] = useState<number | null>(null); const [jump, setJump] = useState<{ kind: "evidence" | "review"; n: number } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null); const result = useRef<HTMLHeadingElement>(null);
  const rememberScroll = useTabScroll(tab, heading);

  const questions: Q[] = useMemo(() => {
    const pointExplanation = (point: GrammarPoint, clue: string) => `${e.points[point]}: ${e.pointRules[point]} ${e.clue}: ${clue}.`;
    if (set.kind === "part5") return set.items.map(item => ({ id: item.id, prompt: fillPart5(item.sentence, null), promptLang: "en" as const, options: item.options, correctIndex: item.correctIndex, explanation: pointExplanation(item.point, item.clue), evidence: null, point: item.point, clue: item.clue, lettered: true, completed: fillPart5(item.sentence, item.options[item.correctIndex]) }));
    if (set.kind === "part6") return set.blanks.map((blank, index) => ({ id: blank.id, prompt: `${e.blank} ${index + 1}`, promptLang: "ui" as const, options: blank.options, correctIndex: blank.correctIndex, explanation: pointExplanation(blank.point, blank.clue), evidence: blankSentence(set.paragraphs, index + 1) ?? null, point: blank.point, clue: blank.clue, lettered: true }));
    return set.questions.map(question => ({ id: question.id, prompt: question.prompt, promptLang: "en" as const, options: question.options, correctIndex: question.correctIndex, explanation: localizedText(question.explanation, content), evidence: question.evidence, lettered: question.options.length === 4 }));
  }, [set, e, content]);
  const stepped = questions.length > 1; const step = useStep(questions.length);
  useEffect(() => { heading.current?.focus(); }, []);
  // Finishing marks the lesson in this browser and earns the day's streak credit when signed in; answers are not stored.
  const creditHint = useLessonCompletion("reading", set.id, submitted);
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const answered = questions.filter(question => answers[question.id] !== undefined).length;
  const correct = questions.filter(question => answers[question.id] === question.correctIndex).length;
  const complete = answered === questions.length;

  // Part 6 shows each blank as "(n) ____", then the right answer once checked; evidence is the sentence with that blank.
  const answerTexts = set.kind === "part6" ? set.blanks.map(blank => blank.options[blank.correctIndex]) : undefined;
  const paragraphs = useMemo(() => set.kind === "part6" ? set.paragraphs.map(paragraph => renderBlanks(paragraph, submitted ? set.blanks.map(blank => blank.options[blank.correctIndex]) : undefined)) : set.kind === "passage" ? set.paragraphs : [], [set, submitted]);
  const marks: EvidenceMark[] = submitted && hasPassage ? questions.flatMap((question, index) => question.evidence ? [{ id: index + 1, text: set.kind === "part6" ? renderBlanks(question.evidence, answerTexts) : question.evidence, label: e.evidenceFor(index + 1), link: e.goToQuestion(index + 1) }] : []) : [];
  const lesson: ReadingLesson = useMemo(() => ({
    id: set.id, level: set.level === "A2+" ? "A2" : set.level, title: set.title, paragraphs, vocabulary: [], questions: [],
    translation: { en: "", vi: "", es: "" }, ...(hasPassage && "heading" in set && set.heading ? { heading: set.heading } : {}),
  }), [set, paragraphs, hasPassage]);

  // Each jump request is handled once, after the right pane is visible; later tab switches must not scroll again.
  const handled = useRef<object | null>(null);
  useEffect(() => {
    if (!jump || handled.current === jump) return;
    handled.current = jump;
    const target = document.getElementById(jump.kind === "evidence" ? `evidence-${jump.n}` : `exam-review-${jump.n}`);
    target?.scrollIntoView({ block: "center" });
    (jump.kind === "evidence" ? target?.querySelector("button") : target?.querySelector("h3"))?.focus();
  }, [jump, tab]);
  function openTab(section: typeof tab) { rememberScroll(); setTab(section); }
  const showEvidence = (n: number) => { setActive(n); if (compact) setTab("passage"); setJump({ kind: "evidence", n }); };
  const showReview = (n: number) => { if (compact) setTab("questions"); setJump({ kind: "review", n }); };
  function retry() { setAnswers({}); setSubmitted(false); setActive(null); step.reset(); setTab("passage"); heading.current?.focus(); }

  const kindLabel = set.kind === "part5" ? e.part5 : set.kind === "part6" ? e.part6 : set.variant === "part7" ? e.part7 : set.variant === "notice" ? e.notice : e.tfng;
  const hint = set.kind === "part5" ? e.part5Hint : set.kind === "part6" ? e.part6Hint : set.variant === "part7" ? e.part7Hint : set.variant === "notice" ? e.noticeHint : e.tfngHint;
  const letter = (q: Q, index: number) => q.lettered ? `${optionLetter(index)} ` : "";

  return <section className={styles.panel} data-fit-viewport="" aria-labelledby="exam-reading-title">
    <LessonBackBar><button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.readingBack}</span></button>
      {hasPassage && compact && <nav className={styles.tabs} aria-label={x.sections}>{(["passage", "questions"] as const).map(section => <button key={section} type="button" aria-pressed={tab === section} onClick={() => openTab(section)}>{x[section]}{section === "questions" ? ` · ${answered}/${questions.length}` : ""}</button>)}</nav>}
    </LessonBackBar>
    <header className={`${styles.heading} ${hide("passage") ? styles.srOnly : ""}`}>
      <p className="eyebrow">{t.readingEyebrow} · {e.starter} · {set.level} · {kindLabel}{set.kind !== "part5" ? ` · ${e.textTypes[set.textType]}` : ""}</p>
      <h1 id="exam-reading-title" ref={heading} tabIndex={-1} lang="en">{set.title}</h1><p className={styles.hint}>{hint}</p>
    </header>
    <div className={`${styles.layout} ${hasPassage ? "" : styles.layoutSingle}`}>
      {hasPassage && <article className={styles.passage} aria-label={t.readingPassage} hidden={hide("passage")}>
        <ReadingPassage lesson={lesson} evidence={marks} activeEvidence={active} onEvidence={showReview} />
      </article>}
      <div className={styles.questions} hidden={hide("questions")}>
        {!submitted ? <form className={styles.questionForm} onSubmit={event => { event.preventDefault(); if (complete) setSubmitted(true); }}>
          <h2 id="exam-questions-title" className={compact && hasPassage ? styles.srOnly : undefined}>{t.readingQuestions}</h2>
          {stepped ? <StepNavigator count={questions.length} current={step.index} onSelect={step.go} answered={questions.map(question => answers[question.id] !== undefined)} />
            : <p className={styles.counter} aria-live="polite">{t.readingAnswered}: {answered}/{questions.length}</p>}
          <div className={styles.questionBody} role="region" aria-labelledby="exam-questions-title" tabIndex={0}>{questions.map((question, index) => <fieldset className={styles.question} key={question.id}
            hidden={stepped && index !== step.index} tabIndex={-1} ref={index === step.index ? node => { step.focusRef.current = node; } : undefined}>
            <legend lang={question.promptLang === "en" ? "en" : locale}>{index + 1}. {question.prompt}</legend>
            {question.options.map((option, optionIndex) => <label key={optionIndex}>
              <input type="radio" name={`${set.id}-${question.id}`} value={optionIndex} checked={answers[question.id] === optionIndex} onChange={() => setAnswers(current => ({ ...current, [question.id]: optionIndex }))} />
              <span lang="en">{letter(question, optionIndex)}{option}</span>
            </label>)}
          </fieldset>)}</div>
          {!complete && <p className={styles.hint}>{t.readingAnswerAll}</p>}
          <LessonActionBar label={s.actions}>
            {stepped && <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>}
            {stepped && !complete && !step.last
              ? <button className={styles.primary} data-action="primary" type="button" onClick={() => step.go(step.index + 1)}>{s.next}<ArrowRight size={17} aria-hidden="true" /></button>
              : <button className={styles.primary} data-action="primary" type="submit" disabled={!complete}>{t.readingCheck}</button>}
          </LessonActionBar>
        </form> : <section className={styles.results} aria-labelledby="exam-result-title" tabIndex={0}>
          <h2 id="exam-result-title" ref={result} tabIndex={-1}>{t.readingResult}: {correct}/{questions.length}</h2>{creditHint}
          <p>{t.readingReview}</p>
          {questions.map((question, index) => {
            const ok = answers[question.id] === question.correctIndex; const n = index + 1;
            return <article key={question.id} id={`exam-review-${n}`} className={styles.review}>
              <h3 tabIndex={-1} lang={question.promptLang === "en" ? "en" : locale}>{n}. {question.prompt}</h3>
              <strong>{ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{ok ? t.readingCorrect : t.readingIncorrect}</strong>
              <p>{t.readingYourAnswer}: <span lang="en">{letter(question, answers[question.id])}{question.options[answers[question.id]]}</span></p>
              <p>{t.readingCorrectAnswer}: <span lang="en">{letter(question, question.correctIndex)}{question.options[question.correctIndex]}</span></p>
              {question.completed && <p>{e.filledSentence}: <span lang="en">{question.completed}</span></p>}
              {question.point && <p><strong>{e.testedPoint}: {e.points[question.point]}</strong></p>}
              <p><Emphasis text={question.explanation} /></p>
              {question.evidence !== null && hasPassage && <p><button type="button" onClick={() => showEvidence(n)}><Highlighter size={17} aria-hidden="true" />{e.showEvidence}</button></p>}
              {question.evidence === null && question.options[question.correctIndex] === "Not Given" && <p>{e.notGiven}</p>}
            </article>;
          })}
          <LessonActionBar label={s.actions}><button className={styles.primary} data-action="primary" type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{t.readingRetry}</button></LessonActionBar>
        </section>}
      </div>
    </div>
  </section>;
}
