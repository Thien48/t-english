import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseRiki } from '@/features/japanese/japanese-riki';
import { choiceQuestions, openQuestions, rikiExercises, rikiTests, rikiGrammar, rikiKanji, rikiLessons, rikiPassages, rikiWords, TRUE_FALSE_OPTIONS } from '@/features/japanese/riki-n5';
import { matchesRikiWord } from '@/features/japanese/riki-search';
import { catalog } from '@/features/japanese/catalog';
import { kanjiSheets } from '@/features/japanese/kanji-sheets';
import strokeData from '@/features/japanese/data/kanji-strokes.json';
import vocabulary from '@/features/japanese/data/riki-n5-vocabulary.json';
import grammar from '@/features/japanese/data/riki-n5-grammar.json';
import readingData from '@/features/japanese/data/riki-n5-reading.json';

const lessons = Array.from({ length: 25 }, (_, i) => i + 1);

it('matches vocabulary by writing, kana and unaccented Vietnamese', () => {
  const word = rikiWords.find(item => item.lesson === 15 && item.kana === '\u3053\u3046\u3053\u3046')!;
  for (const query of [word.kanji!, '\u30b3\u30a6\u30b3\u30a6', 'TRUONG CAP 3']) {
    expect(matchesRikiWord(word, query)).toBe(true);
  }
  expect(matchesRikiWord(word, 'unmatched-riki-query')).toBe(false);
});
const furigana = /\{([^{}|]+)\|([^{}]+)\}/g;
// Every {漢字|よみ} pair has a kanji base and a kana-only reading, and no brace is left unpaired.
const validMarkup = (text: string) => {
  const pairs = [...text.matchAll(furigana)];
  return pairs.every(([, base, reading]) => /\p{Script=Han}/u.test(base) && /^[ぁ-ゖー]+$/.test(reading)) && !/[{}|]/.test(text.replace(furigana, ''));
};

describe('Riki N5 course data (JPN-018)', () => {
  it('covers lessons 1-25 with marked sources', () => {
    for (const file of [vocabulary, grammar, readingData]) {
      expect(file.review_status).toBe('user-supplied');
      expect(file.source.name).toMatch(/Riki/);
    }
    expect(rikiLessons).toEqual(lessons);
    expect([...new Set(rikiWords.map(word => word.lesson))].sort((a, b) => a - b)).toEqual(lessons);
    expect(rikiGrammar.map(item => item.lesson)).toEqual(lessons);
    expect(rikiWords).toHaveLength(871);
  });

  it('has complete words, grammar points and examples', () => {
    for (const word of rikiWords) {
      expect(word.kana.trim(), JSON.stringify(word)).not.toBe('');
      expect(word.meaning.trim(), JSON.stringify(word)).not.toBe('');
      expect(word.kanji ?? '', JSON.stringify(word)).not.toMatch(/[＿_]/);
    }
    for (const { lesson, points } of rikiGrammar) {
      expect(points.length, String(lesson)).toBeGreaterThan(0);
      for (const point of points) {
        expect(point.pattern.trim()).not.toBe('');
        expect(point.meaning.trim()).not.toBe('');
        expect(point.examples.length, point.pattern).toBeGreaterThan(0);
        // Workbook blanks are never shipped as examples.
        for (const example of point.examples) {
          expect(example.japanese, point.pattern).not.toMatch(/[＿_]/);
          expect(example.vietnamese.trim(), example.japanese).not.toBe('');
        }
      }
    }
  });

  it('has passages with valid furigana and answerable questions', () => {
    const passageLessons = rikiPassages.map(passage => passage.lesson);
    expect(passageLessons).toEqual(lessons.filter(lesson => lesson !== 3 && lesson !== 4));
    for (const passage of rikiPassages) {
      expect(passage.translation.trim(), String(passage.lesson)).not.toBe('');
      for (const text of [passage.title, passage.text, ...passage.questions.flatMap(question => [question.question, ...(question.type === 'choice' ? question.options : question.type === 'open' ? [question.answer] : [])])]) {
        expect(validMarkup(text), `${passage.lesson}: ${text}`).toBe(true);
      }
      for (const question of passage.questions) {
        if (question.type === 'choice') {
          expect(question.options.length).toBeGreaterThanOrEqual(2);
          expect(new Set(question.options).size).toBe(question.options.length);
          expect(question.answer).toBeGreaterThanOrEqual(0);
          expect(question.answer).toBeLessThan(question.options.length);
        } else if (question.type === 'truefalse') expect(typeof question.answer).toBe('boolean');
        else expect(question.answer.trim()).not.toBe('');
      }
    }
    // Picture-based questions were dropped.
    for (const lesson of [2, 5, 7, 10, 13]) expect(rikiPassages.find(passage => passage.lesson === lesson)?.questions).toEqual([]);
  });

  it('puts furigana over every kanji in grammar patterns, notes and examples', () => {
    const texts = rikiGrammar.flatMap(lesson => lesson.points.flatMap(point => [point.pattern, ...point.notes, ...point.examples.map(example => example.japanese)]));
    const bare = texts.filter(text => !validMarkup(text) || /\p{Script=Han}/u.test(text.replace(furigana, '')));
    expect(bare).toEqual([]);
  });

  it('has exercise sets with one valid key per item and no picture-only parts', () => {
    expect(rikiExercises.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    for (const set of rikiExercises) {
      expect(lessons).toContain(set.lesson);
      expect(['vocabulary', 'kanji', 'listening', 'homework']).toContain(set.kind);
      expect(seen.has(`${set.lesson}-${set.kind}`)).toBe(false);
      seen.add(`${set.lesson}-${set.kind}`);
      for (const group of set.groups) {
        expect(group.questions.length).toBeGreaterThan(0);
        expect(group.instruction.split('\n')[0]).not.toMatch(/tranh|ảnh|hình/i);
        expect(validMarkup(group.instruction)).toBe(true);
        for (const item of group.questions) {
          expect(item.options.length).toBeGreaterThanOrEqual(2);
          expect(new Set(item.options).size).toBe(item.options.length);
          expect(item.options.every(option => option.trim() && validMarkup(option))).toBe(true);
          expect(item.answer).toBeGreaterThanOrEqual(0);
          expect(item.answer).toBeLessThan(item.options.length);
          expect(validMarkup(item.question)).toBe(true);
          // Explanations keep the main idea only, never text aimed at one wrong option.
          expect(item.explanation).not.toMatch(/Vì sao các đáp án khác sai|Đáp án đúng:/);
          if (set.kind !== 'listening') expect(item.explanation.trim()).not.toBe('');
          if (item.listen === undefined) expect(item.question.trim()).not.toBe('');
          else {
            expect(item.listen).toMatch(/[\u3040-\u30ff\u3400-\u9fff]/);
            expect(item.listen).not.toMatch(/__|^\s*[A-ZＡ-Ｚ男女]\s*[:：]/m);
            expect(validMarkup(item.listen)).toBe(true);
          }
        }
      }
    }
  });

  it('has completed Riki tests with one valid key per item and no listening or answer-giving furigana', () => {
    expect(rikiTests.length).toBeGreaterThan(0);
    expect(new Set(rikiTests.map(test => test.id)).size).toBe(rikiTests.length);
    for (const test of rikiTests) {
      expect(['kanji', 'review', 'midterm']).toContain(test.kind);
      if (test.lessons) expect(test.lessons[0]).toBeLessThanOrEqual(test.lessons[1]);
      for (const group of test.groups) {
        expect(group.instruction).not.toMatch(/Nghe hiểu|聴解/);
        expect(validMarkup(group.instruction)).toBe(true);
        for (const item of group.questions) {
          expect(item.question.trim()).not.toBe('');
          expect(validMarkup(item.question)).toBe(true);
          expect(item.options.length).toBeGreaterThanOrEqual(2);
          expect(new Set(item.options).size).toBe(item.options.length);
          expect(item.answer).toBeGreaterThanOrEqual(0);
          expect(item.answer).toBeLessThan(item.options.length);
          expect(item.options.every(option => option.trim() && validMarkup(option))).toBe(true);
          // Kanji-test options never carry furigana: it would give the answer away.
          if (test.kind === 'kanji') expect(item.options.some(option => option.includes('{'))).toBe(false);
          // Every test item explains its key (AI-written, main idea only, since Riki gives none).
          expect(item.explanation.trim()).not.toBe('');
          expect(item.explanationBy).toBe('ai');
          expect(item.explanation).not.toMatch(/Vì sao các đáp án khác sai/);
        }
      }
    }
  });

  it('turns true/false questions into two options with 正しい first', () => {
    const [truthy, falsy] = choiceQuestions([{ type: 'truefalse', question: 'a', answer: true }, { type: 'truefalse', question: 'b', answer: false }]);
    expect(truthy.options).toEqual(TRUE_FALSE_OPTIONS);
    expect(truthy.answer).toBe(0);
    expect(falsy.answer).toBe(1);
    expect(openQuestions([{ type: 'open', question: 'q', answer: 'a' }, { type: 'truefalse', question: 'b', answer: true }])).toHaveLength(1);
  });
});

describe('Riki N5 course page (JPN-018)', () => {
  it('switches lessons and parts, answers questions and reveals open answers', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseRiki /></LocaleProvider>);
    expect(screen.getByRole('heading', { level: 1, name: 'Khóa Riki N5' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bài 1' })).toHaveAttribute('aria-pressed', 'true');

    const parts = screen.getByRole('group', { name: 'Phần học' });
    expect(within(parts).getByRole('button', { name: /Từ vựng/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { level: 3, name: '私' })).toBeInTheDocument();
    expect(screen.getByText('わたし')).toBeInTheDocument();

    await user.click(within(parts).getByRole('button', { name: /Ngữ pháp/ }));
    expect(screen.getByRole('heading', { level: 3, name: /N1 は N2 です/ })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: '私' })).not.toBeInTheDocument();

    // Lesson 9 reading: four true/false questions and two open questions.
    await user.click(screen.getByRole('button', { name: 'Bài 9' }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 2, name: /Bài 9/ })).toHaveFocus());
    await user.click(within(parts).getByRole('button', { name: /Đọc hiểu/ }));
    expect(document.querySelector('#riki-reading-passage ruby')).not.toBeNull();
    const translate = screen.getByRole('button', { name: 'Xem bản dịch' });
    await user.click(translate);
    expect(screen.getByRole('button', { name: 'Ẩn bản dịch' })).toHaveAttribute('aria-expanded', 'true');

    const first = screen.getByRole('heading', { level: 3, name: /Câu 1\/4/ }).closest('section')!;
    await user.click(within(first).getAllByRole('button')[0]);
    expect(within(first).getByText('Đúng')).toBeInTheDocument();
    for (const index of [2, 3, 4]) {
      const card = screen.getByRole('heading', { level: 3, name: new RegExp(`Câu ${index}/4`) }).closest('section')!;
      await user.click(within(card).getAllByRole('button')[1]);
    }
    expect(screen.getByText('Bạn đúng 3/4 câu')).toBeInTheDocument();

    const reveal = screen.getAllByRole('button', { name: 'Xem đáp án' });
    expect(reveal).toHaveLength(2);
    await user.click(reveal[0]);
    expect(screen.getByRole('button', { name: 'Ẩn đáp án' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/ですから。$/, { selector: 'p:not([hidden])' })).toBeVisible();

    // Lesson 3 has no text passage.
    await user.click(screen.getByRole('button', { name: 'Bài 3' }));
    expect(screen.getByText(/không có bài đọc dạng chữ/)).toBeInTheDocument();
  });
  it('runs a lesson exercise set with instructions, listening items and transcripts', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseRiki /></LocaleProvider>);
    await user.click(within(screen.getByRole('group', { name: 'Phần học' })).getByRole('button', { name: /Bài tập/ }));
    const sets = screen.getByRole('group', { name: 'Bộ bài tập' });
    expect(within(sets).getByRole('button', { name: /Từ vựng/ })).toHaveAttribute('aria-pressed', 'true');

    const first = screen.getByRole('heading', { level: 3, name: /Câu 1\/\d+ Trường đại học/ }).closest('section')!;
    expect(within(first).getByText('Trường đại học')).toHaveAttribute('lang', 'vi');
    await user.click(within(first).getByRole('button', { name: /だいがく/ }));
    expect(within(first).getByText('Đúng')).toBeInTheDocument();
    expect(within(first).getByText(/trường đại học/)).toBeInTheDocument();

    await user.click(within(sets).getByRole('button', { name: /Về nhà/ }));
    expect(screen.getByText('Bài 3: Nghe và chọn đúng sai.')).toBeInTheDocument();
    const listening = screen.getByRole('heading', { level: 3, name: /Câu 1\// }).closest('section')!;
    expect(within(listening).getByRole('button', { name: 'Nghe câu 1' })).toBeInTheDocument();
    expect(within(listening).queryByText('Lời thoại')).not.toBeInTheDocument();
    await user.click(within(listening).getByRole('button', { name: 'O' }));
    expect(within(listening).getByText('Lời thoại')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Bài 22' }));
    expect(screen.getByText('Bài này chưa có bài tập kèm đáp án.')).toBeInTheDocument();
  });
  it('opens the Riki tests with the test covering the lesson picked first', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseRiki /></LocaleProvider>);
    await user.click(screen.getByRole('button', { name: 'Bài 5' }));
    await user.click(within(screen.getByRole('group', { name: 'Phần học' })).getByRole('button', { name: /Kiểm tra/ }));
    const list = screen.getByRole('group', { name: 'Chọn đề kiểm tra' });
    expect(within(list).getByRole('button', { name: /Kanji · Bài 4–6/ })).toHaveAttribute('aria-pressed', 'true');
    const first = screen.getByRole('heading', { level: 3, name: /Câu 1\/20/ }).closest('section')!;
    await user.click(within(first).getByRole('button', { name: /いま/ }));
    expect(within(first).getByText('Đúng')).toBeInTheDocument();
    expect(within(first).getByText(/いま.*\(giải thích do AI viết\)/)).toBeInTheDocument();

    await user.click(within(list).getByRole('button', { name: /Giữa khóa/ }));
    expect(within(list).getByRole('button', { name: /Giữa khóa/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Đúng')).not.toBeInTheDocument();
  });
});

describe('Riki N5 kanji by lesson (JPN-018)', () => {
  it('has complete, unrepeated kanji words for every lesson', () => {
    expect(rikiKanji.map(item => item.lesson)).toEqual(lessons);
    for (const { lesson, sets } of rikiKanji) {
      expect(sets[0].kanji, String(lesson)).toHaveLength(5);
      for (const set of sets) {
        expect(set.words.length, `${lesson} ${set.range}`).toBeGreaterThan(0);
        expect(new Set(set.words.map(word => JSON.stringify(word))).size).toBe(set.words.length);
        for (const word of set.words) expect(Object.values(word).every(value => value.trim()), JSON.stringify(word)).toBe(true);
      }
    }
  });

  it('has a full sheet, catalog entry and stroke order for every kanji of the course', () => {
    const characters = [...new Set(rikiKanji.flatMap(item => item.sets.flatMap(set => set.kanji)))];
    expect(characters).toHaveLength(125);
    for (const character of characters) {
      expect(kanjiSheets.find(sheet => sheet.character === character)?.hanViet, character).toBeTruthy();
      // 田 predates this work: it has a sheet only (no study group, no KanjiVG strokes), as japanese-minna-content.test.ts records.
      if (character === '田') continue;
      expect(catalog.some(item => item.character === character), character).toBe(true);
      expect(character in strokeData.strokes, character).toBe(true);
    }
  });

  it('shows the kanji part of the picked lesson', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseRiki /></LocaleProvider>);
    await user.click(within(screen.getByRole('group', { name: 'Phần học' })).getByRole('button', { name: /Kanji/ }));
    const set = screen.getByRole('region', { name: 'Kanji · Chữ số 1-5' });
    const tiles = within(set).getByRole('group', { name: 'Chữ học trong bài' });
    expect(within(tiles).getAllByRole('article')).toHaveLength(5);
    // The same tiles as the Kanji catalog: tap to select, or open the full sheet.
    await user.click(within(tiles).getByRole('button', { name: 'Chọn 一' }));
    expect(within(tiles).getByRole('button', { name: 'Bỏ chọn 一' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(tiles).getByRole('button', { name: 'Xem đầy đủ 一' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /· 1$/ })).toBeInTheDocument();
    expect(within(set).getByRole('heading', { level: 4, name: '一時' })).toBeInTheDocument();
    expect(within(set).getByText('NHẤT THỜI')).toBeInTheDocument();
  });
});
