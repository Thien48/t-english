import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { WordSets } from '@/features/word-sets/word-sets';
import { resetWordSetStore } from '@/features/word-sets/use-word-set-store';
import a1 from '@/features/word-sets/data/a1.json';

beforeEach(() => resetWordSetStore());
afterEach(() => { vi.useRealTimers(); });

const firstSet = a1.topics[0].sets[0];

async function openFirstSet(user: ReturnType<typeof userEvent.setup>) {
  render(<LocaleProvider><WordSets /></LocaleProvider>);
  const [set] = await screen.findAllByRole('button', { name: /^Bộ 1/ });
  await user.click(set);
  expect(screen.getByRole('heading', { level: 1, name: /A1 · Đại từ · Bộ 1/ })).toHaveFocus();
}

// Answers the current question correctly from the set data (choice or typed).
async function answerRight(user: ReturnType<typeof userEvent.setup>) {
  const heading = screen.getByRole('heading', { level: 2 });
  const shown = heading.nextElementSibling!;
  const input = screen.queryByLabelText('Từ cần điền');
  if (input) {
    const definition = shown.querySelector('p[lang="en"]')!.textContent!.replace(/^Định nghĩa:\s*/, '');
    await user.type(input, firstSet.words.find(item => item.definition === definition)!.word);
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    return;
  }
  const options = within(screen.getByRole('group', { name: /Chọn/ })).getAllByRole('button');
  const word = heading.textContent === 'Chọn nghĩa đúng của từ'
    ? firstSet.words.find(item => item.word === shown.textContent)!
    : firstSet.words.find(item => item.vi === shown.textContent)!;
  const answer = heading.textContent === 'Chọn nghĩa đúng của từ' ? word.vi : word.word;
  await user.click(options.find(option => option.textContent?.slice(1) === answer)!);
}

it('lists levels and topic sets, then opens a set with both practice modes above the word list', async () => {
  const user = userEvent.setup();
  await openFirstSet(user);
  expect(screen.getByRole('button', { name: /Luyện tập Dễ/ })).toBeVisible();
  expect(screen.getByRole('button', { name: /Luyện tập Khó/ })).toBeVisible();
  // UI-014: five words per page; View all shows the whole set.
  expect(screen.getAllByRole('button', { name: /^Nghe / })).toHaveLength(Math.min(5, firstSet.words.length));
  await user.click(screen.getByRole('button', { name: 'Xem tất cả' }));
  expect(screen.getAllByRole('button', { name: /^Nghe / })).toHaveLength(firstSet.words.length);
  await user.click(screen.getByRole('button', { name: 'Quay lại danh sách' }));
  expect(screen.getByRole('button', { name: /^A1\s*500 từ$/ })).toHaveAttribute('aria-pressed', 'true');
  expect(document.activeElement).toBe(document.querySelector(`[data-word-set="${firstSet.id}"]`));
  expect(screen.getByText(/CC BY-SA 4.0/, { selector: 'p' })).toBeVisible();
});

it('easy practice repeats a wrong item at the end and records the pass', async () => {
  const user = userEvent.setup();
  await openFirstSet(user);
  await user.click(screen.getByRole('button', { name: /Luyện tập Dễ/ }));
  expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  // First item: answer wrong on purpose.
  const input = screen.queryByLabelText('Từ cần điền');
  if (input) { await user.type(input, 'zzz'); await user.click(screen.getByRole('button', { name: 'Kiểm tra' })); }
  else {
    const options = within(screen.getByRole('group', { name: /Chọn/ })).getAllByRole('button');
    await user.click(options[0]);
  }
  const first = screen.getByText(/Chính xác!|Chưa đúng\./);
  const missedFirst = first.textContent!.includes('Chưa đúng');
  await user.click(screen.getByRole('button', { name: /Câu tiếp|Xem kết quả/ }));
  for (let i = 1; i < firstSet.words.length; i++) {
    await answerRight(user);
    await user.click(screen.getByRole('button', { name: /Câu tiếp|Xem kết quả/ }));
  }
  if (missedFirst) {
    expect(screen.getByText(/Lượt làm lại 1/)).toBeVisible();
    expect(screen.getByText(`Câu 1 / 1`)).toBeVisible();
    await answerRight(user);
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  }
  expect(screen.getByRole('heading', { name: /Hoàn thành bộ từ/ })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Quay lại danh sách' }));
  expect(screen.getAllByText('Đã qua Dễ').length).toBeGreaterThan(0);
});

it('hard practice fails after 45 seconds and restarts from item 1', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  await openFirstSet(user);
  await user.click(screen.getByRole('button', { name: /Luyện tập Khó/ }));
  expect(screen.getByText('Còn 45 giây')).toBeVisible();
  await act(async () => { vi.advanceTimersByTime(46_000); });
  expect(screen.getByText('Hết giờ.')).toBeVisible();
  const restart = screen.getByRole('button', { name: 'Làm lại từ đầu' });
  expect(restart).toHaveFocus();
  await user.click(restart);
  expect(screen.getByText(/Lần thử 2/)).toBeVisible();
  expect(screen.getByText(`Câu 1 / ${firstSet.words.length}`)).toBeVisible();
});

it('marks words as learned, pages the list and switches to statistics (UI-014)', async () => {
  const user = userEvent.setup();
  await openFirstSet(user);
  const [first, second] = firstSet.words;
  expect(screen.getByRole('progressbar', { name: 'Tiến độ của bạn' })).toHaveAttribute('aria-valuetext', `0 / ${firstSet.words.length} từ`);
  await user.click(screen.getByRole('checkbox', { name: `Đánh dấu đã học: ${first.word}` }));
  expect(screen.getByRole('progressbar', { name: 'Tiến độ của bạn' })).toHaveAttribute('aria-valuetext', `1 / ${firstSet.words.length} từ`);
  expect(JSON.parse(localStorage.getItem('tenglish.wordSets')!).learned[firstSet.id]).toEqual([first.word]);
  // Expanding a row reveals its English definition.
  const more = screen.getByRole('button', { name: `Xem định nghĩa: ${second.word}` });
  expect(more).toHaveAttribute('aria-expanded', 'false');
  await user.click(more);
  expect(more).toHaveAttribute('aria-expanded', 'true');
  expect(document.getElementById(more.getAttribute('aria-controls')!)).toBeVisible();
  if (firstSet.words.length > 5) {
    expect(screen.getByText(`Hiển thị 1–5 / ${firstSet.words.length} từ`)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Trang 2' }));
    expect(screen.getByRole('button', { name: 'Trang 2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('checkbox', { name: `Đánh dấu đã học: ${firstSet.words[5].word}` })).toBeVisible();
  }
  const stats = screen.getByRole('tab', { name: 'Thống kê' });
  await user.click(stats);
  expect(stats).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('tabpanel', { name: 'Thống kê' })).toHaveTextContent(`1 / ${firstSet.words.length} từ`);
  await user.keyboard('{ArrowLeft}');
  expect(screen.getByRole('tab', { name: 'Danh sách từ' })).toHaveFocus();
});
