"use client";
import { AppSelect } from "@/components/app-select";
import { useState } from "react";
import { Pause, Play, RotateCcw, ScrollText } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { teleprompterCopy } from "@/i18n/teleprompter";
import { TELEPROMPTER_LIMIT, teleprompterSamples } from "../catalog";
import { useTeleprompter } from "../use-teleprompter";
import styles from "./teleprompter.module.css";

export function Teleprompter() {
  const { locale } = useLocale();
  const t = teleprompterCopy[locale];
  const [source, setSource] = useState<string>(teleprompterSamples[0].id);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [fontSize, setFontSize] = useState(32);
  const [speed, setSpeed] = useState(40);
  const sample = teleprompterSamples.find(item => item.id === source);
  const script = source === "custom" ? draft : sample?.text ?? "";
  const { viewport, status, progress, canScroll, play, pause, restart, sync } = useTeleprompter(script, fontSize, speed);
  const playing = status === "playing";
  const empty = !script.trim();
  const message = empty ? t.empty : !canScroll ? t.fits : t[status];

  return <section className={styles.panel} aria-labelledby="teleprompter-title" lang={locale}>
    <header className={styles.heading}><p className="eyebrow">{t.eyebrow}</p><h1 id="teleprompter-title">{t.title}</h1><p>{t.intro}</p></header>
    <p className={styles.notice}>{t.notice}</p>
    <div className={styles.layout}>
      <section className={styles.settings} aria-labelledby="teleprompter-settings">
        <h2 id="teleprompter-settings"><ScrollText size={21} aria-hidden="true" />{t.settings}</h2>
        <label htmlFor="teleprompter-source">{t.source}</label>
        <AppSelect id="teleprompter-source" value={source} onValueChange={value => { restart(); setSource(value); setEditorOpen(value === "custom"); }}>
          {teleprompterSamples.map(item => <option key={item.id} value={item.id}>{item.level} · {item.title}</option>)}<option value="custom">{t.custom}</option>
        </AppSelect>
        <details className={styles.editor} open={editorOpen} onToggle={event => setEditorOpen(event.currentTarget.open)}><summary>{t.edit}</summary>
        <label htmlFor="teleprompter-script">{t.editor}</label>
        <textarea id="teleprompter-script" value={script} lang="en" maxLength={TELEPROMPTER_LIMIT} rows={8} spellCheck={false}
          aria-describedby="teleprompter-limit" onChange={event => { restart(); setDraft(event.target.value.slice(0, TELEPROMPTER_LIMIT)); setSource("custom"); }} />
        <p id="teleprompter-limit" className={styles.counter}>{script.length}/{TELEPROMPTER_LIMIT} {t.limit}</p>
        </details>
        <label htmlFor="teleprompter-font">{t.font}</label>
        <AppSelect id="teleprompter-font" value={fontSize} onValueChange={value => { restart(); setFontSize(Number(value)); }}>{[24, 32, 40, 48].map(size => <option key={size} value={size}>{size} px</option>)}</AppSelect>
        <label htmlFor="teleprompter-speed">{t.speed}</label>
        <div className={styles.speed}><input id="teleprompter-speed" type="range" aria-valuetext={`${speed} ${t.speedUnit}`} min={10} max={100} step={5} value={speed} onChange={event => setSpeed(Number(event.target.value))} /><span aria-hidden="true">{speed} {t.speedUnit}</span></div>
        <p className={styles.hint}>{t.hint}</p>
      </section>
      <div className={styles.reading}>
        <div className={styles.readerHeading}><h2 id="teleprompter-reader-title">{t.reader}</h2><span aria-hidden="true">{progress}%</span></div>
        <progress max={100} value={progress} aria-label={t.progress} />
        <div className={styles.controls}>
          <button className={styles.primary} type="button" disabled={!playing && (empty || !canScroll)} onClick={playing ? pause : play}>
            {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{playing ? t.pause : status === "ended" ? t.again : t.play}
          </button>
          <button type="button" disabled={empty} onClick={restart}><RotateCcw size={17} aria-hidden="true" />{t.restart}</button>
        </div>
        <p className={styles.status} role="status">{message}</p>
        <div className={styles.viewport} ref={viewport} role="region" aria-label={t.reader} tabIndex={0}
          onScroll={sync} onWheel={pause} onTouchStart={pause} onPointerDown={pause}
          onKeyDown={event => {
            if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) return;
            // Native keyboard scrolling can keep animating after Restart. Use
            // instant steps so manual reading never races automatic scrolling.
            event.preventDefault(); pause();
            const node = event.currentTarget;
            const page = node.clientHeight * .9;
            const delta = event.key === "ArrowDown" ? 40 : event.key === "ArrowUp" ? -40 : event.key === "PageUp" || (event.key === " " && event.shiftKey) ? -page : page;
            node.scrollTop = event.key === "Home" ? 0 : event.key === "End" ? node.scrollHeight - node.clientHeight : node.scrollTop + delta;
            sync();
          }}>
          <div className={styles.script} style={{ fontSize: `calc(${fontSize}px + var(--font-size-offset, 0px))` }} lang={empty ? locale : "en"}>{empty ? <p>{t.empty}</p> : script.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
        </div>
        <p className={styles.hint}>{t.manual}</p>
      </div>
    </div>
  </section>;
}
