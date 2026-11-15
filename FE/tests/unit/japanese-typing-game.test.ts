import { expect, it } from 'vitest';
import { catalog } from '@/features/japanese/catalog';
import { acceptsAnswer, buildTargets, createRound, kanaToRomaji, retryTargets, roundReducer, roundSummary, shuffleTargets } from '@/features/japanese/typing-game';

it('builds unique category pools from common readings only, excluding absent/bound/rare readings', () => {
  const targets = buildTargets(catalog, 'mixed');
  expect(new Set(targets.map(target => target.id)).size).toBe(targets.length);
  expect(targets.length).toBeGreaterThan(150);
  // Rare KANJIDIC readings shown under 'Âm ít gặp' never become prompts or accepted answers.
  const two = buildTargets(catalog.filter(item => item.character === '二'), 'mixed');
  expect(two.find(target => target.kind === 'On')?.answers).toEqual(['に']);
  expect(two.find(target => target.kind === 'Kun')?.answers).not.toContain('ふたたび');
  // Kanji that only has rare readings in a category gets no target for it (校 has no Kun).
  expect(buildTargets(catalog.filter(item => item.character === '校'), 'Kun')).toEqual([]);
  expect(buildTargets(catalog.filter(item => item.character === '曜'), 'Kun')).toEqual([]);
  expect(buildTargets([], 'On')).toEqual([]);
  for (const target of targets) for (const answer of target.answers) {
    expect(acceptsAnswer(target, answer)).toBe(true);
    const roman = kanaToRomaji(answer);
    if (roman) expect(acceptsAnswer(target, roman)).toBe(true);
    else expect(answer.endsWith('っ'), answer).toBe(true); // No invented Hepburn for a terminal sokuon.
  }
  expect(shuffleTargets(targets, () => 0).map(target => target.id).sort()).toEqual(targets.map(target => target.id).sort());
});

it('normalizes width, case and kana while preserving long vowels, small kana and okurigana', () => {
  const target = buildTargets(catalog.filter(item => item.character === '一'), 'On')[0];
  for (const answer of ['イチ', ' ｲﾁ ', 'ＩＣＨＩ', 'ichi']) expect(acceptsAnswer(target, answer)).toBe(true);
  for (const rare of ['いつ', 'itsu']) expect(acceptsAnswer(target, rare)).toBe(false);
  expect(acceptsAnswer(target, 'ひとつ')).toBe(false);
  const kun = buildTargets(catalog.filter(item => item.character === '一'), 'Kun')[0];
  expect(acceptsAnswer(kun, 'ひとつ')).toBe(true);
  expect(acceptsAnswer(kun, 'ひと')).toBe(false);
  expect(acceptsAnswer({ ...target, answers: ['こう', 'きゃ', 'がっこう'] }, 'ko')).toBe(false);
  expect(acceptsAnswer({ ...target, answers: ['こう', 'きゃ', 'がっこう'] }, 'きや')).toBe(false);
  expect(kanaToRomaji('がっこう')).toBe('gakkou');
  expect(kanaToRomaji('しんよう')).toBe("shin'you");
  expect(kanaToRomaji('おお')).toBe('oo');
  expect(kanaToRomaji('かっ')).toBeNull();
});

it('scores once, rejects empty input and pauses time without dropping the draft', () => {
  const targets = buildTargets(catalog.slice(0, 2), 'On');
  let state = createRound(targets, 15);
  expect(roundReducer(state, { type: 'submit', value: ' ' })).toBe(state);
  state = roundReducer(state, { type: 'draft', value: 'ich' });
  state = roundReducer(state, { type: 'tick', elapsed: 1000 });
  state = roundReducer(state, { type: 'pause' });
  expect(roundReducer(state, { type: 'tick', elapsed: 90000 })).toBe(state);
  state = roundReducer(state, { type: 'resume' });
  expect(state.draft).toBe('ich');
  expect(state.remaining).toBe(14000);
  state = roundReducer(state, { type: 'submit', value: 'ichi' });
  expect(state.phase).toBe('hit');
  expect(roundReducer(state, { type: 'submit', value: 'ichi' })).toBe(state);
  state = roundReducer(state, { type: 'next' });
  expect(state.index).toBe(1);
  expect(state.remaining).toBe(15000);
  state = roundReducer(state, { type: 'tick', elapsed: 15000 });
  expect(state.results[1].outcome).toBe('timed-out');
  expect(roundReducer(state, { type: 'skip' })).toBe(state);
  state = roundReducer(state, { type: 'next' });
  expect(state.phase).toBe('results');
  expect(roundSummary(state.results)).toEqual({ correct: 1, total: 2, percent: 50 });
});

it('retains distinct failed outcomes and builds retry pools without rewriting results', () => {
  const target = buildTargets(catalog.slice(0, 1), 'On')[0];
  const outcomes = ['incorrect', 'skipped', 'timed-out'] as const;
  const results = outcomes.map(outcome => ({ target, submitted: 'wrong', outcome }));
  expect(retryTargets(results)).toEqual([target]);
  let state = createRound(retryTargets(results));
  state = roundReducer(state, { type: 'submit', value: target.answers[0] });
  expect(results.map(result => result.outcome)).toEqual(outcomes);
  expect(roundSummary(state.results).percent).toBe(100);
  const skipped = roundReducer(createRound([target]), { type: 'skip' });
  expect(skipped.results[0].outcome).toBe('skipped');
  const wrong = roundReducer(createRound([target]), { type: 'submit', value: 'wrong' });
  expect(wrong.phase).toBe('feedback');
  expect(wrong.results[0].outcome).toBe('incorrect');
});
