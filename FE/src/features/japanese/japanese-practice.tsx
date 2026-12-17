"use client";

import { Emphasis } from "@/components/emphasis";
import { OptionFeedbackText } from '@/components/option-feedback';
import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { reorderOptions } from '@/lib/option-feedback';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseMinnaCopy } from '@/i18n/japanese-minna';
import { buildQuiz, lessonRanges, lessons, quizKinds, shuffle, type QuizKind, type QuizQuestion } from './minna-content';
import { AudioStatus, PageHead, SpeakButton } from './minna-ui';
import { QuestionGroup2Note } from './special-group2-note';
import { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';

type Copy = (typeof japaneseMinnaCopy)['vi'];
const ranges = lessonRanges;
const counts = [10, 20, 30, 50];

export function Prompt({ question, t }: { question: QuizQuestion; t: Copy }) {
  const p = question.prompt;
  const lead = (text: string) => <p className={styles.promptLead}>{text}</p>;
  switch (p.type) {
    case 'meaningOf': return <>{lead(t.practice.prompts.meaningOf)}<p lang="ja" className={`${styles.promptBig} ${styles.jp}`}>{p.word}</p>{p.reading && <p lang="ja" className={`${styles.muted} ${styles.jp}`}>{p.reading}</p>}</>;
    case 'wordFor': return <>{lead(t.practice.prompts.wordFor)}<p lang="vi" className={styles.promptText}>{p.meaning}</p></>;
    case 'readingOf': return <>{lead(t.practice.prompts.readingOf)}<p lang="ja" className={`${styles.promptBig} ${styles.jp}`}>{p.word}</p><p lang="vi" className={styles.muted}>{p.meaning}</p></>;
    case 'kanji': return <>{lead(t.practice.prompts.kanji)}<p lang="ja" className={`${styles.promptKanji} ${styles.jp}`}>{p.character}</p></>;
    case 'kanjiWord': return <>{lead(t.practice.prompts.kanjiWord)}<p lang="ja" className={`${styles.promptBig} ${styles.jp}`}>{p.word}</p><p lang="vi" className={styles.muted}>{p.meaning}</p></>;
    case 'conjugate': return <>{lead(`${t.practice.prompts.conjugate} ${t.forms[p.form]}`)}<p lang="ja" className={`${styles.promptBig} ${styles.jp}`}>{p.word}</p>{p.reading && <p lang="ja" className={`${styles.muted} ${styles.jp}`}>{p.reading}</p>}<p className={styles.muted}><span lang="vi">{p.meaning}</span> · {t.groups[p.group]}</p></>;
    case 'blank': return <>{lead(t.practice.prompts.blank)}<p lang="ja" className={`${styles.promptText} ${styles.jp}`}>{p.sentence}</p></>;
    case 'phraseMeaning': return <>{lead(t.practice.prompts.phraseMeaning)}<p lang="ja" className={`${styles.promptText} ${styles.jp}`}>{p.text}</p><p className={styles.muted}>{t.practice.prompts.situation}: <span lang="vi">{p.situation}</span></p></>;
    case 'sentenceFor': return <>{lead(t.practice.prompts.phraseFor)}<p lang="vi" className={styles.promptText}>“{p.meaning}”</p><p lang="ja" className={`${styles.muted} ${styles.jp}`}>{p.pattern}</p></>;
    case 'phraseFor': return <>{lead(t.practice.prompts.phraseFor)}<p lang="vi" className={styles.promptText}>“{p.meaning}”</p><p className={styles.muted}>{t.practice.prompts.situation}: <span lang="vi">{p.situation}</span></p></>;
  }
}

/** Plain-text summary of a prompt for the post-round review list. */
function promptSummary(question: QuizQuestion, t: Copy) {
  const p = question.prompt;
  switch (p.type) {
    case 'meaningOf': case 'readingOf': case 'kanjiWord': return p.word;
    case 'wordFor': return p.meaning;
    case 'kanji': return p.character;
    case 'conjugate': return `${p.word} → ${t.forms[p.form]}`;
    case 'blank': return p.sentence;
    case 'phraseMeaning': return p.text;
    case 'phraseFor': case 'sentenceFor': return p.meaning;
  }
}

export function JapanesePractice() {
  const { locale } = useLocale();
  const t = japaneseMinnaCopy[locale];
  const speech = useJapaneseSpeech();
  const [selected, setSelected] = useState<Set<number>>(() => new Set(lessons));
  const [kinds, setKinds] = useState<Set<QuizKind>>(() => new Set(quizKinds));
  const [count, setCount] = useState(20);
  const [hint, setHint] = useState<string | null>(null);
  const [round, setRound] = useState<QuizQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const question = round?.[index];
  const answered = answers[index] !== undefined;

  useEffect(() => { if (round && !finished) questionHeading.current?.focus(); }, [round, index, finished]);
  useEffect(() => { if (answered) nextButton.current?.focus(); }, [answered]);

  function start(list?: QuizQuestion[]) {
    speech.stop();
    if (!list) {
      if (!selected.size) { setHint(t.practice.noLessons); return; }
      if (!kinds.size) { setHint(t.practice.noKinds); return; }
      list = buildQuiz({ lessons: [...selected], kinds: [...kinds], count });
      if (!list.length) { setHint(t.practice.noQuestions); return; }
    }
    setHint(null); setRound(list); setIndex(0); setAnswers([]); setFinished(false);
  }
  function choose(option: number) {
    if (!question || answered) return;
    setAnswers(current => { const next = current.slice(); next[index] = option; return next; });
  }
  function next() {
    speech.stop();
    if (!round) return;
    if (index < round.length - 1) setIndex(index + 1); else setFinished(true);
  }
  function backToSetup() { speech.stop(); setRound(null); setFinished(false); requestAnimationFrame(() => startButton.current?.focus()); }
  function quit() { if (answers.some(answer => answer !== undefined)) { speech.stop(); setFinished(true); } else backToSetup(); }

  useEffect(() => {
    if (!round || finished) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || (event.target as HTMLElement)?.closest?.('input, textarea, select, [role="listbox"]')) return;
      if (/^[1-4]$/.test(event.key) && !answered) { event.preventDefault(); choose(Number(event.key) - 1); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  if (round && finished) {
    const done = answers.filter(answer => answer !== undefined).length;
    const right = round.filter((item, i) => answers[i] === item.answer).length;
    const wrong = round.map((item, i) => [item, answers[i]] as const).filter(([item, answer]) => answer !== undefined && answer !== item.answer);
    const percent = done ? Math.round(right / done * 100) : 0;
    const band = percent >= 90 ? 0 : percent >= 70 ? 1 : percent >= 50 ? 2 : 3;
    return <section className={styles.page} aria-labelledby="minna-result-title">
      <div className={styles.quiz}>
        <AppCard as="section" className={styles.result}>
          <h1 id="minna-result-title" tabIndex={-1}>{t.practice.result}</h1>
          <p className={styles.score}>{right}/{done}</p>
          <p><strong>{percent}%</strong> · {t.practice.bands[band]}</p>
          <p className="sr-only">{t.practice.score(right, done)}</p>
          <div className={`${styles.actionsRow} ${styles.centered}`}>
            {wrong.length > 0 && <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => start(shuffle(wrong.map(([item]) => reorderOptions(item, shuffle(item.options.map((_, at) => at))))))}>{t.practice.redo(wrong.length)}</button>}
            <button type="button" className={styles.button} onClick={() => start()}>{t.practice.again}</button>
            <button type="button" className={styles.button} onClick={backToSetup}>{t.practice.setup}</button>
          </div>
          {wrong.length > 0 && <>
            <h2 className={styles.label}>{t.practice.review}</h2>
            <ul className={styles.reviewList}>{wrong.map(([item, answer]) => <li key={item.id} className={styles.reviewItem}>
              <p lang={item.prompt.type === 'wordFor' || item.prompt.type === 'phraseFor' || item.prompt.type === 'sentenceFor' ? 'vi' : 'ja'} className={styles.jp}>{promptSummary(item, t)}</p>
              <p><span className="sr-only">{t.practice.yourAnswer}: </span><span lang={item.optionsLang} className={styles.reviewWrong}>{item.options[answer]}</span> → <span className="sr-only">{t.practice.answer}: </span><span lang={item.optionsLang} className={styles.reviewRight}>{item.options[item.answer]}</span></p>
              <OptionFeedbackText item={item} chosen={answer} render={text => <Emphasis text={text} />} lang="vi" className={styles.muted} />
            </li>)}</ul>
          </>}
        </AppCard>
      </div>
    </section>;
  }

  if (round && question) {
    const chosen = answers[index];
    const correct = chosen === question.answer;
    return <section className={styles.page} aria-label={t.practice.title}>
      <div className={styles.quiz}>
        <div className={styles.quizBar}>
          <button type="button" className={styles.button} onClick={quit}><X size={18} aria-hidden="true" />{t.practice.quit}</button>
          <div className={styles.progress} role="progressbar" aria-label={t.practice.progress(index + 1, round.length)} aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={index}><span style={{ width: `${index / round.length * 100}%` }} /></div>
          <span className={styles.muted}>{index + 1} / {round.length}</span>
        </div>
        <AppCard as="section" className={styles.question} aria-labelledby="minna-question-title">
          <div className={styles.questionMeta}><h2 id="minna-question-title" ref={questionHeading} tabIndex={-1}>{t.practice.kindNames[question.kind].name} · {t.practice.progress(index + 1, round.length)}</h2><span>{t.lesson(question.lesson)}</span></div>
          <div className={styles.prompt}><Prompt question={question} t={t} /></div>
          <div className={styles.options} role="group" aria-label={t.practice.answer}>
            {question.options.map((option, optionIndex) => {
              const isAnswer = optionIndex === question.answer, isChosen = optionIndex === chosen;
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
            <p className={`${styles.feedbackTitle} ${correct ? styles.feedbackCorrect : styles.feedbackWrong}`}>{correct ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{correct ? t.practice.correct : t.practice.incorrect}</p>
            {!correct && <p>{t.practice.answer}: <strong lang={question.optionsLang} className={question.optionsLang === 'ja' ? styles.jp : ''}>{question.options[question.answer]}</strong></p>}
            <OptionFeedbackText item={question} chosen={chosen!} render={text => <Emphasis text={text} />} lang="vi" />
          </div>}</div>
          {answered && <QuestionGroup2Note key={question.id} question={question} />}
          {answered && <div className={styles.actionsRow}>
            {question.speak && <SpeakButton id={`practice-${question.id}`} text={question.speak} label={`${t.listen} ${question.speak}`} speech={speech} />}
            <button ref={nextButton} type="button" className={`${styles.button} ${styles.primary}`} onClick={next}>{index < round.length - 1 ? t.practice.next : t.practice.finish}</button>
          </div>}
          <AudioStatus speech={speech} locale={locale} />
          <p className={styles.muted}>{t.practice.keyboard}</p>
        </AppCard>
      </div>
    </section>;
  }

  const sorted = [...selected].sort((a, b) => a - b);
  const toggleLesson = (lesson: number) => setSelected(current => { const next = new Set(current); if (next.has(lesson)) next.delete(lesson); else next.add(lesson); return next; });
  // "Bài 1–5, 8" rather than a truncated list of numbers.
  const lessonText = sorted.length === lessons.length ? `${t.allLessons}` : sorted.reduce<[number, number][]>((runs, lesson) => {
    const last = runs.at(-1);
    if (last && lesson === last[1] + 1) last[1] = lesson; else runs.push([lesson, lesson]);
    return runs;
  }, []).map(([from, to]) => from === to ? t.lesson(from) : `${t.lesson(from)}–${to}`).join(', ');
  const isRange = (from: number, to: number) => sorted.length === to - from + 1 && sorted[0] === from && sorted.at(-1) === to;
  const summary = sorted.length ? t.practice.summary(lessonText, kinds.size, count) : t.practice.noLessons;
  return <section className={`${styles.page} ${styles.narrow}`} aria-labelledby="minna-practice-title">
    <PageHead id="minna-practice-title" title={t.practice.title} intro={t.practice.intro}
      aside={<><span className={styles.asideLabel}>{t.practice.choice}</span><span className={styles.asideValue} aria-live="polite">{summary}</span><span className={styles.asideNote}>{t.reviewed}</span></>} />
    <div className={`${styles.workPanel} ${styles.setup}`}>
      <section className={styles.step} aria-labelledby="minna-lessons">
        <h2 id="minna-lessons">{t.practice.lessons}</h2>
        <p className={styles.stepHint}>{t.practice.lessonsHint}</p>
        <div className={styles.quick}>
          {ranges.map(([from, to]) => <button key={from} type="button" className={styles.pill} aria-pressed={isRange(from, to)} onClick={() => { setHint(null); setSelected(new Set(lessons.filter(lesson => lesson >= from && lesson <= to))); }}>{t.lesson(from)}–{to}</button>)}
          <button type="button" className={styles.pill} aria-pressed={sorted.length === lessons.length} onClick={() => { setHint(null); setSelected(new Set(lessons)); }}>{t.practice.quickAll}</button>
          <button type="button" className={styles.pill} onClick={() => setSelected(new Set())}>{t.practice.quickNone}</button>
        </div>
        <div className={styles.lessonGrid} role="group" aria-labelledby="minna-lessons">
          {lessons.map(lesson => <button key={lesson} type="button" className={styles.lessonChip} aria-pressed={selected.has(lesson)} aria-label={t.lesson(lesson)} onClick={() => { setHint(null); toggleLesson(lesson); }}>
            {selected.has(lesson) && <Check size={14} aria-hidden="true" />}{lesson}
          </button>)}
        </div>
        <p className={styles.stepHint} aria-live="polite">{sorted.length ? `${t.practice.selected(sorted.length)}: ${lessonText}` : t.practice.noLessons}</p>
      </section>
      <section className={styles.step} aria-labelledby="minna-kinds">
        <h2 id="minna-kinds">{t.practice.kinds}</h2>
        <p className={styles.stepHint}>{t.practice.kindsHint}</p>
        <fieldset className={styles.kinds}><legend className="sr-only">{t.practice.kinds}</legend>
          {quizKinds.map(kind => <label key={kind} className={styles.kind}><input type="checkbox" checked={kinds.has(kind)} onChange={event => { setHint(null); setKinds(current => { const next = new Set(current); if (event.target.checked) next.add(kind); else next.delete(kind); return next; }); }} /><span><b>{t.practice.kindNames[kind].name}</b><small>{t.practice.kindNames[kind].description}</small></span></label>)}
        </fieldset>
      </section>
      <section className={styles.step} aria-labelledby="minna-count">
        <h2 id="minna-count">{t.practice.count}</h2>
        <div className={styles.segment} role="group" aria-labelledby="minna-count">
          {counts.map(value => <button key={value} type="button" className={styles.segmentButton} aria-pressed={count === value} onClick={() => setCount(value)}>{t.practice.questions(value)}</button>)}
        </div>
      </section>
      <div className={styles.startBar}>
        <p className={styles.startSummary}>{summary}</p>
        <button ref={startButton} type="button" className={`${styles.button} ${styles.primary} ${styles.startButton}`} onClick={() => start()}>{t.practice.start}</button>
        <p role="status" className={`${styles.hint} ${hint ? styles.hintError : ''}`}>{hint}</p>
      </div>
    </div>
    <p className={styles.footer}>{t.sourceNote}</p>
  </section>;
}
