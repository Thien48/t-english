"use client";

import { useIpaText } from "@/i18n/use-ipa-text";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, RotateCcw, Target, Volume2, X } from "lucide-react";
import { ipaLessonGroups, type IpaGroupSlug, type IpaLesson } from "../lab-catalog";
import { allQuizQuestionTypes, buildQuizQuestions, reshuffleQuestions, type IpaQuizAnswer, type IpaQuizQuestion, type IpaQuizQuestionType, type IpaQuizScope } from "../quiz";
import { useQuizSpeech } from "../use-quiz-speech";
import { IpaGuideModal } from "./ipa-guide-modal";
import { useLocale } from "@/i18n/locale-provider";
import { quizPrompt, quizExplanation } from "@/i18n/ipa";
import styles from "./ipa-quiz.module.css";

const sessionNotice = "Kết quả chỉ có trong lượt luyện này, chưa lưu vào tiến độ hoặc chuỗi ngày học.";
const accentNotice = "Chấm theo phiên âm Anh-Anh dùng trong bài (gồm /ʊə/ truyền thống). Giọng đọc tổng hợp có thể khác theo trình duyệt.";

export function IpaQuiz({ scope, returnGroup, onExit }: { scope: IpaQuizScope; returnGroup: IpaGroupSlug; onExit: (group: IpaGroupSlug) => void }) {
  const text = useIpaText();
  const { locale } = useLocale();
  const [questionCount, setQuestionCount] = useState<10 | 20>(10);
  const [questionTypes, setQuestionTypes] = useState<IpaQuizQuestionType[]>(allQuizQuestionTypes);
  const [session, setSession] = useState<{ questions: IpaQuizQuestion[]; round: number; missed: boolean } | null>(null);

  function newSet() {
    const questions = buildQuizQuestions(scope, questionCount, questionTypes);
    setSession(current => ({ questions, round: (current?.round ?? 0) + 1, missed: false }));
  }
  function reviewMissed(questions: IpaQuizQuestion[]) {
    const shuffled = reshuffleQuestions(questions);
    setSession(current => ({ questions: shuffled, round: (current?.round ?? 0) + 1, missed: true }));
  }
  function toggleType(type: IpaQuizQuestionType) {
    setQuestionTypes(current => current.includes(type) ? current.filter(item => item !== type) : [...current, type]);
  }
  if (session) return <QuizSession key={session.round} questions={session.questions} missed={session.missed} onExit={() => onExit(returnGroup)} onNewSet={newSet} onReview={reviewMissed} />;

  return <section className={`${styles.shell} ipa-quiz-shell`} aria-labelledby="quiz-title" lang={locale}>
    <button className="ipa-quiz-close" type="button" onClick={() => onExit(returnGroup)}><X size={18} />{text("Quay lại IPA Lab")}</button>
    <div className="ipa-quiz-setup"><span><Target /></span><p className="eyebrow">IPA QUIZ</p><h1 id="quiz-title">{text("Thiết lập bài kiểm tra")}</h1><p>{scope === "all" ? text("Câu hỏi được phân bố trên toàn bộ 8 nhóm âm.") : text("Tập trung vào nhóm {group}.", { group: ipaLessonGroups.find(group => group.slug === scope)?.title ?? "" })}</p>
      <fieldset className="ipa-quiz-types"><legend>{text("Loại câu hỏi")}</legend>
        <label><input type="checkbox" checked={questionTypes.includes("sound-identification")} onChange={() => toggleType("sound-identification")} /><span><strong>{text("Nhận diện âm")}</strong><small>{text("Chọn từ chứa âm IPA được hỏi.")}</small></span></label>
        <label><input type="checkbox" checked={questionTypes.includes("odd-one-out")} onChange={() => toggleType("odd-one-out")} /><span><strong>Odd One Out</strong><small>{text("Ba từ chứa âm được hỏi, chọn từ không chứa âm đó.")}</small></span></label>
      </fieldset>
      <fieldset className="ipa-quiz-count"><legend>{text("Số câu hỏi")}</legend>{([10, 20] as const).map(count => <label key={count}><input type="radio" name="question-count" checked={questionCount === count} onChange={() => setQuestionCount(count)} />{count}</label>)}</fieldset>
      <button className="ipa-quiz-start" type="button" disabled={!questionTypes.length} onClick={newSet}>{text("Bắt đầu")}</button>
      {!questionTypes.length && <p className="ipa-quiz-setup-error" role="alert">{text("Chọn ít nhất một loại câu hỏi.")}</p>}
      <p className={styles.notice}>{text(sessionNotice)}</p>
    </div>
  </section>;
}

function QuizSession({ questions, missed, onExit, onNewSet, onReview }: {
  questions: IpaQuizQuestion[]; missed: boolean; onExit: () => void; onNewSet: () => void; onReview: (questions: IpaQuizQuestion[]) => void;
}) {
  const text = useIpaText();
  const { locale } = useLocale();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<IpaQuizAnswer[]>([]);
  const [selected, setSelected] = useState<string>();
  const [checked, setChecked] = useState(false);
  const [guide, setGuide] = useState<IpaLesson>();
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const speech = useQuizSpeech();
  const complete = answers.length === questions.length;
  useEffect(() => { if (!complete) title.current?.focus(); }, [currentIndex, complete]);
  useEffect(() => { if (checked) feedback.current?.focus(); }, [checked]);
  const question = questions[currentIndex];
  if (complete) return <QuizResult answers={answers} missed={missed} onNewSet={onNewSet} onExit={onExit} onReview={onReview} />;

  function checkAnswer() { if (!selected || checked) return; speech.stop(); setChecked(true); }
  function nextQuestion() {
    if (!selected || !checked) return;
    speech.stop();
    setAnswers(current => [...current, { question, selectedAnswer: selected, correct: selected === question.correctAnswer }]);
    setSelected(undefined); setChecked(false); setCurrentIndex(current => current + 1);
  }
  function showGuide() {
    speech.stop();
    setGuide(ipaLessonGroups.flatMap(group => group.lessons).find(lesson => lesson.symbol === question.symbol));
  }

  return <section className={`${styles.shell} ipa-quiz-shell`} aria-labelledby="quiz-question" lang={locale}>
    <div className="ipa-quiz-progress"><button type="button" onClick={onExit}><ArrowLeft size={17} />{text("Thoát quiz")}</button><span>{missed ? text("Ôn câu sai · ") : ""}{text("Câu")} {currentIndex + 1}/{questions.length}</span><div role="progressbar" aria-label={text("Số câu đã trả lời")} aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answers.length}><i style={{ width: `${answers.length / questions.length * 100}%` }} /></div></div>
    <article className="ipa-quiz-question"><p>{question.groupTitle} · {question.type === "sound-identification" ? text("Nhận diện âm") : "Odd One Out"}</p>
      <h1 id="quiz-question" ref={title} tabIndex={-1} className={styles.focusTitle}>{quizPrompt(locale, question)}</h1>
      <form onSubmit={event => { event.preventDefault(); checkAnswer(); }}>
        <fieldset className={styles.choices} disabled={checked}><legend>{text("Chọn một đáp án")}</legend><div className="ipa-answer-grid">
          {question.options.map((option, index) => {
            const state = checked ? option.word === question.correctAnswer ? "correct" : option.word === selected ? "wrong" : "muted" : option.word === selected ? "selected" : "";
            return <div className={`ipa-answer-option ${state}`} key={option.word}>
              <label className={styles.choice}>
                <input type="radio" name={`answer-${currentIndex}`} aria-label={checked ? `${text("Chọn {word}", { word: option.word })} ${option.transcription}` : text("Chọn {word}", { word: option.word })} checked={selected === option.word} onChange={() => setSelected(option.word)} />
                <span aria-hidden="true">{String.fromCharCode(65 + index)}</span><strong lang="en">{option.word}{checked && <small>{option.transcription}</small>}</strong>
                {state === "correct" && <Check size={18} aria-hidden="true" />}{state === "wrong" && <X size={18} aria-hidden="true" />}
              </label>
            </div>;
          })}
        </div></fieldset>
        <div className={styles.audioChoices} role="group" aria-label={text("Nghe từ mẫu")}>
          {question.options.map(option => <button key={option.word} type="button" disabled={speech.playingWord === option.word} onClick={() => speech.speak(option.word)} aria-label={text("Nghe phát âm từ {word}", { word: option.word })}><Volume2 size={16} aria-hidden="true" /><span lang="en">{option.word}</span></button>)}
        </div>
        {speech.playingWord && <p className={styles.audioStatus} role="status">{text("Đang phát:")} <span lang="en">{speech.playingWord}</span><button type="button" onClick={speech.stop}>{text("Dừng phát")}</button></p>}
        {speech.audioError && <p className="ipa-audio-error" role="alert">{text("Không phát được từ mẫu. Bạn vẫn có thể làm bài và xem phiên âm khi kiểm tra.")}</p>}
        <button className="ipa-check-answer" type="submit" disabled={!selected || checked}><Check size={17} />{text("Kiểm tra đáp án")}</button>
      </form>
      {checked && <div className={`${styles.feedback} ${selected === question.correctAnswer ? "ipa-answer-feedback correct" : "ipa-answer-feedback wrong"}`} role="status" ref={feedback} tabIndex={-1}>
        <strong>{selected === question.correctAnswer ? text("Chính xác") : text("Chưa chính xác")}</strong><span>{text("Đáp án đúng:")} {quizExplanation(locale, question)}</span>
        <button type="button" className={styles.guide} onClick={showGuide}><BookOpen size={16} />{text("Guide âm {sound}", { sound: question.symbol })}</button>
      </div>}
      <button className="ipa-next-question" type="button" disabled={!checked} onClick={nextQuestion}>{currentIndex === questions.length - 1 ? text("Xem kết quả") : text("Câu tiếp theo")}<ArrowRight size={17} /></button>
      <p className={styles.notice}>{text(accentNotice)}</p>
    </article>
    {guide && <IpaGuideModal lesson={guide} onClose={() => setGuide(undefined)} />}
  </section>;
}

function QuizResult({ answers, missed, onNewSet, onExit, onReview }: { answers: IpaQuizAnswer[]; missed: boolean; onNewSet: () => void; onExit: () => void; onReview: (questions: IpaQuizQuestion[]) => void }) {
  const text = useIpaText();
  const { locale } = useLocale();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  const correct = answers.filter(answer => answer.correct).length;
  const percent = Math.round(correct / answers.length * 100);
  const wrong = answers.filter(answer => !answer.correct);
  const groupStats = ipaLessonGroups.map(group => ({ ...group, answers: answers.filter(answer => answer.question.group === group.slug) })).filter(group => group.answers.length);
  const weakGroups = groupStats.filter(group => group.answers.filter(answer => answer.correct).length / group.answers.length < .7);
  const missedSounds = [...new Set(wrong.map(answer => answer.question.symbol))];
  return <section className={`${styles.shell} ipa-quiz-shell`} aria-labelledby="quiz-result-title" lang={locale}><div className="ipa-result-card">
    <p className="eyebrow">{missed ? text("KẾT QUẢ ÔN CÂU SAI") : text("KẾT QUẢ QUIZ")}</p><h1 id="quiz-result-title" ref={title} tabIndex={-1} className={styles.focusTitle}>{percent >= 80 ? text("Làm rất tốt!") : percent >= 60 ? text("Bạn đang tiến bộ") : text("Hãy luyện thêm nhé")}</h1>
    <div className="ipa-score-ring" aria-label={text("{correct} trên {total} câu đúng", { correct, total: answers.length })}><strong>{percent}%</strong><span>{correct}/{answers.length} {text("đúng")}</span></div>
    <div className="ipa-result-stats"><div><strong>{wrong.length}</strong><span>{text("Câu cần xem lại")}</span></div><div><strong>{weakGroups.length}</strong><span>{text("Nhóm cần củng cố")}</span></div><div><strong>{missedSounds.length}</strong><span>{text("Âm cần luyện")}</span></div></div>
    <div className="ipa-skill-report"><h2>{text("Gợi ý ôn tập trong lượt này")}</h2>{groupStats.map(group => {
      const hits = group.answers.filter(answer => answer.correct).length;
      return <div key={group.slug}><span>{group.title}</span><div><i style={{ width: `${hits / group.answers.length * 100}%` }} /></div><strong>{hits}/{group.answers.length}</strong></div>;
    })}<p>{weakGroups.length ? text("Nên luyện thêm: {groups}.", { groups: weakGroups.map(group => group.title).join(", ") }) : text("Bạn đã trả lời tốt các nhóm trong lượt này.")}</p><p>{text("Số câu mỗi nhóm còn ít; kết quả này chưa đánh giá toàn bộ kỹ năng phát âm.")}</p>{missedSounds.length > 0 && <p>{text("Các âm cần xem lại:")} <b>{missedSounds.join(" · ")}</b></p>}</div>
    <details className="ipa-answer-review"><summary>{text("Xem chi tiết đáp án")} ({answers.length})</summary>{answers.map((answer, index) => <div key={answer.question.id} className={answer.correct ? "correct" : "wrong"}><span>{index + 1}</span><p><strong>{quizPrompt(locale, answer.question)}</strong><small>{text("Bạn chọn:")} <span lang="en">{answer.selectedAnswer}</span> · {text("Đáp án:")} <span lang="en">{answer.question.correctAnswer} {answer.question.answerSymbol}</span></small><small>{quizExplanation(locale, answer.question)}</small></p>{answer.correct ? <Check aria-label={text("Đúng")} /> : <X aria-label={text("Sai")} />}</div>)}</details>
    <div className="ipa-result-actions">{wrong.length > 0 && <button type="button" onClick={() => onReview(wrong.map(answer => answer.question))}><RotateCcw size={17} /> {text("Luyện lại {count} câu sai", { count: wrong.length })}</button>}<button type="button" onClick={onNewSet}><RotateCcw size={17} />{text("Làm đề mới")}</button><button type="button" onClick={onExit}><ArrowLeft size={17} />{text("Quay lại IPA Lab")}</button></div>
    <p className={styles.notice}>{text(sessionNotice)}</p>
  </div></section>;
}
