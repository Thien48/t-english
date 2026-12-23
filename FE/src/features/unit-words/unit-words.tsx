"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookmarkCheck, BookmarkPlus, Check, Layers, ListChecks, RotateCcw, RotateCw, Volume2, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { useLessonParam } from "@/components/use-lesson-param";
import { useGuest } from "@/features/guest/guest-context";
import { saveWordNote, WordApiError } from "@/features/vocabulary/word-notes-api";
import { createQuiz, normalizeMeaning, type QuizQuestion } from "@/features/vocabulary/word-quiz";
import { MeaningOptionNote } from "@/features/vocabulary/components/word-quiz";
import { speak } from "@/features/word-sets/speak";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { unitWordsCopy } from "@/i18n/unit-words";
import { loadUnitSets, meaningIn, noteFor, titleIn, wordPaths, type UnitSet, type UnitSets, type UnitWord, type WordPath } from "./data";
import styles from "./unit-words.module.css";

const QUIZ_SIZE = 10;
type Loaded = Partial<Record<WordPath, UnitSets | "failed">>;
const trackKey = /^(toeic|ielts)-\d+$/;

/**
 * VOCAB-009: word sets for path units 1–28. VOCAB-010 adds the TOEIC and IELTS tracks (units 29–38, B1–B2).
 * `?unit=<n>` or `?unit=toeic-29` opens a set directly (links from COURSE-001 units).
 */
/** `initialPath`: the IELTS words entry in the Vocabulary menu opens the IELTS track directly (VOCAB-022). */
export function UnitWords({ initialPath = "units" }: { initialPath?: WordPath } = {}) {
  const { locale } = useLocale();
  const t = unitWordsCopy[locale];
  const content = learningContentLocale(locale);
  const [path, setPath] = useState<WordPath>(initialPath);
  const [loaded, setLoaded] = useState<Loaded>({});
  const [level, setLevel] = useState<"all" | "A1" | "A2">("all");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [returnedFrom, setReturnedFrom] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const current = loaded[path];
  const wanted = useRef(new Set<WordPath>());
  useEffect(() => {
    if (wanted.current.has(path)) return;
    wanted.current.add(path);
    let live = true;
    loadUnitSets(path).then(data => { if (live) setLoaded(value => ({ ...value, [path]: data })); }, () => { if (live) setLoaded(value => ({ ...value, [path]: "failed" })); });
    return () => { live = false; };
  }, [path]);
  const units = current && current !== "failed" ? current.units : [];
  const open = openKey ? units.find(unit => unit.key === openKey) ?? null : null;
  useLessonParam(id => {
    if (trackKey.test(id)) { setPath(id.split("-")[0] as WordPath); setOpenKey(id); return true; }
    const found = units.find(unit => unit.key === id);
    if (found) setOpenKey(found.key);
    return Boolean(found);
  }, "unit", Boolean(current) && current !== "failed");
  useEffect(() => {
    if (open || returnedFrom === null) return;
    (document.getElementById(`unit-words-open-${returnedFrom}`) ?? heading.current)?.focus();
  }, [open, returnedFrom]);
  if (open) return <UnitSession key={open.key} set={open} onExit={() => { setReturnedFrom(open.key); setOpenKey(null); }} />;

  const shown = units.filter(unit => path !== "units" || level === "all" || unit.cefr === level);
  const summary = current && current !== "failed" ? current.summary : null;
  return <section className={styles.panel} aria-labelledby="unit-words-title" lang={locale}>
    <header className={styles.heading}>
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 id="unit-words-title" ref={heading} tabIndex={-1}>{t.title}</h1>
      <p>{t.description}</p>
    </header>
    <fieldset className={styles.filters}><legend>{t.path}</legend>
      {wordPaths.map(value => <label key={value}><input type="radio" name="unit-words-path" checked={path === value} onChange={() => { setPath(value); setReturnedFrom(null); }} />{t.paths[value]}</label>)}
    </fieldset>
    {!current && <p role="status" className={styles.muted}>{t.loading}</p>}
    {current === "failed" && <p role="alert" className={styles.muted}>{t.loadFailed}</p>}
    {summary && current !== "failed" && <>
      {path === "units" && <fieldset className={styles.filters}><legend>{t.level}</legend>
        {(["all", "A1", "A2"] as const).map(value => <label key={value}><input type="radio" name="unit-words-level" checked={level === value} onChange={() => setLevel(value)} />{value === "all" ? t.all : value}</label>)}
      </fieldset>}
      <p className={styles.muted} aria-live="polite">{path === "units" ? t.summary(summary.units, summary.words, summary.byLevel.A1, summary.byLevel.A2) : t.trackSummary(summary.units, summary.words, summary.byLevel.B1 ?? 0, summary.byLevel.B2 ?? 0)}</p>
      <ol className={styles.cards}>{shown.map(unit => <li key={unit.key}>
        <AppCard className={styles.card}>
          <p className={styles.cardMeta}><Layers size={18} aria-hidden="true" /><span>{t.unit(unit.unit)}</span><span className={styles.level}>{unit.cefr}</span></p>
          <h2>{titleIn(unit.title, content)}</h2>
          <p lang="en" className={styles.muted}>{unit.words.slice(0, 5).map(word => word.word).join(" · ")}</p>
          <p className={styles.muted}>{t.words(unit.words.length)}</p>
          <button data-card-link type="button" id={`unit-words-open-${unit.key}`} className={styles.primary} aria-label={`${t.open}: ${t.unit(unit.unit)} – ${titleIn(unit.title, content)}`} onClick={() => setOpenKey(unit.key)}>{t.open}<ArrowRight size={17} aria-hidden="true" /></button>
        </AppCard>
      </li>)}</ol>
    </>}
    <p className={styles.attribution}>{path === "toeic" ? t.attributionToeic : t.attribution} <a href="https://www.newgeneralservicelist.com/" target="_blank" rel="noopener noreferrer">{path === "toeic" ? "TSL" : "NGSL"}</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></p>
  </section>;
}

function UnitSession({ set, onExit }: { set: UnitSet; onExit: () => void }) {
  const { locale } = useLocale();
  const t = unitWordsCopy[locale];
  const content = learningContentLocale(locale);
  const [mode, setMode] = useState<"cards" | "quiz">("cards");
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  return <section className={styles.session} aria-labelledby="unit-words-unit-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.back}</span></button></LessonBackBar>
    <header className={styles.sessionHeading}>
      <p className="eyebrow">{t.eyebrow} · {t.unit(set.unit)} · {set.cefr}</p>
      <h1 id="unit-words-unit-title" ref={title} tabIndex={-1}>{titleIn(set.title, content)}</h1>
    </header>
    <div className={styles.tabs} role="group" aria-label={t.title}>
      <button type="button" aria-pressed={mode === "cards"} onClick={() => setMode("cards")}><Layers size={17} aria-hidden="true" />{t.cards}</button>
      <button type="button" aria-pressed={mode === "quiz"} onClick={() => setMode("quiz")}><ListChecks size={17} aria-hidden="true" />{t.quiz}</button>
    </div>
    {mode === "cards" ? <Cards words={set.words} path={set.path} /> : <Quiz words={set.words} onCards={() => setMode("cards")} />}
  </section>;
}

type SaveState = "idle" | "saving" | "saved" | "failed" | "expired";

function Cards({ words, path }: { words: UnitWord[]; path: WordPath }) {
  const { locale } = useLocale();
  const t = unitWordsCopy[locale];
  const s = lessonStepsCopy[locale];
  const guest = useGuest();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const [saves, setSaves] = useState<Record<string, SaveState>>({});
  const word = words[index];
  const save = saves[word.word] ?? "idle";
  const go = (next: number) => { setIndex(Math.max(0, Math.min(words.length - 1, next))); setShown(false); };
  async function saveWord() {
    if (save === "saving" || save === "saved") return;
    setSaves(value => ({ ...value, [word.word]: "saving" }));
    try { await saveWordNote(noteFor(word, path)); setSaves(value => ({ ...value, [word.word]: "saved" })); }
    catch (error) { setSaves(value => ({ ...value, [word.word]: error instanceof WordApiError && error.status === 401 ? "expired" : "failed" })); }
  }
  return <>
    <p className={styles.progress} aria-live="polite">{t.card(index + 1, words.length)}</p>
    <AppCard as="section" className={styles.flash} aria-labelledby="unit-word-term" data-unit-word={word.word}>
      {/* UI-016: keyed by word, so the next card starts on its front without turning (and without showing its back). */}
      <FlipCard key={word.word} word={word} shown={shown} onFlip={() => setShown(value => !value)} />
      <div className={styles.saveRow}>
        {guest ? <p className={styles.muted}>{t.guestSave} <Link href="/login" prefetch={false}>{t.signIn}</Link></p>
          : <>
            <button type="button" className={styles.secondary} disabled={save === "saving" || save === "saved"} onClick={saveWord}>
              {save === "saved" ? <BookmarkCheck size={17} aria-hidden="true" /> : <BookmarkPlus size={17} aria-hidden="true" />}
              {save === "saving" ? t.saving : save === "saved" ? t.saved : t.save}
            </button>
            {(save === "failed" || save === "expired") && <p role="alert" className={styles.error}>{save === "failed" ? t.saveFailed : t.expired}</p>}
          </>}
      </div>
    </AppCard>
    <LessonActionBar label={s.actions} className={styles.actions}>
      <button type="button" className={styles.secondary} disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.previous}</span></button>
      <button type="button" className={styles.primary} data-action="primary" disabled={index === words.length - 1} onClick={() => go(index + 1)}>{t.next}<ArrowRight size={17} aria-hidden="true" /></button>
    </LessonActionBar>
  </>;
}

/**
 * UI-016: a two-sided flashcard. Each face has one flip button stretched over the face, so a tap anywhere on the card
 * turns it while the audio button stays its own control. The hidden face is inert and aria-hidden; once the turn ends
 * it is also visibility: hidden (CSS), so only the visible face is read, tabbed to or matched.
 */
function FlipCard({ word, shown, onFlip }: { word: UnitWord; shown: boolean; onFlip: () => void }) {
  const { locale } = useLocale();
  const t = unitWordsCopy[locale];
  const meaningLocale = locale === "ja" ? "en" : locale;
  const front = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const turned = useRef(false);
  // Focus follows the learner to the face they turned to; a new card (remount) keeps focus where it was.
  useEffect(() => {
    if (!turned.current) return;
    turned.current = false;
    (shown ? back : front).current?.focus();
  }, [shown]);
  const flip = () => { turned.current = true; onFlip(); };
  return <div className={styles.flipCard} data-flipped={shown ? "" : undefined}>
    <div className={styles.faces}>
      <div className={`${styles.face} ${styles.frontFace}`} data-face="front" inert={shown} aria-hidden={shown || undefined}>
        <div className={styles.termRow}>
          <h2 id="unit-word-term" lang="en">{word.word}</h2>
          <button type="button" className={`${styles.icon} ${styles.raised}`} aria-label={`${t.listen}: ${word.word}`} onClick={() => speak(word.word)}><Volume2 size={20} aria-hidden="true" /></button>
        </div>
        <p className={styles.meta}><span lang="en-GB" className={styles.ipa}>/{word.ipa}/</span><span>{t.partOfSpeech}: <span lang="en">{word.pos}</span></span><span className={styles.level}>{word.level}</span></p>
        <button type="button" ref={front} className={styles.flip} onClick={flip}><RotateCw size={17} aria-hidden="true" />{t.show}</button>
      </div>
      <div className={`${styles.face} ${styles.backFace}`} data-face="back" inert={!shown} aria-hidden={!shown || undefined}>
        <p className={styles.backWord} lang="en">{word.word}</p>
        <dl className={styles.meaning}>
          <div><dt>{t.meaning}</dt><dd lang={meaningLocale}>{meaningIn(word, meaningLocale)}</dd></div>
          {locale !== "en" && locale !== "ja" && <div><dt>{t.definition}</dt><dd lang="en">{word.en}</dd></div>}
        </dl>
        {word.collocation && <p className={styles.example}><span className={styles.label}>{t.collocation}</span><span lang="en">{word.collocation}</span></p>}
        <p className={styles.example}><span className={styles.label}>{t.example}</span><span lang="en">{word.example}</span></p>
        <button type="button" ref={back} className={styles.flip} onClick={flip}><RotateCcw size={17} aria-hidden="true" />{t.hide}</button>
      </div>
    </div>
  </div>;
}

function Quiz({ words, onCards }: { words: UnitWord[]; onCards: () => void }) {
  const { locale } = useLocale();
  const t = unitWordsCopy[locale];
  const s = lessonStepsCopy[locale];
  const meaningLocale = locale === "ja" ? "en" : locale;
  const pool = useMemo(() => words.map(word => ({ id: word.word, term: word.word, ipa: word.ipa, meaning: meaningIn(word, meaningLocale) })), [words, meaningLocale]);
  const [round, setRound] = useState(0);
  const questions = useMemo<QuizQuestion[]>(() => round ? createQuiz(pool, Math.min(QUIZ_SIZE, pool.length), "choice") : [], [pool, round]);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const focus = useRef<HTMLHeadingElement>(null);
  useEffect(() => { focus.current?.focus(); }, [round, index, checked, done]);
  const start = () => { setRound(value => value + 1); setIndex(0); setChoice(null); setChecked(false); setCorrect(0); setDone(false); };

  if (!round) return <AppCard as="section" className={styles.flash} aria-labelledby="unit-quiz-title">
    <h2 id="unit-quiz-title">{t.quizTitle}</h2>
    <p className={styles.muted}>{t.quizIntro(Math.min(QUIZ_SIZE, pool.length))}</p>
    <LessonActionBar label={s.actions} className={styles.actions}><button type="button" className={styles.primary} data-action="primary" onClick={start}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button></LessonActionBar>
  </AppCard>;
  if (!questions.length) return <p role="status" className={styles.muted}>{t.tooFew}</p>;
  if (done) return <AppCard as="section" className={styles.flash} aria-labelledby="unit-quiz-result">
    <h2 id="unit-quiz-result" ref={focus} tabIndex={-1}>{t.score(correct, questions.length)}</h2>
    <LessonActionBar label={s.actions} className={styles.actions}>
      <button type="button" className={styles.secondary} onClick={onCards}>{t.backToCards}</button>
      <button type="button" className={styles.primary} data-action="primary" onClick={start}><RotateCcw size={17} aria-hidden="true" />{t.again}</button>
    </LessonActionBar>
  </AppCard>;

  const question = questions[index];
  const right = choice !== null && normalizeMeaning(choice) === normalizeMeaning(question.meaning);
  const last = index === questions.length - 1;
  function check() { if (choice === null) return; setChecked(true); if (right) setCorrect(value => value + 1); }
  function next() { if (last) { setDone(true); return; } setIndex(value => value + 1); setChoice(null); setChecked(false); }
  return <>
    <p className={styles.progress} aria-live="polite">{t.question(index + 1, questions.length)}</p>
    <AppCard as="section" className={styles.flash} aria-labelledby="unit-quiz-question">
      <h2 id="unit-quiz-question" ref={checked ? undefined : focus} tabIndex={-1}>{t.whatMeans(question.term)}</h2>
      <p className={styles.meta}><span lang="en-GB" className={styles.ipa}>/{question.ipa}/</span></p>
      <fieldset className={styles.options} disabled={checked}>
        <legend className={styles.label}>{t.meaning}</legend>
        {question.options.map(option => <label key={option} data-chosen={choice === option ? "" : undefined}>
          <input type="radio" name={`unit-quiz-${index}`} checked={choice === option} onChange={() => setChoice(option)} /><span>{option}</span>
        </label>)}
      </fieldset>
      {checked && <section className={styles.feedback} data-result={right ? "correct" : "incorrect"} aria-labelledby="unit-quiz-feedback">
        <h3 id="unit-quiz-feedback" ref={focus} tabIndex={-1}>{right ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}{right ? t.correct : t.incorrect}</h3>
        {!right && <p>{t.answerWas}: <strong>{question.meaning}</strong></p>}
        {!right && choice !== null && <MeaningOptionNote question={question} chosen={choice} />}
      </section>}
    </AppCard>
    <LessonActionBar label={s.actions} className={styles.actions}>
      {checked ? <button type="button" className={styles.primary} data-action="primary" onClick={next}>{last ? t.finish : t.next}{!last && <ArrowRight size={17} aria-hidden="true" />}</button>
        : <button type="button" className={styles.primary} data-action="primary" disabled={choice === null} onClick={check}><Check size={17} aria-hidden="true" />{t.check}</button>}
    </LessonActionBar>
  </>;
}
