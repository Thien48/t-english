import type { Locale } from './messages';

/** COURSE-007: the next-step block a lesson shows when it was opened from a learning path, and the path map's "up next" tag. */
type Copy = { upNext: string; title: string; next: (kind: string) => string; onPath: string; back: string; allDone: string };

const vi: Copy = { upNext: 'Làm tiếp', title: 'Tiếp theo trong lộ trình', next: kind => `Bài tiếp theo · ${kind}`, onPath: 'Xem trên trang lộ trình', back: 'Về lộ trình', allDone: 'Bạn đã làm hết các việc của lộ trình.' };
const en: Copy = { upNext: 'Up next', title: 'Next on your path', next: kind => `Next · ${kind}`, onPath: 'See it on the path page', back: 'Back to the path', allDone: 'You have done every task on this path.' };
const es: Copy = { upNext: 'A continuación', title: 'Siguiente en tu itinerario', next: kind => `Siguiente · ${kind}`, onPath: 'Verla en la página del itinerario', back: 'Volver al itinerario', allDone: 'Has hecho todas las tareas de este itinerario.' };
const ja: Copy = { upNext: '次はこれ', title: '道筋の次の学習', next: kind => `次へ · ${kind}`, onPath: '道筋のページで見る', back: '道筋に戻る', allDone: 'この道筋のタスクはすべて完了しました。' };

export const pathNextCopy: Record<Locale, Copy> = { vi, en, es, ja };
