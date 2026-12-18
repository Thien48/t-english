import type { Locale } from "./messages";

type Copy = {
  panelTitle: string; due: (count: number) => string; none: string; total: (count: number) => string; start: string; privacy: string;
  home: (count: number) => string; loadError: string; retry: string;
  showText: string; loading: string; title: string; close: string; progress: (reviewed: number, due: number) => string; lessonFrom: (title: string) => string;
  check: string; choose: string; correct: string; incorrect: string; yourAnswer: string; correctAnswer: string; evidence: string;
  nextAgain: string; interval: (days: number) => string; ratePrompt: string; ratings: { hard: string; good: string; easy: string };
  rateError: string; conflict: string; done: string; doneSummary: (count: number) => string; empty: string; expired: string; login: string;
};

/** REVIEW-001: spaced review of multiple-choice questions the learner missed in practice. */
export const missedReviewCopy: Record<Locale, Copy> = {
  en: {
    panelTitle: "Missed questions", due: count => count === 1 ? "1 missed question to practise today" : `${count} missed questions to practise today`, none: "No missed questions are due today.",
    total: count => count === 1 ? "1 question kept for review" : `${count} questions kept for review`, start: "Practise missed questions",
    privacy: "Only the question code and its review date are saved to your account.",
    home: count => count === 1 ? "1 missed question to practise today" : `${count} missed questions to practise today`, loadError: "Could not load your missed questions. Try again.", retry: "Try again",
    showText: "Show the text", loading: "Loading…", title: "Missed questions", close: "Close missed questions", progress: (reviewed, due) => `Practised ${reviewed} · Still due ${due}`, lessonFrom: title => `From: ${title}`,
    check: "Check answer", choose: "Choose an answer", correct: "Correct", incorrect: "Not correct", yourAnswer: "Your answer", correctAnswer: "Correct answer", evidence: "Evidence",
    nextAgain: "Practise again soon", interval: days => days === 1 ? "in 1 day" : `in ${days} days`, ratePrompt: "How easy was it?", ratings: { hard: "Hard", good: "Good", easy: "Easy" },
    rateError: "The result was not saved. Try again.", conflict: "This question was already practised (maybe in another tab), so it was skipped.",
    done: "All due questions are practised!", doneSummary: count => count === 1 ? "You practised 1 question. It comes back when it is due." : `You practised ${count} questions. Each one comes back when it is due.`,
    empty: "Nothing is due right now.", expired: "Your session has ended.", login: "Sign in again",
  },
  vi: {
    panelTitle: "Câu làm sai", due: count => `${count} câu sai cần ôn hôm nay`, none: "Hôm nay không có câu sai nào đến hạn.",
    total: count => `${count} câu đang được giữ để ôn`, start: "Ôn lại các câu sai",
    privacy: "Chỉ mã câu hỏi và ngày ôn được lưu vào tài khoản của bạn.",
    home: count => `${count} câu sai cần ôn hôm nay`, loadError: "Không tải được các câu sai. Hãy thử lại.", retry: "Thử lại",
    showText: "Xem lại bài", loading: "Đang tải…", title: "Câu làm sai", close: "Đóng phần ôn câu sai", progress: (reviewed, due) => `Đã ôn ${reviewed} · Còn ${due}`, lessonFrom: title => `Từ bài: ${title}`,
    check: "Kiểm tra đáp án", choose: "Hãy chọn một đáp án", correct: "Đúng", incorrect: "Chưa đúng", yourAnswer: "Đáp án của bạn", correctAnswer: "Đáp án đúng", evidence: "Căn cứ",
    nextAgain: "Ôn lại sớm", interval: days => `sau ${days} ngày`, ratePrompt: "Câu này dễ hay khó với bạn?", ratings: { hard: "Khó", good: "Vừa", easy: "Dễ" },
    rateError: "Chưa lưu được kết quả. Hãy thử lại.", conflict: "Câu này đã được ôn (có thể ở tab khác) nên được bỏ qua.",
    done: "Bạn đã ôn xong các câu đến hạn!", doneSummary: count => `Bạn đã ôn ${count} câu. Mỗi câu sẽ quay lại khi đến hạn.`,
    empty: "Hiện chưa có câu nào đến hạn.", expired: "Phiên đăng nhập đã hết.", login: "Đăng nhập lại",
  },
  es: {
    panelTitle: "Preguntas falladas", due: count => count === 1 ? "1 pregunta fallada para practicar hoy" : `${count} preguntas falladas para practicar hoy`, none: "Hoy no hay preguntas falladas pendientes.",
    total: count => count === 1 ? "1 pregunta guardada para repasar" : `${count} preguntas guardadas para repasar`, start: "Practicar preguntas falladas",
    privacy: "Solo se guardan en tu cuenta el código de la pregunta y su fecha de repaso.",
    home: count => count === 1 ? "1 pregunta fallada para practicar hoy" : `${count} preguntas falladas para practicar hoy`, loadError: "No se pudieron cargar tus preguntas falladas. Inténtalo de nuevo.", retry: "Reintentar",
    showText: "Mostrar el texto", loading: "Cargando…", title: "Preguntas falladas", close: "Cerrar preguntas falladas", progress: (reviewed, due) => `Practicadas ${reviewed} · Pendientes ${due}`, lessonFrom: title => `De: ${title}`,
    check: "Comprobar respuesta", choose: "Elige una respuesta", correct: "Correcta", incorrect: "No es correcta", yourAnswer: "Tu respuesta", correctAnswer: "Respuesta correcta", evidence: "Evidencia",
    nextAgain: "Practicar de nuevo pronto", interval: days => days === 1 ? "en 1 día" : `en ${days} días`, ratePrompt: "¿Qué tan fácil fue?", ratings: { hard: "Difícil", good: "Bien", easy: "Fácil" },
    rateError: "No se guardó el resultado. Inténtalo de nuevo.", conflict: "Esta pregunta ya se practicó (quizá en otra pestaña), así que se omitió.",
    done: "¡Practicaste todas las preguntas pendientes!", doneSummary: count => count === 1 ? "Practicaste 1 pregunta. Volverá cuando toque." : `Practicaste ${count} preguntas. Cada una volverá cuando toque.`,
    empty: "No hay nada pendiente ahora.", expired: "Tu sesión terminó.", login: "Iniciar sesión de nuevo",
  },
  ja: {
    panelTitle: "間違えた問題", due: count => `今日復習する間違えた問題：${count} 問`, none: "今日復習する間違えた問題はありません。",
    total: count => `復習用に保存した問題：${count} 問`, start: "間違えた問題を復習する",
    privacy: "問題のコードと復習日だけがアカウントに保存されます。",
    home: count => `今日復習する間違えた問題：${count} 問`, loadError: "間違えた問題を読み込めませんでした。もう一度お試しください。", retry: "再試行",
    showText: "本文を表示", loading: "読み込み中…", title: "間違えた問題", close: "間違えた問題を閉じる", progress: (reviewed, due) => `復習済み ${reviewed} · 残り ${due}`, lessonFrom: title => `出典：${title}`,
    check: "答えを確認", choose: "答えを選んでください", correct: "正解", incorrect: "不正解", yourAnswer: "あなたの答え", correctAnswer: "正解", evidence: "根拠",
    nextAgain: "もうすぐ復習する", interval: days => `${days} 日後`, ratePrompt: "どのくらい簡単でしたか？", ratings: { hard: "難しい", good: "普通", easy: "簡単" },
    rateError: "結果を保存できませんでした。もう一度お試しください。", conflict: "この問題はすでに復習済み（別のタブかもしれません）のため、スキップしました。",
    done: "復習期限の問題をすべて復習しました！", doneSummary: count => `${count} 問を復習しました。期限が来たらまた出題されます。`,
    empty: "今は復習する問題はありません。", expired: "セッションが終了しました。", login: "もう一度ログイン",
  },
};
