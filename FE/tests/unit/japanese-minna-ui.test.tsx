import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseVocabulary } from '@/features/japanese/japanese-vocabulary';
import { JapaneseGrammar } from '@/features/japanese/japanese-grammar';
import { JapanesePractice } from '@/features/japanese/japanese-practice';
import KanjiStrokeOrder from '@/features/japanese/kanji-stroke-order';

it('filters vocabulary, reveals conjugations and masks meanings until revealed', async () => {
  const user = userEvent.setup();
  render(<LocaleProvider><JapaneseVocabulary /></LocaleProvider>);
  expect(screen.getByRole('button', { name: /Tất cả từ/ })).toHaveAttribute('aria-pressed', 'true');
  // The merged list searches every category at once and labels each row with its category.
  await user.type(screen.getByRole('searchbox', { name: 'Tìm từ' }), 'viết');
  const merged = screen.getByRole('heading', { name: '書きます' }).closest('article')!;
  expect(within(merged).getByText('Động từ')).toBeVisible();
  await user.clear(screen.getByRole('searchbox', { name: 'Tìm từ' }));
  await user.click(screen.getByRole('button', { name: /^Danh từ/ }));
  expect(screen.queryByText(/Danh từ do T-English biên soạn/)).toBeNull();
  await user.click(screen.getByRole('button', { name: /Động từ/ }));
  expect(screen.getByText('138 / 138 từ')).toBeVisible();
  await user.type(screen.getByRole('searchbox', { name: 'Tìm từ' }), 'viết');
  const card = screen.getByRole('heading', { name: '書きます' }).closest('article')!;
  await user.click(within(card).getByRole('button', { name: 'Xem cách chia' }));
  expect(within(card).getByRole('row', { name: /Thể て/ })).toHaveTextContent('書いてかいて');
  await user.click(screen.getByRole('checkbox', { name: 'Che nghĩa để tự kiểm tra' }));
  const masked = screen.getByRole('heading', { name: '書きます' }).closest('article')!;
  await user.click(within(masked).getByRole('button', { name: 'Hiện nghĩa' }));
  expect(within(masked).queryByRole('button', { name: 'Hiện nghĩa' })).not.toBeInTheDocument();
  await user.clear(screen.getByRole('searchbox', { name: 'Tìm từ' }));
  await user.click(screen.getByRole('button', { name: /Câu giao tiếp/ }));
  expect(screen.getByRole('heading', { name: 'Chào hỏi', level: 2 })).toBeVisible();
  await user.type(screen.getByRole('searchbox', { name: 'Tìm từ' }), 'zzzz');
  expect(screen.getByText('Không tìm thấy từ phù hợp.')).toBeVisible();
}, 15_000); // Heavy UI flow; the default 5 s is too tight when the suite runs files in parallel.

it('shows only the chosen grammar form with its conjugation table', async () => {
  const user = userEvent.setup();
  render(<LocaleProvider><JapaneseGrammar /></LocaleProvider>);
  const contents = screen.getByRole('navigation', { name: 'Mục lục ngữ pháp' });
  expect(within(contents).getAllByRole('button')).toHaveLength(17);
  expect(screen.getAllByRole('heading', { level: 2 }).filter(heading => heading.closest('section[id^="grammar-"]'))).toHaveLength(1);
  await user.click(within(contents).getByRole('button', { name: /Thể て/ }));
  const te = screen.getByRole('heading', { name: /Thể て/, level: 2 }).closest('section')!;
  expect(within(te).getByRole('row', { name: /行きます/ })).toHaveTextContent('行って');
  expect(screen.getByRole('heading', { name: 'Máy chia động từ' })).toBeVisible();
  expect(screen.getByText('書いて', { selector: 'dd' })).toBeVisible();
});

it('validates setup, answers with feedback and offers a retry of wrong answers', async () => {
  const user = userEvent.setup();
  render(<LocaleProvider><JapanesePractice /></LocaleProvider>);
  await user.click(screen.getByRole('button', { name: 'Bỏ chọn' }));
  await user.click(screen.getByRole('button', { name: 'Bắt đầu làm bài' }));
  expect(screen.getByRole('status')).toHaveTextContent('Hãy chọn ít nhất 1 bài.');
  await user.click(screen.getByRole('button', { name: 'Bài 6' }));
  await user.click(screen.getByRole('button', { name: '10 câu' }));
  await user.click(screen.getByRole('button', { name: 'Bắt đầu làm bài' }));
  expect(screen.getByRole('heading', { level: 2, name: /Câu 1 \/ 10/ })).toHaveFocus();
  const options = within(screen.getByRole('group', { name: 'Đáp án' })).getAllByRole('button');
  expect(options).toHaveLength(4);
  await user.keyboard('1');
  expect(screen.getByText(/Chính xác!|Chưa đúng\./)).toBeVisible();
  for (const option of within(screen.getByRole('group', { name: 'Đáp án' })).getAllByRole('button')) expect(option).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Thoát' }));
  expect(screen.getByRole('heading', { name: 'Kết quả' })).toBeVisible();
  expect(screen.getByText(/\/1$/, { selector: 'p' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Chọn lại bài' }));
  expect(screen.getByRole('button', { name: 'Bài 6' })).toHaveAttribute('aria-pressed', 'true');
});

it('steps through strokes, counts practice strokes and reports missing data', async () => {
  const user = userEvent.setup();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const { unmount } = render(<LocaleProvider><KanjiStrokeOrder character="人" locale="vi" /></LocaleProvider>);
  expect(screen.getByRole('heading', { name: 'Thứ tự nét · 2 nét' })).toBeVisible();
  expect(screen.getByRole('img', { name: 'Nét 0 / 2' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Tiến 1 nét' }));
  expect(screen.getByRole('img', { name: 'Nét 1 / 2' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Hiện toàn bộ' }));
  expect(screen.getByRole('button', { name: 'Tiến 1 nét' })).toBeDisabled();
  expect(screen.getByRole('button', { name: /Xem lại/ })).toBeVisible();
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByText('Đã viết 0/2 nét')).toBeVisible();
  unmount();
  render(<LocaleProvider><KanjiStrokeOrder character="田" locale="vi" /></LocaleProvider>);
  expect(screen.getByText('Chưa có dữ liệu thứ tự nét cho chữ này.')).toBeVisible();
});
