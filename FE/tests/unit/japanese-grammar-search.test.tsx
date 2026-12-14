import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseGrammar } from '@/features/japanese/japanese-grammar';
import { grammarEntries, levelOfLesson, normalizeSearch, searchGrammar, type GrammarFilter } from '@/features/japanese/grammar-search';

// JPN-006: grammar search across all Minna patterns with JLPT level and grammar type filters.
const entries = grammarEntries();
const all: GrammarFilter = { query: '', level: 'all', sectionId: 'all' };
const find = (filter: Partial<GrammarFilter>) => searchGrammar(entries, { ...all, ...filter });

describe('grammar search logic', () => {
  it('maps Minna lessons to JLPT levels by the stated convention', () => {
    expect([levelOfLesson(1), levelOfLesson(25), levelOfLesson(26), levelOfLesson(50), levelOfLesson(51), levelOfLesson(0)]).toEqual(['N5', 'N5', 'N4', 'N4', null, null]);
    expect(entries.length).toBe(232);
    expect(entries.filter(entry => entry.level === 'N4').every(entry => entry.section.id.startsWith('n4-'))).toBe(true);
  });

  it('folds width, katakana, Vietnamese accents, spaces and 〜 but keeps kana voicing', () => {
    expect(normalizeSearch('〜て ください')).toBe(normalizeSearch('テクダサイ'));
    expect(normalizeSearch('ﾃｸﾀﾞｻｲ')).toBe('てください');
    expect(normalizeSearch('Không phải')).toBe(normalizeSearch('khong phai'));
    expect(normalizeSearch('Đi')).toBe('di');
    expect(normalizeSearch('が')).not.toBe(normalizeSearch('か'));
  });

  it('finds by Japanese pattern, meaning with or without accents, example text and lesson number', () => {
    const te = find({ query: '〜てください' });
    expect(te.length).toBeGreaterThan(0);
    expect(te.every(entry => entry.text.includes('てください'))).toBe(true);
    expect(find({ query: 'không phải' }).map(entry => entry.key)).toEqual(find({ query: 'khong phai' }).map(entry => entry.key));
    expect(find({ query: 'khong phai' }).length).toBeGreaterThan(0);
    expect(find({ query: 'マイク' }).length).toBeGreaterThan(0); // example sentence
    for (const query of ['14', 'bài 14', 'Lesson 14', '第14課']) {
      const lesson14 = find({ query });
      expect(lesson14.length, query).toBeGreaterThan(0);
      expect(lesson14.every(entry => entry.item.lesson === 14), query).toBe(true);
    }
    expect(find({ query: 'zzzz' })).toEqual([]);
  });

  it('combines level and type filters, and N4 holds lessons 26–50 and N3 is empty with today\'s content', () => {
    expect(find({ level: 'N5' })).toHaveLength(139);
    expect(find({ level: 'N4' })).toHaveLength(93);
    expect(find({ level: 'N4' }).every(entry => entry.item.lesson >= 26 && entry.item.lesson <= 50)).toBe(true);
    expect(find({ level: 'N3' })).toEqual([]);
    const te = find({ sectionId: 'the-te' });
    expect(te).toHaveLength(9);
    expect(find({ sectionId: 'the-te', query: 'ください' }).every(entry => entry.section.id === 'the-te')).toBe(true);
  });
});

describe('grammar search on the page', () => {
  it('replaces the section view with results, filters by level and type, and returns to a section', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseGrammar /></LocaleProvider>);
    const search = screen.getByRole('search', { name: 'Tìm ngữ pháp' });
    expect(within(search).getByRole('radiogroup', { name: 'Cấp độ JLPT' })).toBeVisible();
    expect(within(search).getAllByRole('radio').map(radio => radio.closest('label')!.textContent)).toEqual(['Tất cả', 'N5', 'N4', 'N3']);
    expect(screen.getByRole('navigation', { name: 'Mục lục ngữ pháp' })).toBeVisible();

    await user.type(within(search).getByRole('searchbox', { name: 'Tìm mẫu câu' }), 'bài 14');
    expect(screen.queryByRole('navigation', { name: 'Mục lục ngữ pháp' })).toBeNull();
    const results = screen.getByRole('region', { name: 'Kết quả tìm kiếm' });
    const count = find({ query: 'bài 14' }).length;
    expect(within(results).getByText(`${count} / 232 mẫu ngữ pháp`)).toBeVisible();
    expect(within(results).getAllByRole('listitem').length).toBe(Math.min(count, 5));
    expect(within(results).getAllByText('Bài 14').length).toBe(Math.min(count, 5));

    await user.click(within(search).getByRole('radio', { name: 'N4' }));
    expect(within(results).getByText(/Không có mẫu ngữ pháp nào khớp/)).toBeVisible(); // lesson 14 is N5

    await user.click(within(results).getByRole('button', { name: 'Xóa tìm kiếm' }));
    expect(within(search).getByRole('searchbox')).toHaveValue('');
    expect(within(search).getByRole('radio', { name: 'Tất cả' })).toBeChecked();
    expect(screen.getByRole('navigation', { name: 'Mục lục ngữ pháp' })).toBeVisible();
  }, 15_000); // Heavy UI flow (about 2 s alone); the default 5 s is too tight when the suite runs files in parallel.

  it('pages long result lists and opens the full group of a result', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseGrammar /></LocaleProvider>);
    const search = screen.getByRole('search', { name: 'Tìm ngữ pháp' });
    await user.click(within(search).getByRole('radio', { name: 'N5' }));
    const results = screen.getByRole('region', { name: 'Kết quả tìm kiếm' });
    expect(within(results).getAllByRole('listitem')).toHaveLength(5);
    await user.click(within(results).getByRole('button', { name: 'Xem thêm (134)' }));
    expect(within(results).getAllByRole('listitem')).toHaveLength(10);

    const first = within(results).getAllByRole('listitem')[0];
    const type = within(first).getByText(/^Loại:/).textContent!;
    await user.click(within(first).getByRole('button', { name: 'Mở cả nhóm' }));
    const nav = screen.getByRole('navigation', { name: 'Mục lục ngữ pháp' });
    const pressed = within(nav).getAllByRole('button').find(button => button.getAttribute('aria-pressed') === 'true')!;
    expect(type).toContain(pressed.querySelector('[lang="vi"]')!.textContent!);
  });

  it('is localized', () => {
    render(<LocaleProvider initialLocale="en"><JapaneseGrammar /></LocaleProvider>);
    const search = screen.getByRole('search', { name: 'Search grammar' });
    expect(within(search).getByRole('radiogroup', { name: 'JLPT level' })).toBeVisible();
    expect(within(search).getByText(/not an official JLPT list/)).toBeVisible();
  });
});
