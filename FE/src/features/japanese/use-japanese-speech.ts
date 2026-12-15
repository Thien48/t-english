"use client";

import { useCallback, useEffect, useRef, useState } from 'react';

/** One line of a dialogue; lines of different speakers get different voices, or pitches when only one voice exists. */
export type SpeechLine = { text: string; speaker: number };
export type SpeakOptions = { rate?: number };
export const speechRates = { normal: 0.85, slow: 0.65 } as const;
const speakerPitches = [1, 0.75, 1.2];
const isJapanese = (voice: SpeechSynthesisVoice) => /^ja(?:[-_]|$)/i.test(voice.lang);
// Apple's character voices come first in the list but sound robotic: hard to learn from.
const characterVoice = /^(?:eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
/** Some browsers drop what is spoken right after a cancel, so a new playback waits this long after one. */
const SETTLE_MS = 150;
/** A voice that has not started by then is asked once more: the browser can swallow a request without any event. */
const RETRY_MS = 2_500;
/** Japanese voices, ja-JP first; voices on the device before network ones, which can fall silent; character voices only when the device has nothing else. */
function japaneseVoices(voices: SpeechSynthesisVoice[]) {
  const japanese = voices.filter(isJapanese);
  const natural = japanese.filter(voice => !characterVoice.test(voice.name));
  const exact = (voice: SpeechSynthesisVoice) => voice.lang.toLowerCase() === 'ja-jp' ? 0 : 1;
  const local = natural.filter(voice => voice.localService);
  return [...(local.length ? local : natural.length ? natural : japanese)].sort((a, b) => exact(a) - exact(b));
}

export function useJapaneseSpeech() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<'unsupported' | 'voice' | 'failed' | null>(null);
  const active = useRef<SpeechSynthesisUtterance[] | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const startTimer = useRef<number | undefined>(undefined);
  const cancelledAt = useRef(-Infinity);
  const cancelWait = useRef<(() => void) | null>(null);

  const cancelSpeech = useCallback(() => {
    const synthesis = window.speechSynthesis;
    if (!synthesis) return;
    synthesis.cancel();
    // A pause left by another tool would keep every later playback silent.
    synthesis.resume?.();
    cancelledAt.current = performance.now();
  }, []);
  /** `ended`: the playback finished by itself. Cancelling then is needless and can silence the next one. */
  const clear = useCallback((ended = false) => {
    cancelWait.current?.();
    cancelWait.current = null;
    const queued = active.current;
    active.current = null;
    window.clearTimeout(timer.current);
    window.clearTimeout(startTimer.current);
    if (queued) {
      for (const utterance of queued) {
        utterance.onstart = null;
        utterance.onend = null;
        utterance.onerror = null;
      }
      if (!ended) cancelSpeech();
    }
  }, [cancelSpeech]);
  const stop = useCallback(() => { clear(); setPlayingId(null); setLoading(false); }, [clear]);
  useEffect(() => {
    // Request voice discovery before the first listening interaction.
    window.speechSynthesis?.getVoices();
    const onVoicesChanged = () => {
      if (window.speechSynthesis.getVoices().some(isJapanese)) {
        setError(current => current === 'voice' ? null : current);
      }
    };
    window.speechSynthesis?.addEventListener?.('voiceschanged', onVoicesChanged);
    const onHidden = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.speechSynthesis?.removeEventListener?.('voiceschanged', onVoicesChanged);
      clear();
    };
  }, [clear, stop]);

  /** Speaks a text, or a dialogue line by line as one playback; a new request replaces the current one. */
  function speak(id: string, text: string | SpeechLine[], options: SpeakOptions = {}) {
    stop();
    setError(null);
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setError('unsupported'); return; }
    try {
      // Resolve again on each click because browsers can load voices asynchronously.
      const synthesis = window.speechSynthesis;
      const findVoice = () => japaneseVoices(synthesis.getVoices())[0];
      const play = (voice: SpeechSynthesisVoice, retried = false) => {
        setLoading(false);
        const lines = typeof text === 'string' ? [{ text, speaker: 0 }] : text;
        const pool = [voice, ...japaneseVoices(synthesis.getVoices()).filter(item => item.voiceURI !== voice.voiceURI)];
        const utterances = lines.map(line => {
          const utterance = new SpeechSynthesisUtterance(line.text);
          utterance.lang = 'ja-JP';
          utterance.voice = pool[line.speaker % pool.length];
          // Speakers without a voice of their own are told apart by pitch.
          if (line.speaker >= pool.length) utterance.pitch = speakerPitches[line.speaker % speakerPitches.length];
          utterance.rate = options.rate ?? speechRates.normal;
          return utterance;
        });
        active.current = utterances;
        const finish = (failed: boolean) => {
          if (active.current !== utterances) return;
          clear(!failed);
          setPlayingId(null);
          if (failed) setError('failed');
        };
        utterances[0].onstart = () => {
          if (active.current !== utterances) return;
          window.clearTimeout(timer.current);
          window.clearTimeout(startTimer.current);
          timer.current = window.setTimeout(() => finish(true), 120_000 * lines.length);
        };
        utterances[utterances.length - 1].onend = () => finish(false);
        for (const utterance of utterances) utterance.onerror = () => finish(true);
        setPlayingId(id);
        timer.current = window.setTimeout(() => finish(true), retried ? 5_000 : 12_000);
        // Replace any browser speech already playing, including a different learning tool.
        if (synthesis.speaking || synthesis.pending || synthesis.paused) cancelSpeech();
        const start = () => {
          if (active.current !== utterances) return;
          try { for (const utterance of utterances) synthesis.speak(utterance); } catch { finish(true); return; }
          if (!retried) startTimer.current = window.setTimeout(() => {
            if (active.current !== utterances) return;
            clear();
            play(voice, true);
          }, RETRY_MS);
        };
        const wait = SETTLE_MS - (performance.now() - cancelledAt.current);
        // With nothing to wait for, speak inside the click itself: phones allow the first sound only there.
        if (wait > 0) startTimer.current = window.setTimeout(start, wait); else start();
      };
      const voice = findVoice();
      if (voice) { play(voice); return; }
      setLoading(true);
      let waiting = true;
      const cleanup = () => {
        waiting = false;
        synthesis.removeEventListener?.('voiceschanged', check);
        window.clearTimeout(timeout);
        window.clearInterval(poll);
        cancelWait.current = null;
      };
      const check = () => {
        if (!waiting) return;
        try {
          const available = findVoice();
          if (available) { cleanup(); play(available); }
        } catch { cleanup(); clear(); setPlayingId(null); setLoading(false); setError('failed'); }
      };
      const timeout = window.setTimeout(() => {
        check();
        if (waiting) { cleanup(); setLoading(false); setError('voice'); }
      }, 3_000);
      // Polling also covers browsers that omit the voiceschanged event.
      const poll = window.setInterval(check, 100);
      cancelWait.current = cleanup;
      synthesis.addEventListener?.('voiceschanged', check);
    } catch { clear(); setPlayingId(null); setError('failed'); }
  }

  return { playingId, loading, error, speak, stop };
}
