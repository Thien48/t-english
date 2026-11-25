import { describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
import { romanize } from '@/server/translate/reading';

const t = (surface_form: string, reading: string | undefined, pos: string) => ({ surface_form, reading, pos });

describe('romanize', () => {
  it('reads a sentence like Google Translate', () => {
    expect(romanize([t('彼女', 'カノジョ', '名詞'), t('は', 'ハ', '助詞'), t('2', undefined, '名詞'), t('km', undefined, '名詞'),
      t('泳ぐ', 'オヨグ', '動詞'), t('こと', 'コト', '名詞'), t('が', 'ガ', '助詞'), t('でき', 'デキ', '動詞'), t('ます', 'マス', '助動詞'), t('。', '。', '記号')]))
      .toBe('Kanojo wa 2 km oyogu koto ga dekimasu.');
  });
  it('speaks the particles へ and を', () => {
    expect(romanize([t('水', 'ミズ', '名詞'), t('を', 'ヲ', '助詞'), t('学校', 'ガッコウ', '名詞'), t('へ', 'ヘ', '助詞')])).toBe('Mizu o gakkou e');
  });
});
