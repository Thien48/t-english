import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { JapaneseExampleNotes } from '@/features/japanese/japanese-example-notes';
import { catalog } from '@/features/japanese/catalog';

it('discloses advanced source level and unreviewed annotation independently from translation status', () => {
  const example = catalog[0].readings.find(reading => reading.example)!.example!;
  const view = render(<LocaleProvider><JapaneseExampleNotes example={{ ...example, vocabularyLevel: 'N3', annotationNeedsReview: true }} /></LocaleProvider>);
  expect(screen.getByText('Nguồn từ vựng: N3')).toBeVisible();
  expect(screen.getByText('Furigana từ nguồn · Chưa được duyệt')).toBeVisible();
  view.rerender(<LocaleProvider><JapaneseExampleNotes example={{ ...example, vocabularyLevel: 'N5', annotationNeedsReview: false }} /></LocaleProvider>);
  expect(screen.getByText('Nguồn từ vựng: N5')).toBeVisible();
  expect(screen.queryByText('Furigana từ nguồn · Chưa được duyệt')).not.toBeInTheDocument();
});
