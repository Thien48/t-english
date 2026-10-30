"use client";

import { useGuest } from "@/features/guest/guest-context";
import { guestCopy } from "@/i18n/guest";
import { useIpaText } from "@/i18n/use-ipa-text";

import { useMemo, useState } from "react";
import { BookOpen, Brain, Check, Circle, Mic2, Play, Volume2 } from "lucide-react";
import { ipaContrastBySoundKey, ipaLessonGroups, type IpaGroupSlug, type IpaLessonGroup, type IpaLesson } from "../lab-catalog";
import type { IpaQuizScope } from "../quiz";
import { IpaQuiz } from "./ipa-quiz";
import { IpaVideoModal } from "./ipa-video-modal";
import { IpaGuideModal } from "./ipa-guide-modal";
import Link from "next/link";
import styles from "./ipa-lab.module.css";
import { useLocale } from "@/i18n/locale-provider";
import { useIpaCompletions } from "../use-ipa-completions";
import { IpaPracticeModal } from "./ipa-practice-modal";

export function IpaLab() {
  const text = useIpaText(); const guest = useGuest();
  const [activeGroup, setActiveGroup] = useState<IpaGroupSlug>("monophthongs");
  const { t, locale } = useLocale();
  const { completed, status: completionStatus, savingKey, saveError, toggle, reload } = useIpaCompletions();
  const [practiceLesson, setPracticeLesson] = useState<IpaLesson>();
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [guideLesson, setGuideLesson] = useState<IpaLesson>();
  const [videoLesson, setVideoLesson] = useState<IpaLesson>();
  const [quizScope, setQuizScope] = useState<IpaQuizScope>();
  const [quizReturnGroup, setQuizReturnGroup] = useState<IpaGroupSlug>("monophthongs");
  const group = ipaLessonGroups.find(item => item.slug === activeGroup) ?? ipaLessonGroups[0];

  const completedByGroup = useMemo(() => new Map(ipaLessonGroups.map(item => [
    item.slug,
    item.lessons.filter(sound => completed?.has(sound.key)).length,
  ])), [completed]);

  function completionCount(item: IpaLessonGroup) {
    if (completed) return `${completedByGroup.get(item.slug) ?? 0}/${item.lessons.length} ${locale === "es" ? "completados" : "done"}`;
    return completionStatus === "loading" ? t.ipaCompletionPendingCount : t.ipaCompletionUnavailableCount;
  }

  function selectGroup(slug: IpaGroupSlug) {
    setActiveGroup(slug);
    setPracticeLesson(undefined);
  }

  function lessonKey(sound: IpaLesson) { return sound.key; }

  function speak(sound: IpaLesson) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setAudioUnavailable(true);
      return;
    }
    setAudioUnavailable(false);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(sound.examples.join(", "));
    utterance.lang = "en-GB";
    utterance.rate = 0.68;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  }

  const startPractice = () => {
    const firstIncomplete = group.lessons.find(sound => !completed?.has(lessonKey(sound))) ?? group.lessons[0];
    setPracticeLesson(firstIncomplete);
  };

  function startQuiz(scope: IpaQuizScope) {
    setQuizReturnGroup(activeGroup);
    setQuizScope(scope);
  }

  function soundQuizScope(sound: IpaLesson): IpaQuizScope {
    return { kind: "sound", soundKey: sound.key, contrastSoundKey: ipaContrastBySoundKey[sound.key] };
  }

  if (quizScope) return <IpaQuiz scope={quizScope} returnGroup={quizReturnGroup} onExit={returnGroup => { setActiveGroup(returnGroup); setQuizScope(undefined); }} />;

  return <section className={`ipa-course ${styles.lab}`} lang={locale} aria-labelledby="ipa-course-title">
    <header className="ipa-course-header">
      <div><p className="eyebrow">{text("PHÁT ÂM TIẾNG ANH")}</p><h1 id="ipa-course-title">IPA Pronunciation Lab</h1><p>{text("Học và luyện tập 44 âm tiếng Anh theo từng nhóm.")}</p></div>
      <button className="ipa-primary-action" type="button" onClick={() => startQuiz("all")}><Brain size={18} />{text("Làm bài quiz")}</button>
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
        <strong>{item.title}</strong><span>{text(item.vietnamese)} · {completionCount(item)}</span>
      </button>)}
    </div>

    <div className="ipa-group-heading">
      <div><div className="ipa-title-line"><h2>{group.title}</h2><span>{text(group.vietnamese)}</span><span aria-live="polite">{completionCount(group)}</span></div><p>{text(group.description)}</p></div>
      <div className="ipa-group-actions"><button type="button" onClick={startPractice}><Mic2 size={17} />{text("Luyện cả nhóm")}</button><button type="button" onClick={() => startQuiz(activeGroup)}><Brain size={17} />{text("Quiz nhóm")}</button></div>
    </div>

    <div className="ipa-lessons-grid">
      {group.lessons.map((sound, index) => {
        const key = lessonKey(sound);
        const isDone = completed?.has(key) ?? false;
        return <article className="ipa-lesson-card" id={`ipa-${group.slug}-${index}`} key={sound.symbol}>
          <div className="ipa-lesson-top"><strong>{sound.symbol}</strong>
            <span className={isDone ? styles.statusDone : styles.statusTodo}>
              {isDone ? <Check size={13} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
              {!completed ? "…" : text(isDone ? "Done" : "Todo")}
            </span>
          </div>
          <div className="ipa-examples" lang="en">{sound.examples.map(word => <span key={word}>{word}</span>)}</div>
          <div className="ipa-card-actions">
            <button type="button" onClick={() => setVideoLesson(sound)} aria-label={text("Xem video cho âm {sound}", { sound: sound.symbol })}><Play size={15} />{text("Video")}</button>
            <button type="button" onClick={() => setPracticeLesson(sound)} aria-haspopup="dialog"><Mic2 size={15} />{text("Luyện tập")}</button>
            <button type="button" onClick={() => startQuiz(soundQuizScope(sound))} aria-label={text("Quiz âm {sound}", { sound: sound.symbol })}><Brain size={15} /> Quiz</button>
          </div>
          <div className={styles.secondary}>
          <button className="ipa-guide-button" type="button" onClick={() => setGuideLesson(sound)} aria-label={text("Guide cho âm {sound}", { sound: sound.symbol })} aria-haspopup="dialog"><BookOpen size={15} aria-hidden="true" />{text("Guide")}</button>
          <button className="ipa-listen" type="button" aria-label={`${text("Nghe mẫu")} (${sound.symbol})`} onClick={() => speak(sound)}><Volume2 size={16} aria-hidden="true" />{text("Nghe mẫu")}</button>
          </div>
          <button className={`${styles.completion} ${isDone ? styles.done : ""}`} type="button" onClick={() => void toggle(key)}
            disabled={guest || completionStatus !== "ready" || savingKey !== null} aria-pressed={isDone} aria-busy={savingKey === key}>
            <Check size={16} aria-hidden="true" />
            {guest ? guestCopy[locale].save : savingKey === key ? t.ipaCompletionSaving : isDone ? t.ipaCompletionUnmark : t.ipaCompletionMark}
          </button>
        </article>;
      })}
    </div>
    {!guest && <p className="ipa-progress-note">{t.ipaCompletionNote}</p>}
    {practiceLesson && <IpaPracticeModal key={practiceLesson.key} lesson={practiceLesson} onClose={() => setPracticeLesson(undefined)} />}
    {guideLesson && <IpaGuideModal key={guideLesson.symbol} lesson={guideLesson} onClose={() => setGuideLesson(undefined)} />}
    {videoLesson && <IpaVideoModal lesson={videoLesson} onClose={() => setVideoLesson(undefined)} />}
  </section>;
}
