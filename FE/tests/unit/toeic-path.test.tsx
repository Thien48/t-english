import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/locale-provider';
import { ToeicPath } from '@/features/toeic-path/toeic-path';
import { resetToeicPathStore } from '@/features/toeic-path/use-toeic-path-store';
import { resetWordSetStore } from '@/features/word-sets/use-word-set-store';
import { buildSchedule, grammarPointByWeek, currentWeek, lessonTitles, pathStages, startWeekForLevel, TOTAL_WEEKS, wordSetOrder } from '@/features/toeic-path/schedule';
import { grammarByWeek, guideLang, stageGuides, strategyTips, toeicParts } from '@/features/toeic-path/guide';
import { grammarPointById } from '@/features/grammar/points';
import sets from '@/features/word-sets/data/sets.json';
import { listeningLessons } from '@/features/listening/catalog';
import { toeicListeningSets } from '@/features/listening/toeic-listening';
import { readingLessons } from '@/features/reading/catalog';
import { toeicReadingLessons } from '@/features/reading/toeic-lessons';
import { writingLessons } from '@/features/writing/lessons';
import { speakingTopics } from '@/features/speaking/catalog';
import { ipaLessonGroups } from '@/features/ipa/lab-catalog';

beforeEach(() => { resetToeicPathStore(); resetWordSetStore(); });

describe('TOEIC path schedule', () => {
  const weeks = buildSchedule();
  const tasks = weeks.flat();

  it('links a grammar week to its Grammar course point, and only when that point exists', () => {
    for (const task of tasks.filter(task => task.kind === 'grammar')) {
      const id = grammarPointByWeek[task.week];
      if (!id) { expect(task.link).toBeNull(); continue; }
      expect(grammarPointById.has(id), `week ${task.week}: ${id}`).toBe(true);
      expect(task.link).toEqual({ section: 'grammar', param: 'point', value: id });
    }
    expect(Object.keys(grammarPointByWeek).length).toBeGreaterThan(20);
  });

  it('covers 52 weeks over six contiguous stages with one grammar focus per week', () => {
    expect(weeks).toHaveLength(TOTAL_WEEKS);
    expect(grammarByWeek).toHaveLength(TOTAL_WEEKS);
    expect(pathStages.map(stage => stage.weeks)).toEqual([[1, 8], [9, 20], [21, 28], [29, 40], [41, 48], [49, 52]]);
    for (const week of weeks) expect(week.filter(task => task.kind === 'grammar')).toHaveLength(1);
    expect(new Set(tasks.map(task => task.id)).size).toBe(tasks.length);
  });

  it('schedules the A1, A2, B1, B2 and TOEIC word sets exactly once, in level order, 4–7 a week', () => {
    const scheduled = tasks.filter(task => task.kind === 'words').map(task => task.ref);
    const expected = sets.filter(set => ['a1', 'a2', 'b1', 'b2', 'toeic'].includes(set.level));
    expect(scheduled).toHaveLength(expected.length);
    expect(new Set(scheduled).size).toBe(expected.length);
    expect(scheduled).toEqual(wordSetOrder().map(set => set.id));
    const levelRank = { a1: 0, a2: 1, b1: 2, b2: 3, toeic: 3 } as Record<string, number>;
    const ranks = scheduled.map(id => levelRank[id.split('-')[0]]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    for (const week of weeks) expect(week.filter(task => task.kind === 'words').length).toBeGreaterThanOrEqual(4);
    // CONTENT-010: A1 holds 827 words (CEFR-J), so weeks 1–8 take 6–7 sets.
    for (const week of weeks) expect(week.filter(task => task.kind === 'words').length).toBeLessThanOrEqual(7);
    // Each level-check start week begins a new level.
    const firstSet = (week: number) => weeks[week - 1].find(task => task.kind === 'words')!.ref;
    expect(firstSet(1)).toBe(sets.find(set => set.level === 'a1')!.id);
    expect(firstSet(9)).toBe(sets.find(set => set.level === 'a2')!.id);
    expect(firstSet(21)).toBe(sets.find(set => set.level === 'b1')!.id);
  });

  it('links only to lessons, IPA groups and strategies that exist', () => {
    const ids = {
      listening: new Set([...listeningLessons.map(item => item.id), ...toeicListeningSets.map(item => item.id)]),
      reading: new Set([...readingLessons, ...toeicReadingLessons].map(item => item.id)),
      writing: new Set(writingLessons.map(item => item.id)),
      speaking: new Set(speakingTopics.map(item => item.id)),
      ipa: new Set(ipaLessonGroups.map(item => item.slug)),
    } as Record<string, Set<string>>;
    for (const task of tasks) {
      if (task.kind === 'strategy') expect(strategyTips[task.ref], task.id).toBeDefined();
      if (['listening', 'reading', 'writing', 'speaking'].includes(task.kind)) { expect(ids[task.kind].has(task.ref), task.id).toBe(true); expect(lessonTitles[task.ref], task.id).toBeDefined(); }
      if (task.kind === 'pronunciation') expect(ids.ipa.has(task.ref)).toBe(true);
    }
    expect(Object.keys(lessonTitles).every(id => Object.values(ids).some(set => set.has(id)))).toBe(true);
    // Repeats are marked as review.
    expect(tasks.find(task => task.id === 'w12-listening-fox-grapes')?.review).toBe(true);
    expect(tasks.find(task => task.id === 'w9-listening-fox-grapes')?.review).toBe(false);
  });

  it('has Vietnamese, English and Spanish for every guide text (CONTENT-013)', () => {
    const texts = [
      ...grammarByWeek.flatMap(point => [point.title, point.rule]),
      ...Object.values(strategyTips).flatMap(tip => [tip.title, ...tip.tips]),
      ...Object.values(stageGuides).flatMap(guide => [guide.goal, guide.routine, ...guide.focus]),
      ...pathStages.flatMap(stage => [stage.title, stage.target]),
      ...toeicParts.map(part => part.name),
      ...Object.values(lessonTitles).filter(title => typeof title !== 'string'),
    ];
    for (const text of texts) for (const lang of ['vi', 'en', 'es'] as const) expect(text[lang]?.trim(), JSON.stringify(text)).toBeTruthy();
    // Titles of English-content lessons are one English string; writing lessons keep the writing catalog's titles.
    expect(lessonTitles['fox-grapes']).toBe('The Fox and the Grapes');
    for (const lesson of writingLessons) if (lessonTitles[lesson.id]) expect(lessonTitles[lesson.id]).toEqual({ vi: lesson.title.vi, en: lesson.title.en, es: lesson.title.es });
    expect([guideLang('vi'), guideLang('en'), guideLang('es'), guideLang('ja')]).toEqual(['vi', 'en', 'es', 'en']);
  });

  it('maps level check results to start weeks and finds the current week from progress', () => {
    expect(startWeekForLevel).toEqual({ A0: 1, A1: 9, A2: 21, B1: 29 });
    expect(currentWeek(9, {}, {})).toBe(9);
    const done = Object.fromEntries(weeks[8].map(task => [task.id, true]));
    const words = Object.fromEntries(weeks[8].filter(task => task.kind === 'words').map(task => [task.ref, { easy: true }]));
    expect(currentWeek(9, done, words)).toBe(10);
    // Word-set tasks complete only from word-set practice, not from a manual mark.
    expect(currentWeek(9, done, {})).toBe(9);
  });
});

describe('TOEIC path page', () => {
  it('starts from a chosen level, shows the week with one Continue action, and marks tasks done', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><ToeicPath /></LocaleProvider>);
    expect(screen.getByRole('heading', { level: 2, name: 'Bạn bắt đầu từ đâu?' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Biết cơ bản/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Tuần 9/52' })).toBeVisible();
    expect(screen.getByText(/Chặng 1B · Đời sống và công việc cơ bản/)).toBeVisible();
    const cont = screen.getByRole('link', { name: /^Tiếp tục:/ });
    expect(cont).toHaveAttribute('href', expect.stringMatching(/^\/home\/word-sets\?set=a2-/));
    const listening = screen.getByRole('link', { name: 'The Fox and the Grapes' });
    expect(listening).toHaveAttribute('href', '/home/listening?lesson=fox-grapes');
    const grammar = screen.getByText('Quá khứ đơn (động từ có quy tắc)').closest('li')!;
    await user.click(within(grammar).getByRole('checkbox', { name: 'Đánh dấu đã xong: Quá khứ đơn (động từ có quy tắc)' }));
    expect(within(grammar).getByRole('checkbox')).toBeChecked();
    expect(screen.getByText(/1\/\d+ việc/)).toBeVisible();
  });

  it('shows the guide in Spanish for the Spanish interface (CONTENT-013)', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider initialLocale="es"><ToeicPath /></LocaleProvider>);
    await user.click(screen.getByRole('button', { name: /Básico/ }));
    expect(screen.getByText(/Etapa 1B · Vida diaria y trabajo básico/)).toBeVisible();
    expect(screen.getByText('Pasado simple (verbos regulares)')).toBeVisible();
    // English-content lessons keep their English title and are marked as English.
    expect(screen.getByRole('link', { name: 'The Fox and the Grapes' })).toBeVisible();
    expect(screen.getAllByText('The Fox and the Grapes')[0]).toHaveAttribute('lang', 'en');
  });

  it('shows the English guide for the Japanese interface (CONTENT-013)', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider initialLocale="ja"><ToeicPath /></LocaleProvider>);
    await user.click(screen.getByRole('button', { name: /基礎/ }));
    expect(screen.getByText(/ステージ 1B · Daily life and work basics/)).toBeVisible();
    expect(screen.getByText('Past simple (regular verbs)')).toBeVisible();
  });

  it('lets the learner look at another week and come back, and change the start', async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><ToeicPath /></LocaleProvider>);
    await user.click(screen.getByRole('button', { name: /Mất gốc/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Tuần 1/52' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Nguyên âm đơn' })).toHaveAttribute('href', '/home/ipa?group=monophthongs');
    await user.click(screen.getByRole('button', { name: /^Tuần 3, 0\/\d+ việc$/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Tuần 3/52' })).toHaveFocus();
    expect(screen.getByText('Đang xem tuần 3')).toBeVisible();
    expect(screen.queryByRole('link', { name: /^Tiếp tục:/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Về tuần hiện tại' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Tuần 1/52' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Đổi điểm bắt đầu' }));
    await user.click(screen.getByRole('button', { name: /Khoảng 450\+/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Tuần 29/52' })).toBeVisible();
  });
});
