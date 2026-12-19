"use client";

import { FinishedBadge } from "@/components/finished-badge";
import { OptionFeedbackText } from "@/components/option-feedback";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { useReportMisses } from "@/features/review/use-report-misses";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { PathBackLink } from "@/components/path-back-link";

import { AppCard } from "@/components/app-card";
import { AppSelect } from "@/components/app-select";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Headphones, Play, RotateCcw, Square, Volume2, Check, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale, type LearningContentLocale } from "@/i18n/messages";
import { listeningCopy } from "@/i18n/listening";
import type { ListeningLesson } from "../catalog";
import { lessonFromRow, localizedText, useLessonContent } from "@/features/lesson-content";
import { DictationDialog } from "./dictation-dialog";
import { ShadowingDialog } from "./shadowing-dialog";
import { shadowingCopy } from "@/i18n/shadowing";
import { gapFillCopy } from "@/i18n/gap-fill";
import { dictationCopy } from "@/i18n/dictation";
import { VocabularyPreview } from "./vocabulary-preview";
import { TimedTranscript } from "./timed-transcript";
import { InlineGapFill } from "./inline-gap-fill";
import { useListeningAudio, audioTime } from "../use-listening-audio";
import { listeningAudioCopy } from "@/i18n/listening-audio";
import { useCompactLayout } from "@/components/use-compact-layout";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useTabScroll } from "@/components/use-tab-scroll";
import { useLessonParam } from "@/components/use-lesson-param";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { listeningLayoutCopy } from "@/i18n/listening-layout";
import type { ToeicListeningSet } from "../toeic-listening";
import { ToeicListeningSession } from "./toeic-listening-session";
import { ExamListeningSession } from "./exam-listening-session";
import { IeltsListeningSession } from "./ielts-listening-session";
import { isIeltsSet, type IeltsListeningSet } from "../phase2-listening";
import { listeningPhase2Copy } from "@/i18n/listening-phase2";
import type { ExamListeningSet } from "../exam-listening-logic";
import { listeningExamCopy } from "@/i18n/listening-exam";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import styles from "./listening-practice.module.css";

export function ListeningPractice() {
  const { locale } = useLocale();
  const content = useLessonContent("listening");
  const rows = content.data ?? [];
  const listeningLessons = rows.filter(row => row.format === "recorded").map(row => lessonFromRow<ListeningLesson>(row));
  // LISTENING-009: A1–A2+ sets form the "Exam starter" collection; the B1/B2 TOEIC-style sets keep theirs.
  const examRows = rows.filter(row => row.format.startsWith("toeic-part") || row.format === "listening-dictation" || row.format === "ielts-section1-form" || row.format.startsWith("ielts-listening-")).map(row => lessonFromRow<ListeningAnySet>(row));
  // CONTENT-017: everyday conversations and talks keep their own collection, whatever their level.
  const everydaySets = rows.filter(row => row.format === "listening-everyday").map(row => lessonFromRow<ToeicListeningSet>(row)).filter(item => item.part !== 2);
  const isStarterLevel = (value: string) => value === "A1" || value === "A2" || value === "A2+";
  const toeicListeningSets = examRows.filter((item): item is ToeicListeningSet => !("kind" in item) && !isStarterLevel(item.level));
  // LISTENING-010: B1–B2 IELTS-style sets (plan labelling, matching, multiple answers, completion).
  const ieltsSets = examRows.filter((item): item is IeltsListeningSet => isIeltsSet(item));
  const starterSets = examRows.filter(item => isStarterLevel(item.level) && !isIeltsSet(item));
  const t = listeningCopy[locale];
  const x = listeningToeicCopy[locale]; const e = listeningExamCopy[locale]; const p2 = listeningPhase2Copy[locale];
  const [level, setLevel] = useState<string>("all");
  const [collection, setCollection] = useState<"fables" | "everyday" | "toeic" | "starter" | "ielts">("fables");
  const [toeicSet, setToeicSet] = useState<ListeningAnySet | null>(null);
  const levels: readonly string[] = collection === "toeic" ? [...new Set(toeicListeningSets.map(item => item.level))].toSorted() : collection === "starter" ? [...new Set(starterSets.map(item => item.level))].toSorted() : collection === "everyday" ? [...new Set(everydaySets.map(item => item.level))].toSorted() : collection === "ielts" ? [...new Set(ieltsSets.map(item => item.level))].toSorted() : ["A2", "B1"];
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
    // Returning from a secondary mode reopens its menu so focus lands on the button that started it.
    const menu = target?.closest("details"); if (menu) menu.open = true;
    target?.focus();
  } }, [returned, lesson, preparation, dictation, shadowing, toeicSet]);
  function prepare(item: ListeningLesson, mode: "lesson" | "gap" | "dictation" | "shadowing") {
    returnButton.current = mode === "dictation" ? `listening-dictation-${item.id}` : mode === "shadowing" ? `listening-shadowing-${item.id}` : null;
    setReturned(false); setPreparation({ lesson: item, mode });
  }
  useLessonParam(id => {
    const found = listeningLessons.find(item => item.id === id);
    if (found) { prepare(found, "lesson"); return true; }
    // TOEIC sets (linked from the TOEIC path) open in their own session.
    const toeic = [...toeicListeningSets, ...starterSets, ...ieltsSets, ...everydaySets].find(item => item.id === id);
    if (toeic) { setCollection(everydaySets.some(item => item.id === id) ? "everyday" : isIeltsSet(toeic) ? "ielts" : isStarterLevel(toeic.level) ? "starter" : "toeic"); setToeicSet(toeic); }
    return Boolean(toeic);
  }, "lesson", content.isSuccess);
  if (preparation) return <VocabularyPreview lesson={preparation.lesson} onBack={() => { setPreparation(null); setReturned(true); }} onContinue={() => {
    if (preparation.mode === "dictation") setDictation(preparation.lesson);
    else if (preparation.mode === "shadowing") setShadowing(preparation.lesson);
    else { setStartAtGap(preparation.mode === "gap"); setLesson(preparation.lesson); }
    setPreparation(null);
  }} />;
  if (toeicSet) {
    const exit = () => { setToeicSet(null); setReturned(true); };
    if (isIeltsSet(toeicSet)) return <IeltsListeningSession key={toeicSet.id} set={toeicSet} onExit={exit} />;
    return "kind" in toeicSet ? <ExamListeningSession key={toeicSet.id} set={toeicSet} onExit={exit} /> : <ToeicListeningSession key={toeicSet.id} set={toeicSet} onExit={exit} />;
  }
  if (lesson) return <ListeningSession key={lesson.id} lesson={lesson} initialGap={startAtGap} onExit={() => { setLesson(null); setReturned(true); }} />;
  return <section className={styles.panel} aria-labelledby="listening-title" lang={locale}>
    <header className={styles.heading}><h1 id="listening-title" ref={heading} tabIndex={-1}>{t.title}</h1><p>{t.description}</p></header>
    {content.isPending ? <p role="status" className={styles.hint}>{locale === "vi" ? "Đang tải bài nghe…" : locale === "es" ? "Cargando audios…" : "Loading listening lessons…"}</p> : content.isError ? <p role="alert" className={styles.hint}>{locale === "vi" ? "Không thể tải bài nghe. Hãy thử tải lại trang." : locale === "es" ? "No se pudieron cargar los audios. Recarga la página." : "Listening lessons could not be loaded. Please reload the page."}</p> : rows.length === 0 ? <p role="status" className={styles.hint}>{locale === "vi" ? "Chưa có bài nghe nào được xuất bản." : locale === "es" ? "Todavía no hay audios publicados." : "No listening lessons have been published yet."}</p> : null}
    <div className={styles.stickyFilters}>
      <fieldset className={styles.filters}><legend>{x.collection}</legend>{(["fables", "everyday", "toeic", "ielts", "starter"] as const).map(value => <label key={value}><input type="radio" name="listening-collection" checked={value === collection} onChange={() => { setCollection(value); setLevel("all"); }} />{value === "starter" ? e.starter : value === "ielts" ? p2.ielts : x[value]}</label>)}</fieldset>
      <fieldset className={styles.filters}><legend>{t.level}</legend>{(["all", ...levels] as const).map(value => <label key={value}><input type="radio" name="listening-level" checked={value === level} onChange={() => setLevel(value)} />{value === "all" ? t.all : value}</label>)}</fieldset>
    </div>
    {collection === "ielts" ? <>
      <section className={styles.toeicIntro} aria-labelledby="listening-ielts-title"><h2 id="listening-ielts-title">{p2.ieltsTitle}</h2><p>{p2.ieltsNotice}</p><p>{p2.accentLimit}</p></section>
      <div key={`${collection}:${level}`} className={styles.cards}>{content.isSuccess && ieltsSets.filter(item => level === "all" || item.level === level).map(item => <AppCard className={styles.card} key={item.id}>
        <div className={styles.cardTop}><Headphones size={25} aria-hidden="true" /><FinishedBadge section="listening" id={item.id} /><span>{item.level}</span></div>
        <p className={styles.partTag}>{p2.section} {item.section} · {ieltsTag(item, p2)}</p>
        <h2 lang="en">{item.title}</h2><p>{ieltsCount(item)} {t.questions}</p>
        <div className={styles.cardActions}><button className={styles.primary} type="button" id={`listening-toeic-${item.id}`} aria-label={`${t.start}: ${item.title}`} onClick={() => { returnButton.current = `listening-toeic-${item.id}`; setReturned(false); setToeicSet(item); }}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button></div>
      </AppCard>)}</div>
    </> : collection === "starter" ? <>
      <section className={styles.toeicIntro} aria-labelledby="listening-starter-title"><h2 id="listening-starter-title">{e.starterTitle}</h2><p>{e.starterNotice}</p><p>{x.voice}</p></section>
      <div key={`${collection}:${level}`} className={styles.cards}>{content.isSuccess && starterSets.filter(item => level === "all" || item.level === level).map(item => <AppCard className={styles.card} key={item.id}>
        <div className={styles.cardTop}><Headphones size={25} aria-hidden="true" /><FinishedBadge section="listening" id={item.id} /><span>{item.level}</span></div>
        <p className={styles.partTag}>{starterTag(item, e, x)}</p>
        <h2 lang="en">{item.title}</h2><p>{starterCount(item)} {t.questions}</p>
        <div className={styles.cardActions}><button className={styles.primary} type="button" id={`listening-toeic-${item.id}`} aria-label={`${t.start}: ${item.title}`} onClick={() => { returnButton.current = `listening-toeic-${item.id}`; setReturned(false); setToeicSet(item); }}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button></div>
      </AppCard>)}</div>
    </> : collection === "everyday" ? <>
      <section className={styles.toeicIntro} aria-labelledby="listening-everyday-title"><h2 id="listening-everyday-title">{x.everydayTitle}</h2><p>{x.everydayNotice}</p><p>{x.voice}</p></section>
      <div key={`${collection}:${level}`} className={styles.cards}>{content.isSuccess && everydaySets.filter(item => level === "all" || item.level === level).toSorted((a, b) => a.level.localeCompare(b.level)).map(item => <AppCard className={styles.card} key={item.id}>
        <div className={styles.cardTop}><Headphones size={25} aria-hidden="true" /><FinishedBadge section="listening" id={item.id} /><span>{item.level}</span></div>
        <p className={styles.partTag}>{x[item.part === 4 ? "talk" : "conversation"]}</p>
        <h2 lang="en">{item.title}</h2><p>{item.questions.length} {t.questions}</p>
        <div className={styles.cardActions}><button className={styles.primary} type="button" id={`listening-toeic-${item.id}`} aria-label={`${t.start}: ${item.title}`} onClick={() => { returnButton.current = `listening-toeic-${item.id}`; setReturned(false); setToeicSet(item); }}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button></div>
      </AppCard>)}</div>
    </> : collection === "toeic" ? <>
      <section className={styles.toeicIntro} aria-labelledby="listening-toeic-title"><h2 id="listening-toeic-title">{x.title}</h2><p>{x.notice}</p><p>{x.voice}</p></section>
      <div key={`${collection}:${level}`} className={styles.cards}>{content.isSuccess && toeicListeningSets.filter(item => level === "all" || item.level === level).map(item => <AppCard className={styles.card} key={item.id}>
        <div className={styles.cardTop}><Headphones size={25} aria-hidden="true" /><FinishedBadge section="listening" id={item.id} /><span>{item.level}</span></div>
        <p className={styles.partTag}>{x[`part${item.part}`]}{item.part !== 2 && item.graphic ? ` · ${p2.graphic}` : ""}</p>
        <h2 lang="en">{item.title}</h2><p>{item.part === 2 ? item.items.length : item.questions.length} {t.questions}</p>
        <div className={styles.cardActions}><button className={styles.primary} type="button" id={`listening-toeic-${item.id}`} aria-label={`${t.start}: ${item.title}`} onClick={() => { returnButton.current = `listening-toeic-${item.id}`; setReturned(false); setToeicSet(item); }}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button></div>
      </AppCard>)}</div>
    </> : <>
    <div key={`${collection}:${level}`} className={styles.cards}>{content.isSuccess && listeningLessons.filter(item => level === "all" || item.level === level).toSorted((a, b) => a.level.localeCompare(b.level)).map(item => <AppCard className={styles.card} key={item.id}>
      <div className={styles.cardTop}><Headphones size={25} aria-hidden="true" /><FinishedBadge section="listening" id={item.id} /><span>{item.level}</span></div>
      <h2 lang="en">{item.title}</h2><p>{item.questions.length + (item.gapExercises ?? []).length} {t.questions} · {audioTime(item.audio.duration)}</p>
      <div className={styles.cardActions}><button className={styles.primary} type="button" onClick={() => prepare(item, "lesson")} aria-label={`${t.start}: ${item.title}`}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button>
      </div>
      {/* One primary action; the other modes follow in the suggested order: gap fill → dictation → shadowing (UI-011). */}
      <details className={styles.moreModes}><summary>{t.moreModes}</summary><div className={styles.cardActions}>
      <button type="button" aria-label={`${gapFillCopy[locale].open}: ${item.title}`} onClick={() => prepare(item, "gap")}>{gapFillCopy[locale].open}</button>
      {(item.dictationSentences?.length ?? 0) > 0 && <button className={styles.dictation} type="button" aria-label={`${dictationCopy[locale].open}: ${item.title}`} id={`listening-dictation-${item.id}`} onClick={() => prepare(item, "dictation")}>{dictationCopy[locale].open}</button>}
      {(item.dictationSentences?.length ?? 0) > 0 && <button type="button" aria-label={`${shadowingCopy[locale].open}: ${item.title}`} id={`listening-shadowing-${item.id}`} onClick={() => prepare(item, "shadowing")}>{shadowingCopy[locale].open}</button>}</div></details>
    </AppCard>)}</div>
    <p className={styles.hint}>{listeningAudioCopy[locale].note}</p></>}
    {shadowing && <ShadowingDialog lesson={shadowing} onClose={() => { setShadowing(null); setReturned(true); }} />}
    {dictation && <DictationDialog lesson={dictation} onClose={() => { setDictation(null); setReturned(true); }} />}
  {/* Notes sit after the lessons so the first card is on the first screen (UI-011). */}<details className={styles.notice}><summary>ⓘ {t.eyebrow}</summary><p>{t.notice}</p></details><p className={styles.hint}>{listeningAudioCopy[locale].level}</p>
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
  const rememberScroll = useTabScroll(tab, heading);
  function openTab(section: typeof tab) { rememberScroll(); setTab(section); }
  useEffect(() => { (initialGap ? gapHeading.current : heading.current)?.focus(); }, [initialGap]);
  // Finishing the questions marks the lesson (this browser) and earns the day's streak credit when signed in (PROGRESS-005).
  const creditHint = useLessonCompletion("listening", lesson.id, submitted);
  useReportMisses("listening", lesson.id, lesson.questions, answers, submitted); // REVIEW-001: missed questions return in spaced review
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const busy = speech.state === "starting" || speech.state === "playing";
  const answered = lesson.questions.filter(question => answers[question.id] !== undefined).length;
  const correct = lesson.questions.filter(question => answers[question.id] === question.correctIndex).length;
  const complete = answered === lesson.questions.length;
  const step = useStep(lesson.questions.length); const s = lessonStepsCopy[locale];
  // Desktop shows the player beside one exercise at a time; phones show one section at a time.
  const exercise = tab === "gap" ? "gap" : "quiz";
  function retry() { speech.stop(); setAnswers({}); setSubmitted(false); step.reset(); heading.current?.focus(); }
  function openExercise(section: "quiz" | "gap") { setTab(section); if (section === "gap") requestAnimationFrame(() => gapHeading.current?.focus()); }
  // Phones keep replay within thumb reach in the action bar while answering.
  const miniPlayer = compact ? <div className={styles.miniPlayer} role="region" aria-label={layout.dock}>
    <button type="button" disabled={busy} onClick={() => speech.play(speech.state === "ended" ? 0 : speech.currentTime, lesson.audio.duration, speed)}>{busy ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}<span data-compact-hide="">{busy ? t[speech.state] : speech.state === "ended" ? t.replay : t.play}</span></button>
    {busy && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" /><span data-compact-hide="">{t.stop}</span></button>}
    <span aria-live="off">{audioTime(speech.currentTime)}</span>
  </div> : null;

  return <section className={styles.panel} data-fit-viewport="" aria-labelledby="listening-lesson-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.back}</span></button><PathBackLink section="listening" id={lesson.id} />
      {compact && <nav className={styles.tabs} aria-label={layout.sections}>{(["listen", "quiz", "gap"] as const).map(section => <button key={section} type="button" aria-pressed={tab === section} onClick={() => openTab(section)}>{layout[section]}</button>)}</nav>}</LessonBackBar>
    <header className={`${styles.heading} ${hide("listen") ? styles.srOnly : ""}`}><p className="eyebrow">{t.eyebrow} · {lesson.level}</p><h1 id="listening-lesson-title" ref={heading} tabIndex={-1} lang="en">{lesson.title}</h1></header>
    {speech.error && compact && tab !== "listen" && <p role="alert" className={styles.error}>{t[speech.error]}</p>}
    <div className={styles.layout}>
      <div className={styles.listening} hidden={hide("listen")}>
        <details className={styles.notice}><summary>ⓘ {t.eyebrow}</summary><p>{t.notice}</p></details>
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
          <details><summary>{locale === "en" ? t.summary : t.translation}</summary><p lang={contentLocale}>{localizedText(lesson.support, contentLocale)}</p></details>
        </section>
      </div>
      <div className={styles.exercises} hidden={hide("quiz") && hide("gap")}>
        {!compact && <nav className={styles.paneTabs} aria-label={layout.exercises}>{(["quiz", "gap"] as const).map(section => <button key={section} type="button" aria-pressed={exercise === section} onClick={() => openExercise(section)}>
          {section === "quiz" ? `${gapFillCopy[locale].choiceTitle} · ${lesson.questions.length}` : `${gapFillCopy[locale].inlineTitle} · ${(lesson.gapExercises ?? []).length}`}</button>)}</nav>}
        <div hidden={exercise !== "quiz"}>
          {!submitted ? <form className={styles.questions} onSubmit={event => { event.preventDefault(); if (!submitted && complete) { speech.stop(); setSubmitted(true); } }}>
            <h2 className={compact ? styles.srOnly : undefined}>{t.quiz}</h2>
            <StepNavigator count={lesson.questions.length} current={step.index} onSelect={step.go} answered={lesson.questions.map(question => answers[question.id] !== undefined)} />
            {lesson.questions.map((question, index) => <fieldset className={styles.question} key={question.id} hidden={index !== step.index} tabIndex={-1} ref={index === step.index ? node => { step.focusRef.current = node; } : undefined}>
              <legend lang="en">{index + 1}. {question.prompt}</legend>
              {question.options.map((option, optionIndex) => <label key={option}><input type="radio" name={question.id} value={optionIndex} checked={answers[question.id] === optionIndex} onChange={() => setAnswers(current => ({ ...current, [question.id]: optionIndex }))} /><span lang="en">{option}</span></label>)}
            </fieldset>)}
            {!complete && <p className={styles.hint}>{t.answerAll}</p>}
            <LessonActionBar label={s.actions}>{miniPlayer}
              <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>
              {!complete && !step.last
                ? <button className={styles.primary} data-action="primary" type="button" onClick={() => step.go(step.index + 1)}>{s.next}<ArrowRight size={17} aria-hidden="true" /></button>
                : <button className={styles.primary} data-action="primary" type="submit" disabled={!complete}>{t.check}</button>}
            </LessonActionBar>
          </form> : <section className={styles.results} aria-labelledby="listening-result-title">
            <h2 id="listening-result-title" ref={result} tabIndex={-1}>{t.result}: {correct}/{lesson.questions.length}</h2>{creditHint}<p className={styles.hint}>{t.review}</p>
            {lesson.questions.map((question, index) => <article className={styles.review} key={question.id}>
              <h3 lang="en">{index + 1}. {question.prompt}</h3><strong>{answers[question.id] === question.correctIndex ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{answers[question.id] === question.correctIndex ? t.correct : t.incorrect}</strong>
              <p>{t.yourAnswer}: <span lang="en">{question.options[answers[question.id]]}</span></p><p>{t.answer}: <span lang="en">{question.options[question.correctIndex]}</span></p><OptionFeedbackText<Partial<Record<LearningContentLocale, string>>> item={{ answer: question.correctIndex, explanation: question.explanation, optionNotes: question.optionNotes }} chosen={answers[question.id]} render={text => localizedText(text, contentLocale)} lang={contentLocale} />
            </article>)}
            <LessonActionBar label={s.actions}>{miniPlayer}<button className={styles.primary} data-action="primary" type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{t.retry}</button></LessonActionBar>
          </section>}
        </div>
        <div hidden={exercise !== "gap"}><InlineGapFill lesson={lesson} speech={speech} speed={speed} headingRef={gapHeading} actionsPrefix={miniPlayer} /></div>
      </div>
    </div>
  </section>;
}

type ListeningAnySet = ToeicListeningSet | ExamListeningSet | IeltsListeningSet;
type ExamCopy = (typeof listeningExamCopy)["en"]; type ToeicCopy = (typeof listeningToeicCopy)["en"];
type Phase2Copy = (typeof listeningPhase2Copy)["en"];
function ieltsTag(item: IeltsListeningSet, p: Phase2Copy) {
  return item.kind === "match" ? (item.plan ? p.label : p.match) : item.kind === "multi" ? p.multi : p[item.structure.layout === "notes" ? "notes" : item.structure.layout === "table" ? "table" : "flow"];
}
function ieltsCount(item: IeltsListeningSet) {
  return item.kind === "match" ? item.items.length : item.kind === "multi" ? item.items.reduce((sum, row) => sum + row.answers.length, 0) : item.fields.length;
}
function starterTag(item: ListeningAnySet, e: ExamCopy, x: ToeicCopy) {
  if (isIeltsSet(item)) return "";
  if ("kind" in item) return item.kind === "dictation" ? e.dictation : item.kind === "photo" ? e.part1 : e.form;
  return x[`part${item.part}`];
}
function starterCount(item: ListeningAnySet) {
  if (isIeltsSet(item)) return ieltsCount(item);
  if ("kind" in item) return item.kind === "form" ? item.fields.length : item.items.length;
  return item.part === 2 ? item.items.length : item.questions.length;
}
