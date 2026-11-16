import type { Locale } from "./messages";
const en = {
  open: "Shadowing", title: "Listen, repeat and compare", close: "Close shadowing", sentence: "Sentence", instruction: "Play the sentence, record yourself repeating it, then play both versions one after the other.",
  session: "Recordings and ratings stay in this round only and never leave your device. Closing or reloading deletes them; no scores, progress or streaks are saved.",
  model: "Model sentence", mine: "My attempt", compare: "Compare both", comparing: "Playing model, then your attempt…", comparingMine: "Now playing your attempt…",
  rate: "How did your attempt compare?", rateHint: "This is your own judgement, not an automatic score.", needsWork: "Needs more practice", near: "Close to the model", good: "Very close",
  next: "Next sentence", finish: "Finish round", complete: "Shadowing round complete", summary: "Your self-ratings", restart: "Start a new round", recordFirst: "Record an attempt to compare and rate it.",
};
type Copy = { [K in keyof typeof en]: string };
export const shadowingCopy: Record<Locale, Copy> = {
  en,
  vi: {
    open: "Nói theo (shadowing)", title: "Nghe, nói theo và so sánh", close: "Đóng nói theo", sentence: "Câu", instruction: "Phát câu mẫu, ghi âm lại phần bạn nói theo, rồi phát lần lượt cả hai bản để so sánh.",
    session: "Bản ghi và đánh giá chỉ giữ trong lượt này và không rời khỏi thiết bị. Đóng hoặc tải lại sẽ xóa; không lưu điểm, tiến độ hay chuỗi ngày học.",
    model: "Câu mẫu", mine: "Bản của tôi", compare: "So sánh hai bản", comparing: "Đang phát câu mẫu, sau đó đến bản của bạn…", comparingMine: "Đang phát bản của bạn…",
    rate: "Bản của bạn so với câu mẫu thế nào?", rateHint: "Đây là tự đánh giá của bạn, không phải điểm tự động.", needsWork: "Cần luyện thêm", near: "Khá gần câu mẫu", good: "Rất gần câu mẫu",
    next: "Câu tiếp theo", finish: "Kết thúc lượt", complete: "Đã xong lượt nói theo", summary: "Tự đánh giá của bạn", restart: "Bắt đầu lượt mới", recordFirst: "Hãy ghi âm một lần để so sánh và tự đánh giá.",
  },
  es: {
    open: "Shadowing", title: "Escucha, repite y compara", close: "Cerrar shadowing", sentence: "Frase", instruction: "Reproduce la frase, grábate repitiéndola y reproduce ambas versiones una tras otra.",
    session: "Las grabaciones y valoraciones solo duran esta ronda y nunca salen de tu dispositivo. Cerrar o recargar las borra; no se guardan notas, progreso ni rachas.",
    model: "Frase modelo", mine: "Mi intento", compare: "Comparar ambas", comparing: "Reproduciendo el modelo y luego tu intento…", comparingMine: "Reproduciendo tu intento…",
    rate: "¿Cómo fue tu intento comparado con el modelo?", rateHint: "Es tu propia valoración, no una nota automática.", needsWork: "Necesita más práctica", near: "Cercano al modelo", good: "Muy cercano",
    next: "Siguiente frase", finish: "Terminar ronda", complete: "Ronda de shadowing terminada", summary: "Tus valoraciones", restart: "Empezar otra ronda", recordFirst: "Graba un intento para compararlo y valorarlo.",
  },
  ja: {
    open: "シャドーイング", title: "聞いて、まねて、比べる", close: "シャドーイングを閉じる", sentence: "文", instruction: "文を再生し、まねして録音し、2つを続けて再生して比べましょう。",
    session: "録音と自己評価はこのラウンド中のみ保持され、端末の外に出ません。閉じるか再読み込みすると消去され、得点・進捗・連続学習日数は保存されません。",
    model: "お手本の文", mine: "自分の録音", compare: "2つを続けて再生", comparing: "お手本、続いて自分の録音を再生中…", comparingMine: "自分の録音を再生中…",
    rate: "お手本と比べてどうでしたか？", rateHint: "自動採点ではなく、あなた自身の評価です。", needsWork: "もっと練習が必要", near: "お手本に近い", good: "とても近い",
    next: "次の文", finish: "ラウンドを終了", complete: "シャドーイング完了", summary: "自己評価", restart: "新しいラウンド", recordFirst: "録音すると比較と自己評価ができます。",
  },
};
