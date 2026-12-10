import type { Issue } from "@/features/writing/check";
import type { WritingTask } from "@/features/writing/lessons";
import type { Locale } from "./messages";

type Kind = WritingTask["kind"];
type Status = "correct" | "incorrect" | "skipped" | "unanswered";
type Copy = {
  eyebrow: string; title: string; description: string; notice: string;
  level: string; all: string; tasks: (count: number) => string; start: string; emptyLevel: string;
  kinds: Record<Kind, string>; instructions: Record<Kind, string>;
  meaning: string; source: string; gloss: string;
  tiles: string; built: string; builtEmpty: string; removeWord: (word: string) => string; addWord: (word: string) => string; undo: string; clear: string;
  answer: string; play: string; playSlow: string; stop: string; playing: string; speechUnavailable: string; speechFailed: string;
  check: string; tryAgain: string; next: string; finish: string; skip: string;
  correct: string; incorrect: string; empty: string; yourAnswer: string; acceptedAnswer: string; hints: string;
  issue: (issue: Issue) => string;
  summary: string; score: (correct: number, total: number) => string; statuses: Record<Status, string>;
  retryMissed: string; back: string; sessionNote: string;
};

const q = (word?: string) => `“${word ?? ""}”`;

export const writingCopy: Record<Locale, Copy> = {
  en: {
    eyebrow: "Writing", title: "Writing practice",
    description: "Build sentences, translate from Vietnamese and write what you hear, from A0 to B1.",
    notice: "Answers are checked on this device against a list of accepted forms; nothing is sent or saved. Another correct answer may still be marked wrong, so read the hint.",
    level: "Level", all: "All", tasks: count => `${count} tasks`, start: "Start", emptyLevel: "No writing lessons at this level yet.",
    kinds: { order: "Build the sentence", translate: "Translate into English", dictation: "Listen and write" },
    instructions: {
      order: "Tap the words in the right order. Tap a word in your sentence to remove it.",
      translate: "Write this Vietnamese sentence in English.",
      dictation: "Play the sentence, then write exactly what you hear.",
    },
    meaning: "Meaning", source: "Vietnamese", gloss: "Spanish meaning",
    tiles: "Words to use", built: "Your sentence", builtEmpty: "Tap the words below.", removeWord: word => `Remove “${word}”`, addWord: word => `Add “${word}”`, undo: "Remove last word", clear: "Clear",
    answer: "Your answer", play: "Play", playSlow: "Play slowly", stop: "Stop", playing: "Playing…",
    speechUnavailable: "Audio is not available in this browser. You can skip this task.", speechFailed: "The audio could not play. Try again or skip this task.",
    check: "Check", tryAgain: "Try again", next: "Next task", finish: "See results", skip: "Skip",
    correct: "Correct", incorrect: "Not quite", empty: "Write an answer first.", yourAnswer: "Your answer", acceptedAnswer: "Accepted answer", hints: "What to check",
    issue: ({ kind, expected, found }) => ({
      article: expected && found ? `Use the article ${q(expected)}, not ${q(found)}.` : expected ? `An article is missing: add ${q(expected)}.` : `Remove the article ${q(found)}; it is not needed here.`,
      plural: `Check singular and plural: ${q(expected)}, not ${q(found)}.`,
      "verb-form": `Check the verb form or tense: ${q(expected)}, not ${q(found)}.`,
      "word-order": "The words are right but the order is not. Check where the subject, verb and time words go.",
      spelling: `Check the spelling: ${q(expected)}.`,
      "missing-word": `A word is missing: ${q(expected)}.`,
      "extra-word": `${q(found)} is not needed here.`,
      "word-choice": `Use ${q(expected)} here, not ${q(found)}.`,
    })[kind],
    summary: "Lesson results", score: (correct, total) => `${correct} of ${total} correct`,
    statuses: { correct: "Correct", incorrect: "Needs work", skipped: "Skipped", unanswered: "Not answered" },
    retryMissed: "Practise missed tasks", back: "Back to writing lessons", sessionNote: "Results stay only until you leave this lesson.",
  },
  vi: {
    eyebrow: "Viết", title: "Luyện viết",
    description: "Sắp xếp câu, dịch từ tiếng Việt và viết lại câu nghe được, từ A0 đến B1.",
    notice: "Câu trả lời được chấm ngay trên thiết bị theo danh sách đáp án chấp nhận; không gửi hay lưu gì. Một đáp án đúng khác vẫn có thể bị chấm sai, vì vậy hãy đọc gợi ý.",
    level: "Trình độ", all: "Tất cả", tasks: count => `${count} bài`, start: "Bắt đầu", emptyLevel: "Chưa có bài viết ở trình độ này.",
    kinds: { order: "Sắp xếp thành câu", translate: "Dịch sang tiếng Anh", dictation: "Nghe và viết" },
    instructions: {
      order: "Chạm vào các từ theo đúng thứ tự. Chạm vào một từ trong câu của bạn để bỏ nó ra.",
      translate: "Dịch câu tiếng Việt này sang tiếng Anh.",
      dictation: "Phát câu, rồi viết chính xác điều bạn nghe được.",
    },
    meaning: "Nghĩa", source: "Tiếng Việt", gloss: "Nghĩa tiếng Tây Ban Nha",
    tiles: "Các từ cần dùng", built: "Câu của bạn", builtEmpty: "Chạm vào các từ bên dưới.", removeWord: word => `Bỏ “${word}”`, addWord: word => `Thêm “${word}”`, undo: "Bỏ từ cuối", clear: "Xoá hết",
    answer: "Câu trả lời của bạn", play: "Phát", playSlow: "Phát chậm", stop: "Dừng", playing: "Đang phát…",
    speechUnavailable: "Trình duyệt này không phát được âm thanh. Bạn có thể bỏ qua bài này.", speechFailed: "Không phát được âm thanh. Hãy thử lại hoặc bỏ qua bài này.",
    check: "Kiểm tra", tryAgain: "Làm lại", next: "Bài tiếp theo", finish: "Xem kết quả", skip: "Bỏ qua",
    correct: "Chính xác", incorrect: "Chưa đúng", empty: "Hãy viết câu trả lời trước.", yourAnswer: "Câu của bạn", acceptedAnswer: "Đáp án được chấp nhận", hints: "Cần kiểm tra",
    issue: ({ kind, expected, found }) => ({
      article: expected && found ? `Dùng mạo từ ${q(expected)}, không phải ${q(found)}.` : expected ? `Thiếu mạo từ: thêm ${q(expected)}.` : `Bỏ mạo từ ${q(found)}; chỗ này không cần.`,
      plural: `Kiểm tra số ít và số nhiều: ${q(expected)}, không phải ${q(found)}.`,
      "verb-form": `Kiểm tra dạng động từ hoặc thì: ${q(expected)}, không phải ${q(found)}.`,
      "word-order": "Đúng từ nhưng sai thứ tự. Hãy kiểm tra vị trí của chủ ngữ, động từ và từ chỉ thời gian.",
      spelling: `Kiểm tra chính tả: ${q(expected)}.`,
      "missing-word": `Thiếu từ ${q(expected)}.`,
      "extra-word": `Không cần từ ${q(found)} ở đây.`,
      "word-choice": `Chỗ này dùng ${q(expected)}, không phải ${q(found)}.`,
    })[kind],
    summary: "Kết quả bài học", score: (correct, total) => `Đúng ${correct}/${total}`,
    statuses: { correct: "Đúng", incorrect: "Cần luyện thêm", skipped: "Đã bỏ qua", unanswered: "Chưa làm" },
    retryMissed: "Luyện lại bài chưa đúng", back: "Về danh sách bài viết", sessionNote: "Kết quả chỉ giữ đến khi bạn rời bài học này.",
  },
  es: {
    eyebrow: "Escritura", title: "Práctica de escritura",
    description: "Ordena frases, traduce del vietnamita y escribe lo que oyes, de A0 a B1.",
    notice: "Las respuestas se corrigen en este dispositivo con una lista de formas aceptadas; no se envía ni se guarda nada. Otra respuesta correcta podría marcarse como incorrecta, así que lee la pista.",
    level: "Nivel", all: "Todos", tasks: count => `${count} ejercicios`, start: "Empezar", emptyLevel: "Todavía no hay lecciones de escritura en este nivel.",
    kinds: { order: "Ordena la frase", translate: "Traduce al inglés", dictation: "Escucha y escribe" },
    instructions: {
      order: "Toca las palabras en el orden correcto. Toca una palabra de tu frase para quitarla.",
      translate: "Escribe esta frase vietnamita en inglés.",
      dictation: "Reproduce la frase y escribe exactamente lo que oyes.",
    },
    meaning: "Significado", source: "Vietnamita", gloss: "Significado en español",
    tiles: "Palabras para usar", built: "Tu frase", builtEmpty: "Toca las palabras de abajo.", removeWord: word => `Quitar “${word}”`, addWord: word => `Añadir “${word}”`, undo: "Quitar la última palabra", clear: "Borrar",
    answer: "Tu respuesta", play: "Reproducir", playSlow: "Reproducir despacio", stop: "Detener", playing: "Reproduciendo…",
    speechUnavailable: "El audio no está disponible en este navegador. Puedes omitir este ejercicio.", speechFailed: "No se pudo reproducir el audio. Inténtalo de nuevo u omite este ejercicio.",
    check: "Comprobar", tryAgain: "Intentar de nuevo", next: "Siguiente ejercicio", finish: "Ver resultados", skip: "Omitir",
    correct: "Correcto", incorrect: "Todavía no", empty: "Escribe una respuesta primero.", yourAnswer: "Tu respuesta", acceptedAnswer: "Respuesta aceptada", hints: "Qué revisar",
    issue: ({ kind, expected, found }) => ({
      article: expected && found ? `Usa el artículo ${q(expected)}, no ${q(found)}.` : expected ? `Falta un artículo: añade ${q(expected)}.` : `Quita el artículo ${q(found)}; aquí no hace falta.`,
      plural: `Revisa singular y plural: ${q(expected)}, no ${q(found)}.`,
      "verb-form": `Revisa la forma o el tiempo del verbo: ${q(expected)}, no ${q(found)}.`,
      "word-order": "Las palabras son correctas, pero el orden no. Revisa dónde van el sujeto, el verbo y las expresiones de tiempo.",
      spelling: `Revisa la ortografía: ${q(expected)}.`,
      "missing-word": `Falta una palabra: ${q(expected)}.`,
      "extra-word": `${q(found)} no hace falta aquí.`,
      "word-choice": `Aquí va ${q(expected)}, no ${q(found)}.`,
    })[kind],
    summary: "Resultados de la lección", score: (correct, total) => `${correct} de ${total} correctos`,
    statuses: { correct: "Correcto", incorrect: "Para repasar", skipped: "Omitido", unanswered: "Sin responder" },
    retryMissed: "Repasar los ejercicios fallados", back: "Volver a las lecciones de escritura", sessionNote: "Los resultados solo se guardan hasta que salgas de esta lección.",
  },
  ja: {
    eyebrow: "ライティング", title: "ライティング練習",
    description: "A0 から B1 まで、語順の並べ替え、ベトナム語からの英訳、聞き取った文の書き取りを練習します。",
    notice: "答えはこの端末で、正解として認める表現の一覧と照合します。送信や保存はしません。別の正しい答えが不正解になる場合もあるので、ヒントを読んでください。",
    level: "レベル", all: "すべて", tasks: count => `${count} 問`, start: "始める", emptyLevel: "このレベルのライティング課題はまだありません。",
    kinds: { order: "語順を並べ替える", translate: "英語に訳す", dictation: "聞いて書く" },
    instructions: {
      order: "正しい順に単語をタップしてください。文の中の単語をタップすると外せます。",
      translate: "このベトナム語の文を英語で書いてください。",
      dictation: "文を再生し、聞こえたとおりに書いてください。",
    },
    meaning: "意味", source: "ベトナム語", gloss: "スペイン語の意味",
    tiles: "使う単語", built: "あなたの文", builtEmpty: "下の単語をタップしてください。", removeWord: word => `「${word}」を外す`, addWord: word => `「${word}」を追加`, undo: "最後の単語を外す", clear: "クリア",
    answer: "あなたの答え", play: "再生", playSlow: "ゆっくり再生", stop: "停止", playing: "再生中…",
    speechUnavailable: "このブラウザでは音声を再生できません。この問題はスキップできます。", speechFailed: "音声を再生できませんでした。もう一度試すか、スキップしてください。",
    check: "答え合わせ", tryAgain: "やり直す", next: "次の問題", finish: "結果を見る", skip: "スキップ",
    correct: "正解", incorrect: "もう少し", empty: "先に答えを書いてください。", yourAnswer: "あなたの答え", acceptedAnswer: "正解例", hints: "確認すること",
    issue: ({ kind, expected, found }) => ({
      article: expected && found ? `冠詞は ${q(found)} ではなく ${q(expected)} を使います。` : expected ? `冠詞が抜けています。${q(expected)} を加えてください。` : `冠詞 ${q(found)} はここでは不要です。`,
      plural: `単数・複数を確認してください：${q(found)} ではなく ${q(expected)}。`,
      "verb-form": `動詞の形や時制を確認してください：${q(found)} ではなく ${q(expected)}。`,
      "word-order": "単語は合っていますが、順番が違います。主語・動詞・時を表す語の位置を確認してください。",
      spelling: `つづりを確認してください：${q(expected)}。`,
      "missing-word": `単語が抜けています：${q(expected)}。`,
      "extra-word": `${q(found)} はここでは不要です。`,
      "word-choice": `ここは ${q(found)} ではなく ${q(expected)} を使います。`,
    })[kind],
    summary: "レッスンの結果", score: (correct, total) => `${total} 問中 ${correct} 問正解`,
    statuses: { correct: "正解", incorrect: "要復習", skipped: "スキップ", unanswered: "未回答" },
    retryMissed: "間違えた問題を練習する", back: "ライティング一覧に戻る", sessionNote: "結果はこのレッスンを離れるまでのみ保持されます。",
  },
};
