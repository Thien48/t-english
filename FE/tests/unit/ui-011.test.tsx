import { render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { markLessonFinished, resetFinishedLessons } from '@/components/use-finished-lessons';
import { WritingPractice } from '@/features/writing/writing-practice';
import { ListeningPractice } from '@/features/listening/components/listening-practice';
import { buildSchedule, currentWeek, isTaskDone } from '@/features/toeic-path/schedule';
import { ipaText } from '@/i18n/ipa';

beforeEach(() => resetFinishedLessons());

it('marks lessons finished in this browser on their cards', () => {
  markLessonFinished('writing', 'first-sentences');
  render(<LocaleProvider><WritingPractice /></LocaleProvider>);
  const finished = screen.getAllByText('Đã học');
  expect(finished).toHaveLength(1);
  expect(finished[0].closest('[class*="card"]')).toHaveTextContent('Chào hỏi và giới thiệu');
});

it('lets path lesson tasks complete from finished lessons', () => {
  const week9 = buildSchedule()[8];
  const listening = week9.find(task => task.kind === 'listening')!;
  expect(isTaskDone(listening, {}, {}, {})).toBe(false);
  expect(isTaskDone(listening, {}, {}, { [`listening:${listening.ref}`]: true })).toBe(true);
  expect(currentWeek(9, {}, {}, { [`listening:${listening.ref}`]: true })).toBe(9);
});

it('gives each listening card one primary action and the other modes in order behind a disclosure', () => {
  render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  const more = screen.getAllByText('Cách luyện khác')[0].closest('details')!;
  expect(more.open).toBe(false);
  const names = within(more).getAllByRole('button', { hidden: true }).map(button => button.textContent);
  expect(names).toEqual(['Nghe điền từ', 'Chép chính tả', 'Nói theo (shadowing)']);
  expect(screen.getAllByRole('button', { name: /^Bắt đầu nghe:/ }).length).toBeGreaterThan(0);
});

it('shows Vietnamese IPA control labels', () => {
  expect(ipaText('vi', 'Guide')).toBe('Hướng dẫn');
  expect(ipaText('vi', 'Quiz âm {sound}', { sound: '/iː/' })).toBe('Kiểm tra âm /iː/');
  expect(ipaText('en', 'Quiz nhóm')).toBe('Group quiz');
  // Japanese UI shows no English control labels on IPA cards.
  expect(ipaText('ja', 'Quiz')).toBe('クイズ');
  expect(ipaText('ja', 'Guide')).toBe('ガイド');
});
