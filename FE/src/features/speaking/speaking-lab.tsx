"use client";
import { writingExamCopy } from "@/i18n/writing-exam";
import { PageHeader } from "@/components/page-header";
import { ChoiceGroup, FilterBar } from "@/components/choice-group";
import { CardGrid, LessonCard } from "@/components/lesson-card";
import { InfoNote } from "@/components/info-note";
import { pageUiCopy } from "@/i18n/page-ui";
import { AppCard } from "@/components/app-card";
import { FinishedBadge } from "@/components/finished-badge";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Mic, Play, Square, Trash2 } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { speakingCopy } from "@/i18n/speaking";
import { listeningCopy } from "@/i18n/listening";
import { useListeningSpeech } from "@/features/listening/use-listening-speech";
import type { SpeakingTopic } from "./catalog";
import { lessonFromRow, localizedText, useLessonContent } from "@/features/lesson-content";
import { useSpeakingRecorder } from "./use-speaking-recorder";
import { ExamSpeakingSession } from "./exam-speaking-session";
import { speakingExamCopy } from "@/i18n/speaking-exam";
import type { SpeakingLevel, SpeakingTask } from "./exam-speaking";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { useCompactLayout } from "@/components/use-compact-layout";
import { useTabScroll } from "@/components/use-tab-scroll";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { listeningLayoutCopy } from "@/i18n/listening-layout";
import { useLessonParam } from "@/components/use-lesson-param";
import styles from "./speaking-lab.module.css";

export function SpeakingLab() {
  const { locale } = useLocale(); const t = speakingCopy[locale]; const content = useLessonContent("speaking"); const rows = content.data ?? []; const topics = rows.filter(row => row.format !== "exam-speaking").map(row => lessonFromRow<SpeakingTopic>(row)); const tasks = rows.filter(row => row.format === "exam-speaking").map(row => lessonFromRow<SpeakingTask>(row)); const [topic, setTopic] = useState<SpeakingTopic>(); const [returned, setReturned] = useState(false); const heading = useRef<HTMLHeadingElement>(null);
  // SPEAKING-003: exam-format tasks form their own collection with a phase/level filter.
  const e = speakingExamCopy[locale];
  const [collection, setCollection] = useState<"guided" | "exam">("guided"); const [level, setLevel] = useState<"all" | SpeakingLevel>("all"); const [task, setTask] = useState<SpeakingTask>();
  useEffect(() => { if (returned && !topic && !task) heading.current?.focus(); }, [returned, topic, task]);
  useLessonParam(id => { const found = topics.find(item => item.id === id); if (found) { setTopic(found); return true; } const exam = tasks.find(item => item.id === id); if (exam) { setCollection("exam"); setTask(exam); return true; } return false; }, "lesson", content.isSuccess);
  if (task) return <ExamSpeakingSession key={task.id} task={task} onBack={() => { setTask(undefined); setReturned(true); }} />;
  if (topic) return <SpeakingSession key={topic.id} topic={topic} onBack={() => { setTopic(undefined); setReturned(true); }} />;
  return <section className={styles.panel} aria-labelledby="speaking-title" lang={locale}>
    <PageHeader id="speaking-title" title={t.title} titleRef={heading} intro={t.description} />
    <FilterBar>
      <ChoiceGroup legend={writingExamCopy[locale].collection} name="speaking-collection" value={collection} onChange={value => { setCollection(value); setLevel("all"); }} options={(["guided", "exam"] as const).map(value => ({ value, label: value === "guided" ? e.guided : e.exam }))} />
      {collection === "exam" && <ChoiceGroup legend={listeningCopy[locale].level} name="speaking-level" value={level} onChange={setLevel} options={(["all", "A2", "B1", "B2"] as const).map(value => ({ value, label: value === "all" ? listeningCopy[locale].all : value }))} />}
    </FilterBar>
    {content.isPending ? <p role="status" className={styles.notice}>{locale === "vi" ? "Đang tải bài nói…" : locale === "es" ? "Cargando temas…" : "Loading speaking topics…"}</p> : content.isError ? <p role="alert" className={styles.notice}>{locale === "vi" ? "Không thể tải chủ đề nói. Hãy thử tải lại trang." : locale === "es" ? "No se pudieron cargar los temas. Recarga la página." : "Speaking topics could not be loaded. Please reload the page."}</p> : topics.length === 0 ? <p role="status" className={styles.notice}>{locale === "vi" ? "Chưa có chủ đề nói nào được xuất bản." : locale === "es" ? "Todavía no hay temas publicados." : "No speaking topics have been published yet."}</p> : null}
    {collection === "exam" ? <>
      <CardGrid key={`exam:${level}`}>{content.isSuccess && tasks.filter(item => level === "all" || item.level === level).map(item => <LessonCard key={item.id} tag={e.kinds[item.kind]} level={item.level} badge={<FinishedBadge section="speaking" id={item.id} />}
        title={item.title} titleLang="en" meta={item.phase === 1 ? e.phase1 : e.phase2} action={{ label: t.open, name: `${t.open}: ${item.title}`, onClick: () => setTask(item) }} />)}</CardGrid>
      <InfoNote title={e.examTitle}><p>{e.examNotice}</p></InfoNote>
    </> : <CardGrid>{content.isSuccess && topics.map(item => <LessonCard key={item.id} level={item.level} badge={<FinishedBadge section="speaking" id={item.id} />}
      title={item.title} titleLang="en" description={item.prompt} descriptionLang="en" action={{ label: t.open, name: `${t.open}: ${item.title}`, onClick: () => setTopic(item) }} />)}</CardGrid>}
  {/* Notes sit after the lessons so the first card is on the first screen (UI-011). */}<InfoNote title={pageUiCopy[locale].about}><p>{t.notice}</p></InfoNote>
  </section>;
}

function SpeakingSession({ topic, onBack }: { topic: SpeakingTopic; onBack: () => void }) {
  const { locale } = useLocale(); const t = speakingCopy[locale]; const contentLocale = learningContentLocale(locale); const speech = useListeningSpeech(); const audioRef = useRef<HTMLAudioElement>(null); const recording = useSpeakingRecorder(audioRef);
  const [checked, setChecked] = useState<number[]>([]), [removed, setRemoved] = useState(false); const heading = useRef<HTMLHeadingElement>(null);
  const modelBusy = speech.state === "starting" || speech.state === "playing"; const capturing = recording.state === "recording" || recording.state === "requesting";
  const compact = useCompactLayout(); const [tab, setTab] = useState<"guide" | "recorder">("guide"); const hide = (section: typeof tab) => compact && tab !== section;
  const rememberScroll = useTabScroll(tab, heading); const layout = listeningLayoutCopy[locale]; const s = lessonStepsCopy[locale];
  useEffect(() => { heading.current?.focus(); }, []);
  // A recording plus every self-check ticked marks the topic (this browser) and earns the day's streak credit when signed in (PROGRESS-005).
  const complete = Boolean(recording.url) && checked.length === topic.guidance.length;
  const creditHint = useLessonCompletion("speaking", topic.id, complete);
  return <section className={styles.panel} data-fit-viewport="" aria-labelledby="speaking-topic-title" lang={locale}>
    <LessonBackBar><button type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.back}</span></button>
      {compact && <nav className={styles.tabs} aria-label={layout.sections}>{(["guide", "recorder"] as const).map(section => <button key={section} type="button" aria-pressed={tab === section} onClick={() => { rememberScroll(); setTab(section); }}>{t[section]}</button>)}</nav>}</LessonBackBar>
    {/* The prompt stays visible on both phone tabs: learners answer it while recording. */}
    <header><p className="eyebrow">{t.eyebrow} · {topic.level}</p><h1 ref={heading} id="speaking-topic-title" tabIndex={-1} lang="en">{topic.title}</h1><p lang="en">{topic.prompt}</p></header>
    <p className={styles.notice} hidden={hide("guide")}>{t.notice}</p>
    <div className={styles.layout}>
      <AppCard as="section" className={styles.card} aria-labelledby="speaking-guide-title" hidden={hide("guide")}><h2 id="speaking-guide-title">{t.guide}</h2><ol>{topic.guidance.map((point, index) => <li key={index}><p lang={contentLocale}>{localizedText(point, contentLocale)}</p></li>)}</ol>
        <details><summary>{t.sample}</summary><p lang="en">{topic.sample}</p></details>
        <div className={styles.actions}><button type="button" disabled={capturing || recording.playing || modelBusy} onClick={() => speech.play(topic.sample, 0.85)}><Play size={17} aria-hidden="true" />{modelBusy ? t.modelPlaying : t.model}</button>{modelBusy && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" />{t.modelStop}</button>}</div>
        <p className={styles.hint}>{listeningCopy[locale].voiceNote}</p>{speech.error && <p role="alert">{t.sampleFailed}</p>}
      </AppCard>
      <AppCard as="section" className={styles.card} aria-labelledby="speaking-recorder-title" hidden={hide("recorder")}><h2 id="speaking-recorder-title">{t.recorder}</h2><p className={styles.hint}>{t.limit}</p>
        <p role="status" className={styles.recordStatus}>{recording.playing ? t.playing : removed ? t.deleted : t[recording.state]}{recording.state === "recording" && <span> {recording.seconds}/60 s</span>}</p>
        {recording.error && <p role="alert">{t[recording.error]}</p>}{creditHint}
        {/* Record/Stop is the primary action; delete is kept apart from it (start of the bar vs. its end). */}
        <LessonActionBar label={s.actions} className={styles.recordActions}>
          {recording.url && !capturing && <button type="button" onClick={() => { recording.remove(); setRemoved(true); }}><Trash2 size={17} aria-hidden="true" /><span data-compact-hide="">{t.remove}</span></button>}
          {recording.url && !capturing && <button type="button" disabled={recording.playing} onClick={() => { speech.stop(); void recording.play(); }}><Play size={17} aria-hidden="true" /><span data-compact-hide="">{recording.playing ? t.playing : t.play}</span></button>}
          {recording.url && !capturing && recording.playing && <button type="button" onClick={recording.pause}><Square size={17} aria-hidden="true" /><span data-compact-hide="">{t.pause}</span></button>}
          {recording.state === "recording" ? <button className={styles.primary} data-action="primary" type="button" onClick={recording.stop}><Square size={17} aria-hidden="true" />{t.stop}</button> : <button className={styles.primary} data-action="primary" type="button" disabled={recording.state === "requesting"} onClick={() => { speech.stop(); setRemoved(false); void recording.start(); }}><Mic size={17} aria-hidden="true" />{recording.url ? t.again : t.start}</button>}
        </LessonActionBar>
        {recording.url && <audio ref={audioRef} src={recording.url} preload="metadata" onEnded={recording.finishPlayback} onPause={recording.finishPlayback} onError={recording.failPlayback} />}
        <fieldset className={styles.checklist}><legend>{t.checklist}</legend><p className={styles.hint}>{t.checklistHint}</p>{topic.guidance.map((point, index) => <label key={index}><input type="checkbox" checked={checked.includes(index)} onChange={event => setChecked(current => event.target.checked ? [...current, index] : current.filter(value => value !== index))} /><span>{localizedText(point, contentLocale)}</span></label>)}</fieldset>
      </AppCard>
    </div>
  </section>;
}
