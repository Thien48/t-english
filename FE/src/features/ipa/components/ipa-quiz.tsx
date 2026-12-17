"use client";

import { LessonBackBar } from "@/components/lesson-back-bar";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { lessonStepsCopy } from "@/i18n/lesson-steps";

import { useIpaText } from "@/i18n/use-ipa-text";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, LogOut, RotateCcw, Target, Volume2, X } from "lucide-react";
import { ipaLessonGroups, type IpaGroupSlug, type IpaLesson } from "../lab-catalog";
import { allQuizQuestionTypes, buildQuizQuestions, reshuffleQuestions, targetPhoneme, type IpaQuizAnswer, type IpaQuizDifficulty, type IpaQuizOption, type IpaQuizQuestion, type IpaQuizQuestionType, type IpaQuizScope } from "../quiz";
import { useQuizSpeech } from "../use-quiz-speech";
import { IpaGuideModal } from "./ipa-guide-modal";
import { useLocale } from "@/i18n/locale-provider";
import { quizPrompt, quizExplanation, quizOptionNote } from "@/i18n/ipa";
import { OptionFeedbackText } from "@/components/option-feedback";
import styles from "./ipa-quiz.module.css";

const sessionNotice = "Kết quả chỉ có trong lượt luyện này, chưa lưu vào tiến độ hoặc chuỗi ngày học.";
const accentNotice = "Chấm theo phiên âm Anh-Anh dùng trong bài (gồm /ʊə/ truyền thống). Giọng đọc tổng hợp có thể khác theo trình duyệt.";
const quizLessons = ipaLessonGroups.flatMap(group => group.lessons);

function lessonForOption(option: IpaQuizOption, fallbackSymbol: string) {
  const fallback = quizLessons.find(lesson => lesson.symbol === fallbackSymbol);
  if (fallback && option.phonemes.includes(targetPhoneme(fallback.symbol))) return fallback;
  return quizLessons.find(lesson => option.phonemes.includes(targetPhoneme(lesson.symbol))) ?? fallback;
}

function HighlightedPrompt({ prompt, symbol }: { prompt: string; symbol: string }) {
  const index = prompt.indexOf(symbol);
  if (index < 0) return prompt;
  return <>{prompt.slice(0, index)}<mark>{symbol}</mark>{prompt.slice(index + symbol.length)}</>;
}

export function IpaQuiz({ scope, returnGroup, onExit }: { scope: IpaQuizScope; returnGroup: IpaGroupSlug; onExit: (group: IpaGroupSlug) => void }) {
  const text = useIpaText();
  const { locale } = useLocale();
  const scopedSound = typeof scope === "object" ? quizLessons.find(lesson => lesson.key === scope.soundKey) : undefined;
  const scopedContrast = typeof scope === "object" ? quizLessons.find(lesson => lesson.key === scope.contrastSoundKey) : undefined;
  const [questionCount, setQuestionCount] = useState<10 | 20>(10);
  const [questionTypes, setQuestionTypes] = useState<IpaQuizQuestionType[]>(allQuizQuestionTypes);
  const [difficulty, setDifficulty] = useState<IpaQuizDifficulty>("basic");
  const [session, setSession] = useState<{ questions: IpaQuizQuestion[]; round: number; missed: boolean } | null>(null);

  function newSet() {
    const questions = buildQuizQuestions(scope, questionCount, questionTypes, Math.random, difficulty);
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
    <LessonBackBar><button className="ipa-quiz-close" type="button" onClick={() => onExit(returnGroup)}><X size={18} />{text("Quay lại IPA Lab")}</button></LessonBackBar>
    <div className="ipa-quiz-setup"><span><Target /></span><p className="eyebrow">IPA QUIZ</p><h1 id="quiz-title">{text("Thiết lập bài kiểm tra")}</h1><p>{scope === "all" ? text("Câu hỏi được phân bố trên toàn bộ 8 nhóm âm.") : scopedSound ? scopedContrast ? text("Tập trung vào âm {sound} và phân biệt với {contrast}.", { sound: scopedSound.symbol, contrast: scopedContrast.symbol }) : text("Tập trung vào âm {sound}.", { sound: scopedSound.symbol }) : text("Tập trung vào nhóm {group}.", { group: ipaLessonGroups.find(group => group.slug === scope)?.title ?? "" })}</p>
      <fieldset className="ipa-quiz-types"><legend>{text("Loại câu hỏi")}</legend>
        <label><input type="checkbox" checked={questionTypes.includes("sound-identification")} onChange={() => toggleType("sound-identification")} /><span><strong>{text("Nghe và nhận diện")}</strong><small>{text("Nghe một từ, rồi chọn đáp án đúng.")}</small></span></label>
        <label><input type="checkbox" checked={questionTypes.includes("odd-one-out")} onChange={() => toggleType("odd-one-out")} /><span><strong>Odd One Out</strong><small>{text("Ba từ chứa âm được hỏi, chọn từ không chứa âm đó.")}</small></span></label>
      </fieldset>
      <fieldset className="ipa-quiz-types"><legend>{text("Độ khó")}</legend>
        {(["basic", "advanced"] as const).map(value => <label key={value}><input type="radio" name="quiz-difficulty" checked={difficulty === value} onChange={() => setDifficulty(value)} /><span><strong>{text(value === "basic" ? "Cơ bản" : "Nâng cao")}</strong><small>{text(value === "basic" ? "Từ quen thuộc, đáp án thường lộ qua chính tả." : "Cặp từ gần âm và chính tả đánh lừa: phải nghe kỹ, không đoán theo chữ.")}</small></span></label>)}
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
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [responses, setResponses] = useState<Record<string, IpaQuizAnswer>>({});
  const [showResults, setShowResults] = useState(false);
  const [feedbackQuestion, setFeedbackQuestion] = useState<string>();
  const [guide, setGuide] = useState<IpaLesson>();
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const speech = useQuizSpeech();
  const question = questions[currentIndex];
  const selected = selections[question.id];
  const response = responses[question.id];
  const checked = Boolean(response);
  const answered = Object.keys(responses).length;
  const answerList = questions.map(item => responses[item.id]).filter((answer): answer is IpaQuizAnswer => Boolean(answer));
  useEffect(() => { if (!showResults) title.current?.focus(); }, [currentIndex, showResults]);
  useEffect(() => { if (feedbackQuestion === question.id) feedback.current?.focus(); }, [feedbackQuestion, question.id]);
  if (showResults) return <QuizResult answers={answerList} missed={missed} onNewSet={onNewSet} onExit={onExit} onReview={onReview} />;

  function checkAnswer() {
    if (!selected || checked) return;
    speech.stop();
    setResponses(current => ({ ...current, [question.id]: { question, selectedAnswer: selected, correct: selected === question.correctAnswer } }));
    setFeedbackQuestion(question.id);
  }
  function moveTo(index: number) {
    speech.stop();
    setGuide(undefined);
    setFeedbackQuestion(undefined);
    setCurrentIndex(index);
  }
  function nextQuestion() {
    if (currentIndex < questions.length - 1) return moveTo(currentIndex + 1);
    if (answered === questions.length) return setShowResults(true);
    const unanswered = questions.findIndex(item => !responses[item.id]);
    if (unanswered >= 0) moveTo(unanswered);
  }
  function showGuide(option: IpaQuizOption) {
    speech.stop();
    setGuide(lessonForOption(option, question.symbol));
  }
  const typeLabel = `${question.type === "sound-identification" ? text("Nghe và nhận diện") : "Odd One Out"}${question.difficulty === "advanced" ? ` · ${text("Nâng cao")}` : ""}`;
  const nextLabel = currentIndex === questions.length - 1 && answered === questions.length ? text("Xem kết quả") : text("Câu sau");
  const cardState = checked ? response?.correct ? styles.questionCorrect : styles.questionWrong : "";

  return <section className={`${styles.shell} ipa-quiz-shell`} aria-labelledby="quiz-question" lang={locale}>
    <LessonBackBar><header className={styles.sessionHeader}>
      <span className={styles.sessionMeta}>{missed ? text("Ôn câu sai · ") : ""}{text("Câu")} {currentIndex + 1} / {questions.length} · {typeLabel}</span>
      <button className={styles.exit} type="button" onClick={() => { speech.stop(); onExit(); }}><LogOut size={17} />{text("Thoát quiz")}</button>
      <div className={styles.progress} role="progressbar" aria-label={text("Tiến độ câu hỏi")} aria-valuemin={1} aria-valuemax={questions.length} aria-valuenow={currentIndex + 1}><i style={{ width: `${(currentIndex + 1) / questions.length * 100}%` }} /></div>
    </header></LessonBackBar>
    <form className={styles.sessionForm} onSubmit={event => { event.preventDefault(); checkAnswer(); }}>
      <article className={`ipa-quiz-question ${styles.questionCard} ${cardState}`} data-quiz-question>
        <h1 id="quiz-question" ref={title} tabIndex={-1} className={styles.focusTitle}><HighlightedPrompt prompt={quizPrompt(locale, question)} symbol={question.symbol} /></h1>
        {question.type === "sound-identification" && <button className={styles.heroAudio} type="button" disabled={speech.playingWord === question.correctAnswer} aria-label={text("Nghe câu hỏi")} aria-pressed={speech.playingWord === question.correctAnswer} onClick={() => speech.speak(question.correctAnswer)}><Volume2 aria-hidden="true" /></button>}
        <fieldset className={styles.choices}><legend className="sr-only">{text("Chọn một đáp án")}</legend><div className={`ipa-answer-grid ${styles.answerGrid}`}>
          {question.options.map((option, index) => {
            const state = checked ? option.word === question.correctAnswer ? "correct" : option.word === response?.selectedAnswer ? "wrong" : "" : option.word === selected ? "selected" : "";
            const optionLesson = lessonForOption(option, question.symbol);
            return <div className={`ipa-answer-option ${styles.option} ${state ? styles[state] : ""} ${state}`} key={option.word}>
              <label className={styles.choice}>
                <input type="radio" name={`answer-${currentIndex}`} disabled={checked} aria-label={checked ? `${text("Chọn {word}", { word: option.word })} ${option.transcription}` : text("Chọn {word}", { word: option.word })} checked={selected === option.word} onChange={() => setSelections(current => ({ ...current, [question.id]: option.word }))} />
                <span className={styles.optionLetter} aria-hidden="true">{String.fromCharCode(65 + index)}</span><strong lang="en"><span>{option.word}</span>{checked && <small>{option.transcription}</small>}</strong>
                {state === "correct" && <Check className={styles.stateIcon} size={19} aria-hidden="true" />}{state === "wrong" && <X className={styles.stateIcon} size={19} aria-hidden="true" />}
              </label>
              {checked && <div className={styles.optionActions}>
                <button type="button" disabled={speech.playingWord === option.word} onClick={() => speech.speak(option.word)} aria-label={text("Nghe phát âm từ {word}", { word: option.word })}><Volume2 size={17} aria-hidden="true" /></button>
                {optionLesson && <button type="button" onClick={() => showGuide(option)} aria-label={text("Guide âm {sound} cho từ {word}", { sound: optionLesson.symbol, word: option.word })}><BookOpen size={17} aria-hidden="true" /></button>}
              </div>}
            </div>;
          })}
        </div></fieldset>
        {speech.audioError && <p className="ipa-audio-error" role="alert">{text("Không phát được từ mẫu. Bạn vẫn có thể làm bài và xem phiên âm khi kiểm tra.")}</p>}
        {checked && response && <div className={`${styles.feedback} ${response.correct ? styles.feedbackCorrect : styles.feedbackWrong}`} role="status" ref={feedback} tabIndex={-1}>
          <strong>{response.correct ? <Check size={17} aria-hidden="true" /> : <X size={17} aria-hidden="true" />}{response.correct ? text("Chính xác") : text("Chưa chính xác")}</strong>{response.correct ? <span>{quizExplanation(locale, question)}</span>
            : <OptionFeedbackText lang={locale} render={text => text} chosen={1}
              item={{ answer: 0, explanation: quizExplanation(locale, question), optionNotes: [null, quizOptionNote(locale, question, response.selectedAnswer) ?? null] }} />}
        </div>}
      </article>
      <nav className={styles.questionNav} aria-label={text("Điều hướng câu hỏi")}>
        {/* UI-010: the check/next action sits in the phone thumb zone; inline on larger screens. */}
        <LessonActionBar label={lessonStepsCopy[locale].actions} className={styles.questionActions}>
          <button type="button" disabled={currentIndex === 0} onClick={() => moveTo(currentIndex - 1)}><ArrowLeft size={17} /><span data-compact-hide="">{text("Câu trước")}</span></button>
          {!checked && <button className={styles.check} data-action="primary" type="submit" disabled={!selected}><Check size={17} />{text("Kiểm tra đáp án")}</button>}
          <button type="button" className={checked ? styles.check : undefined} data-action={checked ? "primary" : undefined} disabled={currentIndex === questions.length - 1 && !checked} onClick={nextQuestion}>{nextLabel}<ArrowRight size={17} /></button>
        </LessonActionBar>
      </nav>
      <p className={styles.answered}>{text("Đã trả lời: {answered}/{total}", { answered, total: questions.length })}</p>
      <p className={styles.notice}>{text(accentNotice)}</p>
    </form>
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
  // Vietnamese learners see Vietnamese group names (UI-011).
  const groupStats = ipaLessonGroups.map(group => ({ ...group, title: locale === "vi" ? group.vietnamese : group.title, answers: answers.filter(answer => answer.question.group === group.slug) })).filter(group => group.answers.length);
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
