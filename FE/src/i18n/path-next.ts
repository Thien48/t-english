import type { Locale } from './messages';

/** COURSE-007: the next-step block a lesson shows when it was opened from a learning path, and the path map's state labels (COURSE-008). */
type Copy = { upNext: string; later: string; done: string; stars: (n: number) => string; title: string; next: (kind: string) => string; onPath: string; back: string; allDone: string };

const vi: Copy = { upNext: 'Làm tiếp', later: 'Nên học sau', done: 'Đã xong', stars: n => `${n}/2 sao`, title: 'Tiếp theo trong lộ trình', next: kind => `Bài tiếp theo · ${kind}`, onPath: 'Xem trên trang lộ trình', back: 'Về lộ trình', allDone: 'Bạn đã làm hết các việc của lộ trình.' };
const en: Copy = { upNext: 'Up next', later: 'Better later', done: 'Done', stars: n => `${n} of 2 stars`, title: 'Next on your path', next: kind => `Next · ${kind}`, onPath: 'See it on the path page', back: 'Back to the path', allDone: 'You have done every task on this path.' };
const es: Copy = { upNext: 'A continuación', later: 'Mejor después', done: 'Hecha', stars: n => `${n} de 2 estrellas`, title: 'Siguiente en tu itinerario', next: kind => `Siguiente · ${kind}`, onPath: 'Verla en la página del itinerario', back: 'Volver al itinerario', allDone: 'Has hecho todas las tareas de este itinerario.' };
const ja: Copy = { upNext: '次はこれ', later: 'あとで学ぶのがおすすめ', done: '完了', stars: n => `星 ${n}/2`, title: '道筋の次の学習', next: kind => `次へ · ${kind}`, onPath: '道筋のページで見る', back: '道筋に戻る', allDone: 'この道筋のタスクはすべて完了しました。' };

export const pathNextCopy: Record<Locale, Copy> = { vi, en, es, ja };
