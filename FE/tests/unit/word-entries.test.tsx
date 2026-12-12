import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { GuestProvider } from '@/features/guest/guest-context';
import { WordSets } from '@/features/word-sets/word-sets';
import { resetWordSetStore } from '@/features/word-sets/use-word-set-store';
import type { WordEntries } from '@/features/word-sets/data-types';
import a1 from '@/features/word-sets/data/a1.json';
import a2 from '@/features/word-sets/data/a2.json';
import entriesA1 from '@/features/word-sets/data/entries/a1.json';
import entriesA2 from '@/features/word-sets/data/entries/a2.json';

type Level = { topics: { sets: { words: { word: string; pos?: string; vi: string; definition: string; example?: { en: string } }[] }[] }[] };
const rowsOf = (level: Level) => level.topics.flatMap(topic => topic.sets.flatMap(set => set.words));
// Every level with an entries file (VOCAB-015 A1, VOCAB-017 A2 onwards) must meet the same rules.
const levels = [
  { id: 'a1', rows: rowsOf(a1 as Level), entries: entriesA1 as WordEntries, size: 827 },
  { id: 'a2', rows: rowsOf(a2 as Level), entries: entriesA2 as WordEntries, size: 793 },
];
const rows = levels[0].rows;

beforeEach(() => resetWordSetStore());

// VOCAB-015/017-AC1/AC2: every row names its part of speech and has an entry whose main group is that part of speech.
it.each(levels)('gives every $id word a part of speech and an extended entry that starts with the row sense', ({ rows, entries, size }) => {
  expect(rows).toHaveLength(size);
  for (const row of rows) {
    const entry = entries[row.word];
    expect(row.pos, row.word).toBeTruthy();
    expect(entry, row.word).toBeDefined();
    const main = entry.groups.filter(group => group.main);
    expect(main, row.word).toHaveLength(1);
    expect(main[0].pos, row.word).toBe(row.pos);
    expect(new Set(entry.groups.map(group => group.pos)).size, row.word).toBe(entry.groups.length);
    for (const group of entry.groups.filter(item => !item.main)) for (const sense of group.senses) {
      expect(sense.vi.length, row.word).toBeGreaterThan(0);
      expect(sense.definition, row.word).toBeTruthy();
      expect(sense.example?.en && sense.example.vi, row.word).toBeTruthy();
    }
    for (const group of entry.groups) for (const other of [...(group.synonyms ?? []), ...(group.antonyms ?? [])]) expect(other.toLowerCase(), row.word).not.toBe(row.word);
  }
});

it('fixes rows whose meaning and definition were different parts of speech', () => {
  const byWord = new Map(rows.map(row => [row.word, row]));
  expect(byWord.get('present')).toMatchObject({ pos: 'noun', vi: 'món quà', definition: 'gift' });
  expect(byWord.get('light')).toMatchObject({ pos: 'adj', vi: 'nhẹ' });
  expect(byWord.get('place')?.example?.en).toBe('Hanoi is a beautiful place to visit.');
});

it('fixes A2 rows whose meaning, definition or example were different parts of speech (VOCAB-017)', () => {
  const byWord = new Map(levels[1].rows.map(row => [row.word, row]));
  expect(byWord.get('heat')).toMatchObject({ pos: 'noun', definition: 'the quality of being hot; high temperature' });
  expect(byWord.get('heat')?.example?.en).toBe("I can't sleep in this heat.");
  expect(byWord.get('patient')).toMatchObject({ pos: 'noun', definition: 'a person who is getting medical care' });
  expect(byWord.get('plant')).toMatchObject({ pos: 'noun', vi: 'cây, thực vật' });
  expect(levels[1].entries.patient.groups.map(group => group.pos)).toEqual(['noun', 'adj']);
});

it('shows the part of speech on the row and the other uses, relations and note when a row is expanded', async () => {
  const user = userEvent.setup();
  render(<LocaleProvider><GuestProvider><WordSets /></GuestProvider></LocaleProvider>);
  const [set] = await screen.findAllByRole('button', { name: /^Bộ 1/ });
  await user.click(set);
  const row = screen.getByRole('checkbox', { name: 'Đánh dấu đã học: that' }).closest('li')!;
  expect(within(row).getByText('từ hạn định')).toBeVisible();
  const more = within(row).getByRole('button', { name: 'Xem định nghĩa: that' });
  await user.click(more);
  const panel = document.getElementById(more.getAttribute('aria-controls')!)!;
  expect(await within(panel).findByRole('heading', { level: 3, name: 'Các cách dùng khác' })).toBeVisible();
  expect(within(panel).getByRole('heading', { level: 4, name: 'đại từ' })).toBeVisible();
  expect(within(panel).getByRole('heading', { level: 4, name: 'liên từ' })).toBeVisible();
  expect(within(panel).getByText('I know that you are busy.')).toBeVisible();
  expect(within(panel).getByText('Tôi biết rằng bạn đang bận.')).toBeVisible();
  expect(within(panel).getByText(/Phần mở rộng .* tự biên soạn · Chờ duyệt/)).toBeVisible();
});
