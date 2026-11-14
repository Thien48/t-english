import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useJapaneseSpeech } from '@/features/japanese/use-japanese-speech';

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
  expect(synthesis.cancel).toHaveBeenCalledTimes(3);
  expect(utterances[0].onend).toBeNull();
  unmount();
  expect(synthesis.cancel).toHaveBeenCalledTimes(4);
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
  act(() => vi.advanceTimersByTime(12_000));
  expect(result.current.playingId).toBeNull();
  expect(result.current.error).toBe('failed');
  vi.stubGlobal('speechSynthesis', undefined);
  act(() => result.current.speak('word', 'くに'));
  expect(result.current.error).toBe('unsupported');
});
