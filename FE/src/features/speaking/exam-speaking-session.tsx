"use client";
import { AppCard } from "@/components/app-card";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { PathBackLink } from "@/components/path-back-link";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Mic, Play, Square, Trash2 } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { speakingCopy } from "@/i18n/speaking";
import { speakingExamCopy } from "@/i18n/speaking-exam";
import { listeningCopy } from "@/i18n/listening";
import { useListeningSpeech } from "@/features/listening/use-listening-speech";
import { PhotoScene } from "@/features/listening/components/photo-scenes";
import { PRACTICE_CAP_SECONDS, READ_INFO_SECONDS, criteriaFor, stepCount, timingFor, type CriterionId, type SpeakingTask } from "./exam-speaking";
import { useSpeakingRecorder } from "./use-speaking-recorder";
import { clock, useCountdown } from "./use-countdown";
import styles from "./speaking-lab.module.css";

type Rating = 0 | 1 | 2;

/** One exam-format task: read-aloud, picture, questions, information, opinion or an IELTS part. */
export function ExamSpeakingSession({ task, onBack }: { task: SpeakingTask; onBack: () => void }) {
  const { locale } = useLocale(); const t = speakingCopy[locale]; const e = speakingExamCopy[locale];
  const steps = stepCount(task); const step = useStep(steps);
  const [practice, setPractice] = useState(false);
  const [reading, setReading] = useState(task.kind === "respond-info");
  const [taken, setTaken] = useState<Set<number>>(() => new Set());
  const [ratings, setRatings] = useState<Partial<Record<CriterionId, Rating>>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const criteria = criteriaFor[task.kind];
  const rated = criteria.every(id => ratings[id] !== undefined);
  // A take for every step plus a finished self-check marks the task (this browser) and earns the day's streak credit when signed in.
  const complete = taken.size === steps && rated;
  const creditHint = useLessonCompletion("speaking", task.id, complete);
  const timing = timingFor(task.kind, step.index);
  const currentStep = step.index;
  const markTaken = useCallback(() => setTaken(current => current.has(currentStep) ? current : new Set(current).add(currentStep)), [currentStep]);

  return <section className={styles.panel} aria-labelledby="exam-speaking-title" lang={locale}>
    <LessonBackBar><button type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.back}</span></button><PathBackLink section="speaking" id={task.id} /></LessonBackBar>
    <header><p className="eyebrow">{e.kinds[task.kind]} · {task.level}</p><h1 ref={heading} id="exam-speaking-title" tabIndex={-1} lang="en">{task.title}</h1><p>{e.instructions[task.kind]}</p></header>
    <p className={styles.notice}>{e.recordingNote}</p>
    <label className={styles.practiceMode}><input type="checkbox" checked={practice} onChange={event => setPractice(event.target.checked)} />{e.practiceMode}</label>
    <p className={styles.hint}>{practice ? e.practiceHint : `${e.prep}: ${timing.prep > 0 ? e.seconds(timing.prep) : e.noLimit} · ${e.speak}: ${e.seconds(timing.response)} · ${timing.official ? e.officialTiming : e.guideTiming}`}</p>

    {task.kind === "respond-info" && task.info && <AppCard as="section" className={styles.card} aria-labelledby="exam-info-title"><h2 id="exam-info-title">{e.information}</h2>
      <p lang="en"><strong>{task.info.title}</strong></p><ul className={styles.infoList} lang="en">{task.info.lines.map((line, index) => <li key={index}>{line}</li>)}</ul>
      {reading && <ReadingStage practice={practice} onContinue={() => setReading(false)} />}
    </AppCard>}

    {!reading && <>
      {steps > 1 && <StepNavigator count={steps} current={step.index} onSelect={step.go} answered={Array.from({ length: steps }, (_, index) => taken.has(index))} />}
      <p className={styles.hint}>{steps > 1 ? `${e.step(step.index + 1, steps)} · ${e.leaveNote}` : e.leaveNote}</p>
      <StepPanel key={`${task.id}:${step.index}`} task={task} index={step.index} practice={practice} onTake={markTaken}
        focusRef={step.focusRef} />
      {steps > 1 && <div className={styles.navRow}>
        <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" />{e.previous}</button>
        <button type="button" disabled={step.last} onClick={() => step.go(step.index + 1)}>{e.next}<ArrowRight size={17} aria-hidden="true" /></button>
      </div>}
      <AppCard as="section" className={styles.card} aria-labelledby="exam-selfcheck-title">
        <h2 id="exam-selfcheck-title">{e.selfCheck}</h2><p className={styles.hint}>{e.selfNote}</p>
        {criteria.map(id => <fieldset key={id} className={styles.rating}><legend>{e.criteria[id].label}</legend><p className={styles.hint}>{e.criteria[id].hint}</p>
          <div className={styles.ratingOptions}>{e.ratings.map((label, value) => <label key={value}><input type="radio" name={`${task.id}-${id}`} checked={ratings[id] === value} onChange={() => setRatings(current => ({ ...current, [id]: value as Rating }))} />{label}</label>)}</div>
        </fieldset>)}
        {rated && <p role="status" className={styles.recordStatus}>{criteria.some(id => ratings[id] !== 2) ? `${e.practiseNext}: ${criteria.filter(id => ratings[id] !== 2).map(id => e.criteria[id].label).join(", ")}` : e.allGood}</p>}
        {creditHint}
      </AppCard>
    </>}
  </section>;
}

/** The information stage of questions 8–10: a 45-second reading time, or none in practice mode. */
function ReadingStage({ practice, onContinue }: { practice: boolean; onContinue: () => void }) {
  const e = speakingExamCopy[useLocale().locale]; const countdown = useCountdown();
  return <div className={styles.actions}>
    {!practice && !countdown.running && <button type="button" onClick={() => countdown.start(READ_INFO_SECONDS, onContinue)}>{e.startReading}</button>}
    {countdown.running && <p role="timer" className={styles.timer}>{e.read}: {clock(countdown.remaining ?? 0)} {e.timeLeft}</p>}
    <button className={styles.primary} type="button" onClick={() => { countdown.cancel(); onContinue(); }}>{e.continueToQuestions}</button>
  </div>;
}

/** Prompt, timers, recorder and model answer for one step. It owns the recorder, so leaving the step discards the take. */
function StepPanel({ task, index, practice, onTake, focusRef }: { task: SpeakingTask; index: number; practice: boolean; onTake: () => void; focusRef: { current: HTMLElement | null } }) {
  const { locale } = useLocale(); const t = speakingCopy[locale]; const e = speakingExamCopy[locale]; const s = lessonStepsCopy[locale]; const l = listeningCopy[locale];
  const timing = timingFor(task.kind, index);
  const limit = practice ? PRACTICE_CAP_SECONDS : timing.response;
  const audioRef = useRef<HTMLAudioElement>(null); const recording = useSpeakingRecorder(audioRef, limit);
  const prep = useCountdown(); const speech = useListeningSpeech();
  const [removed, setRemoved] = useState(false);
  const capturing = recording.state === "recording" || recording.state === "requesting"; const preparing = prep.running;
  const modelText = task.modelAnswers[task.modelAnswers.length === 1 ? 0 : index]; const modelBusy = speech.state === "starting" || speech.state === "playing";
  // The take counts once the recorder has a finished recording; announcements are derived, so they change only on phase changes.
  const hasTake = recording.state === "ready";
  useEffect(() => { if (hasTake) onTake(); }, [hasTake, onTake]);
  const announce = preparing ? e.prepRunning(timing.prep) : recording.state === "recording" ? e.speakNow : hasTake && !practice && recording.seconds >= limit ? e.timeUp : "";
  function begin() { speech.stop(); setRemoved(false); void recording.start(); }
  function startTask() {
    if (practice || timing.prep === 0) { begin(); return; }
    speech.stop(); prep.start(timing.prep, begin);
  }
  function skipPrep() { prep.cancel(); begin(); }
  const secondsLeft = Math.max(0, limit - recording.seconds);
  return <div ref={node => { focusRef.current = node; }} tabIndex={-1}><AppCard as="section" className={styles.card} aria-labelledby={`exam-step-${index}`}>
    <h2 id={`exam-step-${index}`}>{task.questions.length > 0 ? e.step(index + 1, task.questions.length) : e.yourTurn}</h2>
    {task.kind === "read-aloud" && <><p className={styles.hint}>{e.readText}</p><p className={styles.passage} lang="en">{task.text}</p></>}
    {task.kind === "describe-picture" && task.scene && <><p className={styles.hint}>{e.sceneLabel}</p><PhotoScene scene={task.scene} label={e.sceneLabel} /></>}
    {task.kind === "ielts-part2" && task.cue && <div className={styles.cue} lang="en"><p><strong>{task.cue.topic}</strong></p><p>You should say:</p><ul>{task.cue.points.map((point, i) => <li key={i}>{point}</li>)}</ul></div>}
    {task.questions.length > 0 && <p className={styles.question} lang="en">{task.questions[index]}</p>}

    <p role="status" className={styles.recordStatus}>{announce}{" "}{recording.playing ? t.playing : removed ? t.deleted : t[recording.state]}</p>
    {(preparing || capturing || recording.state === "ready") && !practice && <p role="timer" className={styles.timer}>
      {preparing ? `${e.prep}: ${clock(prep.remaining ?? 0)} ${e.timeLeft}` : capturing ? `${e.speak}: ${clock(secondsLeft)} ${e.timeLeft}` : `${e.speak}: ${clock(recording.seconds)}`}</p>}
    {practice && recording.state === "recording" && <p role="timer" className={styles.timer}>{e.speak}: {clock(recording.seconds)}</p>}
    {recording.error && <p role="alert">{t[recording.error]}</p>}

    <LessonActionBar label={s.actions} className={styles.recordActions}>
      {recording.url && !capturing && !preparing && <button type="button" onClick={() => { recording.remove(); setRemoved(true); }}><Trash2 size={17} aria-hidden="true" /><span data-compact-hide="">{t.remove}</span></button>}
      {recording.url && !capturing && !preparing && <button type="button" disabled={recording.playing} onClick={() => { speech.stop(); void recording.play(); }}><Play size={17} aria-hidden="true" /><span data-compact-hide="">{recording.playing ? t.playing : t.play}</span></button>}
      {recording.url && !capturing && recording.playing && <button type="button" onClick={recording.pause}><Square size={17} aria-hidden="true" /><span data-compact-hide="">{t.pause}</span></button>}
      {recording.state === "recording" ? <button className={styles.primary} data-action="primary" type="button" onClick={recording.stop}><Square size={17} aria-hidden="true" />{t.stop}</button>
        : preparing ? <button className={styles.primary} data-action="primary" type="button" onClick={skipPrep}><Mic size={17} aria-hidden="true" />{e.startRecording}</button>
          : <button className={styles.primary} data-action="primary" type="button" disabled={recording.state === "requesting"} onClick={startTask}><Mic size={17} aria-hidden="true" />{recording.url ? t.again : practice || timing.prep === 0 ? e.startRecording : e.startPrep}</button>}
    </LessonActionBar>
    {recording.url && <audio ref={audioRef} src={recording.url} preload="metadata" onEnded={recording.finishPlayback} onPause={recording.finishPlayback} onError={recording.failPlayback} />}

    <details><summary>{e.showModel}</summary>
      <h3>{e.modelTitle}</h3><p lang="en">{modelText}</p>
      <div className={styles.actions}><button type="button" disabled={capturing || preparing || recording.playing || modelBusy} onClick={() => speech.play(modelText, 0.85)}><Play size={17} aria-hidden="true" />{modelBusy ? t.modelPlaying : e.playModel}</button>{modelBusy && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" />{l.stop}</button>}</div>
      <p className={styles.hint}>{l.voiceNote}</p>{speech.error && <p role="alert">{t.sampleFailed}</p>}
      <h3>{e.phrases}</h3><ul lang="en">{task.phrases.map((phrase, i) => <li key={i}>{phrase}</li>)}</ul>
    </details>
  </AppCard></div>;
}
