import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Emphasis, plainText } from '@/components/emphasis';

const marked = (text: string, props = {}) => { const { container } = render(<p><Emphasis text={text} {...props} /></p>); return [...container.querySelectorAll('strong')].map(node => node.textContent); };

describe('Emphasis', () => {
  it('marks **key phrases**, Japanese runs and + formulas, and keeps the text intact', () => {
    expect(marked('Dùng để nêu **sự thay đổi** trạng thái')).toEqual(['sự thay đổi']);
    expect(marked('Thêm に vào danh từ rồi なります')).toEqual(['に', 'なります']);
    expect(marked('Loại 1: If + hiện tại, will + động từ')).toEqual(['If +', 'will +']);
    const { container } = render(<p><Emphasis text="Dùng **sự thay đổi** với に なります" /></p>);
    expect(container.textContent).toBe('Dùng sự thay đổi với に なります');
  });

  it('leaves arrow lists plain (they → have, go → gone) unless a part is marked with **', () => {
    expect(marked("I, you, we, they → have ('ve)")).toEqual([]);
    expect(marked('Động từ bất quy tắc phải học thuộc (go → gone, see → seen, eat → eaten)')).toEqual([]);
    expect(marked('I, you, we, they → **have been** + -ing')).toEqual(['have been']);
  });

  it('can switch the formula or Japanese marking off, and strips the markers for plain text', () => {
    expect(marked('If + hiện tại', { formula: false })).toEqual([]);
    expect(marked('に なります', { japanese: false })).toEqual([]);
    expect(plainText('**Chưa từng** làm V')).toBe('Chưa từng làm V');
  });
});

describe('Emphasis in Vietnamese grammar text', () => {
  it('colours runs of English words and keeps Vietnamese words plain', () => {
    expect(marked('Dùng am, is, are để nói ai/cái gì là gì. Phủ định thêm not (isn\'t, aren\'t).', { english: true })).toEqual(['am, is, are', 'not', "isn't, aren't"]);
    expect(marked('Dùng do/does + not, câu hỏi Do/Does …? cho thói quen', { english: true })).toEqual(['do/does + not', 'Do/Does']);
    expect(marked('Thêm -s/-es vào động từ sau he', { english: true })).toEqual(['-s/-es', 'he']);
    expect(marked('Cho ai biết, ba cho em', { english: true })).toEqual([]);
    expect(marked('Cách chia theo nhóm xem ở các phần Thể ない', { english: true })).toEqual(['ない']);
  });

  it('combines **key phrases** with English runs', () => {
    expect(marked('Dùng **hiện tại hoàn thành** (have/has + quá khứ phân từ)', { english: true })).toEqual(['hiện tại hoàn thành', 'have/has']);
  });
});

describe('Emphasis with a glossary', () => {
  const terms = ['quá khứ phân từ', 'quá khứ', 'số nhiều', 'bất quy tắc'];
  it('bolds the longest glossary term, case-insensitively, and at most maxTerms per text', () => {
    expect(marked('Quá khứ phân từ của go là gone; số nhiều bất quy tắc', { terms, english: true, maxTerms: 2 })).toEqual(['Quá khứ phân từ', 'go', 'gone', 'số nhiều']);
    expect(marked('Chỉ có số nhiều', { terms })).toEqual(['số nhiều']);
    expect(marked('Không có thuật ngữ', { terms })).toEqual([]);
  });
});
