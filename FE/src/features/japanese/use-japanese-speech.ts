"use client";

import { useCallback, useEffect, useRef, useState } from 'react';

export function useJapaneseSpeech() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<'unsupported' | 'voice' | 'failed' | null>(null);
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const cancelWait = useRef<(() => void) | null>(null);

  const clear = useCallback(() => {
    cancelWait.current?.();
    cancelWait.current = null;
    const utterance = active.current;
    active.current = null;
    window.clearTimeout(timer.current);
    if (utterance) {
      utterance.onstart = null;
      utterance.onend = null;
      utterance.onerror = null;
      window.speechSynthesis?.cancel();
    }
  }, []);
  const stop = useCallback(() => { clear(); setPlayingId(null); setLoading(false); }, [clear]);
  useEffect(() => {
    // Request voice discovery before the first listening interaction.
    window.speechSynthesis?.getVoices();
    const onVoicesChanged = () => {
      if (window.speechSynthesis.getVoices().some(item => /^ja(?:-|$)/i.test(item.lang))) {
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

  function speak(id: string, text: string) {
    stop();
    setError(null);
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setError('unsupported'); return; }
    try {
      // Resolve again on each click because browsers can load voices asynchronously.
      const synthesis = window.speechSynthesis;
      const findVoice = () => {
        const voices = synthesis.getVoices();
        return voices.find(item => item.lang.toLowerCase() === 'ja-jp')
          ?? voices.find(item => /^ja(?:-|$)/i.test(item.lang));
      };
      const play = (voice: SpeechSynthesisVoice) => {
        setLoading(false);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ja-JP';
        utterance.voice = voice;
        utterance.rate = 0.85;
        active.current = utterance;
        const finish = (failed: boolean) => {
          if (active.current !== utterance) return;
          clear();
          setPlayingId(null);
          if (failed) setError('failed');
        };
        utterance.onstart = () => {
          if (active.current !== utterance) return;
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => finish(true), 120_000);
        };
        utterance.onend = () => finish(false);
        utterance.onerror = () => finish(true);
        setPlayingId(id);
        timer.current = window.setTimeout(() => finish(true), 12_000);
        // Replace any browser speech already playing, including a different learning tool.
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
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
