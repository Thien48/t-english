import type { Locale } from './messages';

// JPN-017 Minna listening comprehension copy. Dialogues, setups and explanations stay Japanese/Vietnamese in every locale.
type Copy = {
  title: string; intro: string; level: string; meta: (dialogues: number) => string; lessons: string; lesson: (n: number) => string;
  situation: string; play: string; playSlow: string; howTo: string;
  script: string; showScript: string; hideScript: string; scriptLocked: string;
  questions: string; question: (n: number, total: number) => string; answer: string; yourAnswer: string;
  correct: string; incorrect: string; score: (right: number, total: number) => string; retry: string; next: string;
  aiNote: string; progress: (answered: number, total: number) => string;
};

export const japaneseListeningCopy: Record<Locale, Copy> = {
  vi: {
    title: 'Nghe hiểu', level: 'Cấp độ JLPT', intro: 'Mỗi bài Minna có một đoạn hội thoại ngắn chỉ dùng từ, mẫu câu và kanji đã học. Đọc câu hỏi trước, nghe, rồi chọn đáp án.',
    meta: n => `${n} bài nghe`, lessons: 'Chọn bài', lesson: n => `Bài ${n}`, situation: 'Tình huống',
    play: 'Nghe', playSlow: 'Nghe chậm', howTo: 'Bạn có thể nghe lại nhiều lần. Bấm lần nữa để dừng.',
    script: 'Lời thoại', showScript: 'Xem lời thoại và bản dịch', hideScript: 'Ẩn lời thoại', scriptLocked: 'Lời thoại và bản dịch hiện sau khi bạn trả lời xong các câu hỏi.',
    questions: 'Câu hỏi', question: (n, total) => `Câu ${n}/${total}`, answer: 'Đáp án', yourAnswer: 'Bạn chọn', correct: 'Đúng', incorrect: 'Chưa đúng',
    score: (right, total) => `Bạn đúng ${right}/${total} câu`, retry: 'Làm lại bài này', next: 'Bài tiếp theo',
    aiNote: 'Hội thoại và bản dịch do AI viết · Giọng đọc của trình duyệt', progress: (answered, total) => `Đã trả lời ${answered}/${total}`,
  },
  en: {
    title: 'Listening', level: 'JLPT level', intro: 'Each Minna lesson has a short dialogue that uses only the words, patterns and kanji taught so far. Read the questions, listen, then choose your answers.',
    meta: n => `${n} dialogues`, lessons: 'Choose a lesson', lesson: n => `Lesson ${n}`, situation: 'Situation',
    play: 'Listen', playSlow: 'Listen slowly', howTo: 'You can listen as many times as you like. Press again to stop.',
    script: 'Script', showScript: 'Show script and translation', hideScript: 'Hide script', scriptLocked: 'The script and translation appear once you have answered the questions.',
    questions: 'Questions', question: (n, total) => `Question ${n}/${total}`, answer: 'Answer', yourAnswer: 'Your choice', correct: 'Correct', incorrect: 'Not quite',
    score: (right, total) => `You got ${right}/${total} right`, retry: 'Try this dialogue again', next: 'Next lesson',
    aiNote: 'AI-written dialogues and translations · Browser voice', progress: (answered, total) => `Answered ${answered}/${total}`,
  },
  es: {
    title: 'Comprensión auditiva', level: 'Nivel JLPT', intro: 'Cada lección de Minna tiene un diálogo breve que solo usa las palabras, estructuras y kanji ya estudiados. Lee las preguntas, escucha y elige tus respuestas.',
    meta: n => `${n} diálogos`, lessons: 'Elige una lección', lesson: n => `Lección ${n}`, situation: 'Situación',
    play: 'Escuchar', playSlow: 'Escuchar despacio', howTo: 'Puedes escucharlo todas las veces que quieras. Pulsa otra vez para parar.',
    script: 'Transcripción', showScript: 'Ver transcripción y traducción', hideScript: 'Ocultar transcripción', scriptLocked: 'La transcripción y la traducción aparecen cuando respondes las preguntas.',
    questions: 'Preguntas', question: (n, total) => `Pregunta ${n}/${total}`, answer: 'Respuesta', yourAnswer: 'Tu elección', correct: 'Correcto', incorrect: 'Incorrecto',
    score: (right, total) => `Acertaste ${right}/${total}`, retry: 'Repetir este diálogo', next: 'Siguiente lección',
    aiNote: 'Diálogos y traducciones escritos por IA · Voz del navegador', progress: (answered, total) => `Respondidas ${answered}/${total}`,
  },
  ja: {
    title: '聴解', level: 'JLPTレベル', intro: 'みんなの日本語の各課に、それまでに習った語彙・文型・漢字だけで書いた短い会話があります。先に問題を読んでから聞いて、答えを選びましょう。',
    meta: n => `${n}本の会話`, lessons: '課を選ぶ', lesson: n => `第${n}課`, situation: '場面',
    play: '聞く', playSlow: 'ゆっくり聞く', howTo: '何回でも聞けます。もう一度押すと止まります。',
    script: 'スクリプト', showScript: 'スクリプトと訳を表示', hideScript: 'スクリプトを隠す', scriptLocked: '問題に全部答えると、スクリプトと訳が表示されます。',
    questions: '問題', question: (n, total) => `問${n}/${total}`, answer: '正解', yourAnswer: 'あなたの答え', correct: '正解', incorrect: '不正解',
    score: (right, total) => `${total}問中${right}問正解`, retry: 'もう一度', next: '次の課',
    aiNote: '会話と訳はAIが作成 · ブラウザの音声', progress: (answered, total) => `${answered}/${total}問回答`,
  },
};
