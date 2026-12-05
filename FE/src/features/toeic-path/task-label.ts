import type { toeicPathCopy } from '@/i18n/toeic-path';
import { strategyTips, type GuideLang } from './guide';
import { grammarFor, lessonTitles, setInfo, type PathTask } from './schedule';

type Copy = typeof toeicPathCopy.vi;
type Lang = GuideLang;

/** Short label for a path task (word set, IPA group, lesson, grammar point, strategy or mock test). */
export function taskLabel(task: PathTask, t: Copy, lang: Lang) {
  switch (task.kind) {
    case 'words': { const info = setInfo.get(task.ref)!; return t.wordsLabel(lang === 'vi' ? info.titleVi : info.titleEn, info.number); }
    case 'pronunciation': return t.ipaGroups[task.ref];
    case 'grammar': return grammarFor(task).title[lang];
    case 'strategy': return strategyTips[task.ref].title[lang];
    case 'mock': return t.mock[task.ref as keyof Copy['mock']];
    default: { const title = lessonTitles[task.ref]; return typeof title === 'string' ? title : title[lang]; }
  }
}

