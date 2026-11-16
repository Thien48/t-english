"use client";

import { LessonBackBar } from "@/components/lesson-back-bar";

import { AppCard } from "@/components/app-card";
import { AppSelect } from "@/components/app-select";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Headphones, Play, RotateCcw, Square, Volume2, Check, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { listeningCopy } from "@/i18n/listening";
import { listeningLessons, type ListeningLesson } from "../catalog";
import { DictationDialog } from "./dictation-dialog";
import { ShadowingDialog } from "./shadowing-dialog";
import { shadowingCopy } from "@/i18n/shadowing";
import { gapFillCopy } from "@/i18n/gap-fill";
import { dictationCopy } from "@/i18n/dictation";
import { dictationSentences } from "../dictation";
import { VocabularyPreview } from "./vocabulary-preview";
import { TimedTranscript } from "./timed-transcript";
import { InlineGapFill } from "./inline-gap-fill";
import { gapFillExercises } from "../gap-fill";
import { useListeningAudio, audioTime } from "../use-listening-audio";
import { listeningAudioCopy } from "@/i18n/listening-audio";
import { useCompactLayout } from "@/components/use-compact-layout";
import { listeningLayoutCopy } from "@/i18n/listening-layout";
import { toeicListeningSets, type ToeicListeningSet } from "../toeic-listening";
import { ToeicListeningSession } from "./toeic-listening-session";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import styles from "./listening-practice.module.css";

export function ListeningPractice() {
  const { locale } = useLocale();
  const t = listeningCopy[locale];
  const x = listeningToeicCopy[locale];
  const [level, setLevel] = useState<"all" | "A2" | "B1" | "B2">("all");
  const [collection, setCollection] = useState<"fables" | "toeic">("fables");
  const [toeicSet, setToeicSet] = useState<ToeicListeningSet | null>(null);
  const levels = collection === "toeic" ? [...new Set(toeicListeningSets.map(item => item.level))].toSorted() : (["A2", "B1"] as const);
  const [lesson, setLesson] = useState<ListeningLesson | null>(null);
  const [startAtGap, setStartAtGap] = useState(false);
  const [dictation, setDictation] = useState<ListeningLesson | null>(null);
  const [shadowing, setShadowing] = useState<ListeningLesson | null>(null);
  const [preparation, setPreparation] = useState<{ lesson: ListeningLesson; mode: "lesson" | "gap" | "dictation" | "shadowing" } | null>(null);
  const returnButton = useRef<string | null>(null);
  const [returned, setReturned] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (returned && !lesson && !preparation && !dictation && !shadowing && !toeicSet) {
    const target = returnButton.current ? document.getElementById(returnButton.current) : heading.current;
    target?.focus();
  } }, [returned, lesson, preparation, dictation, shadowing, toeicSet]);
  function prepare(item: ListeningLesson, mode: "lesson" | "gap" | "dictation" | "shadowing") {
    returnButton.current = mode === "dictation" ? `listening-dictation-${item.id}` : mode === "shadowing" ? `listening-shadowing-${item.id}` : null;
    setReturned(false); setPreparation({ lesson: item, mode });
  }
  if (preparation) return <VocabularyPreview lesson={preparation.lesson} onBack={() => { setPreparation(null); setReturned(true); }} onContinue={() => {
    if (preparation.mode === "dictation") setDictation(preparation.lesson);
    else if (preparation.mode === "shadowing") setShadowing(preparation.lesson);
    else { setStartAtGap(preparation.mode === "gap"); setLesson(preparation.lesson); }
    setPreparation(null);
  }} />;
  if (toeicSet) return <ToeicListeningSession key={toeicSet.id} set={toeicSet} onExit={() => { setToeicSet(null); setReturned(true); }} />;
  if (lesson) return <ListeningSession key={lesson.id} lesson={lesson} initialGap={startAtGap} onExit={() => { setLesson(null); setReturned(true); }} />;
  return <section className={styles.panel} aria-labelledby="listening-title" lang={locale}>
    <header className={styles.heading}><p className="eyebrow">{t.eyebrow}</p><h1 id="listening-title" ref={heading} tabIndex={-1}>{t.title}</h1><p>{t.description}</p></header>
    <details className={styles.notice}><summary>ⓘ {t.eyebrow}</summary><p>{t.notice}</p></details><p className={styles.hint}>{listeningAudioCopy[locale].level}</p>
    <div className={styles.stickyFilters}>
      <fieldset className={styles.filters}><legend>{x.collection}</legend>{(["fables", "toeic"] as const).map(value => <label key={value}><input type="radio" name="listening-collection" checked={value === collection} onChange={() => { setCollection(value); setLevel("all"); }} />{x[value]}</label>)}</fieldset>
      <fieldset className={styles.filters}><legend>{t.level}</legend>{(["all", ...levels] as const).map(value => <label key={value}><input type="radio" name="listening-level" checked={value === level} onChange={() => setLevel(value)} />{value === "all" ? t.all : value}</label>)}</fieldset>
    </div>
    {collection === "toeic" ? <>
      <section className={styles.toeicIntro} aria-labelledby="listening-toeic-title"><h2 id="listening-toeic-title">{x.title}</h2><p>{x.notice}</p><p>{x.voice}</p></section>
      <div className={styles.cards}>{toeicListeningSets.filter(item => level === "all" || item.level === level).map(item => <AppCard className={styles.card} key={item.id}>
        <div className={styles.cardTop}><Headphones size={25} aria-hidden="true" /><span>{item.level}</span></div>
        <p className={styles.partTag}>{x[`part${item.part}`]}</p>
        <h2 lang="en">{item.title}</h2><p>{item.part === 2 ? item.items.length : item.questions.length} {t.questions}</p>
        <div className={styles.cardActions}><button className={styles.primary} type="button" id={`listening-toeic-${item.id}`} aria-label={`${t.start}: ${item.title}`} onClick={() => { returnButton.current = `listening-toeic-${item.id}`; setReturned(false); setToeicSet(item); }}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button></div>
      </AppCard>)}</div>
    </> : <>
    <div className={styles.cards}>{listeningLessons.filter(item => level === "all" || item.level === level).toSorted((a, b) => a.level.localeCompare(b.level)).map(item => <AppCard className={styles.card} key={item.id}>
      <div className={styles.cardTop}><Headphones size={25} aria-hidden="true" /><span>{item.level}</span></div>
      <h2 lang="en">{item.title}</h2><p>{item.questions.length + gapFillExercises[item.id].length} {t.questions} · {audioTime(item.audio.duration)}</p>
      <div className={styles.cardActions}><button className={styles.primary} type="button" onClick={() => prepare(item, "lesson")} aria-label={`${t.start}: ${item.title}`}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button>
      {dictationSentences[item.id]?.length > 0 && <button className={styles.dictation} type="button" aria-label={`${dictationCopy[locale].open}: ${item.title}`} id={`listening-dictation-${item.id}`} onClick={() => prepare(item, "dictation")}>{dictationCopy[locale].open}</button>}
      {dictationSentences[item.id]?.length > 0 && <button type="button" aria-label={`${shadowingCopy[locale].open}: ${item.title}`} id={`listening-shadowing-${item.id}`} onClick={() => prepare(item, "shadowing")}>{shadowingCopy[locale].open}</button>}
      <button type="button" aria-label={`${gapFillCopy[locale].open}: ${item.title}`} onClick={() => prepare(item, "gap")}>{gapFillCopy[locale].open}</button></div>
    </AppCard>)}</div>
    <p className={styles.hint}>{listeningAudioCopy[locale].note}</p></>}
    {shadowing && <ShadowingDialog lesson={shadowing} onClose={() => { setShadowing(null); setReturned(true); }} />}
    {dictation && <DictationDialog lesson={dictation} onClose={() => { setDictation(null); setReturned(true); }} />}
  </section>;
}

function ListeningSession({ lesson, onExit, initialGap }: { lesson: ListeningLesson; onExit: () => void; initialGap: boolean }) {
  const { locale } = useLocale();
  const contentLocale = learningContentLocale(locale);
  const t = listeningCopy[locale];
  const audioRef = useRef<HTMLAudioElement>(null);
  const speech = useListeningAudio(audioRef);
  const [speed, setSpeed] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const gapHeading = useRef<HTMLHeadingElement>(null);
  const compact = useCompactLayout(); const layout = listeningLayoutCopy[locale];
  const [tab, setTab] = useState<"listen" | "quiz" | "gap">(initialGap ? "gap" : "listen");
  const hide = (section: typeof tab) => compact && tab !== section;
  function openTab(section: typeof tab) { setTab(section); heading.current?.scrollIntoView({ block: "start" }); }
  useEffect(() => { (initialGap ? gapHeading.current : heading.current)?.focus(); }, [initialGap]);
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const busy = speech.state === "starting" || speech.state === "playing";
  const answered = lesson.questions.filter(question => answers[question.id] !== undefined).length;
  const correct = lesson.questions.filter(question => answers[question.id] === question.correctIndex).length;
  function retry() { speech.stop(); setAnswers({}); setSubmitted(false); heading.current?.focus(); }

  return <section className={styles.panel} aria-labelledby="listening-lesson-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" />{t.back}</button>
      {compact && <nav className={styles.tabs} aria-label={layout.sections}>{(["listen", "quiz", "gap"] as const).map(section => <button key={section} type="button" aria-pressed={tab === section} onClick={() => openTab(section)}>{layout[section]}</button>)}</nav>}</LessonBackBar>
    <header className={styles.heading}><p className="eyebrow">{t.eyebrow} · {lesson.level}</p><h1 id="listening-lesson-title" ref={heading} tabIndex={-1} lang="en">{lesson.title}</h1></header>
    <details className={styles.notice}><summary>ⓘ {t.eyebrow}</summary><p>{t.notice}</p></details>
    {!compact && <div className={styles.exerciseNav}><span>{gapFillCopy[locale].choiceTitle}: {lesson.questions.length} · {gapFillCopy[locale].inlineTitle}: {gapFillExercises[lesson.id].length}</span><button type="button" onClick={() => { gapHeading.current?.focus(); gapHeading.current?.scrollIntoView({ block: "start" }); }}>{gapFillCopy[locale].inlineTitle}</button></div>}
    <div className={styles.layout}>
      <div className={styles.listening} hidden={hide("listen")}>
        <section className={styles.player} aria-labelledby="listening-player-title" data-source-start={speech.position?.start} data-source-end={speech.position?.end}>
          <div className={styles.playerIcon}><Headphones size={30} aria-hidden="true" /></div>
          <h2 id="listening-player-title">{t.player}</h2>
          <audio ref={audioRef} src={lesson.audio.src} preload="metadata" />
          <label className={styles.timeline}>{listeningAudioCopy[locale].timeline}
            <input type="range" min={0} max={speech.duration || lesson.audio.duration} step={0.1} value={speech.currentTime} disabled={!speech.duration} onChange={event => speech.scrub(Number(event.target.value))} aria-valuetext={`${audioTime(speech.currentTime)} / ${audioTime(speech.duration || lesson.audio.duration)}`} />
          </label><p className={styles.time}>{audioTime(speech.currentTime)} / {audioTime(speech.duration || lesson.audio.duration)}</p>
          <p className={styles.hint}>{listeningAudioCopy[locale].reader} {lesson.audio.reader} · <a href={lesson.audio.source} target="_blank" rel="noreferrer">{listeningAudioCopy[locale].source}</a> · <a href={lesson.audio.rights} target="_blank" rel="noreferrer">{listeningAudioCopy[locale].rights}</a></p>
          <p className={styles.hint}>{listeningAudioCopy[locale].note}</p>
          <label className={styles.speed}>{t.speed}<AppSelect value={speed} disabled={busy} onValueChange={value => setSpeed(Number(value))}><option value={0.75}>{t.slow} · 0.75×</option><option value={1}>{t.normal} · 1×</option></AppSelect></label>
          <div className={styles.playerActions}>
            <button className={styles.primary} type="button" disabled={busy} onClick={() => speech.play(speech.state === "ended" ? 0 : speech.currentTime, lesson.audio.duration, speed)}>
              {busy ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{busy ? t[speech.state] : speech.state === "ended" ? t.replay : t.play}
            </button>
            {busy && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" />{t.stop}</button>}
          </div>
          <p className={speech.error ? styles.error : styles.status} role={speech.error ? "alert" : "status"}>{speech.error ? t[speech.error] : t[speech.state]}</p>
        </section>
        <section className={styles.transcript}>
          <p className={styles.hint}>{t.transcriptHint}</p>
          <details><summary>{t.transcript}</summary><TimedTranscript lesson={lesson} player={speech} speed={speed} /></details>
          <details><summary>{locale === "en" ? t.summary : t.translation}</summary><p lang={contentLocale}>{lesson.support[contentLocale]}</p></details>
        </section>
      </div>
      <form className={styles.questions} hidden={hide("quiz")} onSubmit={event => { event.preventDefault(); if (!submitted && answered === lesson.questions.length) { speech.stop(); setSubmitted(true); } }}>
        <h2>{t.quiz}</h2><p className={styles.hint} aria-live="polite">{t.answered}: {answered}/{lesson.questions.length}</p>
        {lesson.questions.map((question, index) => <fieldset className={styles.question} key={question.id} disabled={submitted}>
          <legend lang="en">{index + 1}. {question.prompt}</legend>
          {question.options.map((option, optionIndex) => <label key={option}><input type="radio" name={question.id} value={optionIndex} checked={answers[question.id] === optionIndex} onChange={() => setAnswers(current => ({ ...current, [question.id]: optionIndex }))} /><span lang="en">{option}</span></label>)}
        </fieldset>)}
        {!submitted && <><p className={styles.hint}>{t.answerAll}</p><button className={styles.primary} type="submit" disabled={answered !== lesson.questions.length}>{t.check}</button></>}
      </form>
    </div>
    <div hidden={hide("gap")}><InlineGapFill lesson={lesson} speech={speech} speed={speed} headingRef={gapHeading} /></div>
    {submitted && !hide("quiz") && <section className={styles.results} aria-labelledby="listening-result-title">
      <h2 id="listening-result-title" ref={result} tabIndex={-1}>{t.result}: {correct}/{lesson.questions.length}</h2><p className={styles.hint}>{t.review}</p>
      {lesson.questions.map((question, index) => <article className={styles.review} key={question.id}>
        <h3 lang="en">{index + 1}. {question.prompt}</h3><strong>{answers[question.id] === question.correctIndex ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{answers[question.id] === question.correctIndex ? t.correct : t.incorrect}</strong>
        <p>{t.yourAnswer}: <span lang="en">{question.options[answers[question.id]]}</span></p><p>{t.answer}: <span lang="en">{question.options[question.correctIndex]}</span></p><p>{question.explanation[contentLocale]}</p>
      </article>)}
      <button className={styles.primary} type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{t.retry}</button>
    </section>}
    {compact && tab !== "listen" && <div className={styles.dock} role="region" aria-label={layout.dock}>
      <button className={styles.primary} type="button" disabled={busy} onClick={() => speech.play(speech.state === "ended" ? 0 : speech.currentTime, lesson.audio.duration, speed)}>{busy ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{busy ? t[speech.state] : speech.state === "ended" ? t.replay : t.play}</button>
      {busy && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" />{t.stop}</button>}
      <span aria-live="off">{audioTime(speech.currentTime)} / {audioTime(speech.duration || lesson.audio.duration)}</span>
      {speech.error && <span role="alert">{t[speech.error]}</span>}
    </div>}
  </section>;
}
