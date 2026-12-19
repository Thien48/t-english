"use client";

import { localizedText } from "@/features/lesson-content";
import { Emphasis } from "@/components/emphasis";
import { OptionFeedbackText } from "@/components/option-feedback";
import { optionFeedbackCopy } from "@/i18n/option-feedback";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { PathBackLink } from "@/components/path-back-link";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Highlighter, RotateCcw, Timer, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { optionLetter, readingToeicCopy } from "@/i18n/reading-toeic";
import { readingExamCopy } from "@/i18n/reading-exam";
import { readingPhase2Copy } from "@/i18n/reading-exam-phase2";
import { useCompactLayout } from "@/components/use-compact-layout";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useTabScroll } from "@/components/use-tab-scroll";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { limitText, matchesExamAnswer, withinWordLimit } from "@/features/listening/exam-listening-logic";
import { clockText, timerWarning, type TimerWarning } from "@/features/tests/test-logic";
import type { ReadingLesson } from "../catalog";
import {
  blankEvidence, blankToken, fillPart5, groupOptions, isPhase2, paragraphLetter, renderBlanks, romanNumeral, timedMinutes,
  type BlankPoint, type CompletionContext, type EvidenceRef, type ExamReadingSet, type IeltsGroup, type OptionNotes, type Passage, type TextItem, type WordLimit,
} from "../exam-reading";
import { ReadingPassage, type EvidenceMark } from "./reading-passage";
import styles from "./reading-practice.module.css";

type Answer = number | string;
/** The group a question belongs to (IELTS): its instructions are shown above each of its questions. */
type Group = { first: number; last: number; instructions: string; limit?: WordLimit; context?: CompletionContext; gapBase?: number };
type Q = {
  id: string; prompt: string; promptLang: "en" | "ui"; explanation: string; evidence: EvidenceRef[];
  /** Choice questions. `optionLabel` prefixes each option ("A ", "iv "). */
  options: readonly string[]; correctIndex: number; optionLabel?: (index: number) => string;
  /** Typed questions (IELTS completion and short answer). */
  accepted?: readonly string[]; limit?: WordLimit;
  point?: BlankPoint; completed?: string; notGiven?: string; group?: Group;
  /** Why each wrong option is wrong, in the content language ($option-feedback). */
  optionNotes?: (string | null)[];
  optionNotesBy?: "ai";
};

const isTyped = (q: Q) => q.accepted !== undefined;
const isAnswered = (q: Q, answer: Answer | undefined) => isTyped(q) ? typeof answer === "string" && answer.trim() !== "" : typeof answer === "number";
const overLimit = (q: Q, answer: Answer | undefined) => isTyped(q) && typeof answer === "string" && answer.trim() !== "" && !withinWordLimit(answer, q.limit!);
function isRight(q: Q, answer: Answer | undefined) {
  if (!isTyped(q)) return answer === q.correctIndex;
  return typeof answer === "string" && withinWordLimit(answer, q.limit!) && matchesExamAnswer(answer, q.accepted!);
}

/**
 * One session for every exam-style reading set: Part 5 sentences (no passage), Part 6 text completion, single passages
 * (READING-004), and the READING-005 double/triple passages and IELTS sets. `timed` runs the scaled exam clock.
 */
export function ExamReadingSession({ set, onExit, timed = false }: { set: ExamReadingSet; onExit: () => void; timed?: boolean }) {
  const { t, locale } = useLocale(); const x = readingToeicCopy[locale]; const e = readingExamCopy[locale]; const p = readingPhase2Copy[locale];
  const s = lessonStepsCopy[locale]; const content = learningContentLocale(locale);
  const compact = useCompactLayout(); const [tab, setTab] = useState<"passage" | "questions">("passage");
  const hasPassage = set.kind !== "part5"; const hide = (section: typeof tab) => hasPassage && compact && tab !== section;
  const [answers, setAnswers] = useState<Record<string, Answer>>({}); const [checked, setChecked] = useState(false);
  const [active, setActive] = useState<number | null>(null); const [jump, setJump] = useState<{ kind: "evidence" | "review"; n: number } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null); const result = useRef<HTMLHeadingElement>(null);
  const rememberScroll = useTabScroll(tab, heading);

  const questions: Q[] = useMemo(() => {
    const pointExplanation = (point: BlankPoint, clue: string) => `${e.points[point]}: ${e.pointRules[point]} ${e.clue}: ${clue}.`;
    const quote = (lead: string, text: string) => `${lead}: “${text}”`;
    const lettered = (index: number) => `${optionLetter(index)} `;
    const notes = (item: { optionNotes?: OptionNotes }) => item.optionNotes ? { optionNotes: item.optionNotes.map(note => note && (typeof note === "string" ? note : note[content] ?? null)), optionNotesBy: item.optionNotes.some(note => typeof note === "object" && note?.by === "ai") ? "ai" as const : undefined } : {};
    const shared = optionFeedbackCopy[locale].shared;
    if (set.kind === "part5") return set.items.map(item => ({ id: item.id, prompt: fillPart5(item.sentence, null), promptLang: "en" as const, options: item.options, correctIndex: item.correctIndex, explanation: pointExplanation(item.point, item.clue), ...notes(item), evidence: [], point: item.point, optionLabel: lettered, completed: fillPart5(item.sentence, item.options[item.correctIndex]) }));
    if (set.kind === "part6") return set.blanks.map((blank, index) => {
      const evidence = blankEvidence(set, index + 1);
      return { id: blank.id, prompt: `${e.blank} ${index + 1}`, promptLang: "ui" as const, options: blank.options, correctIndex: blank.correctIndex, explanation: pointExplanation(blank.point, blank.clue), ...notes(blank), evidence: evidence ? [{ passage: 0, text: evidence }] : [], point: blank.point, optionLabel: lettered };
    });
    if (set.kind === "passage") return set.questions.map(question => ({ id: question.id, prompt: question.prompt, promptLang: "en" as const, options: question.options, correctIndex: question.correctIndex, explanation: localizedText(question.explanation, content), ...notes(question), evidence: question.evidence ? [{ passage: 0, text: question.evidence }] : [], optionLabel: question.options.length === 4 ? lettered : undefined, notGiven: question.evidence === null ? e.notGiven : undefined }));
    if (set.kind === "multi") return set.questions.map(question => ({ id: question.id, prompt: question.prompt, promptLang: "en" as const, options: question.options, correctIndex: question.correctIndex, optionLabel: lettered, ...notes(question), evidence: question.evidence, explanation: question.evidence.map(ref => quote(p.textSays(ref.passage + 1), ref.text)).join(" ") }));
    // IELTS: questions are numbered across the groups; each group keeps its instructions and, for completion, its context.
    const out: Q[] = []; let n = 0;
    for (const group of set.groups) {
      const first = n + 1; const last = n + group.items.length; n = last;
      const instructions = `${p.groupRange(first, last)}. ${p.groups[group.type === "completion" ? group.form : group.type]}`;
      if (group.type === "completion") {
        const info: Group = { first, last, instructions, limit: group.limit, context: group.context, gapBase: first };
        for (const [index, item] of (group.items as TextItem[]).entries()) out.push({ id: item.id, prompt: item.prompt ?? `${p.gap} ${first + index}`, promptLang: item.prompt ? "en" : "ui", options: [], correctIndex: -1, accepted: item.accepted, limit: group.limit, evidence: [{ passage: 0, text: item.evidence }], explanation: quote(p.passageSays, item.evidence), group: info });
        continue;
      }
      const options = groupOptions(set, group as Exclude<IeltsGroup, { type: "completion" }>);
      const optionLabel = group.type === "headings" ? (index: number) => `${romanNumeral(index)} ` : group.type === "features" ? (index: number) => `${optionLetter(index)} ` : undefined;
      for (const item of group.items) {
        const prompt = group.type === "headings" ? p.paragraph(paragraphLetter((item as { paragraph: number }).paragraph)) : item.prompt;
        const lead = group.type === "information" ? p.paragraphSays(paragraphLetter(item.answer)) : group.type === "headings" ? p.paragraphSays(paragraphLetter((item as { paragraph: number }).paragraph)) : p.passageSays;
        const notGiven = item.evidence === null ? (group.type === "ynng" ? p.notGivenYn : e.notGiven) : undefined;
        // Groups share one option list, so a wrong pick's note says what the chosen label or match would need.
        const sharedNote = (option: number) => group.type === "tfng" ? [shared.true, shared.false, shared.notGiven][option] : group.type === "ynng" ? [shared.yes, shared.no, shared.notGiven][option]
          : group.type === "headings" ? shared.heading : group.type === "information" ? shared.paragraph(paragraphLetter(option)) : shared.feature;
        const optionNotes = options.map((_, option) => option === item.answer ? null : sharedNote(option));
        out.push({ id: item.id, prompt, promptLang: group.type === "headings" ? "ui" : "en", options, correctIndex: item.answer, optionLabel, optionNotes, evidence: item.evidence ? [{ passage: 0, text: item.evidence }] : [], explanation: item.evidence ? quote(lead, item.evidence) : notGiven!, notGiven, group: { first, last, instructions } });
      }
    }
    return out;
  }, [set, e, p, content, locale]);
  const stepped = questions.length > 1; const step = useStep(questions.length);
  // Timed mode (READING-005-AC2): the clock is the official pace scaled to the set; at zero the answers count as checked.
  const total = timed ? timedMinutes(set) * 60 : 0;
  const [remaining, setRemaining] = useState(total);
  const timeUp = timed && remaining === 0; const submitted = checked || timeUp;
  const warning: TimerWarning | null = timed && !submitted ? timerWarning(remaining, total) : null;
  useEffect(() => {
    if (!timed || submitted) return;
    const timer = setInterval(() => setRemaining(current => Math.max(0, current - 1)), 1000);
    return () => clearInterval(timer);
  }, [timed, submitted]);
  useEffect(() => { heading.current?.focus(); }, []);
  // Finishing marks the lesson in this browser and earns the day's streak credit when signed in; answers are not stored.
  const creditHint = useLessonCompletion("reading", set.id, submitted);
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const answered = questions.filter(question => isAnswered(question, answers[question.id])).length;
  const correct = questions.filter(question => isRight(question, answers[question.id])).length;
  const complete = answered === questions.length;

  // Part 6 shows each blank as "(n) ____", then the right answer once checked; evidence is the sentence with that blank.
  const answerTexts = set.kind === "part6" ? set.blanks.map(blank => blank.options[blank.correctIndex]) : undefined;
  const passages: Passage[] = useMemo(() => set.kind === "part6" ? [{ textType: set.textType, heading: set.heading, paragraphs: set.paragraphs.map(paragraph => renderBlanks(paragraph, submitted ? set.blanks.map(blank => blank.options[blank.correctIndex]) : undefined)) }]
    : set.kind === "passage" ? [{ textType: set.textType, heading: set.heading, paragraphs: set.paragraphs }]
      : set.kind === "multi" ? set.passages : set.kind === "ielts" ? [{ textType: "article", paragraphs: set.paragraphs }] : [], [set, submitted]);
  const lessons: ReadingLesson[] = useMemo(() => passages.map((passage, index) => ({
    id: passages.length > 1 ? `${set.id}-text-${index + 1}` : set.id, level: set.level === "A2+" ? "A2" : set.level, title: set.title, paragraphs: passage.paragraphs,
    vocabulary: [], questions: [], translation: { en: "", vi: "", es: "" }, ...(passage.heading ? { heading: passage.heading } : {}),
  })), [passages, set]);
  const marks: EvidenceMark[][] = passages.map((_, passage) => submitted ? questions.flatMap((question, index) => question.evidence.flatMap((ref, refIndex) => ref.passage !== passage ? [] : [{
    id: index + 1, text: set.kind === "part6" ? renderBlanks(ref.text, answerTexts) : ref.text, label: e.evidenceFor(index + 1), link: e.goToQuestion(index + 1),
    ...(refIndex > 0 ? { anchor: `evidence-${index + 1}-${refIndex + 1}` } : {}),
  }])) : []);

  // Each jump request is handled once, after the right pane is visible; later tab switches must not scroll again.
  const handled = useRef<object | null>(null);
  useEffect(() => {
    if (!jump || handled.current === jump) return;
    handled.current = jump;
    const target = document.getElementById(jump.kind === "evidence" ? `evidence-${jump.n}` : `exam-review-${jump.n}`);
    target?.scrollIntoView({ block: "center" });
    (jump.kind === "evidence" ? (target instanceof HTMLButtonElement ? target : target?.querySelector("button")) : target?.querySelector("h3"))?.focus();
  }, [jump, tab]);
  function openTab(section: typeof tab) { rememberScroll(); setTab(section); }
  const showEvidence = (n: number) => { setActive(n); if (compact) setTab("passage"); setJump({ kind: "evidence", n }); };
  const showReview = (n: number) => { if (compact) setTab("questions"); setJump({ kind: "review", n }); };
  function retry() { setAnswers({}); setChecked(false); setActive(null); setRemaining(total); step.reset(); setTab("passage"); heading.current?.focus(); }

  const kindLabel = set.kind === "part5" ? e.part5 : set.kind === "part6" ? e.part6 : set.kind === "multi" ? p.multi : set.kind === "ielts" ? p.ielts[set.module] : set.variant === "part7" ? e.part7 : set.variant === "notice" ? e.notice : e.tfng;
  const hint = set.kind === "part5" ? e.part5Hint : set.kind === "part6" ? e.part6Hint : set.kind === "multi" ? p.multiHint : set.kind === "ielts" ? p.ieltsHint : set.variant === "part7" ? e.part7Hint : set.variant === "notice" ? e.noticeHint : e.tfngHint;
  const textType = set.kind === "part6" || set.kind === "passage" ? ` · ${e.textTypes[set.textType]}` : "";
  const label = (q: Q, index: number) => q.optionLabel?.(index) ?? "";
  const setAnswer = (id: string, value: Answer) => setAnswers(current => ({ ...current, [id]: value }));
  const submit = () => { if (complete || timed) setChecked(true); };
  const shownAnswer = (q: Q, answer: Answer | undefined) => !isAnswered(q, answer) ? p.noAnswer : typeof answer === "number" ? `${label(q, answer)}${q.options[answer]}` : answer!;
  const correctAnswer = (q: Q) => isTyped(q) ? q.accepted![0] : `${label(q, q.correctIndex)}${q.options[q.correctIndex]}`;

  return <section className={styles.panel} data-fit-viewport="" aria-labelledby="exam-reading-title">
    <LessonBackBar><button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.readingBack}</span></button><PathBackLink section="reading" id={set.id} />
      {timed && !submitted && <p className={styles.timer}><Timer size={18} aria-hidden="true" /><span className="sr-only">{p.timeLeft}: </span><span>{clockText(remaining)}</span></p>}
      {hasPassage && compact && <nav className={styles.tabs} aria-label={x.sections}>{(["passage", "questions"] as const).map(section => <button key={section} type="button" aria-pressed={tab === section} onClick={() => openTab(section)}>{x[section]}{section === "questions" ? ` · ${answered}/${questions.length}` : ""}</button>)}</nav>}
    </LessonBackBar>
    {timed && <p className="sr-only" role="status">{warning ? p.warnings[warning] : ""}</p>}
    <header className={`${styles.heading} ${hide("passage") ? styles.srOnly : ""}`}>
      <p className="eyebrow">{t.readingEyebrow} · {isPhase2(set) ? p.phase2 : e.starter} · {set.level} · {kindLabel}{textType}</p>
      <h1 id="exam-reading-title" ref={heading} tabIndex={-1} lang="en">{set.title}</h1><p className={styles.hint}>{hint}</p>
      {timed && <p className={styles.hint}>{p.timedNote(timedMinutes(set), questions.length, set.kind === "ielts" ? "ielts" : "toeic")}</p>}
    </header>
    <div className={`${styles.layout} ${hasPassage ? "" : styles.layoutSingle}`}>
      {/* Long passages scroll inside their pane on wide screens, so keyboard users can focus the pane to scroll it. */}
      {hasPassage && <article className={styles.passage} aria-label={t.readingPassage} hidden={hide("passage")} tabIndex={0}>
        {lessons.map((lesson, index) => <Fragment key={lesson.id}>
          {set.kind === "multi" && <h2 className={styles.textLabel}>{p.textLabel(index + 1, e.textTypes[passages[index].textType])}</h2>}
          <ReadingPassage lesson={lesson} evidence={marks[index]} activeEvidence={active} onEvidence={showReview} hideHint={index > 0}
            labels={set.kind === "ielts" ? lesson.paragraphs.map((_, paragraph) => paragraphLetter(paragraph)) : undefined} />
        </Fragment>)}
      </article>}
      <div className={styles.questions} hidden={hide("questions")}>
        {!submitted ? <form className={styles.questionForm} onSubmit={event => { event.preventDefault(); submit(); }}>
          <h2 id="exam-questions-title" className={compact && hasPassage ? styles.srOnly : undefined}>{t.readingQuestions}</h2>
          {stepped ? <StepNavigator count={questions.length} current={step.index} onSelect={step.go} answered={questions.map(question => isAnswered(question, answers[question.id]))} />
            : <p className={styles.counter} aria-live="polite">{t.readingAnswered}: {answered}/{questions.length}</p>}
          <div className={styles.questionBody} role="region" aria-labelledby="exam-questions-title" tabIndex={0}>{questions.map((question, index) => {
            const hidden = stepped && index !== step.index; const n = index + 1; const limitId = `${set.id}-${question.id}-limit`;
            return <div key={question.id} hidden={hidden}>
              {question.group && <div className={styles.groupInfo}>
                <p>{question.group.instructions}</p>
                {question.group.limit && <p id={limitId}>{p.limit}: <span lang="en">{limitText(question.group.limit)}</span></p>}
                {question.group.context && <CompletionView context={question.group.context} base={question.group.gapBase!} current={n} fill={gap => { const answer = answers[questions[gap - 1]?.id]; return typeof answer === "string" ? answer : ""; }} />}
              </div>}
              <fieldset className={styles.question} tabIndex={-1} ref={index === step.index ? node => { step.focusRef.current = node; } : undefined}>
                <legend lang={question.promptLang === "en" ? "en" : locale}>{n}. {question.prompt}</legend>
                {isTyped(question) ? <label className={styles.typed}><span>{p.typeAnswer}</span>
                  <input type="text" lang="en" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={80} value={typeof answers[question.id] === "string" ? answers[question.id] as string : ""}
                    aria-describedby={question.group?.limit ? limitId : undefined} onChange={event => setAnswer(question.id, event.target.value)}
                    // Enter moves on instead of checking the whole set, so a learner cannot submit by accident.
                    onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); if (!step.last) step.go(step.index + 1); } }} />
                </label>
                  : question.options.map((option, optionIndex) => <label key={optionIndex}>
                    <input type="radio" name={`${set.id}-${question.id}`} value={optionIndex} checked={answers[question.id] === optionIndex} onChange={() => setAnswer(question.id, optionIndex)} />
                    <span lang="en">{label(question, optionIndex)}{option}</span>
                  </label>)}
              </fieldset>
            </div>;
          })}</div>
          {!complete && <p className={styles.hint}>{timed ? p.unanswered(questions.length - answered) : t.readingAnswerAll}</p>}
          <LessonActionBar label={s.actions}>
            {stepped && <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>}
            {/* Timed mode can be handed in at any point, as in the exam; unanswered questions then count as wrong. */}
            {timed && stepped && !complete && !step.last && <button type="submit">{p.submitNow}</button>}
            {stepped && !complete && !step.last
              ? <button className={styles.primary} data-action="primary" type="button" onClick={() => step.go(step.index + 1)}>{s.next}<ArrowRight size={17} aria-hidden="true" /></button>
              : <button className={styles.primary} data-action="primary" type="submit" disabled={!complete && !timed}>{timed ? p.submitNow : t.readingCheck}</button>}
          </LessonActionBar>
        </form> : <section className={styles.results} aria-labelledby="exam-result-title" tabIndex={0}>
          <h2 id="exam-result-title" ref={result} tabIndex={-1}>{t.readingResult}: {correct}/{questions.length}</h2>{creditHint}
          {timeUp && <p role="status">{p.timeUp}</p>}
          {timed && <p>{p.timeUsed(clockText(total - remaining))}</p>}
          <p>{t.readingReview}</p>
          {questions.map((question, index) => {
            const answer = answers[question.id]; const ok = isRight(question, answer); const n = index + 1;
            return <article key={question.id} id={`exam-review-${n}`} className={styles.review}>
              <h3 tabIndex={-1} lang={question.promptLang === "en" ? "en" : locale}>{n}. {question.prompt}</h3>
              <strong>{ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{ok ? t.readingCorrect : t.readingIncorrect}</strong>
              <p>{t.readingYourAnswer}: <span lang={isAnswered(question, answer) ? "en" : locale}>{shownAnswer(question, answer)}</span></p>
              {overLimit(question, answer) && <p>{p.overLimit}</p>}
              <p>{t.readingCorrectAnswer}: <span lang="en">{correctAnswer(question)}</span></p>
              {isTyped(question) && question.accepted!.length > 1 && <p>{p.acceptedAnswers}: <span lang="en">{question.accepted!.join(" / ")}</span></p>}
              {question.completed && <p>{e.filledSentence}: <span lang="en">{question.completed}</span></p>}
              {question.point && <p><strong>{e.testedPoint}: {e.points[question.point]}</strong></p>}
              {isTyped(question) ? <p><Emphasis text={question.explanation} /></p>
                : <OptionFeedbackText item={{ answer: question.correctIndex, explanation: question.explanation, optionNotes: question.optionNotes, optionNotesBy: question.optionNotesBy }} chosen={typeof answer === "number" ? answer : -1} render={text => <Emphasis text={text} />} lang={set.kind === "ielts" ? locale : content} />}
              {question.evidence.length > 0 && hasPassage && <p><button type="button" onClick={() => showEvidence(n)}><Highlighter size={17} aria-hidden="true" />{e.showEvidence}</button></p>}
              {question.notGiven && question.evidence.length === 0 && question.notGiven !== question.explanation && <p>{question.notGiven}</p>}
            </article>;
          })}
          <LessonActionBar label={s.actions}><button className={styles.primary} data-action="primary" type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{t.readingRetry}</button></LessonActionBar>
        </section>}
      </div>
    </div>
  </section>;
}

/** Table, flow-chart or summary with its gaps numbered like the questions; the current gap is marked and typed answers show in place. */
function CompletionView({ context, base, current, fill }: { context: CompletionContext; base: number; current: number; fill: (gap: number) => string }) {
  const gaps = (text: string) => text.split(blankToken).map((part, index) => {
    if (index % 2 === 0) return part;
    const n = base + Number(part) - 1; const value = fill(n);
    return <span key={index} className={styles.gap} data-current={n === current ? "" : undefined}>({n}) {value || "____"}</span>;
  });
  if (context.kind === "table") return <div className={styles.tableWrap} tabIndex={0} role="region" aria-label={context.headers.join(", ")}><table lang="en">
    <thead><tr>{context.headers.map((header, index) => <th key={index} scope="col">{header}</th>)}</tr></thead>
    <tbody>{context.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th key={cellIndex} scope="row">{gaps(cell)}</th> : <td key={cellIndex}>{gaps(cell)}</td>)}</tr>)}</tbody>
  </table></div>;
  if (context.kind === "flow") return <ol className={styles.flow} lang="en">{context.steps.map((stepText, index) => <li key={index}>{gaps(stepText)}</li>)}</ol>;
  return <div className={styles.summary} lang="en"><p><strong>{context.title}</strong></p><p>{gaps(context.text)}</p></div>;
}
