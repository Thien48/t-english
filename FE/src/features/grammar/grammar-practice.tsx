"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { optionFeedbackCopy } from "@/i18n/option-feedback";
import { optionFeedback } from "@/lib/option-feedback";
import { ArrowLeft, ArrowRight, BookText, Check, Delete, RotateCcw, Search, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { Emphasis } from "@/components/emphasis";
import { RuleText } from "@/components/rule-text";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { PathBackLink } from "@/components/path-back-link";
import { PathNext } from "@/components/path-next";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useLessonParam } from "@/components/use-lesson-param";
import { useLocale } from "@/i18n/locale-provider";
import { grammarCopy } from "@/i18n/grammar";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { learningContentLocale, type Locale } from "@/i18n/messages";
import { gapHint } from "./gap-hint";
import { checkDrill, type DrillAnswer, type DrillResult } from "./check";
import { extraDrills } from "./extra-drills";
import { viGrammarTerms } from "./glossary";
import { isReviewed, type Drill, type GrammarPoint } from "./model";
import { allGrammarPoints as grammarPoints, grammarPointById } from "./points";
import { loadTheory } from "./theory";
import type { GrammarTheory } from "./theory/types";
import { TheoryView } from "./theory-view";
import styles from "./grammar-practice.module.css";

const levels = ["A1", "A2", "B1", "B2"] as const;
/** A one-line "A: … B: …" prompt shows each speaker's turn on its own line. */
const turns = (text: string) => text.split(/ (?=[AB]: )/).map((line, index) => <Fragment key={index}>{index > 0 && <br />}{line}</Fragment>);
const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase();

/** GRAMMAR-001: A1–A2 grammar library. `?point=<id>` opens a point directly (links from path units). */
export function GrammarPractice() {
  const { locale } = useLocale();
  const t = grammarCopy[locale];
  const content = learningContentLocale(locale);
  const [level, setLevel] = useState<"all" | (typeof levels)[number]>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<GrammarPoint | null>(null);
  const [returnedFrom, setReturnedFrom] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useLessonParam(id => { const found = grammarPointById.get(id); if (found) setOpen(found); return Boolean(found); }, "point");
  useEffect(() => {
    if (open || !returnedFrom) return;
    // Return focus to the card the learner came from, or to the heading if it is filtered out.
    (document.getElementById(`grammar-open-${returnedFrom}`) ?? heading.current)?.focus();
  }, [open, returnedFrom]);
  if (open) return <GrammarLesson key={open.id} point={open} onExit={() => { setReturnedFrom(open.id); setOpen(null); }} />;

  const term = normalize(query.trim());
  const shown = grammarPoints.filter(point => (level === "all" || point.cefr === level)
    && (!term || normalize(`${point.title.en} ${point.title[content]} ${point.forms.join(" ")}`).includes(term)));

  return <section className={styles.panel} aria-labelledby="grammar-title" lang={locale}>
    <header className={styles.heading}>
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 id="grammar-title" ref={heading} tabIndex={-1}>{t.title}</h1>
      <p>{t.description}</p>
    </header>
    <div className={styles.toolbar}>
      <fieldset className={styles.filters}><legend>{t.level}</legend>
        {(["all", ...levels] as const).map(value => <label key={value}><input type="radio" name="grammar-level" checked={level === value} onChange={() => setLevel(value)} />{value === "all" ? t.all : value}</label>)}
      </fieldset>
      <label className={styles.search}><span>{t.search}</span>
        <span className={styles.searchBox}><Search size={18} aria-hidden="true" />
          <input type="search" name="grammar-search" autoComplete="off" spellCheck={false} placeholder={t.searchPlaceholder} value={query} onChange={event => setQuery(event.target.value)} />
        </span>
      </label>
    </div>
    <p className={styles.count} aria-live="polite">{shown.length} / {grammarPoints.length}</p>
    {shown.length ? <ol className={styles.cards}>{shown.map(point => <li key={point.id}>
      <AppCard className={styles.card}>
        <p className={styles.cardMeta}><BookText size={18} aria-hidden="true" /><span>{t.unit(point.unit)}</span><span className={styles.level}>{point.cefr}</span></p>
        <h2>{point.title[content]}</h2>
        <p lang="en" className={styles.cardForms}>{point.forms.slice(0, 2).join(" · ")}</p>
        <p className={styles.cardCount}>{t.drills(point.drills.length)}</p>
        <button data-card-link type="button" id={`grammar-open-${point.id}`} className={styles.primary} aria-label={`${t.open}: ${point.title[content]}`} onClick={() => setOpen(point)}>{t.open}<ArrowRight size={17} aria-hidden="true" /></button>
      </AppCard>
    </li>)}</ol> : <p className={styles.empty} role="status">{t.noResults}</p>}
    <details className={styles.notice}><summary>ⓘ {t.eyebrow}</summary><p>{t.notice}</p></details>
  </section>;
}

function GrammarLesson({ point, onExit }: { point: GrammarPoint; onExit: () => void }) {
  const { locale } = useLocale();
  const t = grammarCopy[locale];
  const content = learningContentLocale(locale);
  const [practising, setPractising] = useState<"easy" | "advanced" | null>(null);
  const [level, setLevel] = useState<"easy" | "advanced">("easy");
  // CONTENT-015: step-by-step theory arrives with its level chunk; until then (or without one) the lesson shows the rule first.
  const [loaded, setLoaded] = useState<{ id: string; theory: GrammarTheory | null } | null>(null);
  useEffect(() => {
    let live = true;
    loadTheory(point.cefr, point.id).then(theory => { if (live) setLoaded({ id: point.id, theory }); }, () => { if (live) setLoaded({ id: point.id, theory: null }); });
    return () => { live = false; };
  }, [point.cefr, point.id]);
  const theory = loaded?.id === point.id ? loaded.theory : null;
  const title = useRef<HTMLHeadingElement>(null);
  // The card that opened this page is gone, so move focus to the title (on open and when leaving the drills).
  useEffect(() => { if (!practising) title.current?.focus(); }, [practising]);
  const back = <LessonBackBar><button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.back}</span></button><PathBackLink section="grammar" id={point.id} /></LessonBackBar>;
  if (practising) return <section className={styles.session} aria-labelledby="grammar-lesson-title" lang={locale}>
    {back}
    <header className={styles.sessionHeading}>
      <p className="eyebrow">{t.practise} · {t.unit(point.unit)} · {point.cefr}</p>
      <h1 id="grammar-lesson-title">{point.title[content]}</h1>
    </header>
    <DrillSession key={practising} point={point} level={practising} onRule={() => setPractising(null)} />
  </section>;

  const ruleCard = <AppCard as="section" className={styles.block} aria-labelledby="grammar-rule">
    <h2 id="grammar-rule">{theory ? t.recap : t.rule}</h2>
    <RuleText text={point.rule[content]} lang={content} className={styles.rule} />
    <h3>{t.forms}</h3>
    <ul className={styles.forms} lang="en">{point.forms.map(form => <li key={form}>{form}</li>)}</ul>
  </AppCard>;
  const translation = (example: GrammarPoint["examples"][number]) => locale === "vi" ? example.vi : locale === "es" ? example.es : null;
  return <section className={styles.session} aria-labelledby="grammar-lesson-title" lang={locale}>
    {back}
    <header className={styles.sessionHeading}>
      <p className="eyebrow">{t.eyebrow} · {t.unit(point.unit)} · {point.cefr}</p>
      <h1 id="grammar-lesson-title" ref={title} tabIndex={-1}>{point.title[content]}</h1>
      <p className={styles.badges}>{!isReviewed(point) && <span className={styles.draft}>{t.draft}</span>}<span>{t.coreInventory}: {point.coreInventory.level} — <span lang="en">{point.coreInventory.wording}</span></span></p>
    </header>
    {theory ? <TheoryView theory={theory} vietnamese={content === "vi"} t={t} /> : ruleCard}
    <AppCard as="section" className={styles.block} aria-labelledby="grammar-examples">
      <h2 id="grammar-examples">{t.examples}</h2>
      <ul className={styles.examples}>{point.examples.map(example => <li key={example.en}>
        <span lang="en">{example.en}</span>{translation(example) && <span lang={locale} className={styles.translation}>{translation(example)}</span>}
      </li>)}</ul>
    </AppCard>
    <AppCard as="section" className={styles.block} aria-labelledby="grammar-errors">
      <h2 id="grammar-errors">{t.errors}</h2>
      <ul className={styles.errors}>{point.errors.map(error => <li key={error.wrong}>
        <p className={styles.wrong}><X size={18} aria-hidden="true" /><span className={styles.tag}>{t.wrong}</span><s lang="en">{error.wrong}</s></p>
        <p className={styles.right}><Check size={18} aria-hidden="true" /><span className={styles.tag}>{t.right}</span><span lang="en">{error.right}</span></p>
        <p className={styles.note}><Emphasis text={error.note[content]} english={content === "vi"} terms={content === "vi" ? viGrammarTerms : undefined} /></p>
      </li>)}</ul>
    </AppCard>
    {theory && ruleCard}
    <LessonActionBar label={lessonStepsCopy[locale].actions} className={styles.actions}>
      {point.advanced?.length ? <div className={styles.levelPicker} role="group" aria-label={t.difficulty}>
        {([["easy", t.easy, point.drills.length], ["advanced", t.advanced, point.advanced.length]] as const).map(([id, label, count]) =>
          <button key={id} type="button" className={styles.levelOption} aria-pressed={level === id} onClick={() => setLevel(id)}>
            {level === id && <Check size={16} aria-hidden="true" />}<span>{label}</span> <span className={styles.levelCount}>{t.drills(count)}</span>
          </button>)}
      </div> : null}
      <button type="button" className={styles.primary} data-action="primary" onClick={() => setPractising(level)}>{t.practise}{!point.advanced?.length && <> · {t.drills(point.drills.length)}</>}<ArrowRight size={17} aria-hidden="true" /></button>
    </LessonActionBar>
  </section>;
}

type Attempt = { answer?: DrillAnswer; result?: Exclude<DrillResult, { status: "empty" }>; skipped?: boolean };
const done = (attempt: Attempt) => Boolean(attempt.skipped || attempt.result);

function DrillSession({ point, level, onRule }: { point: GrammarPoint; level: "easy" | "advanced"; onRule: () => void }) {
  const { locale } = useLocale();
  const t = grammarCopy[locale];
  const s = lessonStepsCopy[locale];
  const extras = useMemo(() => level === "easy" ? extraDrills(point) : [], [level, point]);
  const initialDrills = level === "advanced" ? point.advanced ?? [] : point.drills;
  const [inExtra, setInExtra] = useState(false);
  const [drills, setDrills] = useState<readonly Drill[]>(initialDrills);
  const [attempts, setAttempts] = useState<Attempt[]>(() => initialDrills.map(() => ({})));
  const [finished, setFinished] = useState(false);
  const [emptyWarning, setEmptyWarning] = useState(false);
  const { index: current, go: goTo, reset, focusRef, first, last } = useStep(drills.length);
  const feedbackRef = useRef<HTMLHeadingElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const focusFeedback = useRef(false);
  const drill = drills[current];
  const attempt = attempts[current];

  useEffect(() => {
    if (!focusFeedback.current) return;
    focusFeedback.current = false;
    feedbackRef.current?.focus({ preventScroll: true });
    feedbackRef.current?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
  });
  useEffect(() => { if (finished) resultsRef.current?.focus(); }, [finished]);

  const update = (change: (value: Attempt) => Attempt) => setAttempts(list => list.map((item, index) => index === current ? change(item) : item));
  const go = (index: number) => { setEmptyWarning(false); goTo(index); };
  function check() {
    const result = checkDrill(drill, attempt.answer);
    if (result.status === "empty") { setEmptyWarning(true); return; }
    setEmptyWarning(false); focusFeedback.current = true;
    update(value => ({ ...value, result, skipped: false }));
  }
  const advance = () => last ? setFinished(true) : go(current + 1);
  function retry(subset: readonly Drill[], extra = inExtra) { setInExtra(extra); setDrills(subset); setAttempts(subset.map(() => ({}))); setFinished(false); reset(); }
  const correctCount = attempts.filter(item => item.result?.status === "correct").length;
  const statusOf = (item: Attempt) => item.result?.status ?? (item.skipped ? "skipped" : "unanswered");

  if (finished) return <AppCard as="section" className={styles.results} aria-labelledby="grammar-results-title">
    <h2 id="grammar-results-title" ref={resultsRef} tabIndex={-1}>{t.summary}: {t.score(correctCount, drills.length)}</h2>
    <p className={styles.hint}>{t.sessionNote}</p>
    <ol className={styles.resultList}>{drills.map((item, index) => {
      const status = statusOf(attempts[index]);
      return <li key={item.item.id} data-status={status}>
        {status === "correct" ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
        <span><strong>{s.question(index + 1)} · {t.modes[item.mode]}</strong> — {t.statuses[status]}</span>
      </li>;
    })}</ol>
    <LessonActionBar label={s.actions} className={styles.actions}>
      <button type="button" className={styles.secondary} onClick={onRule}>{t.backToRule}</button>
      {correctCount < drills.length
        ? <button type="button" className={styles.primary} data-action="primary" onClick={() => retry(drills.filter((_, index) => attempts[index].result?.status !== "correct"))}><RotateCcw size={17} aria-hidden="true" />{t.retryMissed}</button>
        : <button type="button" className={styles.primary} data-action="primary" onClick={() => retry(inExtra ? extras : initialDrills)}><RotateCcw size={17} aria-hidden="true" />{t.restart}</button>}
      {!inExtra && extras.length > 0 && <button type="button" className={styles.secondary} onClick={() => retry(extras, true)}>{t.moreDrills(extras.length)}</button>}
    </LessonActionBar>
    <PathNext section="grammar" id={point.id} />
  </AppCard>;

  const locked = Boolean(attempt.result);
  return <>
    <StepNavigator count={drills.length} current={current} answered={attempts.map(done)} onSelect={go} />
    <AppCard as="section" className={styles.task} aria-labelledby={`grammar-task-${drill.item.id}`}>
      <h2 className={styles.kind} id={`grammar-task-${drill.item.id}`} tabIndex={-1} ref={focusRef as React.RefObject<HTMLHeadingElement | null>}>{t.modes[drill.mode]}</h2>
      <p className={styles.hint}>{t.instructions[drill.mode]}</p>
      <DrillInput drill={drill} answer={attempt.answer} locked={locked} invalid={emptyWarning} onAnswer={answer => update(value => ({ ...value, answer }))} />
      {emptyWarning && <p className={styles.error} role="alert" id="grammar-empty">{t.empty}</p>}
      {attempt.result && <Feedback drill={drill} result={attempt.result} answer={attempt.answer} locale={locale} headingRef={feedbackRef} />}
    </AppCard>
    <LessonActionBar label={s.actions} className={styles.actions}>
      <button type="button" className={styles.secondary} disabled={first} onClick={() => go(current - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>
      {locked ? <>
        {attempt.result?.status === "incorrect" && <button type="button" className={styles.secondary} onClick={() => update(() => ({}))}><RotateCcw size={17} aria-hidden="true" />{t.tryAgain}</button>}
        <button type="button" className={styles.primary} data-action="primary" onClick={advance}>{last ? t.finish : t.next}{!last && <ArrowRight size={17} aria-hidden="true" />}</button>
      </> : <>
        <button type="button" className={styles.secondary} onClick={() => { update(value => ({ ...value, skipped: true })); advance(); }}>{t.skip}</button>
        <button type="button" className={styles.primary} data-action="primary" onClick={check}><Check size={17} aria-hidden="true" />{t.check}</button>
      </>}
    </LessonActionBar>
  </>;
}

function DrillInput({ drill, answer, locked, invalid, onAnswer }: { drill: Drill; answer?: DrillAnswer; locked: boolean; invalid: boolean; onAnswer: (answer: DrillAnswer | undefined) => void }) {
  const { locale } = useLocale();
  const t = grammarCopy[locale];
  const body = drill.item.body;
  const hint = body.kind === "gap" ? gapHint(body.prompt) : null;
  const hintText = hint ? `${t.hintLabel}: ${hint[learningContentLocale(locale)]}` : null;
  const describedBy = [invalid ? "grammar-empty" : null, hintText ? "grammar-gap-hint" : null].filter(Boolean).join(" ") || undefined;

  if (body.kind === "choice") {
    const chosen = answer?.kind === "index" ? answer.value : null;
    const sentence = drill.mode === "error" ? body.options.join(" ") : body.prompt;
    return <div className={styles.choice}>
      <p className={styles.prompt} lang="en">{turns(sentence)}</p>
      <fieldset className={styles.options} aria-describedby={describedBy} disabled={locked}>
        <legend className={styles.label}>{t.options}</legend>
        {body.options.map((option, index) => <label key={option} data-chosen={chosen === index ? "" : undefined}>
          <input type="radio" name={`grammar-${drill.item.id}`} checked={chosen === index} onChange={() => onAnswer({ kind: "index", value: index })} />
          <span lang="en">{option}</span>
        </label>)}
      </fieldset>
    </div>;
  }

  if (body.kind === "gap") {
    const text = answer?.kind === "text" ? answer.value : "";
    return <div className={styles.choice}>
      <p className={styles.prompt} lang="en">{turns(body.prompt)}</p>
      {hintText && <p className={styles.hint} id="grammar-gap-hint">{hintText}</p>}
      <label className={styles.field}><span className={styles.label}>{t.answer}</span>
        <input type="text" lang="en" value={text} readOnly={locked} spellCheck={false} autoCapitalize="none" autoComplete="off" autoCorrect="off"
          aria-invalid={invalid || undefined} aria-describedby={describedBy}
          onChange={event => onAnswer({ kind: "text", value: event.target.value })}
          onKeyDown={event => { if (event.key === "Enter") event.currentTarget.closest("section")?.parentElement?.querySelector<HTMLButtonElement>("[data-action=primary]")?.click(); }} />
      </label>
    </div>;
  }

  if (body.kind !== "order") return null;
  const tiles = answer?.kind === "tiles" ? answer.value : [];
  const used = new Set(tiles);
  const set = (next: number[]) => onAnswer(next.length ? { kind: "tiles", value: next } : undefined);
  return <div className={styles.order}>
    <div className={styles.built} role="group" aria-label={t.built} aria-describedby={describedBy}>
      <p className={styles.label}>{t.built}</p>
      {tiles.length ? <div className={styles.tileRow} lang="en">{tiles.map((index, position) => <button key={`${index}-${position}`} type="button" className={styles.tile} data-built=""
        disabled={locked} aria-label={t.removeWord(body.tokens[index])} onClick={() => set(tiles.filter((_, at) => at !== position))}>{body.tokens[index]}</button>)}</div>
        : <p className={styles.placeholder}>{t.builtEmpty}</p>}
    </div>
    {!locked && <><div role="group" aria-label={t.tiles}>
      <p className={styles.label}>{t.tiles}</p>
      <div className={styles.tileRow} lang="en">{body.tokens.map((word, index) => <button key={index} type="button" className={styles.tile} disabled={used.has(index)}
        aria-label={t.addWord(word)} onClick={() => set([...tiles, index])}>{word}</button>)}</div>
    </div>
    <div className={styles.tools}>
      <button type="button" className={styles.secondary} disabled={!tiles.length} onClick={() => set(tiles.slice(0, -1))}><Delete size={17} aria-hidden="true" />{t.undo}</button>
      <button type="button" className={styles.secondary} disabled={!tiles.length} onClick={() => set([])}>{t.clear}</button>
    </div></>}
  </div>;
}

function Feedback({ drill, result, answer, locale, headingRef }: {
  drill: Drill; result: Exclude<DrillResult, { status: "empty" }>; answer?: DrillAnswer; locale: Locale; headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const t = grammarCopy[locale];
  const body = drill.item.body;
  const right = result.status === "correct";
  // $option-feedback: a wrong pick says why it is wrong. Error-spotting parts other than the wrong one are already correct.
  const content = learningContentLocale(locale);
  const stored = right || answer?.kind !== "index" || body.kind !== "choice" || drill.mode === "error" ? undefined
    : optionFeedback({ answer: body.answer, optionNotes: body.optionNotes }, answer.value).note;
  const wrongNote = right || answer?.kind !== "index" || body.kind !== "choice" ? undefined
    : drill.mode === "error" ? optionFeedbackCopy[locale].partIsFine : stored?.[content];
  const given = !answer ? "" : answer.kind === "text" ? answer.value
    : answer.kind === "index" && body.kind === "choice" ? body.options[answer.value]
      : answer.kind === "tiles" && body.kind === "order" ? answer.value.map(index => body.tokens[index]).join(" ") : "";
  return <section className={styles.feedback} data-result={result.status} aria-labelledby="grammar-feedback-title">
    <h2 id="grammar-feedback-title" ref={headingRef} tabIndex={-1}>{right ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}{right ? t.correct : t.incorrect}</h2>
    <dl>
      <div><dt>{t.yourAnswer}</dt><dd lang="en">{given}</dd></div>
      {(!right || drill.mode === "error") && <div><dt>{drill.mode === "error" ? t.corrected : t.expected}</dt><dd lang="en">{result.expected}</dd></div>}
      {wrongNote && <div><dt>{optionFeedbackCopy[locale].whyWrong}</dt><dd><Emphasis text={wrongNote} english={learningContentLocale(locale) === "vi"} terms={learningContentLocale(locale) === "vi" ? viGrammarTerms : undefined} />{stored?.by === "ai" && ` (${optionFeedbackCopy[locale].aiWritten})`}</dd></div>}
      <div><dt>{wrongNote ? optionFeedbackCopy[locale].whyRight : t.why}</dt><dd><Emphasis text={drill.item.explanation[learningContentLocale(locale)]} english={learningContentLocale(locale) === "vi"} terms={learningContentLocale(locale) === "vi" ? viGrammarTerms : undefined} /></dd></div>
    </dl>
  </section>;
}
