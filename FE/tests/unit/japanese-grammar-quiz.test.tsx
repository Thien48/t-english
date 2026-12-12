import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseGrammar } from '@/features/japanese/japanese-grammar';
import { buildSectionQuiz, conjugateForm, grammarSections, sectionForms, verbs } from '@/features/japanese/minna-content';

// Q&A under every grammar form: each section gets a short round that checks what was just read.
describe('grammar section quiz', () => {
  it('builds a valid round for every section, from its own forms, fill-in questions and sentences', () => {
    for (const section of grammarSections) {
      const round = buildSectionQuiz(section, 8);
      expect(round.length, section.id).toBeGreaterThanOrEqual(5);
      for (const question of round) {
        expect(new Set(question.options).size, `${section.id} ${question.id}`).toBe(4);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(4);
      }
      expect(new Set(round.map(question => question.id)).size, section.id).toBe(round.length);
    }
  });

  it('asks only for the form the section teaches, and the keyed answer is the real conjugation', () => {
    for (const [id, forms] of Object.entries(sectionForms)) {
      const section = grammarSections.find(entry => entry.id === id)!;
      const conjugations = buildSectionQuiz(section, 30).filter(question => question.prompt.type === 'conjugate');
      expect(conjugations.length, id).toBeGreaterThan(0);
      for (const question of conjugations) {
        if (question.prompt.type !== 'conjugate') continue;
        expect(forms, id).toContain(question.prompt.form);
        const prompt = question.prompt;
        const verb = verbs.find(entry => entry.kanji === prompt.word && entry.meaning === prompt.meaning)!;
        expect(question.options[question.answer], `${id} ${question.id}`).toBe(conjugateForm(verb.kana, verb.group, prompt.form));
      }
    }
  });

  it('turns a Vietnamese sentence into a choice among Japanese sentences of the same section', () => {
    const section = grammarSections.find(entry => entry.id === 'danh-tu')!;
    const sentences = buildSectionQuiz(section, 30).filter(question => question.prompt.type === 'sentenceFor');
    expect(sentences.length).toBeGreaterThan(0);
    const own = new Set(section.items.flatMap(item => item.examples.map(example => example.japanese.split(' — ')[0])));
    for (const question of sentences) expect(own.has(question.options[question.answer])).toBe(true);
  });

  it('lets a learner start the round under a form, answer and see the explanation', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseGrammar /></LocaleProvider>);
    await user.click(screen.getByRole('button', { name: /Thể て/ }));
    await user.click(screen.getByRole('button', { name: 'Bắt đầu hỏi – đáp' }));
    expect(screen.getByRole('heading', { name: /Câu 1 \/ 8|1 \/ 8/ })).toBeInTheDocument();
    const options = screen.getAllByRole('button').filter(button => button.className.includes('option') && !button.className.includes('optionText'));
    expect(options.length).toBe(4);
    await user.click(options[0]);
    expect(screen.getByText(/Chính xác|Chưa đúng|Đúng rồi|Sai rồi/)).toBeInTheDocument();
  });
});

// た-form experience and なります patterns (written for T-English, approved by the user on 2026-12-12).
describe('experience and change patterns', () => {
  const find = (id: string, pattern: string) => grammarSections.find(section => section.id === id)!.items.find(item => item.pattern === pattern);

  it('adds V たことが ありません and ありますか under the た form, and に なりました under nouns and adjectives', () => {
    for (const [id, pattern] of [['the-ta', 'V た ことが ありません'], ['the-ta', 'V た ことが ありますか'], ['danh-tu', 'A な (bỏ な) / N + に なります'], ['danh-tu', 'N に なります / なりました'], ['danh-tu', 'Aい → Aく なりました / Aな → に なりました']] as const) {
      const item = find(id, pattern);
      expect(item, pattern).toBeDefined();
      expect(item!.draft, pattern).toBeUndefined();
      expect(item!.lesson).toBe(19);
      expect(item!.examples.length).toBeGreaterThanOrEqual(3);
    }
    for (const example of find('the-ta', 'V た ことが ありません')!.examples) expect(example.japanese).toMatch(/ありません。$/);
  });

  it('shows no draft badge once every pattern is reviewed', async () => {
    expect(grammarSections.flatMap(section => section.items).filter(item => item.draft)).toEqual([]);
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseGrammar /></LocaleProvider>);
    await user.click(screen.getByRole('button', { name: /Thể た/ }));
    expect(screen.getByText('た ことが ありません')).toBeInTheDocument();
    expect(screen.queryAllByText('Chờ duyệt')).toHaveLength(0);
  });
});
