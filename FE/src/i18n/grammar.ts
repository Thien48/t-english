import type { DrillMode } from "@/features/grammar/model";
import type { Locale } from "./messages";

type Status = "correct" | "incorrect" | "skipped" | "unanswered";
export type GrammarCopy = {
  eyebrow: string; title: string; description: string; notice: string; draft: string;
  level: string; all: string; search: string; searchPlaceholder: string; noResults: string;
  unit: (unit: number) => string; drills: (count: number) => string; open: string; coreInventory: string;
  back: string; rule: string; forms: string; examples: string; errors: string; wrong: string; right: string; practise: string;
  difficulty: string; easy: string; advanced: string;
  modes: Record<DrillMode, string>; instructions: Record<DrillMode, string>;
  hintLabel: string; options: string; answer: string; tiles: string; built: string; builtEmpty: string;
  addWord: (word: string) => string; removeWord: (word: string) => string; undo: string; clear: string;
  check: string; tryAgain: string; next: string; finish: string; skip: string; empty: string;
  correct: string; incorrect: string; yourAnswer: string; expected: string; corrected: string; why: string;
  summary: string; score: (correct: number, total: number) => string; statuses: Record<Status, string>;
  theory: string; idea: string; step: (n: number) => string; tip: string; recap: string;
  retryMissed: string; moreDrills: (n: number) => string; restart: string; backToRule: string; sessionNote: string;
};

export const grammarCopy: Record<Locale, GrammarCopy> = {
  en: {
    eyebrow: "Grammar", title: "Grammar A1–B2",
    description: "Short rules in the order of the English path, with examples, common mistakes and practice.",
    notice: "Levels follow the British Council/EAQUALS Core Inventory. Answers are checked on this device and nothing is saved.",
    draft: "Draft: waiting for teacher review",
    level: "Level", all: "All", search: "Search grammar", searchPlaceholder: "For example: past, can, much", noResults: "No grammar point matches.",
    unit: unit => `Unit ${unit}`, drills: count => `${count} exercises`, open: "Open", coreInventory: "Core Inventory",
    back: "All grammar", rule: "Rule", forms: "Forms", examples: "Examples", errors: "Common mistakes", wrong: "Wrong", right: "Right", practise: "Practise",
    difficulty: "Choose difficulty", easy: "Easy", advanced: "Advanced",
    modes: { choice: "Choose the answer", gap: "Fill the gap", order: "Put the words in order", error: "Find the mistake", transform: "Rewrite the sentence" },
    hintLabel: "Hint",
    instructions: {
      choice: "Choose the word or sentence that fits.",
      gap: "Type the missing word or words.",
      order: "Tap the words in the right order.",
      error: "Choose the part of the sentence that is wrong.",
      transform: "Finish the second sentence so that it means the same as the first.",
    },
    options: "Options", answer: "Your answer", tiles: "Words", built: "Your sentence", builtEmpty: "Tap words below to build the sentence.",
    addWord: word => `Add “${word}”`, removeWord: word => `Remove “${word}”`, undo: "Undo", clear: "Clear",
    check: "Check", tryAgain: "Try again", next: "Next", finish: "See results", skip: "Skip", empty: "Answer first, or skip this question.",
    correct: "Correct", incorrect: "Not quite", yourAnswer: "Your answer", expected: "Correct answer", corrected: "Correct sentence", why: "Why",
    summary: "Results", score: (correct, total) => `${correct} of ${total} correct`,
    statuses: { correct: "correct", incorrect: "wrong", skipped: "skipped", unanswered: "not answered" },
    theory: "Learn step by step", idea: "The idea first", step: n => `Step ${n}`, tip: "Memory tip", recap: "Summary",
    retryMissed: "Retry the ones I missed", moreDrills: n => `Extra practice (${n} more)`, restart: "Practise again", backToRule: "Back to the rule",
    sessionNote: "Results stay on this page only.",
  },
  vi: {
    eyebrow: "Ngữ pháp", title: "Ngữ pháp A1–B2",
    description: "Quy tắc ngắn theo thứ tự lộ trình tiếng Anh, kèm ví dụ, lỗi thường gặp và bài luyện.",
    notice: "Cấp độ đối chiếu với Core Inventory của British Council/EAQUALS. Đáp án được chấm ngay trên thiết bị và không lưu lại.",
    draft: "Bản nháp: đang chờ giáo viên duyệt",
    level: "Cấp độ", all: "Tất cả", search: "Tìm ngữ pháp", searchPlaceholder: "Ví dụ: past, can, much", noResults: "Không có điểm ngữ pháp phù hợp.",
    unit: unit => `Unit ${unit}`, drills: count => `${count} bài tập`, open: "Mở", coreInventory: "Core Inventory",
    back: "Tất cả ngữ pháp", rule: "Quy tắc", forms: "Cấu trúc", examples: "Ví dụ", errors: "Lỗi thường gặp", wrong: "Sai", right: "Đúng", practise: "Luyện tập",
    difficulty: "Chọn độ khó", easy: "Dễ", advanced: "Nâng cao",
    modes: { choice: "Chọn đáp án", gap: "Điền vào chỗ trống", order: "Sắp xếp câu", error: "Tìm lỗi sai", transform: "Viết lại câu" },
    hintLabel: "Gợi ý",
    instructions: {
      choice: "Chọn từ hoặc câu phù hợp.",
      gap: "Gõ từ còn thiếu.",
      order: "Chạm vào các từ theo đúng thứ tự.",
      error: "Chọn phần sai trong câu.",
      transform: "Hoàn thành câu thứ hai sao cho nghĩa giống câu thứ nhất.",
    },
    options: "Lựa chọn", answer: "Câu trả lời", tiles: "Các từ", built: "Câu của bạn", builtEmpty: "Chạm vào các từ bên dưới để ghép câu.",
    addWord: word => `Thêm “${word}”`, removeWord: word => `Bỏ “${word}”`, undo: "Hoàn tác", clear: "Xóa",
    check: "Kiểm tra", tryAgain: "Làm lại", next: "Tiếp", finish: "Xem kết quả", skip: "Bỏ qua", empty: "Hãy trả lời hoặc bỏ qua câu này.",
    correct: "Chính xác", incorrect: "Chưa đúng", yourAnswer: "Bạn trả lời", expected: "Đáp án đúng", corrected: "Câu đúng", why: "Giải thích",
    summary: "Kết quả", score: (correct, total) => `Đúng ${correct}/${total} câu`,
    statuses: { correct: "đúng", incorrect: "sai", skipped: "bỏ qua", unanswered: "chưa trả lời" },
    theory: "Học từng bước", idea: "Hiểu ý trước", step: n => `Bước ${n}`, tip: "Mẹo nhớ", recap: "Tóm tắt",
    retryMissed: "Làm lại các câu sai", moreDrills: n => `Luyện thêm (${n} bài nữa)`, restart: "Luyện lại", backToRule: "Quay lại quy tắc",
    sessionNote: "Kết quả chỉ hiển thị trên trang này.",
  },
  es: {
    eyebrow: "Gramática", title: "Gramática A1–B2",
    description: "Reglas breves en el orden del itinerario de inglés, con ejemplos, errores frecuentes y práctica.",
    notice: "Los niveles siguen el Core Inventory del British Council/EAQUALS. Las respuestas se corrigen en este dispositivo y no se guardan.",
    draft: "Borrador: pendiente de revisión docente",
    level: "Nivel", all: "Todos", search: "Buscar gramática", searchPlaceholder: "Por ejemplo: past, can, much", noResults: "Ningún punto coincide.",
    unit: unit => `Unidad ${unit}`, drills: count => `${count} ejercicios`, open: "Abrir", coreInventory: "Core Inventory",
    back: "Toda la gramática", rule: "Regla", forms: "Formas", examples: "Ejemplos", errors: "Errores frecuentes", wrong: "Incorrecto", right: "Correcto", practise: "Practicar",
    difficulty: "Elige la dificultad", easy: "Fácil", advanced: "Avanzado",
    modes: { choice: "Elige la respuesta", gap: "Completa el hueco", order: "Ordena las palabras", error: "Encuentra el error", transform: "Reescribe la frase" },
    hintLabel: "Pista",
    instructions: {
      choice: "Elige la palabra o frase correcta.",
      gap: "Escribe la palabra o palabras que faltan.",
      order: "Toca las palabras en el orden correcto.",
      error: "Elige la parte de la frase que es incorrecta.",
      transform: "Completa la segunda frase para que signifique lo mismo que la primera.",
    },
    options: "Opciones", answer: "Tu respuesta", tiles: "Palabras", built: "Tu frase", builtEmpty: "Toca las palabras de abajo para formar la frase.",
    addWord: word => `Añadir «${word}»`, removeWord: word => `Quitar «${word}»`, undo: "Deshacer", clear: "Borrar",
    check: "Comprobar", tryAgain: "Reintentar", next: "Siguiente", finish: "Ver resultados", skip: "Saltar", empty: "Responde primero o salta esta pregunta.",
    correct: "Correcto", incorrect: "No del todo", yourAnswer: "Tu respuesta", expected: "Respuesta correcta", corrected: "Frase correcta", why: "Por qué",
    summary: "Resultados", score: (correct, total) => `${correct} de ${total} correctas`,
    statuses: { correct: "correcta", incorrect: "incorrecta", skipped: "saltada", unanswered: "sin responder" },
    theory: "Aprende paso a paso", idea: "Primero, la idea", step: n => `Paso ${n}`, tip: "Truco para recordar", recap: "Resumen",
    retryMissed: "Repetir las que fallé", moreDrills: n => `Más práctica (${n} más)`, restart: "Practicar de nuevo", backToRule: "Volver a la regla",
    sessionNote: "Los resultados solo se muestran en esta página.",
  },
  ja: {
    eyebrow: "文法", title: "英文法 A1–B2",
    description: "英語コースの順に並んだ短いルールと例文、よくある間違い、練習問題です。",
    notice: "レベルは British Council/EAQUALS の Core Inventory に基づきます。解答はこの端末で採点され、保存されません。",
    draft: "下書き：教師の確認待ち",
    level: "レベル", all: "すべて", search: "文法を検索", searchPlaceholder: "例：past, can, much", noResults: "該当する文法がありません。",
    unit: unit => `ユニット ${unit}`, drills: count => `${count} 問`, open: "開く", coreInventory: "Core Inventory",
    back: "文法一覧", rule: "ルール", forms: "形", examples: "例文", errors: "よくある間違い", wrong: "誤", right: "正", practise: "練習する",
    difficulty: "難易度を選ぶ", easy: "やさしい", advanced: "上級",
    modes: { choice: "答えを選ぶ", gap: "空所補充", order: "並べ替え", error: "誤りを探す", transform: "書き換え" },
    hintLabel: "ヒント",
    instructions: {
      choice: "合う語または文を選んでください。",
      gap: "空所に入る語を入力してください。",
      order: "正しい順に語をタップしてください。",
      error: "文の中で誤っている部分を選んでください。",
      transform: "2つ目の文を、1つ目と同じ意味になるように完成させてください。",
    },
    options: "選択肢", answer: "解答", tiles: "語", built: "あなたの文", builtEmpty: "下の語をタップして文を作ります。",
    addWord: word => `「${word}」を追加`, removeWord: word => `「${word}」を外す`, undo: "元に戻す", clear: "クリア",
    check: "確認", tryAgain: "もう一度", next: "次へ", finish: "結果を見る", skip: "スキップ", empty: "解答するか、この問題をスキップしてください。",
    correct: "正解", incorrect: "不正解", yourAnswer: "あなたの解答", expected: "正しい答え", corrected: "正しい文", why: "解説",
    summary: "結果", score: (correct, total) => `${total} 問中 ${correct} 問正解`,
    statuses: { correct: "正解", incorrect: "不正解", skipped: "スキップ", unanswered: "未解答" },
    theory: "ステップで学ぶ", idea: "まずイメージ", step: n => `ステップ ${n}`, tip: "覚え方のコツ", recap: "まとめ",
    retryMissed: "間違えた問題をやり直す", moreDrills: n => `追加の練習（あと${n}問）`, restart: "もう一度練習", backToRule: "ルールに戻る",
    sessionNote: "結果はこのページにのみ表示されます。",
  },
};
