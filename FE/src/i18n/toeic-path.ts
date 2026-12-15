import type { Locale } from './messages';
import type { TaskKind } from '@/features/toeic-path/schedule';

type Copy = {
  title: string; intro: string; estimate: string;
  startTitle: string; startIntro: string; startOptions: { level: 'A0' | 'A1' | 'A2' | 'B1'; label: string; description: string }[];
  suggested: (level: string) => string; suggestedBadge: string; takeCheck: string; changeStart: string; cancel: string;
  week: (n: number) => string; weekOf: (n: number, total: number) => string; stage: (id: string) => string;
  progress: (done: number, total: number) => string; time: (minutes: number) => string; overall: (percent: number, weeksLeft: number) => string;
  continueTo: (label: string) => string; weekDone: string; nextWeek: (n: number) => string; pathDone: string;
  viewing: (n: number) => string; backToCurrent: string; tasksTitle: string;
  kinds: Record<TaskKind, string>; wordsLabel: (topic: string, n: number) => string; ipaGroups: Record<string, string>;
  review: string; mock: { diagnostic: string; timed: string; full: string }; mockNote: string; officialFormat: string;
  open: string; markDone: string; autoDone: string; autoPending: string; doneBadge: string; showGuide: string;
  goal: string; routine: string; focus: string; howTo: string; stagesTitle: string; weekButton: (n: number, done: number, total: number) => string; current: string;
  formatTitle: string; part: string; section: string; questions: string; listening: string; reading: string; formatNote: string;
  localNote: string; reviewNote: string; contentLang: string;
  facts: { label: string; value: string }[]; tasksHint: string; pickStage: string; weeksOf: (id: string) => string; beforeStart: string;
};

const vi: Copy = {
  title: 'Lộ trình TOEIC 650', intro: '52 tuần từ mất gốc đến khoảng 650 điểm, mỗi ngày khoảng 1 giờ. Mỗi tuần có danh sách việc cần làm, mở thẳng bài học trong app.',
  estimate: 'Điểm mục tiêu là ước tính theo kế hoạch, không phải cam kết.',
  startTitle: 'Bạn bắt đầu từ đâu?', startIntro: 'Chọn trình độ hiện tại để bắt đầu đúng tuần. Bạn có thể đổi sau.',
  startOptions: [
    { level: 'A0', label: 'Mất gốc', description: 'Bắt đầu từ phát âm và từ đầu tiên · Tuần 1' },
    { level: 'A1', label: 'Biết cơ bản', description: 'Đã biết câu đơn giản · Tuần 9' },
    { level: 'A2', label: 'Khá', description: 'Làm quen đề TOEIC · Tuần 21' },
    { level: 'B1', label: 'Khoảng 450+', description: 'Luyện thẳng lên 650 · Tuần 29' },
  ],
  suggested: level => `Theo bài kiểm tra trình độ, bạn ở mức ${level}.`, suggestedBadge: 'Gợi ý', takeCheck: 'Làm bài kiểm tra trình độ (8 câu)', changeStart: 'Đổi điểm bắt đầu', cancel: 'Hủy',
  week: n => `Tuần ${n}`, weekOf: (n, total) => `Tuần ${n}/${total}`, stage: id => `Chặng ${id}`,
  progress: (done, total) => `${done}/${total} việc`, time: minutes => minutes >= 60 ? `~${Math.round(minutes / 6) / 10} giờ` : `~${minutes} phút`,
  overall: (percent, weeksLeft) => `Đã xong ${percent}% lộ trình · còn khoảng ${weeksLeft} tuần`,
  continueTo: label => `Tiếp tục: ${label}`, weekDone: 'Bạn đã xong tuần này.', nextWeek: n => `Sang tuần ${n}`, pathDone: 'Bạn đã hoàn thành lộ trình. Hãy đặt lịch thi khi kết quả đề thử ổn định.',
  viewing: n => `Đang xem tuần ${n}`, backToCurrent: 'Về tuần hiện tại', tasksTitle: 'Việc cần làm',
  kinds: { words: 'Từ vựng', pronunciation: 'Phát âm', listening: 'Nghe', reading: 'Đọc', writing: 'Viết', speaking: 'Nói', grammar: 'Ngữ pháp', strategy: 'Chiến thuật', mock: 'Thi thử' },
  wordsLabel: (topic, n) => `${topic} · Bộ ${n}`,
  ipaGroups: { monophthongs: 'Nguyên âm đơn', diphthongs: 'Nguyên âm đôi', fricatives: 'Phụ âm xát', plosives: 'Phụ âm bật hơi', affricates: 'Âm tắc xát', approximants: 'Âm gần', lateral: 'Âm L', nasals: 'Âm mũi' },
  review: 'Ôn lại', mock: { diagnostic: 'Đề chẩn đoán đầy đủ, bấm giờ', timed: 'Một phần đề, bấm giờ', full: 'Đề đầy đủ 200 câu, bấm giờ' },
  mockNote: 'App chưa có đề thi thử đầy đủ. Dùng đề mẫu chính thức của ETS, chấm điểm rồi ghi lỗi vào sổ lỗi.', officialFormat: 'Đề mẫu và cấu trúc đề (ETS)',
  open: 'Mở bài', markDone: 'Đánh dấu đã xong', autoDone: 'Đã qua bài luyện tập', autoPending: 'Tự hoàn thành khi qua bài Dễ hoặc Khó', doneBadge: 'Đã xong', showGuide: 'Xem hướng dẫn',
  goal: 'Mục tiêu', routine: 'Lịch mỗi ngày', focus: 'Lưu ý', howTo: 'Cách học chặng này', stagesTitle: 'Toàn bộ lộ trình',
  weekButton: (n, done, total) => `Tuần ${n}, ${done}/${total} việc`, current: 'Hiện tại',
  formatTitle: 'Cấu trúc đề TOEIC Listening & Reading', part: 'Part', section: 'Phần', questions: 'Số câu', listening: 'Nghe · 45 phút', reading: 'Đọc · 75 phút',
  formatNote: 'Theo ETS: 200 câu, điểm 10–990. Speaking/Writing là bài thi riêng.',
  localNote: 'Tiến độ lộ trình được lưu trong trình duyệt này.', reviewNote: 'Lộ trình và hướng dẫn do AI soạn theo kế hoạch · Chưa được duyệt', contentLang: 'vi',
  facts: [{ label: 'Thời lượng', value: '52 tuần' }, { label: 'Mỗi ngày', value: '~1 giờ' }, { label: 'Lộ trình', value: '6 chặng' }],
  tasksHint: 'Bộ từ tự đánh dấu xong khi bạn qua bài Dễ (1 sao) hoặc Khó (2 sao). Việc khác, bạn tự đánh dấu.', pickStage: 'Chọn chặng để xem các tuần', weeksOf: id => `Các tuần của chặng ${id}`, beforeStart: 'Trước điểm bắt đầu',
};

const en: Copy = {
  ...vi,
  title: 'TOEIC 650 path', intro: '52 weeks from beginner to about 650, roughly an hour a day. Each week lists what to do and opens the lessons in the app.',
  estimate: 'Score targets are estimates from the plan, not promises.',
  startTitle: 'Where do you start?', startIntro: 'Pick your current level to start at the right week. You can change it later.',
  startOptions: [
    { level: 'A0', label: 'Beginner', description: 'Start with sounds and first words · Week 1' },
    { level: 'A1', label: 'Basic', description: 'You know simple sentences · Week 9' },
    { level: 'A2', label: 'Elementary', description: 'Get to know the TOEIC test · Week 21' },
    { level: 'B1', label: 'About 450+', description: 'Straight to 650 · Week 29' },
  ],
  suggested: level => `Your level check suggests ${level}.`, suggestedBadge: 'Suggested', takeCheck: 'Take the level check (8 items)', changeStart: 'Change start', cancel: 'Cancel',
  week: n => `Week ${n}`, weekOf: (n, total) => `Week ${n} of ${total}`, stage: id => `Stage ${id}`,
  progress: (done, total) => `${done}/${total} tasks`, time: minutes => minutes >= 60 ? `~${Math.round(minutes / 6) / 10} h` : `~${minutes} min`,
  overall: (percent, weeksLeft) => `${percent}% of the path done · about ${weeksLeft} weeks left`,
  continueTo: label => `Continue: ${label}`, weekDone: 'This week is done.', nextWeek: n => `Go to week ${n}`, pathDone: 'You finished the path. Book the test once your mock scores are stable.',
  viewing: n => `Viewing week ${n}`, backToCurrent: 'Back to the current week', tasksTitle: 'Tasks',
  kinds: { words: 'Vocabulary', pronunciation: 'Pronunciation', listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking', grammar: 'Grammar', strategy: 'Strategy', mock: 'Mock test' },
  wordsLabel: (topic, n) => `${topic} · Set ${n}`,
  ipaGroups: { monophthongs: 'Monophthongs', diphthongs: 'Diphthongs', fricatives: 'Fricatives', plosives: 'Plosives', affricates: 'Affricates', approximants: 'Approximants', lateral: 'Lateral', nasals: 'Nasals' },
  review: 'Review', mock: { diagnostic: 'Full diagnostic test, timed', timed: 'One timed section', full: 'Full 200-item test, timed' },
  mockNote: 'The app has no full mock test yet. Use the official ETS sample test, score it and log your errors.', officialFormat: 'Sample test and format (ETS)',
  open: 'Open', markDone: 'Mark as done', autoDone: 'Practice passed', autoPending: 'Completes when you pass Easy or Hard practice', doneBadge: 'Done', showGuide: 'Show guide',
  goal: 'Goal', routine: 'Daily routine', focus: 'Keep in mind', howTo: 'How to study this stage', stagesTitle: 'The whole path',
  weekButton: (n, done, total) => `Week ${n}, ${done}/${total} tasks`, current: 'Current',
  formatTitle: 'TOEIC Listening & Reading format', part: 'Part', section: 'Section', questions: 'Items', listening: 'Listening · 45 min', reading: 'Reading · 75 min',
  formatNote: 'Per ETS: 200 items, scores 10–990. Speaking/Writing is a separate test.',
  localNote: 'Path progress is saved in this browser.', reviewNote: 'Path and guidance written by AI from the plan · Awaiting review', contentLang: 'en',
  facts: [{ label: 'Length', value: '52 weeks' }, { label: 'Each day', value: '~1 hour' }, { label: 'Path', value: '6 stages' }],
  tasksHint: 'Word sets complete when you pass Easy (1 star) or Hard (2 stars) practice; tick the other tasks yourself.', pickStage: 'Choose a stage to see its weeks', weeksOf: id => `Weeks in stage ${id}`, beforeStart: 'Before your start',
};

const es: Copy = {
  ...en,
  title: 'Ruta TOEIC 650', intro: '52 semanas desde cero hasta unos 650 puntos, alrededor de una hora al día. Cada semana indica qué hacer y abre las lecciones de la app.',
  estimate: 'Las puntuaciones objetivo son estimaciones del plan, no promesas.',
  startTitle: '¿Desde dónde empiezas?', startIntro: 'Elige tu nivel actual para empezar en la semana adecuada. Puedes cambiarlo después.',
  startOptions: [
    { level: 'A0', label: 'Desde cero', description: 'Sonidos y primeras palabras · Semana 1' },
    { level: 'A1', label: 'Básico', description: 'Conoces frases sencillas · Semana 9' },
    { level: 'A2', label: 'Elemental', description: 'Conoce el examen TOEIC · Semana 21' },
    { level: 'B1', label: 'Unos 450+', description: 'Directo a 650 · Semana 29' },
  ],
  suggested: level => `Tu prueba de nivel sugiere ${level}.`, suggestedBadge: 'Sugerido', takeCheck: 'Hacer la prueba de nivel (8 preguntas)', changeStart: 'Cambiar inicio', cancel: 'Cancelar',
  week: n => `Semana ${n}`, weekOf: (n, total) => `Semana ${n} de ${total}`, stage: id => `Etapa ${id}`,
  progress: (done, total) => `${done}/${total} tareas`, overall: (percent, weeksLeft) => `${percent}% de la ruta · quedan unas ${weeksLeft} semanas`,
  continueTo: label => `Continuar: ${label}`, weekDone: 'Semana terminada.', nextWeek: n => `Ir a la semana ${n}`, pathDone: 'Terminaste la ruta. Reserva el examen cuando tus simulacros sean estables.',
  viewing: n => `Viendo la semana ${n}`, backToCurrent: 'Volver a la semana actual', tasksTitle: 'Tareas',
  kinds: { words: 'Vocabulario', pronunciation: 'Pronunciación', listening: 'Comprensión auditiva', reading: 'Lectura', writing: 'Escritura', speaking: 'Expresión oral', grammar: 'Gramática', strategy: 'Estrategia', mock: 'Simulacro' },
  wordsLabel: (topic, n) => `${topic} · Serie ${n}`,
  review: 'Repaso', mock: { diagnostic: 'Diagnóstico completo cronometrado', timed: 'Una sección cronometrada', full: 'Examen completo de 200 preguntas' },
  mockNote: 'La app aún no tiene simulacros completos. Usa el examen de muestra oficial de ETS y anota tus errores.', officialFormat: 'Examen de muestra y formato (ETS)',
  open: 'Abrir', markDone: 'Marcar como hecha', autoDone: 'Práctica superada', autoPending: 'Se completa al superar la práctica fácil o difícil', doneBadge: 'Hecha', showGuide: 'Ver guía',
  goal: 'Objetivo', routine: 'Rutina diaria', focus: 'A tener en cuenta', howTo: 'Cómo estudiar esta etapa', stagesTitle: 'Toda la ruta',
  weekButton: (n, done, total) => `Semana ${n}, ${done}/${total} tareas`, current: 'Actual',
  formatTitle: 'Formato TOEIC Listening & Reading', part: 'Parte', section: 'Sección', questions: 'Preguntas', listening: 'Listening · 45 min', reading: 'Reading · 75 min',
  formatNote: 'Según ETS: 200 preguntas, puntuación 10–990. Speaking/Writing es otro examen.',
  localNote: 'El progreso de la ruta se guarda en este navegador.', reviewNote: 'Ruta y guía redactadas por IA según el plan · Pendiente de revisión',
  facts: [{ label: 'Duración', value: '52 semanas' }, { label: 'Cada día', value: '~1 hora' }, { label: 'Ruta', value: '6 etapas' }],
  tasksHint: 'Las series de palabras se completan al superar la práctica fácil (1 estrella) o difícil (2 estrellas); marca tú las demás tareas.', pickStage: 'Elige una etapa para ver sus semanas', weeksOf: id => `Semanas de la etapa ${id}`, beforeStart: 'Antes de tu inicio',
};

const ja: Copy = {
  ...en,
  title: 'TOEIC 650 ロードマップ', intro: '初心者から約650点まで52週間、1日約1時間。週ごとにやることを示し、アプリ内のレッスンを開きます。',
  estimate: '目標スコアは計画上の目安で、保証ではありません。',
  startTitle: 'どこから始めますか？', startIntro: '今のレベルを選ぶと、適した週から始まります。あとで変更できます。',
  startOptions: [
    { level: 'A0', label: '初心者', description: '発音と最初の単語から · 第1週' },
    { level: 'A1', label: '基礎', description: '簡単な文がわかる · 第9週' },
    { level: 'A2', label: '初級', description: 'TOEICに慣れる · 第21週' },
    { level: 'B1', label: '約450点以上', description: '650を目指す · 第29週' },
  ],
  suggested: level => `レベルチェックの結果は ${level} です。`, suggestedBadge: 'おすすめ', takeCheck: 'レベルチェックを受ける（8問）', changeStart: '開始週を変更', cancel: 'キャンセル',
  week: n => `第${n}週`, weekOf: (n, total) => `第${n}週 / ${total}週`, stage: id => `ステージ ${id}`,
  progress: (done, total) => `${done}/${total} タスク`, time: minutes => minutes >= 60 ? `約${Math.round(minutes / 6) / 10}時間` : `約${minutes}分`,
  overall: (percent, weeksLeft) => `ロードマップ ${percent}% 完了 · 残り約${weeksLeft}週`,
  continueTo: label => `続ける：${label}`, weekDone: '今週は完了です。', nextWeek: n => `第${n}週へ`, pathDone: 'ロードマップ完了です。模試の結果が安定したら受験を申し込みましょう。',
  viewing: n => `第${n}週を表示中`, backToCurrent: '今週に戻る', tasksTitle: 'タスク',
  kinds: { words: '語彙', pronunciation: '発音', listening: 'リスニング', reading: 'リーディング', writing: 'ライティング', speaking: 'スピーキング', grammar: '文法', strategy: '戦略', mock: '模試' },
  wordsLabel: (topic, n) => `${topic} · セット${n}`,
  review: '復習', mock: { diagnostic: '診断テスト（時間計測）', timed: '1セクション（時間計測）', full: '200問の模試（時間計測）' },
  mockNote: 'アプリにはまだ完全な模試がありません。ETS公式サンプルテストを使い、間違いを記録してください。', officialFormat: 'サンプルテストと形式（ETS）',
  open: '開く', markDone: '完了にする', autoDone: '練習に合格', autoPending: 'やさしい練習かむずかしい練習に合格すると完了', doneBadge: '完了', showGuide: 'ガイドを見る',
  goal: '目標', routine: '毎日の学習', focus: 'ポイント', howTo: 'このステージの学び方', stagesTitle: 'ロードマップ全体',
  weekButton: (n, done, total) => `第${n}週、${done}/${total} タスク`, current: '現在',
  formatTitle: 'TOEIC L&R の形式', part: 'パート', section: 'セクション', questions: '問題数', listening: 'リスニング · 45分', reading: 'リーディング · 75分',
  formatNote: 'ETSによる：200問、スコア10–990。Speaking/Writingは別試験です。',
  localNote: '進捗はこのブラウザに保存されます。', reviewNote: 'ロードマップとガイドは計画に基づきAIが作成 · 確認待ち',
  facts: [{ label: '期間', value: '52週間' }, { label: '毎日', value: '約1時間' }, { label: '構成', value: '6ステージ' }],
  tasksHint: '単語セットはやさしい練習（星1）かむずかしい練習（星2）に合格すると完了します。ほかのタスクは自分でチェックします。', pickStage: 'ステージを選ぶと週が表示されます', weeksOf: id => `ステージ ${id} の週`, beforeStart: '開始週より前',
};

export const toeicPathCopy: Record<Locale, Copy> = { vi, en, es, ja };
