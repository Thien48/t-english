import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseTranslate } from '@/features/japanese/japanese-translate';

// JPN-007: translator page with a stubbed same-origin API (CSRF bootstrap + POST /api/v1/translate).
type Reply = { status: number; body?: unknown };
let replies: Reply[];
let posts: Array<{ body: unknown; csrf: string | null }>;
let readingPosts: string[];
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': status >= 400 ? 'application/problem+json' : 'application/json' } });

beforeEach(() => {
  replies = []; posts = []; readingPosts = [];
  vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: vi.fn(), getVoices: () => [] });
  vi.stubGlobal('fetch', vi.fn(async (input: string, init: RequestInit = {}) => {
    if (input === '/api/v1/auth/csrf') return json(200, { token: 'csrf', headerName: 'X-XSRF-TOKEN' });
    if (input === '/api/v1/translate/reading' && init.method === 'POST') {
      const { text } = JSON.parse(String(init.body)) as { text: string };
      readingPosts.push(text);
      return json(200, { reading: `live:${text}` });
    }
    if (input === '/api/v1/translate' && init.method === 'POST') {
      posts.push({ body: JSON.parse(String(init.body)), csrf: new Headers(init.headers).get('X-XSRF-TOKEN') });
      const reply = replies.shift() ?? { status: 200 };
      if (reply.status !== 200) return json(reply.status, { status: reply.status, title: 'Error' });
      const { text, direction } = posts.at(-1)!.body as { text: string; direction: string };
      return json(200, { text, direction, translation: reply.body ?? `dịch:${text}`, reading: direction === 'vi-ja' ? 'Watashi wa gohan o tabemasu.' : `romaji:${text}`, source: 'MyMemory', sourceUrl: 'https://mymemory.translated.net/' });
    }
    throw new Error(`Unexpected ${input}`);
  }));
});

const setup = () => { const user = userEvent.setup(); render(<LocaleProvider><JapaneseTranslate /></LocaleProvider>); return user; };
const source = () => screen.getByRole('textbox');

describe('Japanese translator', () => {
  it('translates Japanese to Vietnamese and shows the N5 forms of a single verb', async () => {
    const user = setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Dịch tiếng Nhật' })).toBeVisible();
    expect(screen.getByText('Bản dịch sẽ hiện ở đây.')).toBeVisible();
    await user.type(source(), '食べます');
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    expect(await screen.findByText('dịch:食べます')).toBeVisible();
    expect(posts).toEqual([{ body: { text: '食べます', direction: 'ja-vi' }, csrf: 'csrf' }]);
    const forms = screen.getByRole('region', { name: '食べます たべます' });
    expect(within(forms).getByRole('row', { name: /Thể て 食べて たべて/ })).toBeVisible();
    expect(within(forms).getByRole('row', { name: /Thể khả năng 食べられる/ })).toBeVisible();
    expect(screen.getByText((_, node) => node?.tagName === 'P' && node.textContent === 'ăn · Động từ nhóm II · Bài 6')).toBeVisible();
    expect(screen.getByText(/được gửi tới MyMemory/)).toBeVisible();
  });

  it('shows adjective forms and explains when there are no forms', async () => {
    const user = setup();
    await user.type(source(), 'よかったです');
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    expect(await screen.findByRole('row', { name: /Quá khứ よかった よかったです/ })).toBeVisible();
    await user.clear(source()); await user.type(source(), '私は学生です');
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    expect(await screen.findByText(/Chỉ hiện các thể khi bạn nhập đúng một động từ/)).toBeVisible();
  });

  it('swaps direction, carrying the translation into the source box', async () => {
    const user = setup();
    await user.type(source(), '本');
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    await screen.findByText('dịch:本');
    await user.click(screen.getByRole('button', { name: 'Đổi chiều: dịch Tiếng Việt sang Tiếng Nhật' }));
    expect(source()).toHaveValue('dịch:本');
    expect(source()).toHaveAttribute('lang', 'vi');
    expect(screen.getByText('Tiếng Việt → Tiếng Nhật')).toBeVisible();
    replies.push({ status: 200, body: '本' });
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    expect(await screen.findByText('本', { selector: 'p' })).toBeVisible();
    expect(posts.at(-1)!.body).toEqual({ text: 'dịch:本', direction: 'vi-ja' });
    expect(screen.getByText('Các thể chỉ có khi dịch từ tiếng Nhật.')).toBeVisible();
  });

  it('submits with Ctrl+Enter but never while an IME conversion is open', async () => {
    setup();
    fireEvent.change(source(), { target: { value: 'たべます' } });
    fireEvent.compositionStart(source());
    fireEvent.keyDown(source(), { key: 'Enter', ctrlKey: true });
    fireEvent.compositionEnd(source());
    expect(posts).toEqual([]);
    fireEvent.keyDown(source(), { key: 'Enter', ctrlKey: true });
    expect(await screen.findByText('dịch:たべます')).toBeVisible();
    expect(posts).toHaveLength(1);
  });

  it('checks empty and too-long text locally without a request', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Hãy nhập nội dung cần dịch.');
    fireEvent.change(source(), { target: { value: 'あ'.repeat(151) } });
    expect(screen.getByText('151/150 ký tự')).toBeVisible();
    expect(source()).toHaveAttribute('aria-invalid', 'true');
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Tối đa 150 ký tự mỗi lần dịch.');
    expect(posts).toEqual([]);
  });

  it.each([
    [429, 'Bạn dịch hơi nhanh'],
    [503, 'Dịch vụ dịch đang không phản hồi'],
    [400, 'Không dịch được nội dung này.'],
  ])('maps %i to a clear message', async (status, message) => {
    const user = setup();
    replies.push({ status });
    await user.type(source(), '本');
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('enables N5 and N4 in the level selector; other levels give no forms', async () => {
    const user = setup();
    await user.click(screen.getByRole('combobox', { name: 'Trình độ' }));
    expect(screen.getByRole('option', { name: 'N5' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'N4' })).not.toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('option', { name: 'N3 · sẽ có sau' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('option', { name: 'N1 · sẽ có sau' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('never translates by itself, shows romaji under the Japanese side and reuses earlier results', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<LocaleProvider><JapaneseTranslate /></LocaleProvider>);
      await user.type(source(), '食べます');
      await vi.advanceTimersByTimeAsync(5000);
      expect(posts).toHaveLength(0);
      await user.click(screen.getByRole('button', { name: 'Dịch' }));
      expect(await screen.findByText('dịch:食べます')).toBeVisible();
      const romaji = await screen.findByText('live:食べます');
      expect(romaji.closest('[aria-busy]')).toBeNull();
      expect(romaji.compareDocumentPosition(source()) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
      await user.type(source(), 'か');
      expect(screen.queryByText('live:食べます')).toBeNull();
      expect(await screen.findByText('live:食べますか')).toBeVisible();
      await user.type(source(), '{Backspace}');
      expect(screen.getByText('live:食べます')).toBeVisible();
      expect(readingPosts).toEqual(['食べます', '食べますか']);

      await user.click(screen.getByRole('button', { name: /Đổi chiều/ }));
      await user.clear(source());
      await user.type(source(), 'Tôi ăn cơm');
      await user.click(screen.getByRole('button', { name: 'Dịch' }));
      expect(await screen.findByText('Watashi wa gohan o tabemasu.')).toBeVisible();
      await user.type(source(), '!');
      await user.click(screen.getByRole('button', { name: 'Dịch' }));
      await user.type(source(), '{Backspace}');
      await user.click(screen.getByRole('button', { name: 'Dịch' }));
      expect(await screen.findByText('dịch:Tôi ăn cơm')).toBeVisible();
      expect(posts).toHaveLength(3);
    } finally { vi.useRealTimers(); }
  });
});
