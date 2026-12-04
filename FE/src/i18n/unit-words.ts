import type { Locale } from "./messages";

type Copy = {
  eyebrow: string; title: string; description: string; level: string; all: string;
  unit: (unit: number) => string; words: (count: number) => string; open: string; loading: string; loadFailed: string; summary: (units: number, words: number, a1: number, a2: number) => string;
  back: string; cards: string; quiz: string; card: (index: number, total: number) => string; previous: string; next: string; show: string; hide: string;
  listen: string; meaning: string; definition: string; example: string; partOfSpeech: string;
  save: string; saving: string; saved: string; saveFailed: string; expired: string; guestSave: string; signIn: string;
  quizTitle: string; quizIntro: (count: number) => string; start: string; question: (index: number, total: number) => string; whatMeans: (word: string) => string;
  check: string; correct: string; incorrect: string; answerWas: string; finish: string; score: (correct: number, total: number) => string; again: string; backToCards: string; tooFew: string;
  path: string; paths: Record<"units" | "toeic" | "ielts", string>; trackSummary: (sets: number, words: number, b1: number, b2: number) => string; collocation: string; attributionToeic: string;
  attribution: string;
};

const credit = "Word list: New General Service List 1.2 (Browne, Culligan and Phillips), CC BY-SA 4.0. IPA: Britfone 3.0.1 (MIT). Meanings and examples are written for T-English and shared under CC BY-SA 4.0.";

export const unitWordsCopy: Record<Locale, Copy> = {
  en: {
    eyebrow: "Vocabulary", title: "Words by unit", description: "25–30 words for each unit of the English path, with IPA, meanings, an example and a quick quiz.",
    level: "Level", all: "All", unit: unit => `Unit ${unit}`, words: count => `${count} words`, open: "Open", loading: "Loading word sets…", loadFailed: "The word sets could not be loaded. Reload the page.",
    summary: (units, words, a1, a2) => `${units} units · ${words} words (A1 ${a1}, A2 ${a2})`,
    back: "All units", cards: "Cards", quiz: "Quiz", card: (index, total) => `Card ${index} of ${total}`, previous: "Previous", next: "Next", show: "Show meaning", hide: "Hide meaning",
    listen: "Listen", meaning: "Meaning", definition: "English definition", example: "Example", partOfSpeech: "Part of speech",
    save: "Save to my notebook", saving: "Saving…", saved: "Saved to notebook", saveFailed: "Could not save. Try again.", expired: "Your session ended. Sign in again to save.", guestSave: "Sign in to save words to your notebook.", signIn: "Sign in",
    quizTitle: "Unit quiz", quizIntro: count => `${count} questions: choose the meaning of each word.`, start: "Start quiz", question: (index, total) => `Question ${index} of ${total}`, whatMeans: word => `What does “${word}” mean?`,
    check: "Check", correct: "Correct", incorrect: "Not quite", answerWas: "Correct answer", finish: "See results", score: (correct, total) => `${correct} of ${total} correct`, again: "Take the quiz again", backToCards: "Back to cards", tooFew: "This unit needs more words for a quiz.",
    path: "Study path", paths: { units: "Units 1–28 (A1–A2)", toeic: "TOEIC (B1)", ielts: "IELTS (B1–B2)" }, trackSummary: (sets, words, b1, b2) => `${sets} sets · ${words} words (B1 ${b1}, B2 ${b2})`, collocation: "Collocation",
    attributionToeic: "Word list: TOEIC Service List 1.2 (Browne and Culligan), CC BY-SA 4.0. IPA: Britfone 3.0.1 (MIT). Meanings, collocations and examples are written for T-English and shared under CC BY-SA 4.0.",
    attribution: credit,
  },
  vi: {
    eyebrow: "Từ vựng", title: "Từ vựng theo unit", description: "25–30 từ cho mỗi unit của lộ trình tiếng Anh, có IPA, nghĩa, câu ví dụ và bài kiểm tra nhanh.",
    level: "Cấp độ", all: "Tất cả", unit: unit => `Unit ${unit}`, words: count => `${count} từ`, open: "Mở", loading: "Đang tải bộ từ…", loadFailed: "Không thể tải bộ từ. Hãy tải lại trang.",
    summary: (units, words, a1, a2) => `${units} unit · ${words} từ (A1 ${a1}, A2 ${a2})`,
    back: "Tất cả unit", cards: "Thẻ từ", quiz: "Bài kiểm tra", card: (index, total) => `Thẻ ${index}/${total}`, previous: "Trước", next: "Tiếp", show: "Hiện nghĩa", hide: "Ẩn nghĩa",
    listen: "Nghe", meaning: "Nghĩa", definition: "Định nghĩa tiếng Anh", example: "Ví dụ", partOfSpeech: "Từ loại",
    save: "Lưu vào sổ từ", saving: "Đang lưu…", saved: "Đã lưu vào sổ từ", saveFailed: "Không lưu được. Hãy thử lại.", expired: "Phiên đăng nhập đã hết. Hãy đăng nhập lại để lưu.", guestSave: "Đăng nhập để lưu từ vào sổ từ.", signIn: "Đăng nhập",
    quizTitle: "Kiểm tra unit", quizIntro: count => `${count} câu: chọn nghĩa đúng của mỗi từ.`, start: "Bắt đầu", question: (index, total) => `Câu ${index}/${total}`, whatMeans: word => `“${word}” nghĩa là gì?`,
    check: "Kiểm tra", correct: "Chính xác", incorrect: "Chưa đúng", answerWas: "Đáp án đúng", finish: "Xem kết quả", score: (correct, total) => `Đúng ${correct}/${total} câu`, again: "Làm lại bài kiểm tra", backToCards: "Quay lại thẻ từ", tooFew: "Unit này chưa đủ từ để kiểm tra.",
    path: "Lộ trình", paths: { units: "Unit 1–28 (A1–A2)", toeic: "TOEIC (B1)", ielts: "IELTS (B1–B2)" }, trackSummary: (sets, words, b1, b2) => `${sets} bộ · ${words} từ (B1 ${b1}, B2 ${b2})`, collocation: "Cụm từ thường đi cùng",
    attributionToeic: "Danh sách từ: TOEIC Service List 1.2 (Browne và Culligan), CC BY-SA 4.0. IPA: Britfone 3.0.1 (MIT). Nghĩa, cụm từ và câu ví dụ do T-English biên soạn, chia sẻ theo CC BY-SA 4.0.",
    attribution: "Danh sách từ: New General Service List 1.2 (Browne, Culligan và Phillips), CC BY-SA 4.0. IPA: Britfone 3.0.1 (MIT). Nghĩa và câu ví dụ do T-English biên soạn, chia sẻ theo CC BY-SA 4.0.",
  },
  es: {
    eyebrow: "Vocabulario", title: "Palabras por unidad", description: "25–30 palabras por unidad del itinerario de inglés, con IPA, significados, un ejemplo y un test rápido.",
    level: "Nivel", all: "Todos", unit: unit => `Unidad ${unit}`, words: count => `${count} palabras`, open: "Abrir", loading: "Cargando las listas…", loadFailed: "No se pudieron cargar las listas. Recarga la página.",
    summary: (units, words, a1, a2) => `${units} unidades · ${words} palabras (A1 ${a1}, A2 ${a2})`,
    back: "Todas las unidades", cards: "Tarjetas", quiz: "Test", card: (index, total) => `Tarjeta ${index} de ${total}`, previous: "Anterior", next: "Siguiente", show: "Ver significado", hide: "Ocultar significado",
    listen: "Escuchar", meaning: "Significado", definition: "Definición en inglés", example: "Ejemplo", partOfSpeech: "Categoría",
    save: "Guardar en mi cuaderno", saving: "Guardando…", saved: "Guardada en el cuaderno", saveFailed: "No se pudo guardar. Inténtalo de nuevo.", expired: "Tu sesión terminó. Inicia sesión para guardar.", guestSave: "Inicia sesión para guardar palabras en tu cuaderno.", signIn: "Iniciar sesión",
    quizTitle: "Test de la unidad", quizIntro: count => `${count} preguntas: elige el significado de cada palabra.`, start: "Empezar", question: (index, total) => `Pregunta ${index} de ${total}`, whatMeans: word => `¿Qué significa «${word}»?`,
    check: "Comprobar", correct: "Correcto", incorrect: "No del todo", answerWas: "Respuesta correcta", finish: "Ver resultados", score: (correct, total) => `${correct} de ${total} correctas`, again: "Repetir el test", backToCards: "Volver a las tarjetas", tooFew: "Esta unidad necesita más palabras para un test.",
    path: "Itinerario", paths: { units: "Unidades 1–28 (A1–A2)", toeic: "TOEIC (B1)", ielts: "IELTS (B1–B2)" }, trackSummary: (sets, words, b1, b2) => `${sets} conjuntos · ${words} palabras (B1 ${b1}, B2 ${b2})`, collocation: "Colocación",
    attributionToeic: "Lista: TOEIC Service List 1.2 (Browne y Culligan), CC BY-SA 4.0. IPA: Britfone 3.0.1 (MIT). Significados, colocaciones y ejemplos escritos para T-English y compartidos bajo CC BY-SA 4.0.",
    attribution: "Lista: New General Service List 1.2 (Browne, Culligan y Phillips), CC BY-SA 4.0. IPA: Britfone 3.0.1 (MIT). Significados y ejemplos escritos para T-English y compartidos con CC BY-SA 4.0.",
  },
  ja: {
    eyebrow: "語彙", title: "ユニット別単語", description: "英語コースの各ユニットの 25〜30 語。IPA・意味・例文・小テスト付き。",
    level: "レベル", all: "すべて", unit: unit => `ユニット ${unit}`, words: count => `${count} 語`, open: "開く", loading: "単語リストを読み込み中…", loadFailed: "単語リストを読み込めませんでした。ページを再読み込みしてください。",
    summary: (units, words, a1, a2) => `${units} ユニット · ${words} 語（A1 ${a1}、A2 ${a2}）`,
    back: "ユニット一覧", cards: "カード", quiz: "テスト", card: (index, total) => `カード ${index} / ${total}`, previous: "前へ", next: "次へ", show: "意味を表示", hide: "意味を隠す",
    listen: "聞く", meaning: "意味", definition: "英語の定義", example: "例文", partOfSpeech: "品詞",
    save: "単語帳に保存", saving: "保存中…", saved: "単語帳に保存しました", saveFailed: "保存できませんでした。もう一度お試しください。", expired: "セッションが終了しました。保存するには再度ログインしてください。", guestSave: "ログインすると単語帳に保存できます。", signIn: "ログイン",
    quizTitle: "ユニットテスト", quizIntro: count => `${count} 問：各単語の意味を選んでください。`, start: "開始", question: (index, total) => `問題 ${index} / ${total}`, whatMeans: word => `「${word}」の意味は？`,
    check: "確認", correct: "正解", incorrect: "不正解", answerWas: "正しい答え", finish: "結果を見る", score: (correct, total) => `${total} 問中 ${correct} 問正解`, again: "もう一度テスト", backToCards: "カードに戻る", tooFew: "このユニットはテストに必要な単語が足りません。",
    path: "学習コース", paths: { units: "ユニット1〜28（A1〜A2）", toeic: "TOEIC（B1）", ielts: "IELTS（B1〜B2）" }, trackSummary: (sets, words, b1, b2) => `${sets}セット · ${words}語（B1 ${b1}、B2 ${b2}）`, collocation: "よく使う組み合わせ",
    attributionToeic: credit,
    attribution: credit,
  },
};
