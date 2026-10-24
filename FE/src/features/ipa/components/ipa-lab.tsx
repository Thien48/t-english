"use client";

import { useMemo, useState } from "react";
import { Brain, Check, Circle, Headphones, Mic2, Play, Volume2 } from "lucide-react";
import { ipaLessonGroups, type IpaGroupSlug, type IpaLesson } from "../lab-catalog";
import type { IpaQuizScope } from "../quiz";
import { IpaQuiz } from "./ipa-quiz";
import { IpaVideoModal } from "./ipa-video-modal";
import { IpaRecorder } from "./ipa-recorder";

type LessonAction = "practice" | null;

export function IpaLab() {
  const [activeGroup, setActiveGroup] = useState<IpaGroupSlug>("monophthongs");
  const [completed, setCompleted] = useState<Set<string>>(() => new Set());
  const [openLesson, setOpenLesson] = useState<string>();
  const [action, setAction] = useState<LessonAction>(null);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [videoLesson, setVideoLesson] = useState<IpaLesson>();
  const [quizScope, setQuizScope] = useState<IpaQuizScope>();
  const [quizReturnGroup, setQuizReturnGroup] = useState<IpaGroupSlug>("monophthongs");
  const group = ipaLessonGroups.find(item => item.slug === activeGroup) ?? ipaLessonGroups[0];

  const completedByGroup = useMemo(() => new Map(ipaLessonGroups.map(item => [
    item.slug,
    item.lessons.filter(sound => completed.has(`${item.slug}:${sound.symbol}`)).length,
  ])), [completed]);

  function selectGroup(slug: IpaGroupSlug) {
    setActiveGroup(slug);
    setOpenLesson(undefined);
    setAction(null);
  }

  function lessonKey(sound: IpaLesson) { return `${group.slug}:${sound.symbol}`; }

  function toggleComplete(sound: IpaLesson) {
    const key = lessonKey(sound);
    setCompleted(current => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }

  function openAction(sound: IpaLesson) {
    if (openLesson === sound.symbol && action === "practice") {
      setOpenLesson(undefined);
      setAction(null);
      return;
    }
    setOpenLesson(sound.symbol);
    setAction("practice");
  }

  function speak(sound: IpaLesson) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setAudioUnavailable(true);
      return;
    }
    setAudioUnavailable(false);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(sound.examples.join(", "));
    utterance.lang = "en-GB";
    utterance.rate = 0.78;
    window.speechSynthesis.speak(utterance);
  }

  const startPractice = () => {
    const firstIncomplete = group.lessons.find(sound => !completed.has(lessonKey(sound))) ?? group.lessons[0];
    openAction(firstIncomplete);
    requestAnimationFrame(() => document.getElementById(`ipa-${group.slug}-${group.lessons.indexOf(firstIncomplete)}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  function startQuiz(scope: IpaQuizScope) {
    setQuizReturnGroup(activeGroup);
    setQuizScope(scope);
  }

  if (quizScope) return <IpaQuiz scope={quizScope} returnGroup={quizReturnGroup} onExit={returnGroup => { setActiveGroup(returnGroup); setQuizScope(undefined); }} />;

  return <section className="ipa-course" aria-labelledby="ipa-course-title">
    <header className="ipa-course-header">
      <div><p className="eyebrow">PHÁT ÂM TIẾNG ANH</p><h1 id="ipa-course-title">IPA Pronunciation Lab</h1><p>Học và luyện tập 44 âm tiếng Anh theo từng nhóm.</p></div>
      <button className="ipa-primary-action" type="button" onClick={() => startQuiz("all")}><Brain size={18} /> Làm bài quiz</button>
    </header>
    {audioUnavailable && <p className="ipa-audio-error" role="alert">Trình duyệt này chưa hỗ trợ giọng đọc. Bạn vẫn có thể mở video hoặc dùng phần hướng dẫn luyện âm.</p>}

    <div className="ipa-group-tabs" role="tablist" aria-label="Nhóm âm IPA">
      {ipaLessonGroups.map(item => <button key={item.slug} type="button" role="tab" aria-selected={item.slug === activeGroup}
        className={item.slug === activeGroup ? "active" : ""} onClick={() => selectGroup(item.slug)}>
        <strong>{item.title}</strong><span>{item.vietnamese} · {completedByGroup.get(item.slug)}/{item.lessons.length} done</span>
      </button>)}
    </div>

    <div className="ipa-group-heading">
      <div><div className="ipa-title-line"><h2>{group.title}</h2><span>{group.vietnamese}</span><span>{completedByGroup.get(group.slug)}/{group.lessons.length} done</span></div><p>{group.description}</p></div>
      <div className="ipa-group-actions"><button type="button" onClick={startPractice}><Mic2 size={17} /> Luyện cả nhóm</button><button type="button" onClick={() => startQuiz(activeGroup)}><Brain size={17} /> Quiz nhóm</button></div>
    </div>

    <div className="ipa-lessons-grid">
      {group.lessons.map((sound, index) => {
        const key = lessonKey(sound);
        const isDone = completed.has(key);
        const isOpen = openLesson === sound.symbol;
        return <article className="ipa-lesson-card" id={`ipa-${group.slug}-${index}`} key={sound.symbol}>
          <div className="ipa-lesson-top"><strong>{sound.symbol}</strong><span className={isDone ? "done" : "todo"}>{isDone ? <Check size={13} /> : <Circle size={13} />}{isDone ? "Done" : "Todo"}</span></div>
          <div className="ipa-examples">{sound.examples.map(word => <span key={word}>{word}</span>)}</div>
          <button className={isDone ? "ipa-complete done" : "ipa-complete"} type="button" onClick={() => toggleComplete(sound)}><Check size={15} /> {isDone ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}</button>
          <div className="ipa-card-actions">
            <button type="button" onClick={() => setVideoLesson(sound)} aria-label={`Xem video cho âm ${sound.symbol}`}><Play size={15} /> Video</button>
            <button type="button" onClick={() => openAction(sound)} aria-expanded={isOpen && action === "practice"} aria-controls={`ipa-recorder-panel-${group.slug}-${index}`}><Mic2 size={15} /> Thu âm</button>
            <button type="button" onClick={() => startQuiz(activeGroup)}><Brain size={15} /> Quiz</button>
          </div>
          <button className="ipa-listen" type="button" onClick={() => speak(sound)}><Volume2 size={16} /> Nghe từ mẫu</button>

          {isOpen && action === "practice" && <div className="ipa-exercise" id={`ipa-recorder-panel-${group.slug}-${index}`} role="region" aria-label={`Thu âm luyện âm ${sound.symbol}`}>
            <div><Headphones size={17} /><strong>Nghe – nhìn – lặp lại</strong></div><p>{sound.guide}</p><p>Đọc chậm ba lần: <b>{sound.examples.join(" · ")}</b></p>
            <IpaRecorder symbol={sound.symbol} referenceText={sound.examples[0]} />
          </div>}
        </article>;
      })}
    </div>
    <p className="ipa-progress-note">Tiến độ chỉ áp dụng trong phiên đang mở. Lưu tiến độ vào tài khoản sẽ được bổ sung cùng module Progress.</p>
    {videoLesson && <IpaVideoModal lesson={videoLesson} onClose={() => setVideoLesson(undefined)} />}
  </section>;
}
