import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { speechRates, useJapaneseSpeech } from '@/features/japanese/use-japanese-speech';

const voice = { name: 'Japanese fixture', lang: 'ja-JP', voiceURI: 'fixture-ja', default: false, localService: true };
let utterances: SpeechSynthesisUtterance[];
let synthesis: { getVoices: ReturnType<typeof vi.fn>; speak: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn> };
beforeEach(() => {
  vi.useFakeTimers();
  utterances = [];
  class Utterance { lang = ''; voice = null; rate = 1; onstart = null; onend = null; onerror = null; constructor(public text: string) {} }
  synthesis = { getVoices: vi.fn(() => [voice]), speak: vi.fn((utterance: SpeechSynthesisUtterance) => utterances.push(utterance)), cancel: vi.fn() };
  vi.stubGlobal('speechSynthesis', synthesis);
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('uses an explicit Japanese voice and replaces previous utterances without queuing', () => {
  const { result, unmount } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('on', 'いち'));
  expect(utterances[0]).toMatchObject({ text: 'いち', lang: 'ja-JP', voice });
  act(() => result.current.speak('kun', 'ひとつ'));
  expect(result.current.playingId).toBe('kun');
  expect(synthesis.cancel).toHaveBeenCalledTimes(1);
  expect(utterances[0].onend).toBeNull();
  // Not in the same moment as the cancel: some browsers would drop it.
  expect(utterances).toHaveLength(1);
  act(() => vi.advanceTimersByTime(150));
  expect(utterances.map(utterance => utterance.text)).toEqual(['いち', 'ひとつ']);
  unmount();
  expect(synthesis.cancel).toHaveBeenCalledTimes(2);
});

it('does not substitute English and can retry after voices finish loading', () => {
  synthesis.getVoices.mockReturnValue([{ ...voice, lang: 'en-GB' }]);
  const { result } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('kun', 'やま'));
  expect(result.current.loading).toBe(true);
  expect(result.current.error).toBeNull();
  act(() => vi.advanceTimersByTime(3_000));
  expect(result.current.error).toBe('voice');
  expect(synthesis.speak).not.toHaveBeenCalled();
  synthesis.getVoices.mockReturnValue([voice]);
  act(() => result.current.speak('kun', 'やま'));
  expect(result.current.error).toBeNull();
  expect(synthesis.speak).toHaveBeenCalledOnce();
});

it('waits for asynchronously loaded voices and plays only the latest request', () => {
  synthesis.getVoices.mockReturnValue([]);
  const { result } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('on', 'いち'));
  act(() => result.current.speak('kun', 'ひとつ'));
  expect(result.current.loading).toBe(true);
  synthesis.getVoices.mockReturnValue([voice]);
  act(() => vi.advanceTimersByTime(100));
  expect(utterances).toHaveLength(1);
  expect(utterances[0].text).toBe('ひとつ');
  expect(result.current.loading).toBe(false);
  expect(result.current.error).toBeNull();
});

it('responds to voiceschanged immediately and clears a stale missing-voice error', () => {
  const events = new EventTarget();
  Object.assign(synthesis, {
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
  });
  synthesis.getVoices.mockReturnValue([]);
  const { result } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('on', 'いち'));
  synthesis.getVoices.mockReturnValue([voice]);
  act(() => events.dispatchEvent(new Event('voiceschanged')));
  expect(synthesis.speak).toHaveBeenCalledOnce();
  expect(result.current.loading).toBe(false);
  synthesis.getVoices.mockReturnValue([]);
  act(() => result.current.speak('on', 'いち'));
  act(() => vi.advanceTimersByTime(3_000));
  expect(result.current.error).toBe('voice');
  synthesis.getVoices.mockReturnValue([voice]);
  act(() => events.dispatchEvent(new Event('voiceschanged')));
  expect(result.current.error).toBeNull();
  expect(synthesis.speak).toHaveBeenCalledOnce();
});

it('cancels pending discovery on stop, hidden page and unmount', () => {
  synthesis.getVoices.mockReturnValue([]);
  const { result, unmount } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('on', 'いち'));
  act(() => result.current.stop());
  expect(result.current.loading).toBe(false);
  act(() => result.current.speak('on', 'いち'));
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  act(() => document.dispatchEvent(new Event('visibilitychange')));
  expect(result.current.loading).toBe(false);
  vi.restoreAllMocks();
  act(() => result.current.speak('on', 'いち'));
  unmount();
  synthesis.getVoices.mockReturnValue([voice]);
  act(() => vi.advanceTimersByTime(5_000));
  expect(synthesis.speak).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('handles unavailable APIs, playback errors and a stalled voice', () => {
  const { result } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('word', 'くに'));
  act(() => utterances[0].onerror?.({} as SpeechSynthesisErrorEvent));
  expect(result.current.error).toBe('failed');
  act(() => result.current.speak('sentence', 'くにです。'));
  act(() => vi.advanceTimersByTime(150 + 2_500 + 5_000));
  expect(result.current.playingId).toBeNull();
  expect(result.current.error).toBe('failed');
  vi.stubGlobal('speechSynthesis', undefined);
  act(() => result.current.speak('word', 'くに'));
  expect(result.current.error).toBe('unsupported');
});

it('speaks a dialogue line by line with a voice per speaker and the chosen rate (JPN-017)', () => {
  const second = { ...voice, name: 'Second Japanese fixture', voiceURI: 'fixture-ja-2' };
  synthesis.getVoices.mockReturnValue([voice, { ...voice, lang: 'en-US', voiceURI: 'en' }, second]);
  const { result } = renderHook(() => useJapaneseSpeech());
  const lines = [{ text: 'はじめまして。', speaker: 0 }, { text: 'よろしく。', speaker: 1 }, { text: 'どうぞ。', speaker: 0 }];
  act(() => result.current.speak('dialogue', lines, { rate: speechRates.slow }));
  expect(utterances.map(utterance => [utterance.text, utterance.voice, utterance.rate])).toEqual([
    ['はじめまして。', voice, speechRates.slow], ['よろしく。', second, speechRates.slow], ['どうぞ。', voice, speechRates.slow],
  ]);
  // Only the last line ends the playback; an earlier line ending keeps it playing.
  act(() => utterances[0].onend?.({} as SpeechSynthesisEvent));
  expect(result.current.playingId).toBe('dialogue');
  act(() => utterances[2].onend?.({} as SpeechSynthesisEvent));
  expect(result.current.playingId).toBeNull();
  expect(result.current.error).toBeNull();
});

it('tells speakers apart by pitch when only one Japanese voice exists and stops every queued line', () => {
  const { result } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('dialogue', [{ text: 'A', speaker: 0 }, { text: 'B', speaker: 1 }]));
  expect(utterances.map(utterance => [utterance.voice, utterance.rate, (utterance as { pitch?: number }).pitch])).toEqual([[voice, speechRates.normal, undefined], [voice, speechRates.normal, 0.75]]);
  act(() => result.current.stop());
  expect(utterances.every(utterance => utterance.onend === null && utterance.onerror === null)).toBe(true);
  expect(result.current.playingId).toBeNull();
});

it('prefers a natural voice to the robotic character voices macOS lists first', () => {
  const named = (name: string) => ({ ...voice, name, voiceURI: name });
  const [eddy, flo, kyoko] = [named('Eddy (Japanese (Japan))'), named('Flo (Japanese (Japan))'), named('Kyoko')];
  const lines = [{ text: 'A', speaker: 0 }, { text: 'B', speaker: 1 }];
  synthesis.getVoices.mockReturnValue([eddy, flo, kyoko]);
  const { result } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('dialogue', lines));
  // One natural voice: the second speaker differs by pitch, not by a character voice.
  expect(utterances.map(utterance => [utterance.voice, (utterance as { pitch?: number }).pitch])).toEqual([[kyoko, undefined], [kyoko, 0.75]]);
  // With nothing else, they still speak.
  synthesis.getVoices.mockReturnValue([eddy, flo]);
  act(() => result.current.speak('dialogue', lines));
  act(() => vi.advanceTimersByTime(150));
  expect(utterances.slice(2).map(utterance => utterance.voice)).toEqual([eddy, flo]);
});

it('plays again after a natural end without cancelling, and asks once more when the browser swallows it', () => {
  const { result } = renderHook(() => useJapaneseSpeech());
  const play = () => act(() => result.current.speak('dialogue', [{ text: 'A', speaker: 0 }, { text: 'B', speaker: 1 }]));
  play();
  act(() => { utterances[0].onstart?.({} as SpeechSynthesisEvent); utterances[1].onend?.({} as SpeechSynthesisEvent); });
  expect(result.current.playingId).toBeNull();
  expect(synthesis.cancel).not.toHaveBeenCalled();
  play();
  expect(utterances.map(utterance => utterance.text)).toEqual(['A', 'B', 'A', 'B']);
  // This time no start event comes.
  act(() => vi.advanceTimersByTime(2_500 + 150));
  expect(utterances.map(utterance => utterance.text)).toEqual(['A', 'B', 'A', 'B', 'A', 'B']);
  expect(result.current.playingId).toBe('dialogue');
  act(() => utterances[4].onstart?.({} as SpeechSynthesisEvent));
  act(() => vi.advanceTimersByTime(10_000));
  expect(utterances).toHaveLength(6);
  expect(result.current.error).toBeNull();
});

it('frees a synthesizer that another tool left paused, and keeps to voices on the device', () => {
  const resume = vi.fn(); Object.assign(synthesis, { paused: true, resume });
  const network = { ...voice, name: 'Network fixture', voiceURI: 'network', localService: false };
  synthesis.getVoices.mockReturnValue([network, voice]);
  const { result } = renderHook(() => useJapaneseSpeech());
  act(() => result.current.speak('dialogue', [{ text: 'A', speaker: 0 }, { text: 'B', speaker: 1 }]));
  act(() => vi.advanceTimersByTime(150));
  expect(resume).toHaveBeenCalled();
  expect(utterances.map(utterance => utterance.voice)).toEqual([voice, voice]);
});
