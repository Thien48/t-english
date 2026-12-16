import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseGrammar } from '@/features/japanese/japanese-grammar';
import { JapanesePractice } from '@/features/japanese/japanese-practice';
import { JapaneseTranslate } from '@/features/japanese/japanese-translate';
import { JapaneseVocabulary } from '@/features/japanese/japanese-vocabulary';
import { verbForms } from '@/features/japanese/japanese-forms';
import { QuestionGroup2Note } from '@/features/japanese/special-group2-note';
import * as content from '@/features/japanese/minna-content';

const { grammarSections, group2RulePlace, isSpecialGroup2, sectionGroup2Forms, specialGroup2, specialGroup2Note, toGroup2Forms, verbs } = content;
const show = (page: React.ReactNode) => { const user = userEvent.setup(); render(<LocaleProvider>{page}</LocaleProvider>); return user; };
const toggles = () => screen.queryAllByText(specialGroup2.title, { selector: 'summary' });
/** Closed at first; the button opens the four lines of the Thể ます section, with the rule for the forms shown there. */
async function expectNote(user: ReturnType<typeof userEvent.setup>, toggle: HTMLElement, rule: string) {
  const note = toggle.closest('details')!;
  expect(note).not.toHaveAttribute('open');
  await user.click(toggle);
  expect(note).toHaveAttribute('open');
  expect(within(note).getAllByRole('listitem').map(line => line.textContent!.split(':')[0])).toEqual(['Câu nhớ', 'Cách chia', 'Dễ nhầm nhóm I', 'Dễ nhầm nhóm III']);
  expect(within(note).getAllByRole('listitem')[1]).toHaveTextContent(`Cách chia: chỉ bỏ ます rồi thêm ${rule}, không đổi âm như nhóm I.`);
}

afterEach(() => vi.restoreAllMocks());

describe('special group II reminder', () => {
  it('marks every group II verb with an い-row sound before ます, and no other verb', () => {
    const special = verbs.filter(isSpecialGroup2).map(verb => verb.kanji);
    for (const row of specialGroup2.rows) expect(special).toContain(row[0].split(' · ')[0]);
    for (const kana of ['たべます', 'かきます', 'します']) expect(isSpecialGroup2(verbs.find(verb => verb.kana === kana)!)).toBe(false);
    expect(isSpecialGroup2(verbs.find(verb => verb.kanji === '置きます')!)).toBe(false);
    expect(isSpecialGroup2(verbs.find(verb => verb.kanji === '来ます')!)).toBe(false);
  });

  it('covers every section that conjugates by group', () => {
    expect(grammarSections.filter(section => group2RulePlace(section) !== null).map(section => section.id)).toEqual([
      'the-te', 'the-nai', 'the-tu-dien', 'the-ta', 'the-thuong', 'n4-kha-nang', 'n4-y-chi', 'n4-menh-lenh', 'n4-dieu-kien', 'n4-bi-dong', 'n4-sai-khien',
    ]);
  });

  it('gives the rule and the look-alike verbs in the forms each section teaches', () => {
    const taught = grammarSections.filter(section => group2RulePlace(section) !== null);
    expect(Object.keys(sectionGroup2Forms)).toEqual(taught.map(section => section.id));
    const rule = (id: string) => specialGroup2Note(sectionGroup2Forms[id]).split(' Cách chia: ')[1];
    expect(rule('the-te')).toBe('chỉ bỏ ます rồi thêm て (おきます → おきて), không đổi âm như nhóm I. Dễ nhầm nhóm I: 置きます (đặt) → おいて, 折ります (gấp) → おって. Dễ nhầm nhóm III: 来ます (đến) → きて, đọc giống 着ます (mặc).');
    expect(rule('the-thuong')).toBe('chỉ bỏ ます rồi thêm る・ない・た・なかった, không đổi âm như nhóm I. Dễ nhầm nhóm I: 置きます (đặt) → おく・おかない・おいた・おかなかった, 折ります (gấp) → おる・おらない・おった・おらなかった. Dễ nhầm nhóm III: 来ます (đến) → くる・こない・きた・こなかった.');
    expect(rule('n4-kha-nang')).toBe('chỉ bỏ ます rồi thêm られます (おきます → おきられます), không đổi âm như nhóm I. Dễ nhầm nhóm I: 置きます (đặt) → おけます, 折ります (gấp) → おれます. Dễ nhầm nhóm III: 来ます (đến) → こられます.');
    expect(rule('n4-menh-lenh')).toBe('chỉ bỏ ます rồi thêm ろ・るな (おきます → おきろ・おきるな), không đổi âm như nhóm I. Dễ nhầm nhóm I: 置きます (đặt) → おけ・おくな, 折ります (gấp) → おれ・おるな. Dễ nhầm nhóm III: 来ます (đến) → こい・くるな.');
    expect(rule('n4-bi-dong')).toBe('chỉ bỏ ます rồi thêm られます (おきます → おきられます), không đổi âm như nhóm I. Dễ nhầm nhóm I: 置きます (đặt) → おかれます, 折ります (gấp) → おられます. Dễ nhầm nhóm III: 来ます (đến) → こられます.');
    expect(rule('n4-sai-khien')).toBe('chỉ bỏ ます rồi thêm させます (おきます → おきさせます), không đổi âm như nhóm I. Dễ nhầm nhóm I: 置きます (đặt) → おかせます, 折ります (gấp) → おらせます. Dễ nhầm nhóm III: 来ます (đến) → こさせます.');
    // Each N4 ending is also the one in the section's own rule.
    for (const section of taught.filter(entry => entry.id.startsWith('n4-'))) expect(section.rules!.join(' '), section.id).toContain(`bỏ ます thêm ${rule(section.id).match(/rồi thêm ([ぁ-ん]+)/)![1]}`);
  });

  it('agrees with the conjugator for every form the conjugator has', () => {
    const word = (kanji: string, kana: string, group: '1' | '2' | '3k') => verbForms({ lesson: 1, kanji, kana, group, meaning: '' }).forms;
    const words = { okiru: word('起きます', 'おきます', '2'), oku: word('置きます', 'おきます', '1'), oru: word('折ります', 'おります', '1'), kuru: word('来ます', 'きます', '3k') };
    const keys = toGroup2Forms(words.okiru.map(form => form.key));
    expect(keys).toEqual(['dict', 'te', 'ta', 'nai', 'nakatta', 'potential', 'volitional', 'conditional']);
    for (const key of keys) {
      const value = (name: keyof typeof words) => words[name].find(form => form.key === key)!.value.kana;
      const note = specialGroup2Note([key]);
      expect(note).toContain(`(おきます → ${value('okiru')})`);
      expect(note).toContain(`置きます (đặt) → ${value('oku')}, 折ります (gấp) → ${value('oru')}.`);
      expect(note).toContain(`来ます (đến) → ${value('kuru')}`);
    }
  });

  it('stays away from ません and ました questions, which every group forms alike', () => {
    const prompt = { type: 'conjugate', word: '起きます', reading: 'おきます', meaning: 'thức dậy', group: '2' } as const;
    for (const form of ['masen', 'mashita'] as const) {
      const { container } = render(<QuestionGroup2Note question={{ id: form, kind: 'conjugation', lesson: 4, options: [], optionsLang: 'ja', answer: 0, prompt: { ...prompt, form } }} />);
      expect(container).toBeEmptyDOMElement();
    }
  });

  it('shows one button in each of those sections and none elsewhere', async () => {
    const user = show(<JapaneseGrammar />);
    const contents = within(screen.getByRole('navigation', { name: 'Mục lục ngữ pháp' })).getAllByRole('button');
    for (const [index, section] of grammarSections.entries()) {
      await user.click(contents[index]);
      expect(toggles(), section.id).toHaveLength(group2RulePlace(section) === null ? 0 : 1);
    }
    await user.click(contents[grammarSections.findIndex(section => section.id === 'the-te')]);
    await expectNote(user, toggles()[0], 'て (おきます → おきて)');
    await user.click(contents[grammarSections.findIndex(section => section.id === 'n4-kha-nang')]);
    await expectNote(user, toggles()[0], 'られます (おきます → おきられます)');
  }, 20_000);

  it('appears with the forms of a special verb in the vocabulary, not with a regular one', async () => {
    const user = show(<JapaneseVocabulary />);
    const search = screen.getByRole('searchbox');
    await user.type(search, '借ります');
    await user.click(screen.getByRole('button', { name: 'Xem cách chia' }));
    await expectNote(user, toggles()[0], 'て・ない・る・た');
    await user.clear(search); await user.type(search, '食べます');
    await user.click(screen.getAllByRole('button', { name: 'Xem cách chia' })[0]);
    expect(toggles()).toHaveLength(0);
  });

  it('appears with the forms of a special verb in the translator', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: string) => new Response(JSON.stringify(
      input.endsWith('/csrf') ? { token: 'csrf', headerName: 'X-XSRF-TOKEN' } : { text: '起きます', direction: 'ja-vi', translation: 'thức dậy', reading: null, source: 'MyMemory', sourceUrl: 'https://mymemory.translated.net/' },
    ), { status: 200, headers: { 'content-type': 'application/json' } })));
    const user = show(<JapaneseTranslate />);
    await user.type(screen.getByRole('textbox'), '起きます');
    await user.click(screen.getByRole('button', { name: 'Dịch' }));
    await screen.findByRole('region', { name: '起きます おきます' });
    await expectNote(user, toggles()[0], 'る・て・た・ない・なかった・られる・よう・れば');
  });

  it('appears after answering a conjugation question about a special verb', async () => {
    vi.spyOn(content, 'buildQuiz').mockReturnValue([{
      id: 'conj-0-おきます-te', kind: 'conjugation', lesson: 4, optionsLang: 'ja', options: ['おきて', 'おいて', 'おって', 'おして'], answer: 0, explanation: 'Nhóm II: bỏ ます, thêm て.',
      prompt: { type: 'conjugate', word: '起きます', reading: 'おきます', meaning: 'thức dậy', group: '2', form: 'te' },
    }]);
    const user = show(<JapanesePractice />);
    await user.click(screen.getByRole('button', { name: 'Bắt đầu làm bài' }));
    expect(toggles()).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: /おいて/ }));
    await expectNote(user, toggles()[0], 'て (おきます → おきて)');
  });
});
