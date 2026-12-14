import type { Locale } from './messages';

// JPN-016 Minna reading comprehension copy. Passages and explanations stay Japanese/Vietnamese in every locale.
type Copy = {
  title: string; intro: string; level: string; meta: (passages: number) => string; lessons: string; lesson: (n: number) => string;
  passage: string; listen: string; showTranslation: string; hideTranslation: string; translation: string;
  questions: string; question: (n: number, total: number) => string; answer: string; yourAnswer: string;
  correct: string; incorrect: string; score: (right: number, total: number) => string; retry: string; next: string;
  aiNote: string; progress: (answered: number, total: number) => string;
};

export const japaneseReadingCopy: Record<Locale, Copy> = {
  vi: {
    title: 'Đọc hiểu', level: 'Cấp độ JLPT', intro: 'Mỗi bài Minna có một bài đọc ngắn chỉ dùng từ, mẫu câu và kanji đã học. Đọc, rồi trả lời ba câu hỏi.',
    meta: n => `${n} bài đọc`, lessons: 'Chọn bài', lesson: n => `Bài ${n}`, passage: 'Bài đọc', listen: 'Nghe bài đọc',
    showTranslation: 'Xem bản dịch', hideTranslation: 'Ẩn bản dịch', translation: 'Bản dịch tiếng Việt', questions: 'Câu hỏi',
    question: (n, total) => `Câu ${n}/${total}`, answer: 'Đáp án', yourAnswer: 'Bạn chọn', correct: 'Đúng', incorrect: 'Chưa đúng',
    score: (right, total) => `Bạn đúng ${right}/${total} câu`, retry: 'Làm lại bài này', next: 'Bài tiếp theo',
    aiNote: 'Bài đọc và bản dịch do AI viết · Đã duyệt theo từng đợt', progress: (answered, total) => `Đã trả lời ${answered}/${total}`,
  },
  en: {
    title: 'Reading', level: 'JLPT level', intro: 'Each Minna lesson has a short passage that uses only the words, patterns and kanji taught so far. Read it, then answer three questions.',
    meta: n => `${n} passages`, lessons: 'Choose a lesson', lesson: n => `Lesson ${n}`, passage: 'Passage', listen: 'Listen to the passage',
    showTranslation: 'Show translation', hideTranslation: 'Hide translation', translation: 'Vietnamese translation', questions: 'Questions',
    question: (n, total) => `Question ${n}/${total}`, answer: 'Answer', yourAnswer: 'Your choice', correct: 'Correct', incorrect: 'Not quite',
    score: (right, total) => `You got ${right}/${total} right`, retry: 'Try this passage again', next: 'Next lesson',
    aiNote: 'AI-written passages and translations · Reviewed in batches', progress: (answered, total) => `Answered ${answered}/${total}`,
  },
  es: {
    title: 'Lectura', level: 'Nivel JLPT', intro: 'Cada lección de Minna tiene un texto breve que solo usa las palabras, estructuras y kanji ya estudiados. Léelo y responde tres preguntas.',
    meta: n => `${n} textos`, lessons: 'Elige una lección', lesson: n => `Lección ${n}`, passage: 'Texto', listen: 'Escuchar el texto',
    showTranslation: 'Ver traducción', hideTranslation: 'Ocultar traducción', translation: 'Traducción al vietnamita', questions: 'Preguntas',
    question: (n, total) => `Pregunta ${n}/${total}`, answer: 'Respuesta', yourAnswer: 'Tu elección', correct: 'Correcto', incorrect: 'Incorrecto',
    score: (right, total) => `Acertaste ${right}/${total}`, retry: 'Repetir este texto', next: 'Siguiente lección',
    aiNote: 'Textos y traducciones escritos por IA · Revisados por tandas', progress: (answered, total) => `Respondidas ${answered}/${total}`,
  },
  ja: {
    title: '読解', level: 'JLPTレベル', intro: 'みんなの日本語の各課に、それまでに習った語彙・文型・漢字だけで書いた短い文章があります。読んでから3つの問題に答えましょう。',
    meta: n => `${n}本の文章`, lessons: '課を選ぶ', lesson: n => `第${n}課`, passage: '文章', listen: '文章を聞く',
    showTranslation: '訳を表示', hideTranslation: '訳を隠す', translation: 'ベトナム語訳', questions: '問題',
    question: (n, total) => `問${n}/${total}`, answer: '正解', yourAnswer: 'あなたの答え', correct: '正解', incorrect: '不正解',
    score: (right, total) => `${total}問中${right}問正解`, retry: 'もう一度', next: '次の課',
    aiNote: '文章と訳はAIが作成 · 段階ごとに確認済み', progress: (answered, total) => `${answered}/${total}問回答`,
  },
};
