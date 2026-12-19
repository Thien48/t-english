"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { OptionFeedbackText } from "@/components/option-feedback";
import { optionFeedbackCopy } from "@/i18n/option-feedback";
import { ArrowLeft, ArrowRight, Check, Play, RotateCcw, Square, Volume2, X } from "lucide-react";
import { AppSelect } from "@/components/app-select";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { PathBackLink } from "@/components/path-back-link";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useCompactLayout } from "@/components/use-compact-layout";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { useLocale } from "@/i18n/locale-provider";
import { listeningCopy } from "@/i18n/listening";
import { listeningExamCopy } from "@/i18n/listening-exam";
import { listeningPhase2Copy } from "@/i18n/listening-phase2";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import { checkFormField, limitText } from "../exam-listening-logic";
import { completionVerdict, matchVerdict, multiMarks, multiTotal, type CompletionSet, type IeltsListeningSet, type MatchSet } from "../phase2-listening";
import { useScriptSpeech, type Segment } from "../use-script-speech";
import { PlanGraphic } from "./listening-graphics";
import styles from "./listening-practice.module.css";

type Props = { set: IeltsListeningSet; onExit: () => void };
const NONE = "none";

/** One session for the LISTENING-010 IELTS-style item types: plan labelling, matching, multiple answers and completion. */
export function IeltsListeningSession({ set, onExit }: Props) {
  const { locale } = useLocale(); const l = listeningCopy[locale]; const t = listeningToeicCopy[locale]; const x = listeningExamCopy[locale]; const p = listeningPhase2Copy[locale];
  const speech = useScriptSpeech(); const [speed, setSpeed] = useState(1);
  const [picks, setPicks] = useState<Record<string, string>>({}); const [chosen, setChosen] = useState<Record<string, string[]>>({}); const [texts, setTexts] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null); const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  // Finishing marks the lesson in this browser and earns the day's streak credit when signed in; no answers are stored.
  const creditHint = useLessonCompletion("listening", set.id, submitted);
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const compact = useCompactLayout(); const s = lessonStepsCopy[locale];
  const step = useStep(set.kind === "multi" ? set.items.length : 1);

  const busy = speech.state === "starting" || speech.state === "playing";
  const playing = speech.playing === set.id;
  const play = () => { if (!busy) speech.speak(set.id, set.lines, speed); };
  const playLabel = playing ? l[speech.state === "starting" ? "starting" : "playing"] : p.playRecording;
  const playButton = <div className={styles.playerActions}>
    <button className={styles.primary} type="button" disabled={busy} aria-label={p.playRecording} onClick={play}>{playing ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{playLabel}</button>
    {playing && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" />{l.stop}</button>}
  </div>;
  const miniPlayer = compact ? <div className={styles.miniPlayer} role="region" aria-label={p.playRecording}>
    <button type="button" disabled={busy} onClick={play}>{playing ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}<span data-compact-hide="">{playLabel}</span></button>
    {playing && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" /><span data-compact-hide="">{l.stop}</span></button>}
  </div> : null;

  // ---- what is answered, scored and shown -------------------------------------------------------------------
  const answered: boolean[] = set.kind === "match" ? set.items.map(item => picks[item.id] !== undefined && picks[item.id] !== NONE)
    : set.kind === "multi" ? set.items.map(item => (chosen[item.id]?.length ?? 0) === item.answers.length)
      : set.fields.map(field => (texts[field.id] ?? "").trim() !== "");
  const complete = answered.every(Boolean);
  const marks = !submitted ? 0 : set.kind === "match" ? matchVerdict(set, picks).filter(Boolean).length
    : set.kind === "multi" ? set.items.reduce((sum, item) => sum + multiMarks(item, chosen[item.id] ?? []), 0)
      : completionVerdict(set, texts).filter(Boolean).length;
  const total = set.kind === "match" ? set.items.length : set.kind === "multi" ? multiTotal(set) : set.fields.length;
  function retry() { speech.stop(); setPicks({}); setChosen({}); setTexts({}); setSubmitted(false); step.reset(); heading.current?.focus(); }

  const kindLabel = set.kind === "match" ? (set.plan ? p.label : p.match) : set.kind === "multi" ? p.multi : p[set.structure.layout === "notes" ? "notes" : set.structure.layout === "table" ? "table" : "flow"];
  const hint = set.kind === "match" ? (set.plan ? p.labelHint : set.reuse ? p.matchReuseHint : p.matchHint) : set.kind === "multi" ? p.multiHint : p.completionHint;
  const speaker = (segment: Segment) => segment.speaker ? t[segment.speaker] : t.narrator;

  return <section className={styles.panel} aria-labelledby="ielts-listening-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={() => { speech.stop(); onExit(); }}><ArrowLeft size={17} aria-hidden="true" />{l.back}</button><PathBackLink section="listening" id={set.id} /></LessonBackBar>
    <header className={styles.heading}><p className="eyebrow">{p.ielts} · {set.level} · {p.section} {set.section} · {kindLabel}</p><h1 id="ielts-listening-title" ref={heading} tabIndex={-1} lang="en">{set.title}</h1></header>
    <p className={styles.hint}>{hint}</p><p className={styles.accentNote}>{p.accentLimit}</p>
    <div className={styles.toeicControls}>
      <label className={styles.speed}>{l.speed}<AppSelect value={speed} disabled={busy} onValueChange={value => setSpeed(Number(value))}><option value={0.75}>{l.slow} · 0.75×</option><option value={1}>{l.normal} · 1×</option></AppSelect></label>
      {!compact && playButton}
    </div>
    {speech.error && <p role="alert" className={styles.error}>{l[speech.error]}</p>}
    {!submitted && <form className={styles.questions} onSubmit={event => { event.preventDefault(); if (complete) { speech.stop(); setSubmitted(true); } }}>
      <h2 className={compact ? styles.srOnly : undefined}>{l.quiz}</h2>
      {set.kind === "match" && <MatchBody set={set} picks={picks} onPick={(id, key) => setPicks(current => ({ ...current, [id]: key }))} />}
      {set.kind === "multi" && <>
        <StepNavigator count={set.items.length} current={step.index} onSelect={step.go} answered={answered} />
        {set.items.map((item, index) => {
          const picked = chosen[item.id] ?? []; const full = picked.length >= item.answers.length;
          return <fieldset className={styles.question} key={item.id} hidden={index !== step.index} tabIndex={-1} ref={index === step.index ? node => { step.focusRef.current = node; } : undefined}>
            <legend lang="en">{index + 1}. {item.prompt}</legend>
            <p className={styles.multiNote}>{p.pickCount.replace("{n}", String(item.answers.length))} · {p.pickedCount.replace("{done}", String(picked.length)).replace("{n}", String(item.answers.length))}</p>
            {item.options.map(option => <label key={option.key}>
              <input type="checkbox" checked={picked.includes(option.key)} disabled={full && !picked.includes(option.key)}
                onChange={event => setChosen(current => { const now = current[item.id] ?? []; return { ...current, [item.id]: event.target.checked ? [...now, option.key] : now.filter(key => key !== option.key) }; })} />
              <span lang="en"><span className={styles.keyChip}>{option.key}</span> {option.text}</span>
            </label>)}
          </fieldset>;
        })}
      </>}
      {set.kind === "completion" && <CompletionBody set={set} texts={texts} onText={(id, value) => setTexts(current => ({ ...current, [id]: value }))} />}
      {!complete && <p className={styles.hint}>{l.answerAll}</p>}
      <LessonActionBar label={s.actions}>{miniPlayer}
        {set.kind === "multi" && <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>}
        {set.kind === "multi" && !complete && !step.last
          ? <button className={styles.primary} data-action="primary" type="button" onClick={() => step.go(step.index + 1)}>{s.next}<ArrowRight size={17} aria-hidden="true" /></button>
          : <button className={styles.primary} data-action="primary" type="submit" disabled={!complete}>{l.check}</button>}
      </LessonActionBar>
    </form>}
    {submitted && <section className={styles.results} aria-labelledby="ielts-listening-result">
      <h2 id="ielts-listening-result" ref={result} tabIndex={-1}>{l.result}: {marks}/{total} {p.marks}</h2>{creditHint}
      {set.kind === "match" && set.plan && <PlanGraphic plan={{ ...set.plan, showNames: true }} label={p.graphicLabel} />}
      {set.kind === "match" && set.items.map((item, index) => {
        const ok = picks[item.id] === item.answer; const right = set.options.find(option => option.key === item.answer);
        const area = set.plan?.areas.find(candidate => candidate.key === item.answer);
        return <article className={styles.review} key={item.id}><h3 lang="en">{index + 1}. {item.prompt}</h3><Status ok={ok} />
          <p>{x.yourAnswer}: <span lang="en">{picks[item.id] ?? "–"}</span></p><p>{l.answer}: <span lang="en">{item.answer}{right?.text ? ` — ${right.text}` : area ? ` — ${area.name}` : ""}</span></p>
          {!ok && picks[item.id] !== undefined && <OptionFeedbackText lang={locale} render={text => text} chosen={1} item={{ answer: 0, optionNotes: [null, optionFeedbackCopy[locale].shared.match] }} />}
          <p>{x.evidence}: <span lang="en">“{item.evidence}”</span></p></article>;
      })}
      {set.kind === "multi" && set.items.map((item, index) => {
        const picked = chosen[item.id] ?? []; const got = multiMarks(item, picked);
        return <article className={styles.review} key={item.id}><h3 lang="en">{index + 1}. {item.prompt}</h3><Status ok={got === item.answers.length} />
          <p>{p.yourPicks}: <span lang="en">{picked.toSorted().join(", ")}</span> · {got}/{item.answers.length} {p.marks}</p>
          <p>{p.correctLetters}: <span lang="en">{item.answers.map(key => `${key} — ${item.options.find(option => option.key === key)?.text}`).join("; ")}</span></p>
          {picked.some(key => !item.answers.includes(key)) && <OptionFeedbackText lang={locale} render={text => text} chosen={1}
            item={{ answer: 0, optionNotes: [null, optionFeedbackCopy[locale].shared.multi(picked.filter(key => !item.answers.includes(key)).toSorted().join(", "))] }} />}
          {item.evidence.map((quote, quoteIndex) => <p key={quoteIndex}>{x.evidence}: <span lang="en">“{quote}”</span></p>)}</article>;
      })}
      {set.kind === "completion" && set.fields.map((field, index) => {
        const verdict = checkFormField(texts[field.id] ?? "", field);
        return <article className={styles.review} key={field.id}><h3>{p.gap} {index + 1}</h3><Status ok={verdict === "correct"} />
          <p>{x.yourAnswer}: <span lang="en">{texts[field.id]}</span>{verdict === "over-limit" && <> — {x.overLimit}</>}</p>
          <p>{x.accepted}: <span lang="en">{field.accepted.join(" / ")}</span></p><p>{x.evidence}: <span lang="en">“{field.evidence}”</span></p></article>;
      })}
      <details><summary>{t.transcriptAfter}</summary>{set.lines.map((line, index) => <p key={index}><strong lang={locale}>{speaker(line)}:</strong> <span lang="en">{line.text}</span></p>)}</details>
      <LessonActionBar label={s.actions}><button className={styles.primary} data-action="primary" type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{l.retry}</button></LessonActionBar>
    </section>}
  </section>;
}

function Status({ ok }: { ok: boolean }) {
  const { locale } = useLocale(); const l = listeningCopy[locale];
  return <strong>{ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{ok ? l.correct : l.incorrect}</strong>;
}

/** Plan labelling and matching: a list of prompts, each with a letter picker (tap or keyboard; nothing is drag-only). */
function MatchBody({ set, picks, onPick }: { set: MatchSet; picks: Record<string, string>; onPick: (id: string, key: string) => void }) {
  const { locale } = useLocale(); const p = listeningPhase2Copy[locale];
  const usedBy = (key: string) => set.items.find(item => picks[item.id] === key)?.id;
  // On a wide screen the plan (or the lettered options) sits beside the pickers so nothing has to be scrolled back to.
  return <div className={styles.matchLayout}>
    {set.plan ? <PlanGraphic plan={set.plan} label={p.graphicLabel} /> : <ul className={styles.optionList} lang="en">{set.options.map(option => <li key={option.key}><strong>{option.key}</strong><span>{option.text}</span></li>)}</ul>}
    <fieldset className={styles.matchRows}>
      <legend className={styles.srOnly}>{p.chooseLetter}</legend>
      {set.items.map((item, index) => <div className={styles.matchRow} key={item.id}>
        <span lang="en" id={`${set.id}-${item.id}-prompt`}>{index + 1}. {item.prompt}</span>
        <AppSelect value={picks[item.id] ?? NONE} onValueChange={value => onPick(item.id, value)} aria-labelledby={`${set.id}-${item.id}-prompt`}>
          <option value={NONE}>{p.noLetter}</option>
          {set.options.map(option => {
            const taken = !set.reuse && usedBy(option.key) !== undefined && usedBy(option.key) !== item.id;
            return <option key={option.key} value={option.key} disabled={taken}>{option.key}{taken ? ` · ${p.letterUsed}` : ""}</option>;
          })}
        </AppSelect>
      </div>)}
    </fieldset>
  </div>;
}

/** Note, table and flow-chart completion: the whole structure is shown with a text box in every gap. */
function CompletionBody({ set, texts, onText }: { set: CompletionSet; texts: Record<string, string>; onText: (id: string, value: string) => void }) {
  const { locale } = useLocale(); const p = listeningPhase2Copy[locale]; const x = listeningExamCopy[locale];
  const gap = (id: string): ReactNode => {
    const index = set.fields.findIndex(field => field.id === id); const field = set.fields[index]; if (!field) return null;
    return <label className={styles.gap} key={id} lang="en"><span aria-hidden="true">{index + 1}</span>
      <input type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={60} aria-label={`${p.gap} ${index + 1}`} aria-describedby={`${set.id}-limits`} value={texts[id] ?? ""} onChange={event => onText(id, event.target.value)} />
    </label>;
  };
  const fill = (text: string): ReactNode => text.split(/(\{\{[a-z0-9]+\}\})/).map((part, index) => {
    const match = /^\{\{([a-z0-9]+)\}\}$/.exec(part);
    return match ? <Fragment key={index}>{gap(match[1])}</Fragment> : <Fragment key={index}>{part}</Fragment>;
  });
  const limits = [...new Set(set.fields.map(field => limitText(field.limit)))];
  const { structure } = set;
  return <>
    <p lang="en" className={styles.hint}>{set.heading}</p>
    <div className={styles.completion} lang="en">
      {structure.layout === "notes" && structure.groups.map(group => <div className={styles.noteGroup} key={group.title}><h4>{group.title}</h4><ul>{group.rows.map(row => <li key={row}>{fill(row)}</li>)}</ul></div>)}
      {structure.layout === "table" && <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={set.heading}>
        <table className={`${styles.graphicTable} ${styles.stack}`}><thead><tr>{structure.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
          <tbody>{structure.rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th scope="row" key={cellIndex}>{fill(cell)}</th> : <td key={cellIndex} data-label={structure.headers[cellIndex]}>{fill(cell)}</td>)}</tr>)}</tbody></table>
      </div>}
      {structure.layout === "flow" && <ol className={styles.flow}>{structure.steps.map(stepText => <li key={stepText}>{fill(stepText)}</li>)}</ol>}
    </div>
    <div id={`${set.id}-limits`} className={styles.limit}>{x.limitLabel}: {limits.length === 1 ? <span lang="en">{limits[0]}</span>
      : <ul className={styles.limitList} lang="en">{set.fields.map((field, index) => <li key={field.id}>{p.gap} {index + 1}: {limitText(field.limit)}</li>)}</ul>}</div>
  </>;
}
