"use client";

import { BusyIcon } from "@/components/busy-icon";
import { AppCard } from "@/components/app-card";
import { useGuest } from "@/features/guest/guest-context";
import { guestCopy } from "@/i18n/guest";
import { useIpaText } from "@/i18n/use-ipa-text";

import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, BookOpen, Brain, Check, CircleHelp, Mic2, Pause, Play, Volume2 } from "lucide-react";
import { prosodyCopy } from "@/i18n/prosody";
import { ProsodyDrills } from "./prosody-drills";
import { ipaContrastBySoundKey, ipaLessonGroups, type IpaGroupSlug, type IpaLessonGroup, type IpaLesson } from "../lab-catalog";
import type { IpaQuizScope } from "../quiz";
import { IpaQuiz } from "./ipa-quiz";
import { IpaVideoModal } from "./ipa-video-modal";
import { IpaIntroModal } from "./ipa-intro-modal";
import { IpaGuideModal, TongueDiagram } from "./ipa-guide-modal";
import { ipaArticulation } from "../articulation";
import Link from "next/link";
import styles from "./ipa-lab.module.css";
import { useLocale } from "@/i18n/locale-provider";
import { useIpaCompletions } from "../use-ipa-completions";
import { IpaPracticeModal } from "./ipa-practice-modal";
import { useLessonParam } from "@/components/use-lesson-param";

export function IpaLab() {
  const text = useIpaText(); const guest = useGuest();
  const [activeGroup, setActiveGroup] = useState<IpaGroupSlug>("monophthongs");
  const { t, locale } = useLocale();
  const { completed, status: completionStatus, savingKey, saveError, toggle, reload } = useIpaCompletions();
  const [practiceLesson, setPracticeLesson] = useState<IpaLesson>();
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [playback, setPlayback] = useState<{ id: string; paused: boolean }>();
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => () => {
    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
      window.speechSynthesis.cancel();
    }
  }, []);
  const [guide, setGuide] = useState<{ lesson: IpaLesson; guided: boolean }>();
  const [videoLesson, setVideoLesson] = useState<IpaLesson>();
  const [introOpen, setIntroOpen] = useState(false);
  const [quizScope, setQuizScope] = useState<IpaQuizScope>();
  // IPA-009: stress and linking drills open in place of the sound list and return focus to their button.
  const [prosodyOpen, setProsodyOpen] = useState(false);
  const prosodyButton = useRef<HTMLButtonElement>(null); const prosodyReturned = useRef(false);
  useEffect(() => { if (!prosodyOpen && prosodyReturned.current) { prosodyReturned.current = false; prosodyButton.current?.focus(); } }, [prosodyOpen]);
  const [quizReturnGroup, setQuizReturnGroup] = useState<IpaGroupSlug>("monophthongs");
  const group = ipaLessonGroups.find(item => item.slug === activeGroup) ?? ipaLessonGroups[0];

  const completedByGroup = useMemo(() => new Map(ipaLessonGroups.map(item => [
    item.slug,
    item.lessons.filter(sound => completed?.has(sound.key)).length,
  ])), [completed]);

  function completionCount(item: IpaLessonGroup) {
    if (completed) return `${completedByGroup.get(item.slug) ?? 0}/${item.lessons.length} ${locale === "es" ? "completados" : locale === "vi" ? "đã xong" : locale === "ja" ? "完了" : "done"}`;
    return completionStatus === "loading" ? t.ipaCompletionPendingCount : t.ipaCompletionUnavailableCount;
  }

  function selectGroup(slug: IpaGroupSlug) {
    stopAudio();
    setActiveGroup(slug);
    setPracticeLesson(undefined);
  }

  // `?group=<slug>` (from the TOEIC path) opens that sound group.
  useLessonParam(slug => {
    const found = ipaLessonGroups.find(item => item.slug === slug);
    if (found) selectGroup(found.slug);
    return Boolean(found);
  }, "group");

  function lessonKey(sound: IpaLesson) { return sound.key; }

  function stopAudio() {
    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
      utteranceRef.current = null;
      window.speechSynthesis.cancel();
    }
    setPlayback(undefined);
  }

  function speak(sound: IpaLesson, word?: string) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setAudioUnavailable(true);
      return;
    }
    setAudioUnavailable(false);
    const id = word ? sound.key + ":" + word : sound.key;
    if (playback?.id === id) {
      if (playback.paused) window.speechSynthesis.resume();
      else window.speechSynthesis.pause();
      setPlayback({ id, paused: !playback.paused });
      return;
    }
    stopAudio();
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word ?? sound.examples.join(", "));
    utterance.lang = "en-GB";
    utterance.rate = 0.68;
    utterance.volume = 1;
    utteranceRef.current = utterance;
    const finish = () => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      setPlayback(undefined);
    };
    utterance.onend = finish;
    utterance.onerror = event => {
      if (utteranceRef.current !== utterance) return;
      finish();
      if (event.error !== "canceled" && event.error !== "interrupted") setAudioUnavailable(true);
    };
    setPlayback({ id, paused: false });
    try { window.speechSynthesis.speak(utterance); }
    catch { finish(); setAudioUnavailable(true); }
  }

  const startPractice = () => {
    stopAudio();
    const firstIncomplete = group.lessons.find(sound => !completed?.has(lessonKey(sound))) ?? group.lessons[0];
    setPracticeLesson(firstIncomplete);
  };

  function startQuiz(scope: IpaQuizScope) {
    stopAudio();
    setQuizReturnGroup(activeGroup);
    setQuizScope(scope);
  }

  function soundQuizScope(sound: IpaLesson): IpaQuizScope {
    return { kind: "sound", soundKey: sound.key, contrastSoundKey: ipaContrastBySoundKey[sound.key] };
  }

  if (prosodyOpen) return <ProsodyDrills onExit={() => { prosodyReturned.current = true; setProsodyOpen(false); }} />;
  if (quizScope) return <IpaQuiz scope={quizScope} returnGroup={quizReturnGroup} onExit={returnGroup => { setActiveGroup(returnGroup); setQuizScope(undefined); }} />;

  // Vietnamese learners see Vietnamese names first; the English term stays beside them for reference (UI-011).
  const vi = locale === "vi";
  return <section className={`ipa-course ${styles.lab}`} lang={locale} aria-labelledby="ipa-course-title" data-completion-saving={savingKey !== null}>
    <header className="ipa-course-header">
      <div><p className="eyebrow">{text("PHÁT ÂM TIẾNG ANH")}</p><h1 id="ipa-course-title">{vi ? "Luyện phát âm IPA" : "IPA Pronunciation Lab"}</h1><p>{text("Học và luyện tập 44 âm tiếng Anh theo từng nhóm.")}</p></div>
      <div className="ipa-header-actions"><button className="ipa-secondary-action" type="button" aria-haspopup="dialog" onClick={() => { stopAudio(); setIntroOpen(true); }}><CircleHelp size={18} aria-hidden="true" />{text("IPA là gì? Cách học")}</button>
        <button className="ipa-primary-action" type="button" onClick={() => startQuiz("all")}><Brain size={18} />{text("Làm bài quiz")}</button>
        <button ref={prosodyButton} className="ipa-secondary-action" type="button" onClick={() => setProsodyOpen(true)}><AudioLines size={18} aria-hidden="true" />{prosodyCopy[locale].open}</button></div>
    </header>
    <div className="ipa-completion-status">
      {completionStatus === "loading" && <p role="status">{t.ipaCompletionLoading}</p>}
      {completionStatus === "error" && <p role="alert">{t.ipaCompletionLoadError} <button type="button" onClick={reload}>{t.ipaCompletionReload}</button></p>}
      {completionStatus === "unauthenticated" && <p role="alert">{t.ipaCompletionExpired} <Link href="/login">{t.ipaCompletionLogin}</Link></p>}
      {completionStatus === "forbidden" && <p role="alert">{t.ipaCompletionForbidden}</p>}
      {saveError && <p role="alert">{t.ipaCompletionSaveError} <button type="button" onClick={reload}>{t.ipaCompletionReload}</button></p>}
    </div>
    {audioUnavailable && <p className="ipa-audio-error" role="alert">{text("Trình duyệt này chưa hỗ trợ giọng đọc. Bạn vẫn có thể mở video hoặc dùng phần hướng dẫn luyện âm.")}</p>}

    <div className="ipa-group-tabs" role="tablist" aria-label={text("Nhóm âm IPA")}>
      {ipaLessonGroups.map(item => <button key={item.slug} type="button" role="tab" aria-selected={item.slug === activeGroup}
        className={item.slug === activeGroup ? "active" : ""} onClick={() => selectGroup(item.slug)}>
        <strong>{vi ? item.vietnamese : item.title}</strong><span>{vi ? item.title : text(item.vietnamese)} · {completionCount(item)}</span>
      </button>)}
    </div>

    <div className="ipa-group-heading">
      <div><div className="ipa-title-line"><h2>{vi ? group.vietnamese : group.title}</h2><span lang={vi ? "en" : undefined}>{vi ? group.title : text(group.vietnamese)}</span><span aria-live="polite">{completionCount(group)}</span></div><p>{text(group.description)}</p></div>
      <div className="ipa-group-actions"><button type="button" onClick={startPractice}><Mic2 size={17} />{text("Luyện cả nhóm")}</button><button type="button" onClick={() => startQuiz(activeGroup)}><Brain size={17} />{text("Quiz nhóm")}</button></div>
    </div>

    <div className="ipa-lessons-grid">
      {group.lessons.map((sound, index) => {
        const key = lessonKey(sound);
        const isDone = completed?.has(key) ?? false;
        const playing = playback?.id === key && !playback.paused;
        const audioLabel = playback?.id === key ? text(playback.paused ? "Tiếp tục nghe" : "Tạm dừng") : text("Nghe mẫu");
        return <AppCard className="ipa-lesson-card" id={`ipa-${group.slug}-${index}`} key={sound.symbol}>
          <div className={`ipa-lesson-top ${styles.cardHeader}`}><strong>{sound.symbol.includes(" or ") ? <span className={styles.alternateSymbol}>{sound.symbol.split(" or ").map((symbol, i) => <span key={symbol}>{i > 0 && <small>{locale === "vi" ? "hoặc" : locale === "es" ? "o" : locale === "ja" ? "または" : "or"}</small>}{symbol}</span>)}</span> : sound.symbol}</strong>
            <div className={styles.cardCopy}>
              <h3>{locale === "vi" ? "Âm " : ""}{sound.symbol}</h3>
            </div>
            <div className={styles.preview}>
              <TongueDiagram position={ipaArticulation[sound.symbol].start} nasal={ipaArticulation[sound.symbol].airflow === "nasal"} id={`card-${sound.key}`} />
            </div>
            <div className={styles.completionControls}>
              <span className={styles.progress}>{completed ? text(isDone ? "Đã xong" : "Chưa xong") : completionCount(group)}</span>
              <button className={`${styles.completion} ${isDone ? styles.done : ""}`} type="button" onClick={() => void toggle(key)}
                disabled={guest || completionStatus !== "ready" || savingKey !== null}
                aria-label={guest ? guestCopy[locale].save : savingKey === key ? t.ipaCompletionSaving : isDone ? t.ipaCompletionUnmark : t.ipaCompletionMark}
                aria-pressed={isDone} aria-busy={savingKey === key}>
                <BusyIcon busy={savingKey === key} size={18}><Check size={18} aria-hidden="true" /></BusyIcon>
              </button>
            </div>
          </div>
          <button className={styles.sample} type="button" aria-label={audioLabel + " (" + sound.symbol + ")"} aria-pressed={playing} onClick={() => speak(sound)}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{audioLabel}</button>
          <div className="ipa-examples" lang="en">{sound.examples.map(word => {
            const active = playback?.id === key + ":" + word && !playback.paused;
            return <button type="button" key={word} aria-label={text(active ? "Tạm dừng" : "Nghe mẫu") + ": " + word} aria-pressed={active} onClick={() => speak(sound, word)}>{word}{active ? <Pause size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}</button>;
          })}</div>
          <div className="ipa-card-actions">
            <button type="button" onClick={() => { stopAudio(); setVideoLesson(sound); }} aria-label={text("Xem video cho âm {sound}", { sound: sound.symbol })}><Play size={18} aria-hidden="true" />{text("Video")}</button>
            <button type="button" onClick={() => { stopAudio(); setGuide({ lesson: sound, guided: false }); }} aria-label={text("Guide cho âm {sound}", { sound: sound.symbol })} aria-haspopup="dialog"><BookOpen size={18} aria-hidden="true" />{text("Guide")}</button>
            <button type="button" onClick={() => { stopAudio(); setPracticeLesson(sound); }} aria-haspopup="dialog"><Mic2 size={15} aria-hidden="true" />{text("Luyện tập")}</button>
            <button type="button" onClick={() => startQuiz(soundQuizScope(sound))} aria-label={text("Quiz âm {sound}", { sound: sound.symbol })}><Brain size={15} aria-hidden="true" /> {text("Quiz")}</button>
          </div>
        </AppCard>;
      })}
    </div>
    {!guest && <p className="ipa-progress-note">{t.ipaCompletionNote}</p>}
    {practiceLesson && <IpaPracticeModal key={practiceLesson.key} lesson={practiceLesson} onClose={() => setPracticeLesson(undefined)} />}
    {guide && <IpaGuideModal key={guide.lesson.key} lesson={guide.lesson} onClose={() => setGuide(undefined)}
      onExercise={guide.guided ? () => { startQuiz(soundQuizScope(guide.lesson)); setGuide(undefined); } : undefined} />}
    {introOpen && <IpaIntroModal onClose={() => setIntroOpen(false)} onStart={() => {
      const first = ipaLessonGroups[0];
      setIntroOpen(false); selectGroup(first.slug); setGuide({ lesson: first.lessons[0], guided: true });
    }} />}
    {videoLesson && <IpaVideoModal lesson={videoLesson} onClose={() => setVideoLesson(undefined)} />}
  </section>;
}
