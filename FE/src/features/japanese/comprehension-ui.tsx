"use client";

import { Fragment, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { OptionFeedbackText } from '@/components/option-feedback';
import { useReportAnsweredMisses } from '@/features/review/use-report-misses';
import { KanjiFurigana } from './kanji-furigana';
import type { ReadingLevel, ReadingQuestion } from './minna-reading';
import { TurnLines } from './reading-passage-text';
import styles from './japanese-minna.module.css';
import reading from './japanese-reading.module.css';

// Shared by the JPN-016 reading and JPN-017 listening pages: the level/lesson picker and the answered-once question cards.

type PickerCopy = { level: string; lessons: string; lesson: (n: number) => string };

export function LessonPicker({ id, levels, level, onLevel, lessons, lesson, onLesson, copy }: {
  id: string; levels: readonly ReadingLevel[]; level: ReadingLevel; onLevel: (level: ReadingLevel) => void;
  lessons: number[]; lesson: number; onLesson: (lesson: number) => void; copy: PickerCopy;
}) {
  return <section className={reading.lessons} aria-labelledby={id}>
    {levels.length > 1 && <div className={`${styles.segment} ${reading.levels}`} role="group" aria-label={copy.level}>
      {levels.map(value => <button key={value} type="button" className={styles.segmentButton} aria-pressed={value === level} onClick={() => onLevel(value)}>{value}</button>)}
    </div>}
    <h2 id={id} className={styles.label}>{copy.lessons}</h2>
    <div className={styles.lessonGrid} role="group" aria-labelledby={id}>
      {lessons.map(value => <button key={value} type="button" className={styles.lessonChip} aria-pressed={value === lesson} aria-label={copy.lesson(value)} onClick={() => onLesson(value)}>{value}</button>)}
    </div>
  </section>;
}

type QuestionCopy = {
  questions: string; question: (n: number, total: number) => string; answer: string; yourAnswer: string;
  correct: string; incorrect: string; score: (right: number, total: number) => string; retry: string; next: string;
};

/**
 * Questions with options already in display order; each is answered once, then shows the key, the choice and the explanation.
 * `lang` marks a prompt that is not Japanese; `before` renders content ahead of a question card (a part's instruction) and
 * `extra` renders inside the card under its heading (a listen button or a transcript).
 */
export function ComprehensionQuestions({ id, lesson, questions, answers, onChoose, onRetry, onNext, copy, before, extra, reviewKey }: {
  id: string; lesson: number | string; questions: (ReadingQuestion & { lang?: string })[]; answers: (number | undefined)[];
  onChoose: (index: number, option: number) => void; onRetry: () => void; onNext?: () => void; copy: QuestionCopy;
  before?: (index: number) => ReactNode; extra?: (index: number, answered: boolean) => ReactNode;
  /** REVIEW-001: the review key of question `index`; omit for sets that are not part of missed-question review. */
  reviewKey?: (index: number) => string;
}) {
  useReportAnsweredMisses(reviewKey, questions, answers);
  const done = questions.every((_, index) => answers[index] !== undefined);
  const right = questions.filter((question, index) => answers[index] === question.answer).length;
  return <section className={reading.questions} aria-labelledby={`${id}-questions`}>
    <h2 id={`${id}-questions`} className={styles.label}>{copy.questions}</h2>
    {questions.map((question, index) => {
      const chosen = answers[index];
      const isAnswered = chosen !== undefined;
      const correct = chosen === question.answer;
      const headingId = `${id}-q${index}`;
      return <Fragment key={`${lesson}-${index}`}>{before?.(index)}<AppCard as="section" className={reading.question} aria-labelledby={headingId}>
        <h3 id={headingId} className={reading.questionTitle}><span className={styles.muted}>{copy.question(index + 1, questions.length)}</span> {question.question && <span lang={question.lang ?? 'ja'} className={question.lang ? undefined : styles.jp}><KanjiFurigana text={question.question} /></span>}</h3>
        {extra?.(index, isAnswered)}
        <div className={styles.options} role="group" aria-labelledby={headingId}>
          {question.options.map((option, optionIndex) => {
            const isAnswer = optionIndex === question.answer, isChosen = optionIndex === chosen;
            const state = !isAnswered ? '' : isAnswer ? styles.optionCorrect : isChosen ? styles.optionWrong : styles.optionDim;
            return <button key={option} type="button" className={`${styles.option} ${state}`} disabled={isAnswered} aria-pressed={isAnswered ? isChosen : undefined} onClick={() => onChoose(index, optionIndex)}>
              <span className={styles.key} aria-hidden="true">{optionIndex + 1}</span>
              <span lang="ja" className={`${styles.optionText} ${styles.jp}`}><KanjiFurigana text={option} /></span>
              {isAnswered && isAnswer && <span className={styles.optionMark}><Check size={16} aria-hidden="true" />{copy.answer}</span>}
              {isAnswered && isChosen && !isAnswer && <span className={styles.optionMark}><X size={16} aria-hidden="true" />{copy.yourAnswer}</span>}
            </button>;
          })}
        </div>
        <div aria-live="polite">{isAnswered && <div className={styles.feedback}>
          <p className={`${styles.feedbackTitle} ${correct ? styles.feedbackCorrect : styles.feedbackWrong}`}>{correct ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{correct ? copy.correct : copy.incorrect}</p>
          <OptionFeedbackText item={question} chosen={chosen} render={text => <TurnLines text={text} />} lang="vi" />
        </div>}</div>
      </AppCard></Fragment>;
    })}
    <div aria-live="polite">{done && <AppCard as="section" className={reading.result} aria-label={copy.score(right, questions.length)}>
      <p className={reading.score}>{copy.score(right, questions.length)}</p>
      <div className={styles.actionsRow}>
        <button type="button" className={styles.button} onClick={onRetry}>{copy.retry}</button>
        {onNext && <button type="button" className={`${styles.button} ${styles.primary}`} onClick={onNext}>{copy.next}</button>}
      </div>
    </AppCard>}</div>
  </section>;
}
