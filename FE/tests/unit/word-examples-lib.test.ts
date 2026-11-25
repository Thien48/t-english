import { describe, expect, it } from 'vitest';
import { acceptableShape, blocked, forms, pickExample, tokens } from '../../scripts/word-examples-lib.mjs';

const item = (id: number, text: string, viText?: string) => ({ id, text, tokens: tokens(text), ...(viText ? { viId: id + 1000, viText } : {}) });

describe('word example selection (VOCAB-013)', () => {
  it('accepts short plain sentences only', () => {
    expect(acceptableShape('I like to study in Paris.')).toBe(true);
    expect(acceptableShape('Hi there.')).toBe(false); // too short
    expect(acceptableShape('"Quoted," she said.')).toBe(false);
    expect(acceptableShape('no capital letter here at all.')).toBe(false);
  });

  it('builds regular inflections', () => {
    expect(forms('study')).toEqual(expect.arrayContaining(['study', 'studies', 'studied', 'studying']));
    expect(forms('advise')).toContain('advising');
    expect(forms('stop')).toEqual(expect.arrayContaining(['stopped', 'stopping']));
  });

  it('blocks unsuitable content unless it is the target word', () => {
    expect(blocked(tokens('He was drunk again.'), 'again')).toBe(true);
    expect(blocked(tokens('The plant is dead.'), 'dead')).toBe(false);
  });

  it('prefers a Vietnamese translation and the exact form, and never repeats a sentence in a set', () => {
    const used = new Set<number>();
    const candidates = [item(1, 'She studies every night.'), item(2, 'I study English with my friends.'), item(3, 'We study at home on Sundays.', 'Chúng tôi học ở nhà vào Chủ nhật.')];
    expect(pickExample('study', candidates, used)).toEqual({ en: 'We study at home on Sundays.', id: 3, vi: 'Chúng tôi học ở nhà vào Chủ nhật.', viId: 1003 });
    expect(pickExample('study', candidates, used)?.id).toBe(2);
    expect(pickExample('study', [], used)).toBeNull();
  });
});
