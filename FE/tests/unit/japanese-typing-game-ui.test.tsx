import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import JapaneseTypingGame from '@/features/japanese/japanese-typing-game';
import { catalog } from '@/features/japanese/catalog';

afterEach(() => vi.restoreAllMocks());
function mount() {
  return render(<LocaleProvider><JapaneseTypingGame selected={[catalog[0].id]} onExit={vi.fn()} /></LocaleProvider>);
}

it('prevents empty selected rounds and requires an explicit all-catalog choice', () => {
  render(<LocaleProvider><JapaneseTypingGame selected={[]} onExit={vi.fn()} /></LocaleProvider>);
  expect(screen.getByRole('button', { name: 'Bắt đầu' })).toBeDisabled();
  expect(screen.getByText(/Không có mục tiêu phù hợp/)).toBeVisible();
  expect(screen.getByRole('combobox', { name: 'Chọn bộ chữ' })).toHaveTextContent('Các chữ đã chọn');
});

it('suppresses composing submissions, retains paused input and stops hidden-tab play', async () => {
  const user = userEvent.setup();
  mount();
  await user.click(screen.getByRole('button', { name: 'Bắt đầu' }));
  const answer = screen.getByRole('textbox', { name: /Đáp án/ });
  fireEvent.compositionStart(answer);
  fireEvent.change(answer, { target: { value: 'wrong' } });
  fireEvent.submit(answer.closest('form')!);
  expect(screen.getByRole('textbox', { name: /Đáp án/ })).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Chưa chính xác' })).not.toBeInTheDocument();
  fireEvent.compositionEnd(answer);
  await user.keyboard('{Escape}');
  expect(screen.getByRole('heading', { name: 'Đã tạm dừng' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Tiếp tục chơi' }));
  expect(screen.getByRole('textbox', { name: /Đáp án/ })).toHaveValue('wrong');
  expect(screen.getByRole('textbox', { name: /Đáp án/ })).toHaveFocus();
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  act(() => document.dispatchEvent(new Event('visibilitychange')));
  expect(screen.getByRole('heading', { name: 'Đã tạm dừng' })).toBeVisible();
});

it('retains missed targets for immediate retyping and retry without changing first-round score', async () => {
  const user = userEvent.setup();
  mount();
  await user.click(screen.getByRole('button', { name: 'Bắt đầu' }));
  await user.type(screen.getByRole('textbox', { name: /Đáp án/ }), 'wrong');
  await user.click(screen.getByRole('button', { name: 'Bắn' }));
  expect(screen.getByRole('heading', { name: 'Chưa chính xác' })).toBeVisible();
  await user.click(screen.getAllByRole('button', { name: 'Câu tiếp theo' })[0]);
  await user.click(screen.getByRole('button', { name: 'Chưa nhớ' }));
  await user.click(screen.getAllByRole('button', { name: 'Câu tiếp theo' })[0]);
  expect(screen.getByRole('heading', { name: 'Kết quả lượt chơi' })).toHaveFocus();
  expect(screen.getByText('0%')).toBeVisible();
  const review = document.querySelector('[data-review-target$="-On"]')! as HTMLElement;
  await user.type(within(review).getByRole('textbox'), 'ichi');
  await user.click(within(review).getByRole('button', { name: 'Kiểm tra' }));
  expect(within(review).getByText('Đúng rồi!')).toBeVisible();
  expect(screen.getByText('0%')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Chơi lại các câu cần ôn · 2' }));
  expect(screen.getByRole('textbox', { name: /Đáp án/ })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Chưa nhớ' }));
  await user.click(screen.getAllByRole('button', { name: 'Câu tiếp theo' })[0]);
  await user.click(screen.getByRole('button', { name: 'Chưa nhớ' }));
  await user.click(screen.getAllByRole('button', { name: 'Câu tiếp theo' })[0]);
  expect(screen.getByText(/Kết quả lượt đầu: 0 \/ 2 · 0%/)).toBeVisible();
});
