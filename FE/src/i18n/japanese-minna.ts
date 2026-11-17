import type { Locale } from './messages';
import type { AdjectiveFormKey, QuizKind, VerbForm, VerbGroup } from '@/features/japanese/minna-content';

type Copy = {
  lesson: (n: number) => string; lessonFilter: string; allLessons: string; listen: string; reviewed: string; sourceNote: string;
  groups: Record<VerbGroup, string>; forms: Record<VerbForm, string>; adjKinds: { i: string; na: string };
  vocabulary: {
    title: string; intro: string; categories: { verb: string; adj: string; adv: string; phrase: string }; category: string;
    all: string; filter: string; search: string; placeholder: string; hideMeaning: string; reveal: string; showForms: string; hideForms: string;
    empty: string; count: (shown: number, total: number) => string; adjForms: Record<AdjectiveFormKey, string>; example: string;
  };
  grammar: { title: string; intro: string; contents: string; tool: string; toolIntro: string; verb: string; howTo: string; patterns: string; group: string; rule: string; noun: string };
  practice: {
    title: string; intro: string; lessons: string; lessonsHint: string; quickAll: string; quickNone: string; kinds: string; kindsHint: string;
    kindNames: Record<QuizKind, { name: string; description: string }>; count: string; questions: (n: number) => string; start: string;
    selected: (n: number) => string; noLessons: string; noKinds: string; noQuestions: string;
    quit: string; progress: (current: number, total: number) => string; next: string; finish: string; correct: string; incorrect: string; answer: string;
    prompts: { meaningOf: string; wordFor: string; readingOf: string; kanji: string; kanjiWord: string; conjugate: string; blank: string; phraseMeaning: string; phraseFor: string; situation: string };
    keyboard: string; result: string; score: (right: number, done: number) => string; bands: [string, string, string, string];
    review: string; yourAnswer: string; redo: (n: number) => string; again: string; setup: string;
  };
  strokes: {
    title: string; count: (n: number) => string; play: string; pause: string; replay: string; reset: string; previous: string; next: string; all: string;
    speed: string; numbers: string; steps: string; step: (n: number) => string; practice: string; practiceHint: string; canvas: string; undo: string; clear: string;
    hideGuide: string; showGuide: string; written: (n: number, total: number) => string; done: (total: number) => string; tooMany: (n: number, total: number) => string;
    unavailable: string; loading: string; source: string; progress: (current: number, total: number) => string;
  };
};

const vi: Copy = {
  lesson: n => `Bài ${n}`, lessonFilter: 'Bài học', allLessons: 'Tất cả bài', listen: 'Nghe', reviewed: 'Nội dung theo thứ tự bài Minna no Nihongo 1–25 · Đã duyệt', sourceNote: 'Từ vựng, mẫu câu và câu hỏi do bạn cung cấp, sắp xếp theo thứ tự bài Minna no Nihongo Sơ cấp I.',
  groups: { 1: 'Nhóm I', 2: 'Nhóm II', 3: 'Nhóm III', '3k': 'Nhóm III' },
  forms: { masu: 'Thể ます', masen: 'Phủ định lịch sự (～ません)', mashita: 'Quá khứ lịch sự (～ました)', te: 'Thể て', nai: 'Thể ない', dict: 'Thể từ điển', ta: 'Thể た' },
  adjKinds: { i: 'Tính từ い', na: 'Tính từ な' },
  vocabulary: {
    title: 'Từ vựng N5 theo nhóm', intro: 'Từ của 25 bài gom theo loại từ. Mở thẻ động từ hoặc tính từ để xem cách chia; bấm loa để nghe.', category: 'Loại từ',
    categories: { verb: 'Động từ', adj: 'Tính từ', adv: 'Trạng từ & từ nối', phrase: 'Câu giao tiếp' }, all: 'Tất cả', filter: 'Nhóm',
    search: 'Tìm từ', placeholder: 'Kana, kanji hoặc nghĩa tiếng Việt', hideMeaning: 'Che nghĩa để tự kiểm tra', reveal: 'Hiện nghĩa', showForms: 'Xem cách chia', hideForms: 'Ẩn cách chia',
    empty: 'Không tìm thấy từ phù hợp.', count: (shown, total) => `${shown} / ${total} từ`, example: 'Ví dụ',
    adjForms: { negative: 'Phủ định', past: 'Quá khứ', pastNegative: 'Quá khứ phủ định', connective: 'Nối câu', become: 'Trở nên', noun: '+ danh từ' },
  },
  grammar: { title: 'Ngữ pháp theo thể', intro: 'Học theo cách chia: nắm một thể là dùng được cả nhóm mẫu câu đi kèm. Nhãn “Bài x” cho biết mẫu xuất hiện ở bài nào.', contents: 'Mục lục ngữ pháp', tool: 'Máy chia động từ', toolIntro: 'Chọn một động từ trong 25 bài để xem 5 thể cơ bản.', verb: 'Động từ', howTo: 'Cách chia', patterns: 'Mẫu câu dùng thể này', group: 'Nhóm', rule: 'Quy tắc', noun: 'Danh từ' },
  practice: {
    title: 'Bài tập tiếng Nhật', intro: 'Chọn bài và dạng câu hỏi; đề được trộn ngẫu nhiên từ nội dung các bài đó. Kết quả chỉ lưu trong phiên này.',
    lessons: '1. Chọn bài', lessonsHint: 'Có thể chọn nhiều bài. Phần chia động từ chỉ hỏi những thể đã học tới bài cao nhất bạn chọn.', quickAll: 'Tất cả', quickNone: 'Bỏ chọn',
    kinds: '2. Dạng câu hỏi', kindsHint: 'Bỏ chọn dạng bạn không muốn làm.',
    kindNames: { vocab: { name: 'Nghĩa từ vựng', description: 'Nhìn từ tiếng Nhật, chọn nghĩa tiếng Việt' }, vocabReverse: { name: 'Việt → Nhật', description: 'Nhìn nghĩa, chọn từ tiếng Nhật' }, reading: { name: 'Cách đọc', description: 'Chọn cách đọc kana của từ có kanji' }, kanji: { name: 'Kanji', description: 'Âm Hán Việt, nghĩa và cách đọc từ ví dụ' }, conjugation: { name: 'Chia động từ', description: 'Thể ます/て/ない/từ điển/た theo bài đã học' }, grammar: { name: 'Ngữ pháp', description: 'Điền trợ từ, mẫu câu vào chỗ trống' }, phrase: { name: 'Câu giao tiếp', description: 'Hiểu đúng câu nói trong tình huống' } },
    count: 'Số câu', questions: n => `${n} câu`, start: 'Bắt đầu làm bài', selected: n => `Đang chọn ${n} bài`, noLessons: 'Hãy chọn ít nhất 1 bài.', noKinds: 'Hãy chọn ít nhất 1 dạng câu hỏi.', noQuestions: 'Các bài đã chọn chưa có câu hỏi cho dạng này. Hãy chọn thêm bài hoặc dạng khác.',
    quit: 'Thoát', progress: (current, total) => `Câu ${current} / ${total}`, next: 'Câu tiếp', finish: 'Xem kết quả', correct: 'Chính xác!', incorrect: 'Chưa đúng.', answer: 'Đáp án',
    prompts: { meaningOf: 'Từ này nghĩa là gì?', wordFor: 'Chọn từ tiếng Nhật có nghĩa:', readingOf: 'Chọn cách đọc đúng', kanji: 'Âm Hán Việt và nghĩa của chữ này?', kanjiWord: 'Từ này đọc là gì?', conjugate: 'Chia sang', blank: 'Chọn từ thích hợp điền vào ＿＿', phraseMeaning: 'Câu này có nghĩa là gì?', phraseFor: 'Bạn muốn nói:', situation: 'Tình huống' },
    keyboard: 'Phím 1–4 để chọn, Enter để sang câu tiếp.', result: 'Kết quả', score: (right, done) => `${right}/${done} câu đúng`,
    bands: ['Xuất sắc! Bạn nắm rất chắc các bài này.', 'Tốt lắm — ôn lại vài câu sai là ổn.', 'Khá ổn, nên xem lại từ vựng và ngữ pháp của bài.', 'Hãy ôn lại bài rồi làm thêm một lượt nhé.'],
    review: 'Các câu cần xem lại', yourAnswer: 'Bạn chọn', redo: n => `Làm lại ${n} câu sai`, again: 'Tạo đề mới', setup: 'Chọn lại bài',
  },
  strokes: {
    title: 'Thứ tự nét', count: n => `${n} nét`, play: 'Phát', pause: 'Dừng', replay: 'Xem lại', reset: 'Về đầu', previous: 'Lùi 1 nét', next: 'Tiến 1 nét', all: 'Hiện toàn bộ',
    speed: 'Tốc độ', numbers: 'Hiện số thứ tự nét', steps: 'Từng nét', step: n => `Nét ${n}`, practice: 'Luyện viết', practiceHint: 'Dùng chuột hoặc ngón tay viết đè lên chữ mờ theo đúng thứ tự nét.', canvas: 'Ô luyện viết',
    undo: 'Hoàn tác', clear: 'Xoá', hideGuide: 'Ẩn chữ mờ', showGuide: 'Hiện chữ mờ', written: (n, total) => `Đã viết ${n}/${total} nét`, done: total => `Hoàn thành ${total}/${total} nét`, tooMany: (n, total) => `Bạn viết ${n} nét — chữ này chỉ có ${total} nét`,
    unavailable: 'Chưa có dữ liệu thứ tự nét cho chữ này.', loading: 'Đang tải thứ tự nét…', source: 'Dữ liệu nét chữ: KanjiVG © Ulrich Apel, CC BY-SA 3.0', progress: (current, total) => `Nét ${current} / ${total}`,
  },
};

const en: Copy = {
  lesson: n => `Lesson ${n}`, lessonFilter: 'Lesson', allLessons: 'All lessons', listen: 'Listen to', reviewed: 'Content in Minna no Nihongo lesson order 1–25 · Reviewed', sourceNote: 'Vocabulary, patterns and questions supplied by you, ordered by Minna no Nihongo Elementary I lessons. Explanations are in Vietnamese.',
  groups: { 1: 'Group I', 2: 'Group II', 3: 'Group III', '3k': 'Group III' },
  forms: { masu: 'ます form', masen: 'Polite negative (～ません)', mashita: 'Polite past (～ました)', te: 'て form', nai: 'ない form', dict: 'Dictionary form', ta: 'た form' },
  adjKinds: { i: 'い-adjective', na: 'な-adjective' },
  vocabulary: {
    title: 'N5 vocabulary by type', intro: 'Words from lessons 1–25 grouped by part of speech. Open a verb or adjective card to see its forms; use the speaker to listen.', category: 'Word type',
    categories: { verb: 'Verbs', adj: 'Adjectives', adv: 'Adverbs & connectors', phrase: 'Expressions' }, all: 'All', filter: 'Group',
    search: 'Search words', placeholder: 'Kana, kanji or Vietnamese meaning', hideMeaning: 'Hide meanings to test yourself', reveal: 'Show meaning', showForms: 'Show forms', hideForms: 'Hide forms',
    empty: 'No matching words.', count: (shown, total) => `${shown} / ${total} words`, example: 'Example',
    adjForms: { negative: 'Negative', past: 'Past', pastNegative: 'Past negative', connective: 'Connective', become: 'Become', noun: '+ noun' },
  },
  grammar: { title: 'Grammar by verb form', intro: 'Learn by form: once you know a form you can use every pattern built on it. “Lesson x” shows where a pattern appears.', contents: 'Grammar contents', tool: 'Verb conjugator', toolIntro: 'Choose any verb from lessons 1–25 to see its five basic forms.', verb: 'Verb', howTo: 'How to form it', patterns: 'Patterns using this form', group: 'Group', rule: 'Rule', noun: 'Noun' },
  practice: {
    title: 'Japanese practice', intro: 'Choose lessons and question types; questions are mixed at random from those lessons. Results stay in this session only.',
    lessons: '1. Choose lessons', lessonsHint: 'Select one or more lessons. Conjugation only asks forms taught up to your highest lesson.', quickAll: 'All', quickNone: 'Clear',
    kinds: '2. Question types', kindsHint: 'Clear any type you want to skip.',
    kindNames: { vocab: { name: 'Word meaning', description: 'See a Japanese word, choose its meaning' }, vocabReverse: { name: 'Vietnamese → Japanese', description: 'See a meaning, choose the Japanese word' }, reading: { name: 'Reading', description: 'Choose the kana reading of a kanji word' }, kanji: { name: 'Kanji', description: 'Sino-Vietnamese reading, meaning and example readings' }, conjugation: { name: 'Conjugation', description: 'ます/て/ない/dictionary/た forms by lesson' }, grammar: { name: 'Grammar', description: 'Fill particles and patterns into the blank' }, phrase: { name: 'Expressions', description: 'Understand expressions in context' } },
    count: 'Questions', questions: n => `${n} questions`, start: 'Start practice', selected: n => `${n} lessons selected`, noLessons: 'Choose at least one lesson.', noKinds: 'Choose at least one question type.', noQuestions: 'These lessons have no questions of the chosen types. Add lessons or types.',
    quit: 'Exit', progress: (current, total) => `Question ${current} / ${total}`, next: 'Next question', finish: 'See results', correct: 'Correct!', incorrect: 'Not quite.', answer: 'Answer',
    prompts: { meaningOf: 'What does this word mean?', wordFor: 'Choose the Japanese word for:', readingOf: 'Choose the correct reading', kanji: 'Sino-Vietnamese reading and meaning?', kanjiWord: 'How is this word read?', conjugate: 'Change to', blank: 'Choose what fits the blank ＿＿', phraseMeaning: 'What does this expression mean?', phraseFor: 'You want to say:', situation: 'Situation' },
    keyboard: 'Press 1–4 to answer and Enter for the next question.', result: 'Results', score: (right, done) => `${right}/${done} correct`,
    bands: ['Excellent! You know these lessons well.', 'Great — review a few mistakes and you are set.', 'Good start; review the lesson vocabulary and grammar.', 'Review the lessons and try another round.'],
    review: 'Questions to review', yourAnswer: 'Your answer', redo: n => `Retry ${n} wrong`, again: 'New round', setup: 'Change lessons',
  },
  strokes: {
    title: 'Stroke order', count: n => `${n} strokes`, play: 'Play', pause: 'Pause', replay: 'Replay', reset: 'Back to start', previous: 'Previous stroke', next: 'Next stroke', all: 'Show all',
    speed: 'Speed', numbers: 'Show stroke numbers', steps: 'Stroke by stroke', step: n => `Stroke ${n}`, practice: 'Writing practice', practiceHint: 'Trace over the guide with a mouse or finger in stroke order.', canvas: 'Writing practice area',
    undo: 'Undo', clear: 'Clear', hideGuide: 'Hide guide', showGuide: 'Show guide', written: (n, total) => `${n}/${total} strokes written`, done: total => `Complete: ${total}/${total} strokes`, tooMany: (n, total) => `You wrote ${n} strokes — this kanji has ${total}`,
    unavailable: 'No stroke-order data for this kanji yet.', loading: 'Loading stroke order…', source: 'Stroke data: KanjiVG © Ulrich Apel, CC BY-SA 3.0', progress: (current, total) => `Stroke ${current} / ${total}`,
  },
};

const es: Copy = {
  ...en,
  lesson: n => `Lección ${n}`, lessonFilter: 'Lección', allLessons: 'Todas las lecciones', listen: 'Escuchar', reviewed: 'Contenido en el orden de Minna no Nihongo 1–25 · Revisado', sourceNote: 'Vocabulario, estructuras y preguntas aportados por ti, en el orden de Minna no Nihongo Elemental I. Las explicaciones están en vietnamita.',
  groups: { 1: 'Grupo I', 2: 'Grupo II', 3: 'Grupo III', '3k': 'Grupo III' },
  forms: { masu: 'Forma ます', masen: 'Negativo cortés (～ません)', mashita: 'Pasado cortés (～ました)', te: 'Forma て', nai: 'Forma ない', dict: 'Forma de diccionario', ta: 'Forma た' },
  adjKinds: { i: 'Adjetivo い', na: 'Adjetivo な' },
  vocabulary: { ...en.vocabulary, title: 'Vocabulario N5 por tipo', intro: 'Palabras de las lecciones 1–25 agrupadas por categoría. Abre un verbo o adjetivo para ver sus formas; usa el altavoz para escuchar.', category: 'Tipo de palabra', categories: { verb: 'Verbos', adj: 'Adjetivos', adv: 'Adverbios y conectores', phrase: 'Expresiones' }, all: 'Todos', filter: 'Grupo', search: 'Buscar palabras', placeholder: 'Kana, kanji o significado en vietnamita', hideMeaning: 'Ocultar significados para practicar', reveal: 'Mostrar significado', showForms: 'Ver formas', hideForms: 'Ocultar formas', empty: 'No se encontraron palabras.', count: (shown, total) => `${shown} / ${total} palabras`, example: 'Ejemplo', adjForms: { negative: 'Negativo', past: 'Pasado', pastNegative: 'Pasado negativo', connective: 'Conectiva', become: 'Volverse', noun: '+ sustantivo' } },
  grammar: { title: 'Gramática por forma verbal', intro: 'Aprende por forma: al dominar una forma puedes usar todas sus estructuras. “Lección x” indica dónde aparece.', contents: 'Índice de gramática', tool: 'Conjugador de verbos', toolIntro: 'Elige un verbo de las lecciones 1–25 para ver sus cinco formas básicas.', verb: 'Verbo', howTo: 'Cómo se forma', patterns: 'Estructuras con esta forma', group: 'Grupo', rule: 'Regla', noun: 'Sustantivo' },
  practice: { ...en.practice, title: 'Práctica de japonés', intro: 'Elige lecciones y tipos de pregunta; se mezclan al azar. Los resultados solo se guardan en esta sesión.', lessons: '1. Elige lecciones', lessonsHint: 'Puedes elegir varias. La conjugación solo pregunta formas enseñadas hasta tu lección más alta.', quickAll: 'Todas', quickNone: 'Quitar', kinds: '2. Tipos de pregunta', kindsHint: 'Desmarca los tipos que no quieras.', kindNames: { vocab: { name: 'Significado', description: 'Ves la palabra japonesa y eliges su significado' }, vocabReverse: { name: 'Vietnamita → japonés', description: 'Ves el significado y eliges la palabra' }, reading: { name: 'Lectura', description: 'Elige la lectura en kana de una palabra con kanji' }, kanji: { name: 'Kanji', description: 'Lectura sino-vietnamita, significado y lecturas de ejemplo' }, conjugation: { name: 'Conjugación', description: 'Formas ます/て/ない/diccionario/た por lección' }, grammar: { name: 'Gramática', description: 'Completa partículas y estructuras' }, phrase: { name: 'Expresiones', description: 'Entiende expresiones en contexto' } }, count: 'Preguntas', questions: n => `${n} preguntas`, start: 'Empezar', selected: n => `${n} lecciones elegidas`, noLessons: 'Elige al menos una lección.', noKinds: 'Elige al menos un tipo de pregunta.', noQuestions: 'Estas lecciones no tienen preguntas de esos tipos. Añade lecciones o tipos.', quit: 'Salir', progress: (current, total) => `Pregunta ${current} / ${total}`, next: 'Siguiente', finish: 'Ver resultados', correct: '¡Correcto!', incorrect: 'No es correcto.', answer: 'Respuesta', prompts: { meaningOf: '¿Qué significa esta palabra?', wordFor: 'Elige la palabra japonesa para:', readingOf: 'Elige la lectura correcta', kanji: '¿Lectura sino-vietnamita y significado?', kanjiWord: '¿Cómo se lee esta palabra?', conjugate: 'Cambia a', blank: 'Elige lo que completa ＿＿', phraseMeaning: '¿Qué significa esta expresión?', phraseFor: 'Quieres decir:', situation: 'Situación' }, keyboard: 'Pulsa 1–4 para responder y Enter para continuar.', result: 'Resultados', score: (right, done) => `${right}/${done} correctas`, bands: ['¡Excelente! Dominas estas lecciones.', 'Muy bien: repasa algunos errores.', 'Buen comienzo; repasa vocabulario y gramática.', 'Repasa las lecciones e inténtalo otra vez.'], review: 'Preguntas para repasar', yourAnswer: 'Tu respuesta', redo: n => `Repetir ${n} fallos`, again: 'Nueva ronda', setup: 'Cambiar lecciones' },
  strokes: { ...en.strokes, title: 'Orden de trazos', count: n => `${n} trazos`, play: 'Reproducir', pause: 'Pausar', replay: 'Repetir', reset: 'Al inicio', previous: 'Trazo anterior', next: 'Trazo siguiente', all: 'Mostrar todo', speed: 'Velocidad', numbers: 'Mostrar números de trazo', steps: 'Trazo a trazo', step: n => `Trazo ${n}`, practice: 'Práctica de escritura', practiceHint: 'Repasa la guía con el ratón o el dedo siguiendo el orden de trazos.', canvas: 'Área de escritura', undo: 'Deshacer', clear: 'Borrar', hideGuide: 'Ocultar guía', showGuide: 'Mostrar guía', written: (n, total) => `${n}/${total} trazos escritos`, done: total => `Completado: ${total}/${total} trazos`, tooMany: (n, total) => `Escribiste ${n} trazos; este kanji tiene ${total}`, unavailable: 'Aún no hay datos de trazos para este kanji.', loading: 'Cargando orden de trazos…', source: 'Datos de trazos: KanjiVG © Ulrich Apel, CC BY-SA 3.0', progress: (current, total) => `Trazo ${current} / ${total}` },
};

const ja: Copy = {
  ...en,
  lesson: n => `第${n}課`, lessonFilter: '課', allLessons: 'すべての課', listen: '聞く', reviewed: 'みんなの日本語 第1〜25課の順 · 確認済み', sourceNote: '語彙・文型・問題はユーザー提供で、みんなの日本語 初級Iの課順に並べています。解説はベトナム語です。',
  groups: { 1: 'I グループ', 2: 'II グループ', 3: 'III グループ', '3k': 'III グループ' },
  forms: { masu: 'ます形', masen: '丁寧・否定（～ません）', mashita: '丁寧・過去（～ました）', te: 'て形', nai: 'ない形', dict: '辞書形', ta: 'た形' },
  adjKinds: { i: 'い形容詞', na: 'な形容詞' },
  vocabulary: { ...en.vocabulary, title: 'N5語彙（品詞別）', intro: '第1〜25課の語彙を品詞別にまとめました。動詞・形容詞のカードを開くと活用が見られます。', category: '品詞', categories: { verb: '動詞', adj: '形容詞', adv: '副詞・接続詞', phrase: '会話表現' }, all: 'すべて', filter: 'グループ', search: '語彙を検索', placeholder: 'かな・漢字・ベトナム語の意味', hideMeaning: '意味を隠して確認する', reveal: '意味を表示', showForms: '活用を見る', hideForms: '活用を隠す', empty: '一致する語彙がありません。', count: (shown, total) => `${shown} / ${total} 語`, example: '例文', adjForms: { negative: '否定', past: '過去', pastNegative: '過去否定', connective: 'て形（接続）', become: '～なります', noun: '＋名詞' } },
  grammar: { title: '活用形別の文法', intro: '活用形ごとに学びます。一つの形を覚えれば、その形を使う文型がまとめて使えます。「第x課」は出てくる課です。', contents: '文法の目次', tool: '動詞活用ツール', toolIntro: '第1〜25課の動詞を選ぶと、五つの基本形を表示します。', verb: '動詞', howTo: '作り方', patterns: 'この形を使う文型', group: 'グループ', rule: 'ルール', noun: '名詞' },
  practice: { ...en.practice, title: '日本語の練習問題', intro: '課と問題の種類を選ぶと、ランダムに出題します。結果はこのセッションだけに保存されます。', lessons: '1. 課を選ぶ', lessonsHint: '複数選べます。活用問題は、選んだ一番大きい課までに習った形だけを出します。', quickAll: 'すべて', quickNone: '解除', kinds: '2. 問題の種類', kindsHint: '不要な種類は外してください。', kindNames: { vocab: { name: '語彙の意味', description: '日本語を見て意味を選ぶ' }, vocabReverse: { name: 'ベトナム語 → 日本語', description: '意味を見て日本語を選ぶ' }, reading: { name: '読み方', description: '漢字語のかなの読みを選ぶ' }, kanji: { name: '漢字', description: '漢越音・意味・例語の読み' }, conjugation: { name: '動詞の活用', description: 'ます・て・ない・辞書・た形' }, grammar: { name: '文法', description: '助詞や文型を空欄に入れる' }, phrase: { name: '会話表現', description: '場面に合う表現を理解する' } }, count: '問題数', questions: n => `${n}問`, start: '練習を始める', selected: n => `${n}課を選択中`, noLessons: '課を一つ以上選んでください。', noKinds: '問題の種類を一つ以上選んでください。', noQuestions: '選んだ課にはこの種類の問題がありません。課か種類を追加してください。', quit: '終了', progress: (current, total) => `${current} / ${total} 問`, next: '次の問題', finish: '結果を見る', correct: '正解！', incorrect: '不正解。', answer: '正解', prompts: { meaningOf: 'この語の意味は？', wordFor: '次の意味の日本語を選んでください：', readingOf: '正しい読みを選んでください', kanji: 'この漢字の漢越音と意味は？', kanjiWord: 'この語の読みは？', conjugate: '次の形に：', blank: '＿＿に入るものを選んでください', phraseMeaning: 'この表現の意味は？', phraseFor: '言いたいこと：', situation: '場面' }, keyboard: '1〜4キーで回答、Enterで次へ。', result: '結果', score: (right, done) => `${done}問中${right}問正解`, bands: ['すばらしい！よく身についています。', 'よくできました。間違いを少し復習しましょう。', 'いい調子です。語彙と文法を復習しましょう。', '課を復習して、もう一度挑戦しましょう。'], review: '復習する問題', yourAnswer: 'あなたの回答', redo: n => `間違えた${n}問をやり直す`, again: '新しい問題', setup: '課を選び直す' },
  strokes: { ...en.strokes, title: '書き順', count: n => `${n}画`, play: '再生', pause: '一時停止', replay: 'もう一度', reset: '最初へ', previous: '前の画', next: '次の画', all: 'すべて表示', speed: '速さ', numbers: '画数の番号を表示', steps: '一画ずつ', step: n => `${n}画目`, practice: '書く練習', practiceHint: 'マウスや指で、書き順どおりに薄い字をなぞってください。', canvas: '書く練習エリア', undo: '元に戻す', clear: '消す', hideGuide: '薄い字を隠す', showGuide: '薄い字を表示', written: (n, total) => `${n}/${total}画を書きました`, done: total => `完成：${total}/${total}画`, tooMany: (n, total) => `${n}画書きました。この漢字は${total}画です`, unavailable: 'この漢字の書き順データはまだありません。', loading: '書き順を読み込んでいます…', source: '書き順データ：KanjiVG © Ulrich Apel, CC BY-SA 3.0', progress: (current, total) => `${current} / ${total}画` },
};

export const japaneseMinnaCopy: Record<Locale, Copy> = { vi, en, es, ja };
