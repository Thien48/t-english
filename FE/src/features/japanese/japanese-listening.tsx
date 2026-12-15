"use client";

import { useRef, useState } from 'react';
import { Lock, Play, Square } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseListeningCopy } from '@/i18n/japanese-listening';
import { ComprehensionQuestions, LessonPicker } from './comprehension-ui';
import { KanjiFurigana } from './kanji-furigana';
import { listeningDialogues, listeningLessons, listeningLevels, speechLines } from './minna-listening';
import { arrangeOptions, levelOf, type ReadingLevel } from './minna-reading';
import { AudioStatus, PageHead } from './minna-ui';
import { speechRates, useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';
import reading from './japanese-reading.module.css';
import listening from './japanese-listening.module.css';

/**
 * JPN-017: one short Minna-level dialogue per lesson. The learner reads the questions, listens (normal or slow) and answers;
 * the script and translation unlock only after every question is answered, so the items test listening, not reading.
 */
export function JapaneseListening() {
  const { locale } = useLocale();
  const t = japaneseListeningCopy[locale];
  const speech = useJapaneseSpeech();
  const [level, setLevel] = useState<ReadingLevel>(listeningLevels[0]);
  const [lesson, setLesson] = useState(listeningLessons[0]);
  const levelLessons = listeningLessons.filter(value => levelOf(value) === level);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [showScript, setShowScript] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const dialogue = listeningDialogues.find(item => item.lesson === lesson)!;
  const questions = dialogue.questions.map((question, index) => ({ ...question, ...arrangeOptions(question, dialogue.lesson, index) }));
  const answered = answers.filter(answer => answer !== undefined).length;
  const done = answered === questions.length;
  const nextLesson = levelLessons[levelLessons.indexOf(lesson) + 1];

  function reset() { speech.stop(); setAnswers([]); setShowScript(false); }
  function open(value: number) {
    reset(); setLesson(value);
    requestAnimationFrame(() => heading.current?.focus());
  }
  function pickLevel(value: ReadingLevel) {
    if (value === level) return;
    reset(); setLevel(value); setLesson(listeningLessons.find(item => levelOf(item) === value)!);
  }
  function choose(index: number, option: number) {
    if (answers[index] !== undefined) return;
    setAnswers(current => { const next = current.slice(); next[index] = option; return next; });
  }
  function toggle(speed: keyof typeof speechRates) {
    const id = `listening-${dialogue.lesson}-${speed}`;
    if (speech.playingId === id) { speech.stop(); return; }
    speech.speak(id, speechLines(dialogue), { rate: speechRates[speed] });
  }

  return <section className={`${styles.page} ${styles.narrow}`} aria-labelledby="minna-listening-title">
    <PageHead id="minna-listening-title" level={level} title={t.title} meta={t.meta(levelLessons.length)} intro={t.intro}
      aside={<><span className={styles.asideLabel}>{t.lesson(lesson)}</span><span className={styles.asideValue} aria-live="polite">{t.progress(answered, questions.length)}</span><span className={styles.asideNote}>{t.aiNote}</span></>} />
    <LessonPicker id="minna-listening-lessons" levels={listeningLevels} level={level} onLevel={pickLevel} lessons={levelLessons} lesson={lesson} onLesson={open} copy={t} />

    <AppCard as="section" className={reading.passage} aria-labelledby="minna-listening-dialogue">
      <h2 id="minna-listening-dialogue" ref={heading} tabIndex={-1} lang="ja" className={`${reading.passageTitle} ${styles.jp}`}><KanjiFurigana text={dialogue.title} /></h2>
      <p className={listening.situation}><span className={styles.label}>{t.situation}</span> <span lang="vi">{dialogue.situation}</span></p>
      <div className={listening.controls}>
        {(['normal', 'slow'] as const).map(speed => {
          const playing = speech.playingId === `listening-${dialogue.lesson}-${speed}`;
          return <button key={speed} type="button" className={`${styles.button} ${speed === 'normal' ? styles.primary : ''}`} aria-pressed={playing} onClick={() => toggle(speed)}>
            {playing ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{speed === 'normal' ? t.play : t.playSlow}
          </button>;
        })}
      </div>
      <p className={listening.hint}>{t.howTo}</p>
      <AudioStatus speech={speech} locale={locale} />
    </AppCard>

    <ComprehensionQuestions id="minna-listening" lesson={dialogue.lesson} questions={questions} answers={answers} onChoose={choose}
      onRetry={() => open(lesson)} onNext={nextLesson === undefined ? undefined : () => open(nextLesson)} copy={t} />

    <AppCard as="section" className={`${reading.passage} ${listening.script}`} aria-labelledby="minna-listening-script">
      <h2 id="minna-listening-script" className={styles.label}>{t.script}</h2>
      {done
        ? <button type="button" className={styles.button} aria-expanded={showScript} aria-controls="minna-listening-lines" onClick={() => setShowScript(value => !value)}>{showScript ? t.hideScript : t.showScript}</button>
        : <p className={listening.locked}><Lock size={16} aria-hidden="true" />{t.scriptLocked}</p>}
      {done && <ol id="minna-listening-lines" hidden={!showScript} className={listening.lines}>
        {dialogue.lines.map((line, index) => <li key={index} className={listening.line}>
          <span lang="ja" className={`${listening.speaker} ${styles.jp}`}><KanjiFurigana text={line.speaker} /></span>
          <span lang="ja" className={`${listening.text} ${styles.jp}`}><KanjiFurigana text={line.text} /></span>
          <span lang="vi" className={listening.translation}>{line.translation}</span>
        </li>)}
      </ol>}
    </AppCard>
  </section>;
}
