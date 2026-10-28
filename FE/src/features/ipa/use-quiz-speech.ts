"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useQuizSpeech() {
  const [playingWord, setPlayingWord] = useState<string>();
  const [audioError, setAudioError] = useState(false);
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const cancelActive = useCallback(() => {
    const hadActive = active.current !== null;
    active.current = null;
    window.clearTimeout(timer.current);
    timer.current = undefined;
    if (hadActive) window.speechSynthesis?.cancel();
  }, []);
  const stop = useCallback(() => { cancelActive(); setPlayingWord(undefined); }, [cancelActive]);
  useEffect(() => cancelActive, [cancelActive]);

  function speak(word: string) {
    if (active.current?.text === word) return;
    stop();
    setAudioError(false);
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) { setAudioError(true); return; }
    try {
      const utterance = new SpeechSynthesisUtterance(word);
      active.current = utterance;
      utterance.lang = "en-GB";
      utterance.rate = 0.78;
      const finish = (failed: boolean) => {
        if (active.current !== utterance) return;
        cancelActive();
        setPlayingWord(undefined);
        if (failed) setAudioError(true);
      };
      utterance.onend = () => finish(false);
      utterance.onerror = () => finish(true);
      setPlayingWord(word);
      // Some browser voices neither start nor report an error. A word must not
      // leave controls stuck indefinitely; navigation and a new playback still cancel it.
      timer.current = window.setTimeout(() => finish(true), 12_000);
      window.speechSynthesis.speak(utterance);
    } catch { cancelActive(); setPlayingWord(undefined); setAudioError(true); }
  }
  return { playingWord, audioError, speak, stop };
}
