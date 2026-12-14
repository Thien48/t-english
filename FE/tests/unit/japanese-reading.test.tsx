import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseReading } from '@/features/japanese/japanese-reading';
import { arrangeOptions, plainText, readingLessons, readingPassages } from '@/features/japanese/minna-reading';
import readingN5 from '@/features/japanese/data/minna-reading-n5.json';
import readingData from '@/features/japanese/data/minna-reading-n4.json';
import { kanjiLessons } from '@/features/japanese/minna-content';

const han = /\p{Script=Han}/u;
const furigana = /\{([^{}|]+)\|([^{}]+)\}/g;
const textsOf = (passage: (typeof readingPassages)[number]) => [passage.title, passage.text, ...passage.questions.flatMap(question => [question.question, ...question.options])];

describe('Minna reading passages (JPN-016)', () => {
  it('has one passage per lesson with three answerable questions', () => {
    expect(readingData.review_status).toBe('ai-generated');
    expect(readingN5.review_status).toBe('ai-generated');
    // N5 is complete: one passage for every Minna lesson 1-25.
    expect(readingN5.passages.map(passage => passage.lesson).sort((a, b) => a - b)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    expect(readingData.passages.map(passage => passage.lesson).sort((a, b) => a - b)).toEqual(Array.from({ length: 25 }, (_, i) => i + 26));
    expect(readingLessons).toEqual([...new Set(readingLessons)]);
    expect(readingLessons.every(lesson => lesson >= 1 && lesson <= 50)).toBe(true);
    for (const passage of readingPassages) {
      expect(passage.translation.trim(), String(passage.lesson)).not.toBe('');
      expect(passage.questions, String(passage.lesson)).toHaveLength(3);
      for (const question of passage.questions) {
        expect(question.options).toHaveLength(4);
        expect(new Set(question.options.map(plainText)).size).toBe(4);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.options.length);
        expect(question.explanation.trim()).not.toBe('');
      }
    }
  });

  it('gives every kanji furigana and uses only kanji taught by that lesson', () => {
    for (const passage of readingPassages) for (const text of textsOf(passage)) {
      expect([...text.replace(furigana, '')].filter(c => han.test(c)), `${passage.lesson}: ${text}`).toEqual([]);
      for (const [, word, kana] of text.matchAll(furigana)) {
        expect(kana).toMatch(/^[\p{Script=Hiragana}ー]+$/u);
        for (const c of word) if (han.test(c)) expect(kanjiLessons[c] ?? 99, `${passage.lesson}: ${c} in ${word}`).toBeLessThanOrEqual(passage.lesson);
      }
    }
  });

  it('spreads correct answers across positions without randomness', () => {
    const positions = readingPassages.flatMap(passage => passage.questions.map((question, index) => {
      const arranged = arrangeOptions(question, passage.lesson, index);
      expect(arranged.options[arranged.answer]).toBe(question.options[question.answer]);
      expect([...arranged.options].sort()).toEqual([...question.options].sort());
      return arranged.answer;
    }));
    expect(new Set(positions).size).toBeGreaterThan(2);
  });

  it('reads a passage, toggles the translation, answers with feedback and moves on', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseReading /></LocaleProvider>);
    expect(screen.getByRole('heading', { name: 'Đọc hiểu', level: 1 })).toBeVisible();
    const first = readingPassages[0];
    expect(screen.getByRole('button', { name: `Bài ${first.lesson}` })).toHaveAttribute('aria-pressed', 'true');
    const toggle = screen.getByRole('button', { name: 'Xem bản dịch' });
    expect(screen.getByText(first.translation)).not.toBeVisible();
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(first.translation)).toBeVisible();

    const cards = screen.getAllByRole('region').filter(region => region.firstElementChild?.tagName === 'H3');
    expect(cards).toHaveLength(3);
    for (const [index, card] of cards.entries()) {
      const { options, answer } = arrangeOptions(first.questions[index], first.lesson, index);
      const wrong = (answer + 1) % options.length;
      await user.click(within(card).getAllByRole('button')[index === 0 ? wrong : answer]);
      expect(within(card).getByText(index === 0 ? 'Chưa đúng' : 'Đúng')).toBeVisible();
      expect(within(card).getByText(first.questions[index].explanation)).toBeVisible();
      expect(within(card).getAllByRole('button').every(button => (button as HTMLButtonElement).disabled)).toBe(true);
    }
    expect(screen.getByText('Bạn đúng 2/3 câu')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Bài tiếp theo' }));
    expect(screen.getByRole('button', { name: `Bài ${readingPassages[1].lesson}` })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Xem bản dịch' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/Bạn đúng/)).toBeNull();
    // N5/N4 switch lists only that level's lessons.
    const levels = screen.getByRole('group', { name: 'Cấp độ JLPT' });
    await user.click(within(levels).getByRole('button', { name: 'N4' }));
    expect(within(levels).getByRole('button', { name: 'N4' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Bài 26' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: 'Bài 1' })).toBeNull();
  });
});
