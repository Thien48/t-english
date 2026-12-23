import type { Locale } from './messages';

// JPN-018 Riki N5 course copy. Course content stays Japanese/Vietnamese in every locale.
type Copy = {
  title: string; intro: string; meta: (words: number, points: number, passages: number) => string;
  level: string; lessons: string; lesson: (n: number) => string;
  search: string; searchPlaceholder: string; clearSearch: string; searchCount: (n: number) => string; searchEmpty: string;
  parts: string; vocabulary: string; kanji: string; grammar: string; reading: string;
  lessonKanji: string; kanjiRange: (range: string) => string; hanViet: string;
  listen: string; notes: string; examples: string; noPassage: string; focus: string;
  showTranslation: string; hideTranslation: string; translation: string; translationNote: string;
  questions: string; question: (n: number, total: number) => string; answer: string; yourAnswer: string;
  correct: string; incorrect: string; score: (right: number, total: number) => string; retry: string; next: string;
  openQuestions: string; showAnswer: string; hideAnswer: string; noQuestions: string;
  exercises: string; exerciseSets: string; kinds: Record<'vocabulary' | 'kanji' | 'listening' | 'homework', string>;
  noExercises: string; exerciseSource: string; listenQuestion: (n: number) => string; transcript: string;
  tests: string; testList: string; testKinds: Record<'kanji' | 'review' | 'midterm', string>; testLessons: (from: number, to: number) => string; testSource: string;
};

export const japaneseRikiCopy: Record<Locale, Copy> = {
  vi: {
    search: 'Tìm từ vựng trong bài', searchPlaceholder: '私 / わたし / tôi', clearSearch: 'Xóa tìm kiếm',
    searchCount: n => `${n} kết quả`, searchEmpty: 'Không tìm thấy nội dung phù hợp. Hãy thử từ khóa khác.',
    title: 'Khóa Riki N5', intro: 'Từ vựng, kanji, ngữ pháp và bài đọc theo 25 bài của khóa Riki Nihongo N5. Chọn bài, rồi chọn phần muốn học.',
    meta: (w, g, p) => `${w} từ · ${g} mẫu ngữ pháp · ${p} bài đọc`,
    level: 'Cấp độ JLPT', lessons: 'Chọn bài', lesson: n => `Bài ${n}`,
    parts: 'Phần học', vocabulary: 'Từ vựng', kanji: 'Kanji', lessonKanji: 'Chữ học trong bài', kanjiRange: r => `Chữ số ${r}`, hanViet: 'Hán Việt', grammar: 'Ngữ pháp', reading: 'Đọc hiểu',
    listen: 'Nghe', notes: 'Chú ý', examples: 'Ví dụ', noPassage: 'Bài này không có bài đọc dạng chữ (bản gốc chỉ có bảng và hình).', focus: 'Mẫu câu trong bài',
    showTranslation: 'Xem bản dịch', hideTranslation: 'Ẩn bản dịch', translation: 'Bản dịch tiếng Việt', translationNote: 'Bản dịch do AI viết',
    questions: 'Câu hỏi', question: (n, total) => `Câu ${n}/${total}`, answer: 'Đáp án', yourAnswer: 'Bạn chọn', correct: 'Đúng', incorrect: 'Chưa đúng',
    score: (right, total) => `Bạn đúng ${right}/${total} câu`, retry: 'Làm lại', next: 'Bài tiếp theo',
    openQuestions: 'Câu hỏi tự trả lời', showAnswer: 'Xem đáp án', hideAnswer: 'Ẩn đáp án', noQuestions: 'Bài đọc này không có câu hỏi dạng chữ.',
    exercises: 'Bài tập', exerciseSets: 'Bộ bài tập', kinds: { vocabulary: 'Từ vựng', kanji: 'Kanji', listening: 'Nghe hiểu', homework: 'Về nhà' },
    noExercises: 'Bài này chưa có bài tập kèm đáp án.', exerciseSource: 'Câu hỏi, đáp án và giải thích từ Riki · Câu nghe đọc lời thoại bằng giọng máy', listenQuestion: n => `Nghe câu ${n}`, transcript: 'Lời thoại',
    tests: 'Kiểm tra', testList: 'Chọn đề kiểm tra', testKinds: { kanji: 'Kanji', review: 'Tổng hợp', midterm: 'Giữa khóa' }, testLessons: (a, b) => `Bài ${a}–${b}`,
    testSource: 'Đề và đáp án từ các bài kiểm tra Riki bạn đã làm · Giải thích do AI viết; phần nghe và câu dựa vào hình đã được bỏ',
  },
  en: {
    search: 'Search vocabulary in this lesson', searchPlaceholder: '私 / わたし / tôi', clearSearch: 'Clear search',
    searchCount: n => `${n} ${n === 1 ? 'result' : 'results'}`, searchEmpty: 'No matches. Try a different search term.',
    title: 'Riki N5 course', intro: 'Vocabulary, kanji, grammar and reading for the 25 lessons of the Riki Nihongo N5 course. Pick a lesson, then a part.',
    meta: (w, g, p) => `${w} words · ${g} grammar points · ${p} passages`,
    level: 'JLPT level', lessons: 'Choose a lesson', lesson: n => `Lesson ${n}`,
    parts: 'Part', vocabulary: 'Vocabulary', kanji: 'Kanji', lessonKanji: 'Kanji in this lesson', kanjiRange: r => `Kanji ${r}`, hanViet: 'Sino-Vietnamese', grammar: 'Grammar', reading: 'Reading',
    listen: 'Listen', notes: 'Notes', examples: 'Examples', noPassage: 'This lesson has no text passage (the original is only tables and pictures).', focus: 'Patterns used',
    showTranslation: 'Show translation', hideTranslation: 'Hide translation', translation: 'Vietnamese translation', translationNote: 'Translation written by AI',
    questions: 'Questions', question: (n, total) => `Question ${n}/${total}`, answer: 'Answer', yourAnswer: 'Your choice', correct: 'Correct', incorrect: 'Not quite',
    score: (right, total) => `You got ${right}/${total} right`, retry: 'Try again', next: 'Next lesson',
    openQuestions: 'Open questions', showAnswer: 'Show answer', hideAnswer: 'Hide answer', noQuestions: 'This passage has no text questions.',
    exercises: 'Exercises', exerciseSets: 'Exercise set', kinds: { vocabulary: 'Vocabulary', kanji: 'Kanji', listening: 'Listening', homework: 'Homework' },
    noExercises: 'This lesson has no exercises with answers yet.', exerciseSource: 'Questions, answers and explanations from Riki · Listening items read the transcript with a synthetic voice', listenQuestion: n => `Listen to question ${n}`, transcript: 'Transcript',
    tests: 'Tests', testList: 'Choose a test', testKinds: { kanji: 'Kanji', review: 'Review', midterm: 'Mid-course' }, testLessons: (a, b) => `Lessons ${a}–${b}`,
    testSource: 'Questions and answers from the Riki tests you completed · Explanations written by AI; listening and picture-based items were left out',
  },
  es: {
    search: 'Buscar vocabulario de esta lección', searchPlaceholder: '私 / わたし / tôi', clearSearch: 'Borrar búsqueda',
    searchCount: n => `${n} ${n === 1 ? 'resultado' : 'resultados'}`, searchEmpty: 'No hay coincidencias. Prueba con otra búsqueda.',
    title: 'Curso Riki N5', intro: 'Vocabulario, kanji, gramática y lectura de las 25 lecciones del curso Riki Nihongo N5. Elige una lección y luego una parte.',
    meta: (w, g, p) => `${w} palabras · ${g} estructuras · ${p} textos`,
    level: 'Nivel JLPT', lessons: 'Elige una lección', lesson: n => `Lección ${n}`,
    parts: 'Parte', vocabulary: 'Vocabulario', kanji: 'Kanji', lessonKanji: 'Kanji de la lección', kanjiRange: r => `Kanji ${r}`, hanViet: 'Sino-vietnamita', grammar: 'Gramática', reading: 'Lectura',
    listen: 'Escuchar', notes: 'Notas', examples: 'Ejemplos', noPassage: 'Esta lección no tiene texto de lectura (el original solo tiene tablas e imágenes).', focus: 'Estructuras usadas',
    showTranslation: 'Ver traducción', hideTranslation: 'Ocultar traducción', translation: 'Traducción al vietnamita', translationNote: 'Traducción escrita por IA',
    questions: 'Preguntas', question: (n, total) => `Pregunta ${n}/${total}`, answer: 'Respuesta', yourAnswer: 'Tu elección', correct: 'Correcto', incorrect: 'Incorrecto',
    score: (right, total) => `Acertaste ${right}/${total}`, retry: 'Repetir', next: 'Siguiente lección',
    openQuestions: 'Preguntas abiertas', showAnswer: 'Ver respuesta', hideAnswer: 'Ocultar respuesta', noQuestions: 'Este texto no tiene preguntas escritas.',
    exercises: 'Ejercicios', exerciseSets: 'Serie de ejercicios', kinds: { vocabulary: 'Vocabulario', kanji: 'Kanji', listening: 'Comprensión auditiva', homework: 'Tarea' },
    noExercises: 'Esta lección aún no tiene ejercicios con respuestas.', exerciseSource: 'Preguntas, respuestas y explicaciones de Riki · Los audios leen la transcripción con voz sintética', listenQuestion: n => `Escuchar la pregunta ${n}`, transcript: 'Transcripción',
    tests: 'Exámenes', testList: 'Elige un examen', testKinds: { kanji: 'Kanji', review: 'Repaso', midterm: 'Mitad del curso' }, testLessons: (a, b) => `Lecciones ${a}–${b}`,
    testSource: 'Preguntas y respuestas de los exámenes de Riki que completaste · Explicaciones escritas por IA; se omitieron la parte auditiva y las preguntas con imágenes',
  },
  ja: {
    search: 'この課の語彙を検索', searchPlaceholder: '私 / わたし / tôi', clearSearch: '検索をクリア',
    searchCount: n => `${n}件`, searchEmpty: '一致する内容がありません。別のキーワードで検索してください。',
    title: 'Riki N5コース', intro: 'Riki Nihongo N5コース全25課の語彙・漢字・文法・読解です。課を選んでから、学ぶ部分を選びましょう。',
    meta: (w, g, p) => `${w}語 · 文型${g} · 読解${p}本`,
    level: 'JLPTレベル', lessons: '課を選ぶ', lesson: n => `第${n}課`,
    parts: '学ぶ部分', vocabulary: '語彙', kanji: '漢字', lessonKanji: 'この課の漢字', kanjiRange: r => `漢字${r}`, hanViet: '漢越音', grammar: '文法', reading: '読解',
    listen: '聞く', notes: '注意', examples: '例文', noPassage: 'この課には文章の読解がありません（原本は表と絵だけです）。', focus: 'この課の文型',
    showTranslation: '訳を表示', hideTranslation: '訳を隠す', translation: 'ベトナム語訳', translationNote: '訳はAIが作成',
    questions: '問題', question: (n, total) => `問${n}/${total}`, answer: '正解', yourAnswer: 'あなたの答え', correct: '正解', incorrect: '不正解',
    score: (right, total) => `${total}問中${right}問正解`, retry: 'もう一度', next: '次の課',
    openQuestions: '記述問題', showAnswer: '答えを見る', hideAnswer: '答えを隠す', noQuestions: 'この文章には文字の問題がありません。',
    exercises: '練習問題', exerciseSets: '問題セット', kinds: { vocabulary: '語彙', kanji: '漢字', listening: '聴解', homework: '宿題' },
    noExercises: 'この課には解答付きの練習問題がまだありません。', exerciseSource: '問題・正解・解説はRikiより · 聴解はスクリプトを合成音声で読み上げます', listenQuestion: n => `問${n}を聞く`, transcript: 'スクリプト',
    tests: '確認テスト', testList: 'テストを選ぶ', testKinds: { kanji: '漢字', review: '総合', midterm: '中間' }, testLessons: (a, b) => `第${a}〜${b}課`,
    testSource: '受けたRikiのテストの問題と正解 · 解説はAIが作成。聴解と絵を使う問題は除いています',
  },
};
