import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { ReadingPassageText, type ReadingSentence } from '@/features/japanese/reading-passage-text';
import { JapaneseReading } from '@/features/japanese/japanese-reading';
import { JapaneseRiki } from '@/features/japanese/japanese-riki';
import { readingPassages } from '@/features/japanese/minna-reading';
import { rikiPassages } from '@/features/japanese/riki-n5';
import minna from '@/features/japanese/data/minna-reading-sentences.json';
import riki from '@/features/japanese/data/riki-reading-sentences.json';

const compact = (text: string) => text.replace(/\s/g, '');

describe('Japanese sentence translations', () => {
  for (const [course, passages, data] of [['Minna', readingPassages, minna], ['Riki', rikiPassages, riki]] as const) {
    it(`covers every ${course} passage without losing or changing Japanese text`, () => {
      expect(Object.keys(data).map(Number).sort((a, b) => a - b)).toEqual(passages.map(p => p.lesson));
      for (const passage of passages) {
        const pairs = (data as Record<string, ReadingSentence[]>)[passage.lesson];
        expect(pairs.length).toBeGreaterThan(0);
        expect(compact(pairs.map(pair => pair.text).join('')), `${course} ${passage.lesson}`).toBe(compact(passage.text));
        for (const pair of pairs) {
          expect(pair.text.trim()).not.toBe('');
          expect(pair.translation.trim()).not.toBe('');
          expect(pair.text.replace(/\{[^{}|]+\|[^{}]+\}/g, '')).not.toMatch(/[{}|]/);
        }
        // These three Riki passages need explicit translations for omitted/merged source sentences.
        if (course !== 'Riki' || ![2, 11, 19].includes(passage.lesson)) {
          expect(compact(pairs.map(pair => pair.translation).join('')), `${course} ${passage.lesson} translation`).toBe(compact(passage.translation));
        }
      }
    });
  }

  it('aligns omitted alternatives, merged sentences, quoted speech and numbers explicitly', () => {
    expect(riki['2'].find(pair => pair.text === 'どうぞ。')?.translation).toBe('Xin mời ạ.');
    expect(riki['2'].find(pair => pair.text.startsWith('（ビール'))?.translation).toBe('(Xin cho tôi bia và bánh sandwich.)');
    expect(riki['11'][1].translation).toBe('Gia đình anh Sato có 4 người.');
    expect(riki['19'][9].translation).toBe('Hiện nay sumo được tổ chức 6 lần một năm.');
    expect(minna['3'][4].translation).toBe('Giá 3.000 yên.');
    expect(minna['26'][1].translation).toContain('Hôm nay không phải ngày đổ rác');
    expect(minna['14'][4].translation).toBe('«Bây giờ bạn đang ở đâu?»');
  });

  it('reveals each sentence independently and restores the original passage', async () => {
    const user = userEvent.setup();
    localStorage.setItem('tenglish-locale', 'vi');
    render(<LocaleProvider><ReadingPassageText text={readingPassages[0].text} sentences={minna['1']} /></LocaleProvider>);
    await user.click(screen.getByRole('button', { name: 'Dịch từng câu' }));
    const first = screen.getByRole('button', { name: 'Dịch câu 1' });
    expect(first).toHaveAttribute('aria-expanded', 'false');
    await user.click(first);
    expect(screen.getByText(minna['1'][0].translation)).toBeVisible();
    expect(screen.getByText(minna['1'][1].translation)).not.toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Dịch câu 2' }));
    await user.click(screen.getByRole('button', { name: 'Ẩn dịch câu 1' }));
    expect(screen.getByText(minna['1'][0].translation)).not.toBeVisible();
    expect(screen.getByText(minna['1'][1].translation)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Dịch từng câu' }));
    expect(screen.queryByRole('button', { name: 'Dịch câu 1' })).not.toBeInTheDocument();
  });

  for (const course of ['Minna', 'Riki']) {
    it(`resets sentence translations when changing a ${course} lesson and retains full translation`, async () => {
      const user = userEvent.setup();
      localStorage.setItem('tenglish-locale', 'vi');
      render(<LocaleProvider>{course === 'Minna' ? <JapaneseReading /> : <JapaneseRiki />}</LocaleProvider>);
      if (course === 'Riki') await user.click(screen.getByRole('button', { name: 'Đọc hiểu' }));
      await user.click(screen.getByRole('button', { name: 'Dịch từng câu' }));
      await user.click(screen.getByRole('button', { name: 'Dịch câu 1' }));
      await user.click(screen.getByRole('button', { name: 'Xem bản dịch' }));
      expect(screen.getByRole('button', { name: 'Ẩn bản dịch' })).toHaveAttribute('aria-expanded', 'true');
      await user.click(screen.getByRole('button', { name: 'Bài 2' }));
      expect(screen.getByRole('button', { name: 'Dịch từng câu' })).toHaveAttribute('aria-pressed', 'false');
      await user.click(screen.getByRole('button', { name: 'Dịch từng câu' }));
      expect(screen.getByRole('button', { name: 'Dịch câu 1' })).toHaveAttribute('aria-expanded', 'false');
    });
  }
});
