import { expect, it } from 'vitest';
import { readingLessons } from '@/features/reading/catalog';
import { toeicReadingLessons } from '@/features/reading/toeic-lessons';
import { ieltsReadingLessons } from '@/features/reading/ielts-lessons';
import { sentenceTranslations } from '@/features/reading/sentence-translations';
import { splitSentences } from '@/features/reading/word-entries';

// Every passage has Vietnamese and Spanish translations aligned sentence by sentence.
it('aligns a translation with every sentence of every reading passage', () => {
  for (const lesson of [...readingLessons, ...toeicReadingLessons, ...ieltsReadingLessons]) {
    const translations = sentenceTranslations[lesson.id];
    expect(translations, lesson.id).toBeDefined();
    for (const locale of ['vi', 'es'] as const) {
      expect(translations[locale].map(paragraph => paragraph.length), `${lesson.id} ${locale}`).toEqual(lesson.paragraphs.map(paragraph => splitSentences(paragraph).length));
      for (const sentence of translations[locale].flat()) expect(sentence.trim(), lesson.id).not.toBe('');
    }
  }
});
