"use client";

import { Volume2 } from 'lucide-react';
import { japaneseAudioCopy } from '@/i18n/japanese-audio';
import type { Locale } from '@/i18n/messages';
import { speakable } from './minna-content';
import type { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';

export type Speech = ReturnType<typeof useJapaneseSpeech>;

export function SpeakButton({ id, text, label, speech }: { id: string; text: string; label: string; speech: Speech }) {
  const playing = speech.playingId === id;
  return <button type="button" className={styles.speak} aria-label={label} aria-pressed={playing} onClick={event => { event.stopPropagation(); speech.speak(id, speakable(text)); }}>
    <Volume2 size={18} aria-hidden="true" fill={playing ? 'currentColor' : 'none'} />
  </button>;
}

export function AudioStatus({ speech, locale }: { speech: Speech; locale: Locale }) {
  const audio = japaneseAudioCopy[locale];
  const text = speech.error ? audio[speech.error] : speech.loading ? audio.loading : speech.playingId ? audio.playing : null;
  return <p role="status" className={`${styles.status} ${speech.error ? styles.error : ''}`}>{text}</p>;
}
