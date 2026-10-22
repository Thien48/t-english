"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Target, X } from "lucide-react";
import { ipaLessonGroups, type IpaGroupSlug } from "../lab-catalog";
import { buildQuizQuestions, type IpaQuizAnswer, type IpaQuizScope } from "../quiz";

export function IpaQuiz({ scope, returnGroup, onExit }: { scope: IpaQuizScope; returnGroup: IpaGroupSlug; onExit: (group: IpaGroupSlug) => void }) {
  const [length, setLength] = useState<10 | 20>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<IpaQuizAnswer[]>([]);
  const [selected, setSelected] = useState<string>();
  const questions = useMemo(() => length ? buildQuizQuestions(scope, length) : [], [length, scope]);
  const question = questions[currentIndex];

  if (!length) return <section className="ipa-quiz-shell" aria-labelledby="quiz-title">
    <button className="ipa-quiz-close" type="button" onClick={() => onExit(returnGroup)}><X size={18} /> Quay lại IPA Lab</button>
    <div className="ipa-quiz-setup"><span><Target /></span><p className="eyebrow">IPA QUIZ</p><h1 id="quiz-title">Chọn số câu hỏi</h1><p>{scope === "all" ? "Kiểm tra kiến thức trên toàn bộ 8 nhóm âm." : `Tập trung vào nhóm ${ipaLessonGroups.find(group => group.slug === scope)?.title}.`}</p><div><button type="button" onClick={() => setLength(10)}><strong>10 câu</strong><span>Ôn nhanh · khoảng 5 phút</span></button><button type="button" onClick={() => setLength(20)}><strong>20 câu</strong><span>Kiểm tra đầy đủ · khoảng 10 phút</span></button></div></div>
  </section>;

  if (answers.length === questions.length) return <QuizResult answers={answers} onRetry={() => { setCurrentIndex(0); setAnswers([]); setSelected(undefined); }} onExit={() => onExit(returnGroup)} />;

  function submitAnswer(option: string) {
    if (selected || !question) return;
    setSelected(option);
  }

  function nextQuestion() {
    if (!selected || !question) return;
    setAnswers(current => [...current, { question, selectedAnswer: selected, correct: selected === question.correctAnswer }]);
    setSelected(undefined);
    setCurrentIndex(current => current + 1);
  }

  return <section className="ipa-quiz-shell" aria-labelledby="quiz-question">
    <div className="ipa-quiz-progress"><button type="button" onClick={() => onExit(returnGroup)}><ArrowLeft size={17} /> Thoát quiz</button><span>Câu {currentIndex + 1}/{questions.length}</span><div><i style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} /></div></div>
    <article className="ipa-quiz-question"><p>{question.groupTitle} · {question.symbol}</p><h1 id="quiz-question">{question.prompt}</h1><div className="ipa-answer-grid">{question.options.map(option => {
      const state = selected ? option === question.correctAnswer ? "correct" : option === selected ? "wrong" : "muted" : "";
      return <button key={option} type="button" className={state} onClick={() => submitAnswer(option)} disabled={Boolean(selected)}>{option}{state === "correct" && <Check size={18} />}{state === "wrong" && <X size={18} />}</button>;
    })}</div>{selected && <div className={selected === question.correctAnswer ? "ipa-answer-feedback correct" : "ipa-answer-feedback wrong"} role="status"><strong>{selected === question.correctAnswer ? "Chính xác" : "Chưa chính xác"}</strong><span>Đáp án: {question.correctAnswer}</span></div>}<button className="ipa-next-question" type="button" disabled={!selected} onClick={nextQuestion}>{currentIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}<ArrowRight size={17} /></button></article>
  </section>;
}

function QuizResult({ answers, onRetry, onExit }: { answers: IpaQuizAnswer[]; onRetry: () => void; onExit: () => void }) {
  const correct = answers.filter(answer => answer.correct).length;
  const percent = Math.round((correct / answers.length) * 100);
  const groupStats = ipaLessonGroups.map(group => {
    const groupAnswers = answers.filter(answer => answer.question.group === group.slug);
    return { ...group, total: groupAnswers.length, correct: groupAnswers.filter(answer => answer.correct).length };
  }).filter(group => group.total > 0);
  const weakGroups = groupStats.filter(group => group.correct / group.total < .7);
  const missedSounds = [...new Set(answers.filter(answer => !answer.correct).map(answer => answer.question.symbol))];

  return <section className="ipa-quiz-shell" aria-labelledby="quiz-result-title"><div className="ipa-result-card"><p className="eyebrow">KẾT QUẢ QUIZ</p><h1 id="quiz-result-title">{percent >= 80 ? "Làm rất tốt!" : percent >= 60 ? "Bạn đang tiến bộ" : "Hãy luyện thêm nhé"}</h1><div className="ipa-score-ring" aria-label={`${correct} trên ${answers.length} câu đúng`}><strong>{percent}%</strong><span>{correct}/{answers.length} đúng</span></div><div className="ipa-result-stats"><div><strong>{answers.length - correct}</strong><span>Câu cần xem lại</span></div><div><strong>{weakGroups.length}</strong><span>Nhóm cần củng cố</span></div><div><strong>{missedSounds.length}</strong><span>Âm cần luyện</span></div></div>
    <div className="ipa-skill-report"><h2>Phân tích kỹ năng</h2>{groupStats.map(group => <div key={group.slug}><span>{group.title}</span><div><i style={{ width: `${(group.correct / group.total) * 100}%` }} /></div><strong>{group.correct}/{group.total}</strong></div>)}<p>{weakGroups.length ? `Nên luyện thêm: ${weakGroups.map(group => group.title).join(", ")}.` : "Không có nhóm âm yếu dưới 70% trong lượt này."}</p>{missedSounds.length > 0 && <p>Các âm cần xem lại: <b>{missedSounds.join(" · ")}</b></p>}</div>
    <details className="ipa-answer-review"><summary>Xem chi tiết đáp án ({answers.length})</summary>{answers.map((answer, index) => <div key={answer.question.id} className={answer.correct ? "correct" : "wrong"}><span>{index + 1}</span><p><strong>{answer.question.prompt}</strong><small>Bạn chọn: {answer.selectedAnswer} · Đáp án: {answer.question.correctAnswer}</small></p>{answer.correct ? <Check /> : <X />}</div>)}</details>
    <div className="ipa-result-actions"><button type="button" onClick={onRetry}><RotateCcw size={17} /> Làm lại</button><button type="button" onClick={onExit}><ArrowLeft size={17} /> Quay lại IPA Lab</button></div></div></section>;
}
