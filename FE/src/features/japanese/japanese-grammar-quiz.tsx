"use client";

import { Emphasis } from "@/components/emphasis";
import { OptionFeedbackText } from '@/components/option-feedback';
import { useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseMinnaCopy } from '@/i18n/japanese-minna';
import { buildSectionQuiz, type GrammarSection, type QuizQuestion } from './minna-content';
import { Prompt } from './japanese-practice';
import { SpeakButton } from './minna-ui';
import { QuestionGroup2Note } from './special-group2-note';
import type { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';

const ROUND = 8;

/** "Hỏi – đáp" under each form: a short round that checks the section just read, with feedback after every answer. */
export function GrammarSectionQuiz({ section, speech }: { section: GrammarSection; speech: ReturnType<typeof useJapaneseSpeech> }) {
  const { locale } = useLocale();
  const t = japaneseMinnaCopy[locale];
  const d = t.grammar.drill;
  const [round, setRound] = useState<QuizQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusSoon = () => requestAnimationFrame(() => heading.current?.focus());

  const start = () => { speech.stop(); setRound(buildSectionQuiz(section, ROUND)); setIndex(0); setAnswers([]); focusSoon(); };
  const question = round?.[index];
  const answered = answers[index] !== undefined;
  const finished = Boolean(round) && index >= (round?.length ?? 0);
  const right = round ? round.filter((item, at) => answers[at] === item.answer).length : 0;
  const choose = (option: number) => { if (!answered) setAnswers(current => { const next = current.slice(); next[index] = option; return next; }); };
  const next = () => { speech.stop(); setIndex(index + 1); focusSoon(); };
  const correct = question !== undefined && answers[index] === question.answer;

  return <section className={styles.sectionQuiz} aria-labelledby={`grammar-${section.id}-drill`}>
    <h3 id={`grammar-${section.id}-drill`} tabIndex={-1} ref={round && !finished ? undefined : heading}>{d.title}</h3>
    {!round && <>
      <p className={styles.muted}>{d.intro(ROUND)}</p>
      <div className={styles.actionsRow}><button type="button" className={`${styles.button} ${styles.primary}`} onClick={start}>{d.start}</button></div>
    </>}
    {round && question && <div className={styles.quizBody}>
      <div className={styles.questionMeta}><h4 ref={heading} tabIndex={-1}>{t.practice.progress(index + 1, round.length)}</h4><span>{t.lesson(question.lesson)}</span></div>
      <div className={styles.prompt}><Prompt question={question} t={t} /></div>
      <div className={styles.options} role="group" aria-label={t.practice.answer}>
        {question.options.map((option, optionIndex) => {
          const isAnswer = optionIndex === question.answer, isChosen = optionIndex === answers[index];
          const state = !answered ? '' : isAnswer ? styles.optionCorrect : isChosen ? styles.optionWrong : styles.optionDim;
          return <button key={option} type="button" className={`${styles.option} ${state}`} disabled={answered} aria-pressed={answered ? isChosen : undefined} onClick={() => choose(optionIndex)}>
            <span className={styles.key} aria-hidden="true">{optionIndex + 1}</span>
            <span lang={question.optionsLang} className={`${styles.optionText} ${question.optionsLang === 'ja' ? styles.jp : ''}`}>{option}</span>
            {answered && isAnswer && <span className={styles.optionMark}><Check size={16} aria-hidden="true" />{t.practice.answer}</span>}
            {answered && isChosen && !isAnswer && <span className={styles.optionMark}><X size={16} aria-hidden="true" />{t.practice.yourAnswer}</span>}
          </button>;
        })}
      </div>
      <div aria-live="polite">{answered && <div className={styles.feedback}>
        <p className={`${styles.feedbackTitle} ${correct ? styles.feedbackCorrect : styles.feedbackWrong}`}>
          {correct ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{correct ? t.practice.correct : t.practice.incorrect}
        </p>
        {!correct && <p>{t.practice.answer}: <strong lang={question.optionsLang} className={question.optionsLang === 'ja' ? styles.jp : ''}>{question.options[question.answer]}</strong></p>}
        <OptionFeedbackText item={question} chosen={answers[index] ?? -1} render={text => <Emphasis text={text} />} lang="vi" />
      </div>}</div>
      {answered && <QuestionGroup2Note key={question.id} question={question} />}
      {answered && <div className={styles.actionsRow}>
        {question.speak && <SpeakButton id={`drill-${question.id}`} text={question.speak} label={`${t.listen} ${question.speak}`} speech={speech} />}
        <button type="button" className={`${styles.button} ${styles.primary}`} onClick={next}>{index < round.length - 1 ? t.practice.next : t.practice.finish}</button>
      </div>}
    </div>}
    {round && finished && <div className={styles.quizBody}>
      <p className={styles.score} role="status">{right}/{round.length}<span className="sr-only"> {t.practice.score(right, round.length)}</span></p>
      <div className={styles.actionsRow}><button type="button" className={`${styles.button} ${styles.primary}`} onClick={start}><RotateCcw size={18} aria-hidden="true" />{d.again}</button></div>
    </div>}
  </section>;
}
