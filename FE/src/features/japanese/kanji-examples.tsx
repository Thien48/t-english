"use client";

import { useEffect, useId, useRef } from 'react';
import { Square, Volume2 } from 'lucide-react';
import type { catalog } from './catalog';
import type { useJapaneseSpeech } from './use-japanese-speech';
import type { japaneseAudioCopy } from '@/i18n/japanese-audio';
import { KanjiFurigana } from './kanji-furigana';
import styles from './japanese-catalog.module.css';

type Props = {
  item: (typeof catalog)[number];
  labels: { close: string; bound: string; unavailable: string; source: string; review: string };
  speech: ReturnType<typeof useJapaneseSpeech>;
  audio: (typeof japaneseAudioCopy)['vi'];
  onClose: () => void;
};

export function KanjiExamples({ item, labels, audio, speech, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    const previous = document.activeElement;
    const node = dialog.current;
    const overflow = document.body.style.overflow;
    node?.showModal();
    close.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      node?.close();
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  function listenButton(target: string, text: string, label: string) {
    return <button type="button" className={styles.readingAudio} aria-label={`${audio.listen} ${label}`} aria-pressed={speech.playingId === target} onClick={() => speech.speak(target, text)}><Volume2 size={18} aria-hidden="true" /><span>{audio.listen}</span></button>;
  }

  return <dialog id={`kanji-examples-${item.id}`} ref={dialog} className={styles.dialog} aria-labelledby={id} onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose(); } }}>
    <div className={styles.dialogHeader}><h2 id={id} lang="ja">{item.character}</h2><button ref={close} type="button" onClick={onClose}>{labels.close}</button></div>
    <p className={styles.muted}>{audio.note}</p>
    {speech.error && <p role="status" className={styles.audioError}>{audio[speech.error]}</p>}
    {(speech.loading || speech.playingId) && <p role="status" className={styles.audioStatus}>{speech.loading ? audio.loading : audio.playing}</p>}
    {speech.playingId && <button type="button" className={styles.readingAudio} onClick={speech.stop}><Square size={16} aria-hidden="true" />{audio.stop}</button>}
    {item.readings.map(reading => {
      const target = `${item.id}-${reading.kind}-${reading.reading}`;
      const example = reading.example;
      return <section className={styles.example} key={target}>
        <div className={styles.exampleHeading}><h3><span className={reading.kind === 'On' ? styles.on : styles.kun}>{reading.kind}</span> <span lang="ja"><b>{reading.stem}</b><span className={styles.okurigana}>{reading.okurigana}</span></span></h3>{!reading.exceptional && listenButton(target, reading.answer, `${reading.kind} ${reading.answer}`)}</div>
        {reading.exceptional && <p className={styles.muted}>{labels.bound}</p>}
        {example ? <>
          <div className={styles.exampleHeading}><p lang="ja"><ruby>{example.word}<rt>{example.reading}</rt></ruby></p>{listenButton(`${target}-word`, example.reading, `${audio.word} ${example.word}`)}</div>
          <p lang="ja" className={styles.sentence}><KanjiFurigana text={example.furigana} /></p>
          {listenButton(`${target}-sentence`, example.kana, `${audio.sentence} ${example.sentence}`)}
          <p lang="vi" className={styles.translation}>{example.translation}</p>
          <a className={styles.source} href={`https://tatoeba.org/en/sentences/show/${example.sentenceId}`}>{labels.source} #{example.sentenceId}</a>
          <small>{labels.review}</small>
        </> : <p className={styles.muted}>{labels.unavailable}</p>}
      </section>;
    })}
  </dialog>;
}
