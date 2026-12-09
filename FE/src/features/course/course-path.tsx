"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, BookText, Check, ClipboardCheck, Headphones, Layers, Mic2, PenLine, Radio, type LucideIcon } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { useFinishedLessons } from "@/components/use-finished-lessons";
import { useGuest } from "@/features/guest/guest-context";
import { grammarPointById } from "@/features/grammar/points";
import { useLevelCheckRecord } from "@/features/onboarding/use-level-check-record";
import { ETS_FORMAT_URL, setInfo } from "@/features/toeic-path/schedule";
import { strategyTips } from "@/features/toeic-path/guide";
import { useWordSetStore } from "@/features/word-sets/use-word-set-store";
import { coursePathCopy, type CoursePathCopy } from "@/i18n/course-path";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale, type LearningContentLocale } from "@/i18n/messages";
import { toeicPathCopy } from "@/i18n/toeic-path";
import type { LessonSlot } from "./model";
import { currentUnit, isLessonDone, nextLesson, unitDone, useCoursePathStore, useRecordedLessons, type ProgressSources } from "./course-progress";
import { courseUnits, isMock, lessonMark, stagesFor, startUnitForLevel, TOTAL_UNITS, unitMinutes, type CourseUnit, type ExamFocus, type IeltsVariant, type UnitLesson } from "./phase1-units";
import { isPractice, isSelfReview } from "./ielts-track-units";
import { isStrategy, isTimed, type TimedKind } from "./toeic-track-units";
import { SPEAKING_DESCRIPTORS_URL, speakingDescriptors, WRITING_DESCRIPTORS_URL, writingDescriptors, type Descriptor } from "./ielts-descriptors";
import { useLastMockResult } from "@/features/tests/mock-result";
import styles from "./course-path.module.css";

const icons: Record<LessonSlot, LucideIcon> = { vocabulary: Layers, pronunciation: Radio, grammar: BookText, listening: Headphones, reading: BookOpen, speaking: Mic2, writing: PenLine, review: ClipboardCheck };
const params: Record<UnitLesson["section"], string | null> = { listening: "lesson", reading: "lesson", speaking: "lesson", writing: "lesson", grammar: "point", ipa: "group", "word-sets": "set", tests: null };
const hrefOf = (base: string, lesson: UnitLesson, variant: IeltsVariant) => { if (isMock(lesson)) return `${base}/tests?mock=${lesson.id.slice(5)}`; if (isTimed(lesson)) return `${base}/tests?${lesson.id === "timed-full" ? "full" : "mock"}=toeic`; if (isStrategy(lesson)) return "#course-strategy"; if (isPractice(lesson)) return `${base}/tests?full=${variant}`; if (isSelfReview(lesson)) return "#course-self-review"; const param = params[lesson.section]; return `${base}/${lesson.section}${param ? `?${param}=${encodeURIComponent(lesson.id)}` : ""}`; };

/** Label and its language: lesson titles are English content; the rest follows the learning-content locale. */
function labelOf(lesson: UnitLesson, unit: CourseUnit, t: CoursePathCopy, content: LearningContentLocale, ipaLabels: Record<string, string>, wordsLabel: (topic: string, n: number) => string): { text: string; lang?: string } {
  switch (lesson.slot) {
    case "vocabulary": { const info = setInfo.get(lesson.id); return { text: info ? wordsLabel(content === "vi" ? info.titleVi : info.titleEn, info.number) : lesson.id }; }
    case "pronunciation": return { text: ipaLabels[lesson.id] ?? lesson.id };
    case "grammar": { const point = grammarPointById.get(lesson.id); return { text: point ? point.title[content] ?? point.title.en : lesson.id }; }
    case "review": if (isTimed(lesson)) return { text: t.timed[lesson.id.slice(6) as TimedKind] };
      if (isStrategy(lesson)) { const tip = strategyTips[lesson.id.slice(9)]; return { text: t.strategyLabel(tip ? tip.title[content] : lesson.id) }; }
      return { text: isMock(lesson) ? t.mock(lesson.id.slice(5) as ExamFocus) : isPractice(lesson) ? t.practiceTest : isSelfReview(lesson) ? t.selfReviewLabel : t.checkpoint(unit.number) };
    default: return { text: lesson.title, lang: "en" };
  }
}

export function CoursePath() {
  const { locale } = useLocale(); const t = coursePathCopy[locale]; const content = learningContentLocale(locale);
  const ipaLabels = toeicPathCopy[locale].ipaGroups as Record<string, string>; const wordsLabel = toeicPathCopy[locale].wordsLabel;
  const guest = useGuest(); const base = guest ? "/guest" : "/home";
  const store = useCoursePathStore(!guest);
  const { finished } = useFinishedLessons();
  const words = useWordSetStore();
  const { recorded, failed } = useRecordedLessons(!guest);
  const levelCheck = useLevelCheckRecord();
  const [picking, setPicking] = useState(false);
  const [viewUnit, setViewUnit] = useState<number | null>(null);
  const unitHeading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => { if (moveFocus.current) { moveFocus.current = false; unitHeading.current?.focus(); } });

  const header = <header className={styles.header}><h1 id="course-path-title">{t.title}</h1></header>;
  if (!store.ready) return <section className={styles.page} aria-labelledby="course-path-title">{header}<p role="status" className={styles.muted}>{t.loading}</p></section>;

  const level = levelCheck.record?.status === "done" ? levelCheck.record.level : null;
  if (!store.start || picking) return <section className={styles.page} aria-labelledby="course-path-title">
    <header className={styles.header}><h1 id="course-path-title">{t.title}</h1><p className={styles.muted}>{t.intro}</p></header>
    <AppCard as="section" className={styles.card} aria-labelledby="course-start-title">
      <h2 id="course-start-title">{t.startTitle}</h2>
      <p className={styles.muted}>{level === "B1" ? t.aboveRange(level) : level ? t.suggested(level) : t.startIntro}</p>
      <ul className={styles.startOptions}>{t.startOptions.map(option => {
        const suggested = option.level === level;
        return <li key={option.level}><button type="button" className={styles.startOption} data-suggested={suggested ? "" : undefined} aria-pressed={store.start === startUnitForLevel[option.level]}
          onClick={() => { store.setStart(startUnitForLevel[option.level]); setPicking(false); setViewUnit(null); moveFocus.current = true; }}>
          <span className={styles.levelCode}>{option.level}</span><span><strong>{option.label}</strong><span>{option.description}</span></span><ArrowRight size={18} aria-hidden="true" />
        </button></li>;
      })}</ul>
      <div className={styles.row}>
        {!level && <Link className={styles.textLink} href={`${base}/english`}>{t.takeCheck}</Link>}
        {level === "B1" && <Link className={styles.textLink} href={`${base}/toeic-path`}>{t.examPaths}</Link>}
        {picking && <button type="button" className={styles.button} onClick={() => setPicking(false)}>{t.cancel}</button>}
      </div>
    </AppCard>
  </section>;

  const sources: ProgressSources = { finished, recorded, wordProgress: words.progress, marks: store.marks };
  const focus: ExamFocus = store.focus ?? "toeic";
  const variant: IeltsVariant = store.variant ?? "academic";
  const units = courseUnits(focus, variant);
  const current = currentUnit(units, store.start, sources);
  const unit = units.find(item => item.number === viewUnit) ?? current;
  const isCurrent = unit.number === current.number;
  const done = unitDone(unit, sources); const total = unit.lessons.length;
  const next = nextLesson(unit, sources);
  const everything = units.every(item => item.number < store.start! || unitDone(item, sources) === item.lessons.length);
  const nextLabel = next ? labelOf(next, unit, t, content, ipaLabels, wordsLabel) : null;

  return <section className={styles.page} aria-labelledby="course-path-title">
    {header}
    <AppCard as="section" className={styles.unitCard} aria-labelledby="course-unit-title">
      <p className={styles.eyebrow}>{isCurrent ? t.current : t.viewing} · {t.stage(unit.stage)} · {unit.cefr}</p>
      <h2 id="course-unit-title" ref={unitHeading} tabIndex={-1}>{t.unit(unit.number)}: {unit.title[content]}</h2>
      <p className={styles.meta}>{t.minutes(unitMinutes(unit))} · {t.doneCount(done, total)}</p>
      <div className={styles.meter} aria-hidden="true"><span style={{ width: `${Math.round(done / total * 100)}%` }} /></div>
      {next ? (() => {
        const href = hrefOf(base, next, variant);
        const body = <><span>{t.continue}<span className={styles.nextName}>: {t.slots[next.slot]} · <span lang={nextLabel?.lang}>{nextLabel?.text}</span></span></span><ArrowRight size={18} aria-hidden="true" /></>;
        return href.startsWith("#") ? <a className={styles.primary} data-action="primary" href={href}>{body}</a> : <Link className={styles.primary} data-action="primary" href={href}>{body}</Link>;
      })() : <p className={styles.doneNote} role="status"><Check size={18} aria-hidden="true" />{everything ? t.allDone : t.finishedUnit}</p>}
      {unit.stage === "1C" && <FocusPicker focus={focus} chosen={Boolean(store.focus)} onChange={value => store.setFocus(value)} t={t} />}
      {unit.stage.startsWith("2I") && <VariantPicker variant={variant} chosen={Boolean(store.variant)} onChange={value => store.setVariant(value)} t={t} />}
      {unit.number === TOTAL_UNITS && <Recommendation focus={focus} base={base} t={t} />}
      <ol className={styles.lessons}>{unit.lessons.map(lesson => <LessonRow key={lessonMark(unit, lesson)} unit={unit} lesson={lesson} sources={sources} t={t} content={content} ipaLabels={ipaLabels} wordsLabel={wordsLabel} base={base} variant={variant} onToggle={value => store.toggle(lessonMark(unit, lesson), value)} />)}</ol>
      {unit.lessons.some(isSelfReview) && <DescriptorReview t={t} content={content} />}
      {unit.lessons.some(isStrategy) && <StrategyPanel unit={unit} t={t} content={content} />}
      {unit.lessons.some(isTimed) && <p className={styles.muted}>{t.timedNote}</p>}
      {unit.stage.startsWith("2T") && <p className={styles.muted}>{t.toeicSource} <a className={styles.textLink} href={ETS_FORMAT_URL} target="_blank" rel="noopener noreferrer">{t.formatLink}</a></p>}
      {unit.strand && <Strand unit={unit} sources={sources} t={t} content={content} ipaLabels={ipaLabels} wordsLabel={wordsLabel} base={base} variant={variant} marks={store.marks} onToggle={store.toggle} />}
      <div className={styles.row}>
        {!isCurrent && <button type="button" className={styles.button} onClick={() => { setViewUnit(null); moveFocus.current = true; }}>{t.backToCurrent}</button>}
        {!isCurrent && <button type="button" className={styles.button} onClick={() => { store.setStart(unit.number); setViewUnit(null); moveFocus.current = true; }}>{t.startHere}</button>}
        <button type="button" className={styles.button} onClick={() => setPicking(true)}>{t.changeStart}</button>
      </div>
      <p className={styles.muted}>{t.progressNote} {t.vocabularyNote}</p>
      {guest && <p className={styles.muted}>{t.guestNote}</p>}
      {failed && <p className={styles.muted} role="status">{t.syncFailed}</p>}
    </AppCard>

    <section className={styles.stages} aria-labelledby="course-stages-title">
      <h2 id="course-stages-title">{t.stages}</h2>
      {stagesFor(focus).map(stage => <details key={stage.id} className={styles.stage}>
        <summary><span><strong>{t.stage(stage.id)}: {stage.title[content]}</strong><span className={styles.muted}>{t.unit(stage.units[0])}–{stage.units[1]} · {stage.cefr}</span></span></summary>
        <ol className={styles.unitList}>{units.filter(item => item.stage === stage.id).map(item => {
          const count = unitDone(item, sources);
          return <li key={item.number}><button type="button" className={styles.unitButton} aria-current={item.number === unit.number ? "true" : undefined}
            onClick={() => { setViewUnit(item.number === current.number ? null : item.number); moveFocus.current = true; }}>
            <span className={styles.unitNumber}>{item.number}</span>
            <span className={styles.unitText}><strong>{item.title[content]}</strong><span>{t.doneCount(count, item.lessons.length)} · {t.minutes(unitMinutes(item))}</span></span>
            {item.number === current.number && <span className={styles.badge}>{t.currentBadge}</span>}
            {count === item.lessons.length && <Check size={18} aria-label={t.done} />}
          </button></li>;
        })}</ol>
      </details>)}
    </section>
  </section>;
}

function LessonRow({ unit, lesson, sources, t, content, ipaLabels, wordsLabel, base, variant, onToggle }: {
  unit: CourseUnit; lesson: UnitLesson; sources: ProgressSources; t: CoursePathCopy; content: LearningContentLocale; ipaLabels: Record<string, string>; wordsLabel: (topic: string, n: number) => string; base: string; variant: IeltsVariant; onToggle: (value: boolean) => void;
}) {
  const Icon = icons[lesson.slot]; const label = labelOf(lesson, unit, t, content, ipaLabels, wordsLabel);
  const done = isLessonDone(unit, lesson, sources);
  const manual = lesson.slot === "grammar" || lesson.slot === "pronunciation" || lesson.slot === "review";
  return <li className={styles.lesson} data-done={done ? "" : undefined}>
    <Icon size={20} aria-hidden="true" className={styles.lessonIcon} />
    <span className={styles.lessonText}>
      <span className={styles.slot}>{t.slots[lesson.slot]}{lesson.review ? ` · ${t.review}` : ""} · {t.minutes(lesson.minutes)}</span>
      {/* An in-page link (the self-review) is a plain anchor so the browser fires hashchange and the panel opens. */}
      {hrefOf(base, lesson, variant).startsWith("#") ? <a href={hrefOf(base, lesson, variant)} className={styles.lessonLink} lang={label.lang}>{label.text}</a>
        : <Link href={hrefOf(base, lesson, variant)} className={styles.lessonLink} lang={label.lang}>{label.text}</Link>}
    </span>
    {manual ? <label className={styles.tick}><input type="checkbox" checked={done} onChange={event => onToggle(event.target.checked)} aria-label={t.markDone(label.text)} /></label>
      : <span className={styles.state}>{done ? <><Check size={18} aria-hidden="true" /><span className={styles.visuallyHidden}>{t.done}</span></> : <span className={styles.visuallyHidden}>{t.notDone}</span>}</span>}
  </li>;
}

/** Stage 1C exam focus. Switching only changes units 21–28; every mark is kept because marks are stored per lesson. */
function FocusPicker({ focus, chosen, onChange, t }: { focus: ExamFocus; chosen: boolean; onChange: (focus: ExamFocus) => void; t: CoursePathCopy }) {
  return <fieldset className={styles.focus}>
    <legend>{t.focusLegend}</legend>
    <div className={styles.focusOptions}>{(["toeic", "ielts"] as const).map(value => <label key={value}><input type="radio" name="course-focus" checked={focus === value} onChange={() => onChange(value)} />{t.focusNames[value]}</label>)}</div>
    <p className={styles.muted}>{chosen ? t.focusNote : t.focusDefault}</p>
  </fieldset>;
}

/** Unit 28: the Phase 1 mock and the Phase 2 track it points to, with the plan's CEFR explanation and no promised score. */
function Recommendation({ focus, base, t }: { focus: ExamFocus; base: string; t: CoursePathCopy }) {
  const result = useLastMockResult();
  const own = result && result.format === focus ? result : null;
  return <section className={styles.recommendation} aria-labelledby="course-track-title">
    <h3 id="course-track-title">{t.trackTitle}</h3>
    <p>{t.track[focus]}</p>
    <p className={styles.muted}>{own ? t.mockResult(own.correct, own.total, t.readiness[own.readiness]) : t.mockFirst}</p>
    {own && <p className={styles.muted}>{t.readinessAdvice[own.readiness]}</p>}
    <p className={styles.muted}>{t.noPromise}</p>
    <p className={styles.muted}>{focus === "toeic" ? t.toeicTrackHere : t.ieltsTrackHere}</p>
    {focus === "toeic" && <Link className={styles.textLink} href={`${base}/toeic-path`}>{t.examPaths}</Link>}
  </section>;
}
/** IELTS variant (COURSE-005): only Reading and Writing Task 1 change, so every other mark stays. */
function VariantPicker({ variant, chosen, onChange, t }: { variant: IeltsVariant; chosen: boolean; onChange: (variant: IeltsVariant) => void; t: CoursePathCopy }) {
  return <fieldset className={styles.focus}>
    <legend>{t.variantLegend}</legend>
    <div className={styles.focusOptions}>{(["academic", "general_training"] as const).map(value => <label key={value}><input type="radio" name="course-variant" checked={variant === value} onChange={() => onChange(value)} />{t.variantNames[value]}</label>)}</div>
    <p className={styles.muted}>{chosen ? t.variantNote : t.variantDefault}</p>
  </fieldset>;
}

/** COURSE-005-AC3: self-review with paraphrased public band descriptors (bands 5–7), linked to the full text; no band is given. */
function DescriptorReview({ t, content }: { t: CoursePathCopy; content: LearningContentLocale }) {
  // The self-review row links to #course-self-review; open the disclosure when that hash is followed.
  const panel = useHashOpen("course-self-review");
  const block = (title: string, list: Descriptor[], url: string, link: string) => <section className={styles.descriptorBlock} aria-label={title}>
    <h4>{title}</h4>
    <dl className={styles.descriptors}>{list.map(item => <div key={item.id}>
      <dt>{item.name[content]}</dt>
      {([5, 6, 7] as const).map(band => <dd key={band}><strong>{t.band(band)}</strong> {item.bands[band][content]}</dd>)}
    </div>)}</dl>
    <a className={styles.textLink} href={url} target="_blank" rel="noopener noreferrer">{link}</a>
  </section>;
  return <details ref={panel} className={styles.selfReview} id="course-self-review">
    <summary>{t.descriptorsTitle}</summary>
    <p className={styles.muted}>{t.descriptorsIntro}</p>
    <p className={styles.notice}>{t.noBand}</p>
    {block(t.descriptorsWriting, writingDescriptors, WRITING_DESCRIPTORS_URL, t.descriptorsLink.writing)}
    {block(t.descriptorsSpeaking, speakingDescriptors, SPEAKING_DESCRIPTORS_URL, t.descriptorsLink.speaking)}
  </details>;
}
/** A disclosure that opens (and takes focus) when its in-page link is followed. */
function useHashOpen(id: string) {
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const open = () => { if (window.location.hash === `#${id}` && panel.current) { panel.current.open = true; panel.current.querySelector("summary")?.focus(); } };
    open(); window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [id]);
  return panel;
}

/** COURSE-004: the part strategy of a TOEIC track unit, from the TOEIC path guide (one source). */
function StrategyPanel({ unit, t, content }: { unit: CourseUnit; t: CoursePathCopy; content: LearningContentLocale }) {
  const panel = useHashOpen("course-strategy");
  const tips = unit.lessons.filter(isStrategy).map(lesson => strategyTips[lesson.id.slice(9)]).filter(Boolean);
  return <details ref={panel} className={styles.selfReview} id="course-strategy">
    <summary>{t.strategyPanel}</summary>
    {tips.map(tip => <section key={tip.id} className={styles.descriptorBlock} aria-label={tip.title[content]}>
      <h4>{tip.title[content]}</h4>
      <ul>{tip.tips.map((line, at) => <li key={at}>{line[content]}</li>)}</ul>
    </section>)}
  </details>;
}

/** COURSE-004-AC3: optional TOEIC Speaking & Writing tasks with their own self-assessment, kept apart from Listening & Reading progress. */
function Strand({ unit, sources, t, content, ipaLabels, wordsLabel, base, variant, marks, onToggle }: {
  unit: CourseUnit; sources: ProgressSources; t: CoursePathCopy; content: LearningContentLocale; ipaLabels: Record<string, string>; wordsLabel: (topic: string, n: number) => string; base: string; variant: IeltsVariant;
  marks: Record<string, boolean>; onToggle: (mark: string, value: boolean) => void;
}) {
  return <section className={styles.recommendation} aria-labelledby="course-strand-title">
    <h3 id="course-strand-title">{t.strandTitle}</h3>
    <p className={styles.muted}>{t.strandIntro}</p>
    <ol className={styles.lessons}>{unit.strand!.map(lesson => <LessonRow key={lessonMark(unit, lesson)} unit={unit} lesson={lesson} sources={sources} t={t} content={content} ipaLabels={ipaLabels} wordsLabel={wordsLabel} base={base} variant={variant} onToggle={() => undefined} />)}</ol>
    <fieldset className={styles.focus}>
      <legend>{t.strandSelf}</legend>
      {(["speaking", "writing"] as const).map(skill => <div key={skill} className={styles.strandChecks}>
        <strong>{t.slots[skill]}</strong>
        {t.strandChecks[skill].map((line, at) => { const mark = `u${unit.number}-sw-${skill}-${at}`; return <label key={mark}><input type="checkbox" checked={Boolean(marks[mark])} onChange={event => onToggle(mark, event.target.checked)} />{line}</label>; })}
      </div>)}
    </fieldset>
  </section>;
}
