import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseListening } from '@/features/japanese/japanese-listening';
import { kanaText, listeningDialogues, listeningLessons, speechLines } from '@/features/japanese/minna-listening';
import { arrangeOptions, plainText } from '@/features/japanese/minna-reading';
import { speechRates } from '@/features/japanese/use-japanese-speech';
import listeningN4 from '@/features/japanese/data/minna-listening-n4.json';
import listeningN5 from '@/features/japanese/data/minna-listening-n5.json';
import { kanjiLessons } from '@/features/japanese/minna-content';

const han = /\p{Script=Han}/u;
const furigana = /\{([^{}|]+)\|([^{}]+)\}/g;
const textsOf = (dialogue: (typeof listeningDialogues)[number]) => [dialogue.title, ...dialogue.lines.flatMap(line => [line.speaker, line.text]), ...dialogue.questions.flatMap(question => [question.question, ...question.options])];

afterEach(() => vi.unstubAllGlobals());

describe('Minna listening dialogues (JPN-017)', () => {
  it('has one dialogue per lesson with two answerable questions', () => {
    expect(listeningN5.review_status).toBe('ai-generated');
    expect(listeningN4.review_status).toBe('ai-generated');
    // One dialogue for every lesson 1-50.
    const n5 = listeningN5.dialogues.map(dialogue => dialogue.lesson).sort((a, b) => a - b);
    expect(n5).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    const n4 = listeningN4.dialogues.map(dialogue => dialogue.lesson).sort((a, b) => a - b);
    expect(n4).toEqual(Array.from({ length: 25 }, (_, i) => i + 26));
    expect(listeningLessons).toEqual([...new Set(listeningLessons)]);
    expect(listeningLessons.every(lesson => lesson >= 1 && lesson <= 50)).toBe(true);
    for (const dialogue of listeningDialogues) {
      expect(dialogue.situation.trim(), String(dialogue.lesson)).not.toBe('');
      expect(dialogue.lines.length, String(dialogue.lesson)).toBeGreaterThanOrEqual(4);
      expect(new Set(dialogue.lines.map(line => line.speaker)).size, String(dialogue.lesson)).toBeGreaterThanOrEqual(2);
      for (const line of dialogue.lines) expect(line.translation.trim(), `${dialogue.lesson}: ${line.text}`).not.toBe('');
      expect(dialogue.questions, String(dialogue.lesson)).toHaveLength(2);
      for (const question of dialogue.questions) {
        expect(question.options).toHaveLength(4);
        expect(new Set(question.options.map(plainText)).size).toBe(4);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.options.length);
        expect(question.explanation.trim()).not.toBe('');
      }
    }
  });

  it('gives every kanji furigana and uses only kanji taught by that lesson', () => {
    for (const dialogue of listeningDialogues) for (const text of textsOf(dialogue)) {
      expect([...text.replace(furigana, '')].filter(c => han.test(c)), `${dialogue.lesson}: ${text}`).toEqual([]);
      for (const [, word, kana] of text.matchAll(furigana)) {
        expect(kana).toMatch(/^[\p{Script=Hiragana}ー]+$/u);
        for (const c of word) if (han.test(c)) expect(kanjiLessons[c] ?? 99, `${dialogue.lesson}: ${c} in ${word}`).toBeLessThanOrEqual(dialogue.lesson);
      }
    }
  });

  it('speaks every line from its kana reading, one speaker number per person', () => {
    for (const dialogue of listeningDialogues) {
      const lines = speechLines(dialogue);
      expect(lines).toHaveLength(dialogue.lines.length);
      for (const line of lines) expect(line.text).not.toMatch(/[{}|]|\p{Script=Han}/u);
      const people = [...new Set(dialogue.lines.map(line => line.speaker))];
      expect(lines.map(line => line.speaker)).toEqual(dialogue.lines.map(line => people.indexOf(line.speaker)));
    }
    expect(kanaText('{何人|なにじん}ですか')).toBe('なにじんですか');
  });

  it('plays the dialogue, keeps the script locked until both answers, then moves on', async () => {
    const utterances: { text: string; rate: number }[] = [];
    class Utterance { lang = ''; voice = null; rate = 1; pitch = 1; onstart = null; onend = null; onerror = null; constructor(public text: string) {} }
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
    vi.stubGlobal('speechSynthesis', { getVoices: () => [{ name: 'ja', lang: 'ja-JP', voiceURI: 'ja', default: false, localService: true }], speak: (utterance: { text: string; rate: number }) => utterances.push(utterance), cancel: vi.fn() });
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseListening /></LocaleProvider>);
    expect(screen.getByRole('heading', { name: 'Nghe hiểu', level: 1 })).toBeVisible();
    const first = listeningDialogues[0];
    expect(screen.getByRole('button', { name: `Bài ${first.lesson}` })).toHaveAttribute('aria-pressed', 'true');
    const levels = screen.getByRole('group', { name: 'Cấp độ JLPT' });
    expect(within(levels).getByRole('button', { name: 'N5' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: 'Bài 26' })).toBeNull();

    const slow = screen.getByRole('button', { name: 'Nghe chậm' });
    await user.click(slow);
    expect(slow).toHaveAttribute('aria-pressed', 'true');
    expect(utterances.map(utterance => utterance.text)).toEqual(speechLines(first).map(line => line.text));
    expect(utterances.every(utterance => utterance.rate === speechRates.slow)).toBe(true);
    await user.click(slow);
    expect(slow).toHaveAttribute('aria-pressed', 'false');

    expect(screen.getByText(/hiện sau khi bạn trả lời xong/)).toBeVisible();
    expect(screen.queryByText(first.lines[0].translation)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Xem lời thoại và bản dịch' })).toBeNull();

    const cards = screen.getAllByRole('region').filter(region => region.firstElementChild?.tagName === 'H3');
    expect(cards).toHaveLength(2);
    for (const [index, card] of cards.entries()) {
      const { options, answer } = arrangeOptions(first.questions[index], first.lesson, index);
      await user.click(within(card).getAllByRole('button')[index === 0 ? (answer + 1) % options.length : answer]);
      expect(within(card).getByText(index === 0 ? 'Chưa đúng' : 'Đúng')).toBeVisible();
      expect(within(card).getByText(first.questions[index].explanation)).toBeVisible();
    }
    expect(screen.getByText('Bạn đúng 1/2 câu')).toBeVisible();
    const script = screen.getByRole('button', { name: 'Xem lời thoại và bản dịch' });
    expect(script).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText(first.lines[0].translation)).not.toBeVisible();
    await user.click(script);
    expect(screen.getByRole('button', { name: 'Ẩn lời thoại' })).toHaveAttribute('aria-expanded', 'true');
    for (const line of first.lines) expect(screen.getAllByText(line.translation)[0]).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Bài tiếp theo' }));
    expect(screen.getByRole('button', { name: `Bài ${listeningDialogues[1].lesson}` })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: /lời thoại/ })).toBeNull();
    expect(screen.queryByText(/Bạn đúng/)).toBeNull();

    // The N5/N4 switch lists only that level's lessons and opens its first one.
    await user.click(within(levels).getByRole('button', { name: 'N4' }));
    expect(within(levels).getByRole('button', { name: 'N4' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Bài 26' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: 'Bài 1' })).toBeNull();
  });
});
