import type { ReviewRating } from "@/features/vocabulary/word-notes-api";
import type { Locale } from "./messages";

type Copy = {
  panelTitle: string; due: (count: number) => string; none: string; saved: (count: number) => string; start: string;
  home: (count: number) => string; homeNone: string; loadError: string; retry: string;
  title: string; close: string; progress: (reviewed: number, due: number) => string; reveal: string; prompt: string;
  ratings: Record<ReviewRating, string>; interval: (days: number) => string; keys: string;
  conflict: string; rateError: string; done: string; doneSummary: (count: number) => string; empty: string; privacy: string;
};

export const wordDueReviewCopy: Record<Locale, Copy> = {
  en: {
    panelTitle: "Spaced review", due: count => count === 1 ? "1 word due today" : `${count} words due today`, none: "Nothing due today. Come back tomorrow.",
    saved: count => count === 1 ? "1 saved word" : `${count} saved words`, start: "Review due words",
    home: count => count === 1 ? "1 word to review today" : `${count} words to review today`, homeNone: "Your saved words are reviewed for today.",
    loadError: "Could not load your review. Try again.", retry: "Try again",
    title: "Due review", close: "Close due review", progress: (reviewed, due) => `Reviewed ${reviewed} · Still due ${due}`,
    reveal: "Show answer", prompt: "How well did you remember it?",
    ratings: { again: "Again", hard: "Hard", good: "Good", easy: "Easy" }, interval: days => days === 1 ? "in 1 day" : `in ${days} days`,
    keys: "After the answer is shown, keys 1–4 choose a rating.",
    conflict: "This word was already reviewed (maybe in another tab), so it was skipped.", rateError: "The rating was not saved. Try again.",
    done: "All due words are reviewed!", doneSummary: count => count === 1 ? "You reviewed 1 word. It will come back when it is due." : `You reviewed ${count} words. Each one comes back when it is due.`,
    empty: "Nothing is due right now.", privacy: "Your review schedule is saved to your account and only you can see it.",
  },
  vi: {
    panelTitle: "Ôn tập ngắt quãng", due: count => `${count} từ cần ôn hôm nay`, none: "Hôm nay không còn từ nào cần ôn. Hẹn bạn ngày mai.",
    saved: count => `${count} từ đã lưu`, start: "Ôn các từ đến hạn",
    home: count => `${count} từ cần ôn hôm nay`, homeNone: "Bạn đã ôn xong các từ đến hạn hôm nay.",
    loadError: "Không tải được danh sách ôn. Hãy thử lại.", retry: "Thử lại",
    title: "Ôn từ đến hạn", close: "Đóng phần ôn", progress: (reviewed, due) => `Đã ôn ${reviewed} · Còn đến hạn ${due}`,
    reveal: "Xem đáp án", prompt: "Bạn nhớ từ này đến mức nào?",
    ratings: { again: "Quên", hard: "Khó", good: "Nhớ", easy: "Dễ" }, interval: days => `sau ${days} ngày`,
    keys: "Sau khi xem đáp án, bấm phím 1–4 để chọn mức nhớ.",
    conflict: "Từ này đã được ôn rồi (có thể ở thẻ khác), nên đã bỏ qua.", rateError: "Chưa lưu được mức nhớ. Hãy thử lại.",
    done: "Bạn đã ôn hết các từ đến hạn!", doneSummary: count => `Bạn đã ôn ${count} từ. Mỗi từ sẽ quay lại khi đến hạn.`,
    empty: "Hiện không có từ nào đến hạn.", privacy: "Lịch ôn được lưu vào tài khoản của bạn và chỉ bạn xem được.",
  },
  es: {
    panelTitle: "Repaso espaciado", due: count => count === 1 ? "1 palabra para repasar hoy" : `${count} palabras para repasar hoy`, none: "Hoy no hay nada pendiente. Vuelve mañana.",
    saved: count => count === 1 ? "1 palabra guardada" : `${count} palabras guardadas`, start: "Repasar las pendientes",
    home: count => count === 1 ? "1 palabra para repasar hoy" : `${count} palabras para repasar hoy`, homeNone: "Ya repasaste las palabras de hoy.",
    loadError: "No se pudo cargar tu repaso. Inténtalo de nuevo.", retry: "Intentar de nuevo",
    title: "Repaso pendiente", close: "Cerrar el repaso", progress: (reviewed, due) => `Repasadas ${reviewed} · Pendientes ${due}`,
    reveal: "Ver respuesta", prompt: "¿Qué tan bien la recordaste?",
    ratings: { again: "Otra vez", hard: "Difícil", good: "Bien", easy: "Fácil" }, interval: days => days === 1 ? "en 1 día" : `en ${days} días`,
    keys: "Después de ver la respuesta, las teclas 1–4 eligen una valoración.",
    conflict: "Esta palabra ya se repasó (quizá en otra pestaña), así que se omitió.", rateError: "No se guardó la valoración. Inténtalo de nuevo.",
    done: "¡Repasaste todas las palabras pendientes!", doneSummary: count => count === 1 ? "Repasaste 1 palabra. Volverá cuando toque." : `Repasaste ${count} palabras. Cada una volverá cuando toque.`,
    empty: "No hay nada pendiente ahora.", privacy: "Tu calendario de repaso se guarda en tu cuenta y solo tú puedes verlo.",
  },
  ja: {
    panelTitle: "間隔反復の復習", due: count => `今日の復習：${count} 語`, none: "今日復習する単語はありません。また明日どうぞ。",
    saved: count => `保存した単語：${count} 語`, start: "期限の単語を復習する",
    home: count => `今日の復習：${count} 語`, homeNone: "今日の復習は完了しています。",
    loadError: "復習を読み込めませんでした。もう一度お試しください。", retry: "再試行",
    title: "期限の復習", close: "復習を閉じる", progress: (reviewed, due) => `復習済み ${reviewed} · 残り ${due}`,
    reveal: "答えを見る", prompt: "どのくらい覚えていましたか？",
    ratings: { again: "もう一度", hard: "難しい", good: "普通", easy: "簡単" }, interval: days => `${days} 日後`,
    keys: "答えを表示した後、1～4 キーで評価を選べます。",
    conflict: "この単語は既に復習済み（別のタブなど）のため、スキップしました。", rateError: "評価を保存できませんでした。もう一度お試しください。",
    done: "期限の単語をすべて復習しました！", doneSummary: count => `${count} 語を復習しました。期限になると再び出題されます。`,
    empty: "今は期限の単語がありません。", privacy: "復習の予定はあなたのアカウントに保存され、あなただけが見られます。",
  },
};
