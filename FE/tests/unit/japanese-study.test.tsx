import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseCatalog } from '@/features/japanese/japanese-catalog';
import { JapaneseStudyTable } from '@/features/japanese/japanese-study-table';
import { catalog } from '@/features/japanese/catalog';

it('retains selection across catalog/study, filtering and selected-only removal', async () => {
  const user = userEvent.setup();
  render(<LocaleProvider><JapaneseCatalog /></LocaleProvider>);
  await user.click(screen.getByRole('button', { name: 'Chọn 一' }));
  await user.click(screen.getByRole('button', { name: 'Bảng ôn tập' }));
  expect(screen.getAllByRole('row')).toHaveLength(11);
  await user.click(screen.getByRole('button', { name: 'Chỉ chữ đã chọn · 1' }));
  expect(screen.getAllByRole('row')).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Bỏ chọn 一' }));
  expect(screen.getByText(/Chưa chọn chữ nào. Quay lại/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Về danh sách' }));
  expect(screen.getByRole('button', { name: 'Chọn 一' })).toBeVisible();
});

it('speaks exact linked targets, marks context-only readings and shows honest missing content', async () => {
  const user = userEvent.setup();
  const speech = { playingId: null, loading: false, error: null, speak: vi.fn(), stop: vi.fn() };
  const item = catalog.find(item => item.character === '一')!;
  render(<LocaleProvider><JapaneseStudyTable items={[item, catalog.find(item => item.character === '曜')!]} selected={[]} onToggle={vi.fn()} speech={speech} /></LocaleProvider>);
  const table = screen.getByRole('table');
  await user.click(within(table).getByRole('button', { name: 'Nghe イチ' }));
  expect(speech.speak).toHaveBeenLastCalledWith(expect.any(String), 'いち');
  await user.click(within(table).getByRole('button', { name: 'Nghe Từ ví dụ 一' }));
  expect(speech.speak).toHaveBeenLastCalledWith(expect.any(String), 'いち');
  expect(screen.getByText('Dạng tiền tố dùng trong từ ghép · Không đọc riêng')).toBeVisible();
  expect(screen.getByText('Không có âm đọc.')).toBeVisible();
  expect(screen.getAllByText('Chưa có ví dụ đã đối chiếu cho âm này.').length).toBeGreaterThan(0);
  const reading = item.readings.find(reading => reading.example)!;
  expect(within(table).getByText(reading.example!.translation)).toBeVisible();
  expect(within(table).getByRole('link', { name: `Nguồn: Tatoeba #${reading.example!.sentenceId}` })).toHaveAttribute('href', `https://tatoeba.org/en/sentences/show/${reading.example!.sentenceId}`);
});
