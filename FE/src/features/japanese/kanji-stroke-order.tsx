"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { Eraser, Pause, Play, RotateCcw, SkipBack, SkipForward, Undo2 } from 'lucide-react';
import type { Locale } from '@/i18n/messages';
import { japaneseMinnaCopy } from '@/i18n/japanese-minna';
import strokeData from './data/kanji-strokes.json';
import styles from './japanese-minna.module.css';

type StrokeSet = { paths: string[]; numbers: number[][] };
type Pen = { x: number; y: number } | null;
const strokes: Record<string, StrokeSet> = strokeData.strokes;
export const hasStrokeOrder = (character: string) => character in strokes;

const Guides = () => <g className={styles.guideLines}><line x1="54.5" y1="0" x2="54.5" y2="109" /><line x1="0" y1="54.5" x2="109" y2="54.5" /></g>;
// Drawing speed in viewBox units per ms at 1×, and the pause between strokes (ms); slower than the source page for beginners.
const DRAW_RATE = 0.06;
const STROKE_PAUSE = 450;
const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

function Player({ data, t }: { data: StrokeSet; t: (typeof japaneseMinnaCopy)['vi']['strokes'] }) {
  const total = data.paths.length;
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const [lengths, setLengths] = useState<number[]>(() => data.paths.map(() => 100));
  const position = useRef({ index: 0, progress: 0, wait: 0 });
  const [pos, setPos] = useState<{ index: number; progress: number; pen: Pen }>({ index: 0, progress: 0, pen: null });
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [numbers, setNumbers] = useState(true);
  // Pen tip: where the brush is on the current stroke (or where the next stroke starts while waiting).
  const penAt = useCallback((index: number, progress: number, length: number): Pen => {
    try { const point = pathRefs.current[index]?.getPointAtLength?.(length * progress); return point ? { x: point.x, y: point.y } : null; } catch { return null; }
  }, []);
  const move = useCallback((index: number, progress: number) => { position.current = { index, progress, wait: 0 }; setPos({ index, progress, pen: penAt(index, progress, lengths[index] ?? 0) }); }, [penAt, lengths]);

  useLayoutEffect(() => {
    // getTotalLength is unavailable outside real layout engines; keep the fallback length there.
    const measured = pathRefs.current.map(path => { try { return path?.getTotalLength?.() || 100; } catch { return 100; } });
    setLengths(measured);
    setPos(value => ({ ...value, pen: penAt(value.index, value.progress, measured[value.index] ?? 0) }));
  }, [data, penAt]);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timer = window.setTimeout(() => setPlaying(true), 350);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(64, now - last); last = now;
      const state = position.current;
      if (state.wait > 0) state.wait -= elapsed;
      else {
        // Each stroke is drawn from where the brush lands to where it lifts, then a pause before the next one.
        // Autoplay is skipped under reduced motion; an explicit Play always draws so the direction stays visible.
        state.progress = Math.min(1, state.progress + elapsed * DRAW_RATE * speed / lengths[state.index]);
        if (state.progress >= 1) { state.progress = 0; state.index++; state.wait = STROKE_PAUSE / speed; }
      }
      setPos({ index: state.index, progress: state.progress, pen: state.index < total ? penAt(state.index, state.progress, lengths[state.index]) : null });
      if (state.index >= total) { setPlaying(false); return; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, lengths, total, penAt]);

  const done = pos.index >= total;
  const stop = () => setPlaying(false);
  const toggle = () => { if (!playing && done) move(0, 0); setPlaying(value => !value); };
  const current = Math.min(pos.index + (pos.progress > 0 ? 1 : 0), total);
  return <div className={styles.stage}>
    <svg className={styles.anim} viewBox="0 0 109 109" role="img" aria-label={t.progress(current, total)}>
      <Guides />
      <g>{data.paths.map((d, i) => <path key={i} d={d} className={styles.shadow} />)}</g>
      <g>{data.paths.map((d, i) => {
        const length = lengths[i];
        const offset = i < pos.index ? 0 : i === pos.index ? length * (1 - pos.progress) : length;
        return <path key={i} ref={node => { pathRefs.current[i] = node; }} d={d} className={`${styles.ink} ${i === pos.index && pos.progress > 0 ? styles.inkActive : ''}`} style={{ strokeDasharray: length, strokeDashoffset: offset }} />;
      })}</g>
      {!done && pos.pen && <circle className={pos.progress > 0 ? styles.pen : styles.penStart} cx={pos.pen.x} cy={pos.pen.y} r={pos.progress > 0 ? 2.8 : 2.4} />}
      {numbers && <g className={styles.numbers}>{data.numbers.map(([x, y], i) => (i < pos.index || (i === pos.index && pos.progress > 0)) && <text key={i} x={x} y={y}>{i + 1}</text>)}</g>}
    </svg>
    <p className={styles.muted} aria-live="polite">{t.progress(current, total)}</p>
    <div className={styles.controls}>
      <button type="button" className={styles.button} aria-label={t.reset} title={t.reset} onClick={() => { stop(); move(0, 0); }}><RotateCcw size={18} aria-hidden="true" /></button>
      <button type="button" className={styles.button} aria-label={t.previous} title={t.previous} disabled={pos.index === 0 && pos.progress === 0} onClick={() => { stop(); move(pos.progress > 0 ? pos.index : Math.max(0, pos.index - 1), 0); }}><SkipBack size={18} aria-hidden="true" /></button>
      <button type="button" className={`${styles.button} ${styles.primary}`} aria-pressed={playing} onClick={toggle}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{playing ? t.pause : done ? t.replay : t.play}</button>
      <button type="button" className={styles.button} aria-label={t.next} title={t.next} disabled={done} onClick={() => { stop(); move(Math.min(total, pos.index + 1), 0); }}><SkipForward size={18} aria-hidden="true" /></button>
      <button type="button" className={styles.button} onClick={() => { stop(); move(total, 0); }}>{t.all}</button>
    </div>
    <div className={styles.speed}>
      <label className={styles.check}>{t.speed}<input type="range" min="0.4" max="2.5" step="0.1" value={speed} onChange={event => setSpeed(Number(event.target.value))} /></label>
      <label className={styles.check}><input type="checkbox" checked={numbers} onChange={event => setNumbers(event.target.checked)} />{t.numbers}</label>
    </div>
  </div>;
}

function Practice({ data, t }: { data: StrokeSet; t: (typeof japaneseMinnaCopy)['vi']['strokes'] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [lines, setLines] = useState<number[][][]>([]);
  const current = useRef<number[][] | null>(null);
  const [guide, setGuide] = useState(true);
  const total = data.paths.length;
  const draw = useCallback(() => {
    const node = canvas.current;
    // Drawing is a progressive enhancement over the stroke counter; skip it without a 2D context.
    let context: CanvasRenderingContext2D | null = null;
    try { context = node?.getContext('2d') ?? null; } catch { context = null; }
    if (!node || !context) return;
    const css = getComputedStyle(node);
    const color = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    context.clearRect(0, 0, node.width, node.height);
    context.save(); context.strokeStyle = color('--line', '#ccc'); context.lineWidth = 2; context.setLineDash([8, 8]);
    context.beginPath(); context.moveTo(node.width / 2, 0); context.lineTo(node.width / 2, node.height); context.moveTo(0, node.height / 2); context.lineTo(node.width, node.height / 2); context.stroke(); context.restore();
    if (guide && typeof Path2D !== 'undefined') {
      context.save(); context.scale(node.width / 109, node.height / 109); context.strokeStyle = color('--line', '#ddd'); context.lineWidth = 5; context.lineCap = 'round'; context.lineJoin = 'round';
      data.paths.forEach(path => context.stroke(new Path2D(path))); context.restore();
    }
    context.strokeStyle = color('--text', '#222'); context.lineWidth = 14; context.lineCap = 'round'; context.lineJoin = 'round';
    for (const line of [...lines, current.current]) {
      if (!line?.length) continue;
      context.beginPath(); context.moveTo(line[0][0], line[0][1]);
      line.forEach(([x, y]) => context.lineTo(x, y));
      if (line.length === 1) context.lineTo(line[0][0] + 0.1, line[0][1]);
      context.stroke();
    }
  }, [data, guide, lines]);
  useEffect(() => { draw(); }, [draw]);
  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return [(event.clientX - box.left) * event.currentTarget.width / box.width, (event.clientY - box.top) * event.currentTarget.height / box.height];
  };
  const finish = () => { const line = current.current; current.current = null; if (line?.length) setLines(value => [...value, line]); else draw(); };
  const n = lines.length;
  return <div className={styles.practice}>
    <canvas ref={canvas} className={styles.canvas} width={480} height={480} aria-label={t.canvas}
      onPointerDown={event => { event.preventDefault(); try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* capture is optional */ } current.current = [point(event)]; draw(); }}
      onPointerMove={event => { if (!current.current) return; current.current.push(point(event)); draw(); }}
      onPointerUp={finish} onPointerCancel={finish} />
    <div className={styles.practiceSide}>
      <p className={styles.muted}>{t.practiceHint}</p>
      <p role="status" className={n === total ? styles.practiceDone : n > total ? styles.practiceOver : ''}>{n < total ? t.written(n, total) : n === total ? `✓ ${t.done(total)}` : `! ${t.tooMany(n, total)}`}</p>
      <div className={styles.quick}>
        <button type="button" className={styles.button} disabled={!n} onClick={() => setLines(value => value.slice(0, -1))}><Undo2 size={18} aria-hidden="true" />{t.undo}</button>
        <button type="button" className={styles.button} disabled={!n} onClick={() => setLines([])}><Eraser size={18} aria-hidden="true" />{t.clear}</button>
        <button type="button" className={styles.button} aria-pressed={!guide} onClick={() => setGuide(value => !value)}>{guide ? t.hideGuide : t.showGuide}</button>
      </div>
    </div>
  </div>;
}

/** Stroke animation, per-stroke steps and tracing practice for one kanji (KanjiVG data). */
export default function KanjiStrokeOrder({ character, locale }: { character: string; locale: Locale }) {
  const t = japaneseMinnaCopy[locale].strokes;
  const data = strokes[character];
  return <section className={styles.strokes} aria-labelledby={`strokes-${character}`} data-stroke-order={character}>
    <h3 id={`strokes-${character}`}>{t.title}{data && ` · ${t.count(data.paths.length)}`}</h3>
    {!data ? <p className={styles.muted}>{t.unavailable}</p> : <>
      <Player key={character} data={data} t={t} />
      <p className={styles.label}>{t.steps}</p>
      <ol className={styles.steps}>{data.paths.map((_, i) => <li key={i} aria-label={t.step(i + 1)}>
        <b aria-hidden="true">{i + 1}</b>
        <svg viewBox="0 0 109 109" aria-hidden="true"><Guides /><g fill="none" strokeLinecap="round" strokeLinejoin="round">{data.paths.map((d, j) => <path key={j} d={d} strokeWidth={j === i ? 5 : 4.2} className={j < i ? styles.stepDone : j === i ? styles.stepNow : styles.stepLater} />)}</g></svg>
      </li>)}</ol>
      <p className={styles.label}>{t.practice}</p>
      <Practice key={`practice-${character}`} data={data} t={t} />
    </>}
    <p className={styles.muted}><a href="https://kanjivg.tagaini.net" rel="noopener">{t.source}</a></p>
  </section>;
}
