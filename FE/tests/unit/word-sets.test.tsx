import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { GuestProvider } from '@/features/guest/guest-context';
import { WordSets } from '@/features/word-sets/word-sets';
import { resetWordSetStore } from '@/features/word-sets/use-word-set-store';
import a1 from '@/features/word-sets/data/a1.json';
import { maskWord } from '@/features/word-sets/questions';
import type { SetWord } from '@/features/word-sets/data-types';

beforeEach(() => resetWordSetStore());
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const firstSet = a1.topics[0].sets[0];

async function openFirstSet(user: ReturnType<typeof userEvent.setup>, guest = true) {
  render(<LocaleProvider>{guest ? <GuestProvider><WordSets /></GuestProvider> : <WordSets />}</LocaleProvider>);
  const [set] = await screen.findAllByRole('button', { name: /^Bộ 1/ });
  await user.click(set);
  expect(screen.getByRole('heading', { level: 1, name: /A1 · Đại từ · Bộ 1/ })).toHaveFocus();
}

// The right answer to the question on screen, from the set data alone.
function solve(): string {
  const prompt = screen.getByRole('heading', { level: 2 }).textContent!;
  const shown = screen.getByRole('heading', { level: 2 }).nextElementSibling!;
  const text = shown.textContent!;
  if (prompt === 'Chọn nghĩa đúng của từ') return firstSet.words.find(item => item.word === text)!.vi;
  if (prompt === 'Chọn từ có nghĩa này') return firstSet.words.find(item => item.vi === text)!.word;
  if (prompt === 'Chọn từ khớp với định nghĩa tiếng Anh') return firstSet.words.find(item => maskWord(item as SetWord) === text)!.word;
  if (prompt.startsWith('Từ này có nghĩa')) return firstSet.words.find(item => item.word === text)!.vi === screen.getByRole('group', { name: prompt }).previousElementSibling!.textContent ? 'Đúng' : 'Sai';
  if (prompt === 'Đọc định nghĩa và điền từ') return firstSet.words.find(item => text.includes(maskWord(item as SetWord)))!.word;
  const [before, after] = shown.querySelector('[data-sentence]')!.textContent!.split('chỗ trống');
  return firstSet.words.find(item => item.example?.en.toLowerCase() === `${before}${item.word}${after}`.toLowerCase())!.word;
}
async function answer(user: ReturnType<typeof userEvent.setup>, right = true) {
  const value = solve(); const input = screen.queryByLabelText('Từ cần điền');
  if (input) { await user.type(input, right ? value : 'zzz'); await user.click(screen.getByRole('button', { name: 'Kiểm tra' })); return; }
  const options = within(screen.getByRole('group', { name: screen.getByRole('heading', { level: 2 }).textContent! })).getAllByRole('button');
  await user.click(options.find(option => (option.textContent!.slice(1) === value) === right)!);
}
const startPractice = async (user: ReturnType<typeof userEvent.setup>, name: RegExp, total: number) => {
  await user.click(screen.getByRole('button', { name }));
  expect(await screen.findByText(`Câu 1 / ${total}`)).toBeVisible();
  // Focus and the clock start in the same effects: wait for them before moving the time.
  await waitFor(() => expect(screen.getByRole('heading', { level: 2 })).toHaveFocus());
};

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
  expect(screen.getByRole('button', { name: /^A1\s*827 từ$/ })).toHaveAttribute('aria-pressed', 'true');
  expect(document.activeElement).toBe(document.querySelector(`[data-word-set="${firstSet.id}"]`));
  expect(screen.getByText(/CC BY-SA 4.0/, { selector: 'p' })).toBeVisible();
});

it('easy practice repeats a wrong item at the end and records the pass', async () => {
  const user = userEvent.setup();
  await openFirstSet(user);
  await startPractice(user, /Luyện tập Dễ/, 20);
  expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  for (let i = 0; i < 20; i++) {
    await answer(user, i > 0);
    expect(screen.getByText(i ? 'Chính xác!' : 'Chưa đúng.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Câu tiếp' }));
  }
  expect(screen.getByText(/Lượt làm lại 1/)).toBeVisible();
  expect(screen.getByText('Câu 1 / 1')).toBeVisible();
  await answer(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(screen.getByRole('heading', { name: /Hoàn thành bộ từ/ })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Quay lại danh sách' }));
  expect(screen.getAllByText('Đã qua Dễ').length).toBeGreaterThan(0);
});

it('hard practice fails after 45 seconds and restarts from item 1', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  await openFirstSet(user);
  await startPractice(user, /Luyện tập Khó/, 30);
  expect(screen.getByText('Còn 45 giây')).toBeVisible();
  await act(async () => { vi.advanceTimersByTime(46_000); });
  expect(screen.getByText('Hết giờ.')).toBeVisible();
  const restart = screen.getByRole('button', { name: 'Làm lại từ đầu' });
  expect(restart).toHaveFocus();
  await user.click(restart);
  expect(screen.getByText(/Lần thử 2/)).toBeVisible();
  expect(screen.getByText('Câu 1 / 30')).toBeVisible();
});

it('VOCAB-019: one wrong answer in Hard restarts the whole test; a word card never stops the clock', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  await openFirstSet(user);
  await startPractice(user, /Luyện tập Khó/, 30);
  // Go on to the first sentence with a blank.
  let guard = 0;
  while (!document.querySelector('[data-sentence]') && guard++ < 29) { await answer(user); await user.click(screen.getByRole('button', { name: 'Câu tiếp' })); }
  const sentence = document.querySelector<HTMLElement>('[data-sentence]')!;
  expect(within(sentence).getByText('chỗ trống')).toBeInTheDocument();
  const word = within(sentence).getAllByRole('button')[0];
  await user.click(word);
  expect(word).toHaveAttribute('aria-expanded', 'true');
  const card = screen.getByRole('group', { name: `Nghĩa của “${word.textContent}”` });
  expect(within(card).getByRole('link', { name: /Cambridge/ })).toHaveAttribute('href', expect.stringMatching(/^https:\/\/dictionary\.cambridge\.org\/dictionary\/english-vietnamese\/[a-z-]+$/));
  // Before the answer Hard gives the English definition of the missing word, never the translation.
  expect(screen.getByText('Từ còn thiếu có nghĩa:')).toBeVisible();
  expect(screen.queryByText('Dịch câu:')).toBeNull();
  // Options carry no translation before the answer.
  for (const option of screen.queryByLabelText('Từ cần điền') ? [] : within(screen.getByRole('group', { name: /Chọn từ hợp nhất/ })).getAllByRole('button')) expect(option).not.toHaveAttribute('aria-expanded');
  const left = () => Number(screen.getByText(/^Còn \d+ giây$/).textContent!.match(/\d+/)![0]); const before = left();
  await act(async () => { vi.advanceTimersByTime(5_000); });
  expect(left()).toBeLessThanOrEqual(before - 4);
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('group', { name: /^Nghĩa của/ })).toBeNull();
  expect(word).toHaveFocus();
  await answer(user, false);
  expect(screen.getByText('Dịch câu:')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Làm lại từ đầu' }));
  expect(screen.getByText('Câu 1 / 30')).toBeVisible();
  expect(screen.getByText(/Lần thử 2/)).toBeVisible();
}, 20_000);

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

it('a definition used as a clue never spells out the answer', () => {
  const mask = (word: string, definition: string) => maskWord({ word, definition, vi: '', rank: 1 });
  expect(mask('campus', 'the site of an institution, such as a university campus')).toBe('the site of an institution, such as a university ___');
  expect(mask('tire', 'to become tired')).toBe('to become ___');
  expect(mask('i', 'the person who is speaking')).toBe('the person who is speaking');
});

// VOCAB-014: a sentence written for this app shows its Vietnamese translation and a label instead of a Tatoeba link.
it('labels own example sentences and links Tatoeba ones (VOCAB-014)', async () => {
  const user = userEvent.setup();
  await openFirstSet(user);
  const own = firstSet.words.slice(0, 5).find(item => item.example && 'original' in item.example)!;
  const tatoeba = firstSet.words.slice(0, 5).find(item => item.example && 'id' in item.example)!;
  await user.click(screen.getByRole('button', { name: `Xem định nghĩa: ${own.word}` }));
  const ownPanel = document.getElementById(screen.getByRole('button', { name: `Xem định nghĩa: ${own.word}` }).getAttribute('aria-controls')!)!;
  expect(within(ownPanel).getByText('Câu ví dụ tự biên soạn')).toBeVisible();
  expect(within(ownPanel).getByText(own.example!.vi!)).toBeVisible();
  expect(within(ownPanel).queryByRole('link')).toBeNull();
  await user.click(screen.getByRole('button', { name: `Xem định nghĩa: ${tatoeba.word}` }));
  const tatoebaPanel = document.getElementById(screen.getByRole('button', { name: `Xem định nghĩa: ${tatoeba.word}` }).getAttribute('aria-controls')!)!;
  expect(within(tatoebaPanel).getByRole('link', { name: /Nguồn câu ví dụ trên Tatoeba #\d+/ })).toBeVisible();
  expect(within(tatoebaPanel).queryByText('Câu ví dụ tự biên soạn')).toBeNull();
});

// VOCAB-012: signed-in learners read and write learned words through the owner API, never the browser store.
function stubLearnedApi(options: { failLoad?: boolean; failSave?: boolean } = {}) {
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': status >= 400 ? 'application/problem+json' : 'application/json' } });
  const words = new Set<string>([firstSet.words[1].word]);
  const puts: unknown[] = [];
  // Another set of the first set's topic, if the topic has one (CONTENT-010 regrouped the sets).
  const sibling = a1.topics[0].sets[1]?.id;
  vi.stubGlobal('fetch', vi.fn(async (input: string, init: RequestInit = {}) => {
    const url = String(input);
    if (url === '/api/v1/auth/csrf') return json(200, { token: 'csrf', headerName: 'X-XSRF-TOKEN' });
    if (options.failLoad && url.startsWith('/api/v1/me/word-sets/learned?')) return json(503, { status: 503, title: 'Unavailable' });
    if (url === `/api/v1/me/word-sets/learned?set=${firstSet.id}`) return json(200, { setId: firstSet.id, words: [...words] });
    if (url === '/api/v1/me/word-sets/learned?level=a1') return json(200, { level: 'a1', counts: { [firstSet.id]: words.size, ...(sibling ? { [sibling]: 2 } : {}), [a1.topics[1].sets[0].id]: 4 } });
    if (url === '/api/v1/me/word-sets/learned' && init.method === 'PUT') {
      const body = JSON.parse(String(init.body)) as { setId: string; word: string; learned: boolean };
      puts.push(body);
      if (options.failSave) return json(500, { status: 500, title: 'Error' });
      if (body.learned) words.add(body.word); else words.delete(body.word);
      return json(200, { setId: firstSet.id, words: [...words] });
    }
    throw new Error(`Unexpected ${url}`);
  }));
  return puts;
}

it('signed-in learners load and save learned words in their account (VOCAB-012)', async () => {
  const puts = stubLearnedApi();
  const user = userEvent.setup();
  await openFirstSet(user, false);
  const [first, second] = firstSet.words;
  expect(await screen.findByRole('checkbox', { name: `Đánh dấu đã học: ${second.word}` })).toBeChecked();
  await user.click(screen.getByRole('checkbox', { name: `Đánh dấu đã học: ${first.word}` }));
  expect(await screen.findByRole('checkbox', { name: `Đánh dấu đã học: ${first.word}` })).toBeChecked();
  expect(puts).toEqual([{ setId: firstSet.id, word: first.word, learned: true }]);
  expect(screen.getByRole('progressbar', { name: 'Tiến độ của bạn' })).toHaveAttribute('aria-valuetext', `2 / ${firstSet.words.length} từ`);
  expect(localStorage.getItem('tenglish.wordSets')).toBeNull();
  expect(screen.getByText(/lưu vào tài khoản của bạn/)).toBeVisible();
  await user.click(screen.getByRole('tab', { name: 'Thống kê' }));
  const stats = screen.getByRole('tabpanel', { name: 'Thống kê' });
  // Topic: this set (2) + its sibling (2) when the topic has one; level adds the other topic's set (4).
  const topic = 2 + (a1.topics[0].sets[1] ? 2 : 0);
  expect(within(stats).getByText('Đã học trong chủ đề').nextElementSibling).toHaveTextContent(`${topic} từ`);
  expect(within(stats).getByText('Đã học trong cấp độ').nextElementSibling).toHaveTextContent(`${topic + 4} từ`);
});

it('shows load and save errors without changing the marks (VOCAB-012)', async () => {
  stubLearnedApi({ failLoad: true });
  const user = userEvent.setup();
  await openFirstSet(user, false);
  expect(await screen.findByRole('alert')).toHaveTextContent('Không tải được các từ đã học.');
  expect(screen.queryByRole('checkbox')).toBeNull();
  vi.unstubAllGlobals();
  stubLearnedApi({ failSave: true });
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  const first = await screen.findByRole('checkbox', { name: `Đánh dấu đã học: ${firstSet.words[0].word}` });
  await user.click(first);
  expect(await screen.findByRole('alert')).toHaveTextContent('Chưa lưu được thay đổi.');
  expect(screen.getByRole('checkbox', { name: `Đánh dấu đã học: ${firstSet.words[0].word}` })).not.toBeChecked();
});
