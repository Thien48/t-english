import type { Locale } from "./messages";

// PROGRESS-006 Home card copy.
type Copy = {
  title: string; intro: string; choose: string; option: (count: number) => string; progress: (done: number, goal: number) => string;
  reached: string; remaining: (count: number) => string; counts: string; change: string; clear: string; cancel: string;
  loading: string; error: string; retry: string; saveError: string; saving: string; noGoalToday: (done: number) => string;
};
export const dailyGoalCopy: Record<Locale, Copy> = {
  vi: { title: "Mục tiêu hôm nay", intro: "Chọn số hoạt động bạn muốn làm mỗi ngày.", choose: "Số hoạt động mỗi ngày", option: count => `${count} hoạt động`,
    progress: (done, goal) => `${Math.min(done, goal)}/${goal} hoạt động hôm nay`, reached: "Đã đạt mục tiêu hôm nay", remaining: count => `Còn ${count} hoạt động nữa`,
    counts: "Tính bài Đọc, Nghe, Nói, Viết đã hoàn thành và bài tập đã nộp hôm nay. Chuỗi ngày học vẫn chỉ cần một hoạt động.",
    change: "Đổi mục tiêu", clear: "Bỏ mục tiêu", cancel: "Hủy", loading: "Đang tải mục tiêu…", error: "Chưa tải được mục tiêu hôm nay.", retry: "Thử lại",
    saveError: "Chưa lưu được mục tiêu. Hãy thử lại.", saving: "Đang lưu…", noGoalToday: done => `Hôm nay bạn đã làm ${done} hoạt động.` },
  en: { title: "Today's goal", intro: "Choose how many activities you want to do each day.", choose: "Activities per day", option: count => `${count} ${count === 1 ? "activity" : "activities"}`,
    progress: (done, goal) => `${Math.min(done, goal)}/${goal} activities today`, reached: "Today's goal reached", remaining: count => `${count} more to go`,
    counts: "Counts Reading, Listening, Speaking and Writing lessons finished and exercises submitted today. Your streak still needs just one activity.",
    change: "Change goal", clear: "Remove goal", cancel: "Cancel", loading: "Loading your goal…", error: "Today's goal could not load.", retry: "Try again",
    saveError: "The goal was not saved. Try again.", saving: "Saving…", noGoalToday: done => `You have done ${done} ${done === 1 ? "activity" : "activities"} today.` },
  es: { title: "Meta de hoy", intro: "Elige cuántas actividades quieres hacer cada día.", choose: "Actividades por día", option: count => `${count} ${count === 1 ? "actividad" : "actividades"}`,
    progress: (done, goal) => `${Math.min(done, goal)}/${goal} actividades hoy`, reached: "Meta de hoy cumplida", remaining: count => `Faltan ${count}`,
    counts: "Cuenta las lecciones de lectura, escucha, expresión oral y escritura terminadas y los ejercicios enviados hoy. Tu racha sigue necesitando solo una actividad.",
    change: "Cambiar meta", clear: "Quitar meta", cancel: "Cancelar", loading: "Cargando tu meta…", error: "No se pudo cargar la meta de hoy.", retry: "Reintentar",
    saveError: "No se guardó la meta. Inténtalo de nuevo.", saving: "Guardando…", noGoalToday: done => `Hoy has hecho ${done} ${done === 1 ? "actividad" : "actividades"}.` },
  ja: { title: "今日の目標", intro: "1日に行うアクティビティの数を選んでください。", choose: "1日のアクティビティ数", option: count => `${count} 件`,
    progress: (done, goal) => `今日 ${Math.min(done, goal)}/${goal} 件`, reached: "今日の目標を達成しました", remaining: count => `あと ${count} 件`,
    counts: "今日終えたリーディング・リスニング・スピーキング・ライティングのレッスンと提出した練習問題を数えます。連続学習日数は1件で継続します。",
    change: "目標を変更", clear: "目標を解除", cancel: "キャンセル", loading: "目標を読み込んでいます…", error: "今日の目標を読み込めませんでした。", retry: "再試行",
    saveError: "目標を保存できませんでした。もう一度お試しください。", saving: "保存しています…", noGoalToday: done => `今日は ${done} 件のアクティビティを行いました。` },
};
