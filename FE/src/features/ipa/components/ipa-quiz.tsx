"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Target, Volume2, X } from "lucide-react";
import { ipaLessonGroups, type IpaGroupSlug } from "../lab-catalog";
import { allQuizQuestionTypes, buildQuizQuestions, type IpaQuizAnswer, type IpaQuizQuestionType, type IpaQuizScope } from "../quiz";

export function IpaQuiz({ scope, returnGroup, onExit }: { scope: IpaQuizScope; returnGroup: IpaGroupSlug; onExit: (group: IpaGroupSlug) => void }) {
  const [length, setLength] = useState<10 | 20>();
  const [questionCount, setQuestionCount] = useState<10 | 20>(10);
  const [questionTypes, setQuestionTypes] = useState<IpaQuizQuestionType[]>(allQuizQuestionTypes);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<IpaQuizAnswer[]>([]);
  const [selected, setSelected] = useState<string>();
  const [checked, setChecked] = useState(false);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const questions = useMemo(() => length ? buildQuizQuestions(scope, length, questionTypes) : [], [length, questionTypes, scope]);
  const question = questions[currentIndex];

  function toggleQuestionType(type: IpaQuizQuestionType) {
    setQuestionTypes(current => current.includes(type) ? current.filter(item => item !== type) : [...current, type]);
  }

  function speakWord(word: string) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setAudioUnavailable(true);
      return;
    }
    setAudioUnavailable(false);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-GB";
    utterance.rate = 0.78;
    window.speechSynthesis.speak(utterance);
  }

  if (!length) return <section className="ipa-quiz-shell" aria-labelledby="quiz-title">
    <button className="ipa-quiz-close" type="button" onClick={() => onExit(returnGroup)}><X size={18} /> Quay lại IPA Lab</button>
    <div className="ipa-quiz-setup"><span><Target /></span><p className="eyebrow">IPA QUIZ</p><h1 id="quiz-title">Thiết lập bài kiểm tra</h1><p>{scope === "all" ? "Kiểm tra kiến thức trên toàn bộ 8 nhóm âm." : `Tập trung vào nhóm ${ipaLessonGroups.find(group => group.slug === scope)?.title}.`}</p>
      <fieldset className="ipa-quiz-types"><legend>Loại câu hỏi</legend><label><input type="checkbox" checked={questionTypes.includes("minimal-pair")} onChange={() => toggleQuestionType("minimal-pair")} /><span><strong>Minimal Pair</strong><small>Phân biệt từ và âm IPA tương ứng.</small></span></label><label><input type="checkbox" checked={questionTypes.includes("odd-one-out")} onChange={() => toggleQuestionType("odd-one-out")} /><span><strong>Odd One Out</strong><small>Ba từ cùng âm, chọn từ có âm khác.</small></span></label></fieldset>
      <fieldset className="ipa-quiz-count"><legend>Số câu hỏi</legend><label><input type="radio" name="question-count" checked={questionCount === 10} onChange={() => setQuestionCount(10)} />10</label><label><input type="radio" name="question-count" checked={questionCount === 20} onChange={() => setQuestionCount(20)} />20</label></fieldset>
      <button className="ipa-quiz-start" type="button" disabled={questionTypes.length === 0} onClick={() => setLength(questionCount)}>Bắt đầu</button>
      {questionTypes.length === 0 && <p className="ipa-quiz-setup-error" role="alert">Chọn ít nhất một loại câu hỏi.</p>}
    </div>
  </section>;

  if (answers.length === questions.length) return <QuizResult answers={answers} onRetry={() => { setCurrentIndex(0); setAnswers([]); setSelected(undefined); setChecked(false); }} onExit={() => onExit(returnGroup)} />;

  function submitAnswer(option: string) {
    if (checked || !question) return;
    setSelected(option);
  }

  function nextQuestion() {
    if (!selected || !checked || !question) return;
    setAnswers(current => [...current, { question, selectedAnswer: selected, correct: selected === question.correctAnswer }]);
    setSelected(undefined);
    setChecked(false);
    setCurrentIndex(current => current + 1);
  }

  const selectedOption = question.options.find(option => option.word === selected);

  return <section className="ipa-quiz-shell" aria-labelledby="quiz-question">
    <div className="ipa-quiz-progress"><button type="button" onClick={() => onExit(returnGroup)}><ArrowLeft size={17} /> Thoát quiz</button><span>Câu {currentIndex + 1}/{questions.length}</span><div><i style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} /></div></div>
    <article className="ipa-quiz-question"><p>{question.groupTitle} · {question.type === "minimal-pair" ? "Minimal Pair" : "Odd One Out"}</p><h1 id="quiz-question">{question.prompt}</h1><div className="ipa-answer-grid">{question.options.map((option, optionIndex) => {
      const state = checked ? option.word === question.correctAnswer ? "correct" : option.word === selected ? "wrong" : "muted" : option.word === selected ? "selected" : "";
      return <div className={`ipa-answer-option ${state}`} key={`${option.word}-${option.symbol}`}><button className="ipa-answer-choice" type="button" aria-label={checked ? `Chọn ${option.word} ${option.symbol}` : `Chọn ${option.word}`} onClick={() => submitAnswer(option.word)} disabled={checked}><span>{String.fromCharCode(65 + optionIndex)}</span><strong>{option.word}{checked && <small>{option.symbol}</small>}</strong>{state === "correct" && <Check size={18} />}{state === "wrong" && <X size={18} />}</button><button className="ipa-answer-audio" type="button" onClick={() => speakWord(option.word)} aria-label={`Nghe phát âm từ ${option.word}`}><Volume2 size={16} /></button></div>;
    })}</div><button className="ipa-check-answer" type="button" disabled={!selected || checked} onClick={() => setChecked(true)}><Check size={17} /> Kiểm tra đáp án</button>{checked && <div className={selected === question.correctAnswer ? "ipa-answer-feedback correct" : "ipa-answer-feedback wrong"} role="status"><strong>{selected === question.correctAnswer ? "Chính xác" : "Chưa chính xác"}</strong>{selected !== question.correctAnswer && <span>Đáp án đúng là <b>{question.answerWord}</b> {question.answerSymbol}. <b>{selectedOption?.word}</b> thuộc âm {selectedOption?.symbol}, không phải {question.answerSymbol}.</span>}</div>}{audioUnavailable && <p className="ipa-audio-error" role="alert">Trình duyệt này chưa hỗ trợ phát âm từ.</p>}<button className="ipa-next-question" type="button" disabled={!checked} onClick={nextQuestion}>{currentIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}<ArrowRight size={17} /></button></article>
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
