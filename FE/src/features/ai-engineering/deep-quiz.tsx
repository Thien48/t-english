"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleX, RotateCcw } from "lucide-react";
import { OptionFeedbackText } from "@/components/option-feedback";
import { TechnicalText } from "./technical-text";
import styles from "./deep-quiz.module.css";

export type DeepQuizItem = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  optionNotes: (string | null)[];
};
const letters = ["A", "B", "C", "D"];

export function DeepQuiz({ questions, moduleId, topic }: {questions: readonly DeepQuizItem[]; moduleId: string; topic: number}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const item = questions[index];
  const checked = answers[index] !== undefined;
  const current = checked ? answers[index] : choice;
  const count = Object.keys(answers).length;
  const score = questions.filter((q, i) => answers[i] === q.answer).length;
  function focusQuestion() { requestAnimationFrame(() => { const target=heading.current; if(!target)return; target.focus({preventScroll:true}); const rect=target.getBoundingClientRect(); if(rect.top<160||rect.bottom>window.innerHeight-24)target.scrollIntoView({block:"center",behavior:"instant"}); }); }
  function checkAnswer() {
    if(choice===null)return;
    setAnswers(old=>({...old,[index]:choice}));
    requestAnimationFrame(()=>{
      const target=feedbackRef.current;
      if(target&&target.getBoundingClientRect().bottom>window.innerHeight-24)target.scrollIntoView({block:"center",behavior:"instant"});
    });
  }
  function move(next: number) { setIndex(next); setChoice(null); focusQuestion(); }
  function reset() { setAnswers({}); setFinished(false); move(0); }
  if (!item) return <p>Chưa có bộ câu hỏi cho bài này.</p>;
  return <div className={styles.quiz} data-deep-quiz={moduleId+"/"+topic} lang="vi">
    <div className={styles.progress}>
      <span>{finished ? "Hoàn thành" : `Câu ${index+1}/${questions.length}`}</span>
      <span>{count}/{questions.length} đã trả lời</span>
      <progress aria-label="Tiến độ trả lời" max={questions.length} value={count}/>
    </div>
    {finished ? <section className={styles.result} aria-label="Kết quả luyện tập">
      <h4 tabIndex={-1} ref={heading}>Kết quả: {score}/{questions.length} câu đúng</h4>
      <p>{score===questions.length ? "Bạn đã trả lời đúng toàn bộ tình huống." : "Xem lại câu sai và lý do trước khi luyện lại."}</p>
      <div className={styles.reviewGrid}>{questions.map((q,i)=><button key={i} type="button" className={styles.review} onClick={()=>{setFinished(false);move(i);}} aria-label={`Xem lại câu ${i+1}, ${answers[i]===q.answer?"đúng":"sai"}`}><span>{i+1}</span>{answers[i]===q.answer?<CheckCircle2 aria-hidden size={17}/>:<CircleX aria-hidden size={17}/>}</button>)}</div>
      <button type="button" className={styles.primary} onClick={reset}><RotateCcw size={18} aria-hidden/> Luyện lại</button>
    </section> : <>
      <div className={styles.prompt}><h4 ref={heading} tabIndex={-1}><TechnicalText text={item.question}/></h4></div>
      <fieldset className={styles.options} disabled={checked}>
        <legend className={styles.srOnly}>Chọn một đáp án</legend>
        {item.options.map((option,i)=>{
          const state=checked?(i===item.answer?"correct":i===current?"incorrect":"idle"):i===current?"selected":"idle";
          return <label key={i} data-state={state} className={styles.option}>
            <input type="radio" name={`deep-quiz-${moduleId}-${topic}`} checked={current===i} onChange={()=>setChoice(i)} />
            <span className={styles.letter} aria-hidden>{letters[i]}</span>
            <span className={styles.optionText}>{option}</span>
            {checked && i===item.answer ? <CheckCircle2 size={20} aria-label="Đáp án đúng" className={styles.icon}/> : checked && i===current ? <CircleX size={20} aria-label="Đáp án sai" className={styles.icon}/> : null}
          </label>;
        })}
      </fieldset>
      {checked && <div ref={feedbackRef} aria-live="polite" className={styles.feedback} data-quiz-feedback data-correct={current===item.answer}>
        <strong>{current===item.answer?<CheckCircle2 size={19} aria-hidden/>:<CircleX size={19} aria-hidden/>}{current===item.answer?"Chính xác":`Chưa đúng · Đáp án ${letters[item.answer]}`}</strong>
        <OptionFeedbackText item={{...item,explanationBy:"ai",optionNotesBy:"ai"}} chosen={current!} lang="vi" render={value=><TechnicalText text={value}/>}/>
      </div>}
      {count===questions.length && index!==questions.length-1 && <button type="button" className={styles.secondary} onClick={()=>{setFinished(true);focusQuestion();}}>Về kết quả</button>}
      <div className={styles.actions}>
        <button type="button" className={styles.secondary} disabled={index===0} onClick={()=>move(index-1)}><ArrowLeft size={17} aria-hidden/> Câu trước</button>
        {!checked ? <button type="button" className={styles.primary} disabled={choice===null} onClick={checkAnswer}>Kiểm tra đáp án</button> : <button type="button" className={styles.primary} onClick={()=>{if(index===questions.length-1){setFinished(true);focusQuestion();}else move(index+1);}}>{index===questions.length-1?"Xem kết quả":"Câu tiếp theo"}<ArrowRight size={17} aria-hidden/></button>}
      </div>
    </>}
    <p className={styles.note}>Đổi bài sẽ bắt đầu bộ câu hỏi mới.</p>
  </div>;
}
