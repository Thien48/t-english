import type { CorrectionCategory, FeedbackPart } from "@/features/writing/feedback-contract";
import type { Locale } from "./messages";

type Copy = {
  title: string; note: string; consent: string; request: string; requestHint: string; correct: string; coach: string;
  loading: string; cancel: string; cancelled: string; retry: string; noErrors: string; partial: string; missing: (part: FeedbackPart, paragraph?: number) => string;
  cannot: Record<"too_short" | "not_english" | "not_a_writing_sample" | "unreadable", string>;
  unsure: string; signedOut: string; signIn: string; limit: string; unavailable: string; failed: string; empty: string; tooLong: (max: number) => string;
  stale: string; keepEditing: string; reviewed: string; correction: (n: number, quote: string) => string;
  category: Record<CorrectionCategory, string>; original: string; showFix: string; corrected: string; explanation: string;
  apply: string; dismiss: string; lookUp: (word: string) => string; level: string; upgrade: string; lessons: string; vocabulary: string;
  summary: string; mistakesLeft: (n: number) => string; targetLevel: string;
  mistakeStep: (n: number, total: number) => string; previous: string; next: string; finished: string; checkAgain: string;
  draftNote: string;
};

const parts: Record<Locale, Record<FeedbackPart, string>> = {
  en: { errors: "mistakes", level: "level estimate", upgrade: "improved version", vocabulary: "vocabulary" },
  vi: { errors: "lỗi", level: "ước lượng trình độ", upgrade: "bản nâng cấp", vocabulary: "từ vựng" },
  es: { errors: "errores", level: "nivel estimado", upgrade: "versión mejorada", vocabulary: "vocabulario" },
  ja: { errors: "誤り", level: "レベルの目安", upgrade: "改善例", vocabulary: "語彙" },
};

export const writingFeedbackCopy: Record<Locale, Copy> = {
  en: {
    title: "AI writing feedback", note: "AI feedback can be wrong. Check each suggestion before using it.", consent: "I agree to send my text to an AI service for feedback. The text is not stored.",
    request: "Optional request", requestHint: "Describe what you want checked (up to 200 characters).", correct: "Correct", coach: "Full feedback",
    loading: "Checking your writing…", cancel: "Cancel", cancelled: "Feedback cancelled. Your draft is still here.", retry: "Try again", noErrors: "No mistakes found. Review the suggestions yourself too.",
    partial: "Some feedback is available. These parts were not checked:", missing: (part, paragraph) => `${parts.en[part]}${paragraph ? `, part ${paragraph} of the text` : ""}`,
    cannot: { too_short: "Write a little more before asking for feedback.", not_english: "This does not appear to be English writing.", not_a_writing_sample: "Please enter a writing sample.", unreadable: "This text could not be read well enough to assess." },
    unsure: "Choose what you want checked:", signedOut: "Sign in to get AI feedback.", signIn: "Sign in", limit: "You have reached the feedback limit. Try again later.", unavailable: "AI feedback is unavailable right now. Try again later.", failed: "We could not check this draft. Try again.", empty: "Write your answer first.", tooLong: max => `Use up to ${max} characters for AI feedback.`,
    stale: "This feedback is for an older draft. Check again before applying a fix.", keepEditing: "Keep editing", reviewed: "Text reviewed by AI", correction: (n, quote) => `Correction ${n}: ${quote}`,
    category: { grammar: "Grammar", word_choice: "Word choice", spelling: "Spelling", punctuation: "Punctuation", word_order: "Word order", other: "Other" }, original: "Original", showFix: "Show the fix", corrected: "Suggested text", explanation: "Why", apply: "Apply", dismiss: "Dismiss", lookUp: word => `Look up ${word}`, level: "Estimated level", upgrade: "Improved version", lessons: "What to learn", vocabulary: "Vocabulary suggestions",
    summary: "Feedback summary", mistakesLeft: n => `${n} ${n === 1 ? "mistake" : "mistakes"} left`, targetLevel: "Target level", mistakeStep: (n, total) => `Mistake ${n}/${total}`, previous: "Previous mistake", next: "Next mistake", finished: "All mistakes reviewed.", checkAgain: "Check again",
    draftNote: "Your draft is kept only on this page and is deleted when you leave. It is sent to an AI service only if you ask for AI feedback.",
  },
  vi: {
    title: "AI góp ý bài viết", note: "Góp ý của AI có thể sai. Hãy xem kỹ trước khi dùng.", consent: "Tôi đồng ý gửi bài viết đến dịch vụ AI để nhận góp ý. Bài viết không được lưu.",
    request: "Yêu cầu thêm (không bắt buộc)", requestHint: "Nêu điều bạn muốn kiểm tra (tối đa 200 ký tự).", correct: "Sửa lỗi", coach: "Góp ý đầy đủ",
    loading: "Đang kiểm tra bài viết…", cancel: "Huỷ", cancelled: "Đã huỷ góp ý. Bản nháp vẫn còn.", retry: "Thử lại", noErrors: "Chưa thấy lỗi. Bạn vẫn nên tự xem lại bài.",
    partial: "Đã có một phần góp ý. Những phần chưa được kiểm tra:", missing: (part, paragraph) => `${parts.vi[part]}${paragraph ? `, phần ${paragraph} của bài` : ""}`,
    cannot: { too_short: "Hãy viết thêm một chút trước khi xin góp ý.", not_english: "Bài này có vẻ không được viết bằng tiếng Anh.", not_a_writing_sample: "Hãy nhập một bài viết để kiểm tra.", unreadable: "Không thể đọc rõ bài này để đánh giá." },
    unsure: "Chọn phần bạn muốn kiểm tra:", signedOut: "Đăng nhập để nhận góp ý từ AI.", signIn: "Đăng nhập", limit: "Bạn đã hết lượt nhận góp ý. Hãy thử lại sau.", unavailable: "AI hiện chưa thể góp ý. Hãy thử lại sau.", failed: "Chưa kiểm tra được bản nháp. Hãy thử lại.", empty: "Hãy viết bài trước.", tooLong: max => `Chỉ gửi tối đa ${max} ký tự để nhận góp ý AI.`,
    stale: "Góp ý này dành cho bản nháp cũ. Hãy kiểm tra lại trước khi sửa vào bài.", keepEditing: "Sửa tiếp", reviewed: "Bài đã được AI xem", correction: (n, quote) => `Lỗi ${n}: ${quote}`,
    category: { grammar: "Ngữ pháp", word_choice: "Dùng từ", spelling: "Chính tả", punctuation: "Dấu câu", word_order: "Trật tự từ", other: "Khác" }, original: "Chữ gốc", showFix: "Xem cách sửa", corrected: "Cách viết gợi ý", explanation: "Vì sao", apply: "Sửa vào bài", dismiss: "Bỏ qua", lookUp: word => `Tra từ ${word}`, level: "Trình độ ước lượng", upgrade: "Bản nâng cấp", lessons: "Điểm nên học", vocabulary: "Gợi ý từ vựng",
    summary: "Tóm tắt góp ý", mistakesLeft: n => `Còn ${n} lỗi`, targetLevel: "Trình độ mục tiêu", mistakeStep: (n, total) => `Lỗi ${n}/${total}`, previous: "Lỗi trước", next: "Lỗi tiếp", finished: "Đã xem hết các lỗi.", checkAgain: "Kiểm tra lại",
    draftNote: "Bản nháp chỉ được giữ trên trang này, rời bài là bị xoá. Bài chỉ được gửi cho dịch vụ AI khi bạn yêu cầu AI góp ý.",
  },
  es: {
    title: "Comentarios de IA sobre tu texto", note: "Los comentarios de IA pueden equivocarse. Revisa cada sugerencia antes de usarla.", consent: "Acepto enviar mi texto a un servicio de IA para recibir comentarios. El texto no se guarda.",
    request: "Petición opcional", requestHint: "Indica qué quieres revisar (hasta 200 caracteres).", correct: "Corregir", coach: "Comentarios completos",
    loading: "Revisando tu texto…", cancel: "Cancelar", cancelled: "Revisión cancelada. Tu borrador sigue aquí.", retry: "Intentar de nuevo", noErrors: "No se encontraron errores. Revisa también el texto por tu cuenta.",
    partial: "Hay algunos comentarios. No se revisaron estas partes:", missing: (part, paragraph) => `${parts.es[part]}${paragraph ? `, parte ${paragraph} del texto` : ""}`,
    cannot: { too_short: "Escribe un poco más antes de pedir comentarios.", not_english: "Este texto no parece estar en inglés.", not_a_writing_sample: "Escribe un texto para revisar.", unreadable: "No se pudo leer el texto lo bastante bien para evaluarlo." },
    unsure: "Elige qué quieres revisar:", signedOut: "Inicia sesión para recibir comentarios de IA.", signIn: "Iniciar sesión", limit: "Has llegado al límite de revisiones. Inténtalo más tarde.", unavailable: "Los comentarios de IA no están disponibles ahora. Inténtalo más tarde.", failed: "No pudimos revisar este borrador. Inténtalo de nuevo.", empty: "Escribe tu respuesta primero.", tooLong: max => `Usa hasta ${max} caracteres para la revisión con IA.`,
    stale: "Estos comentarios son de un borrador anterior. Revísalo otra vez antes de aplicar cambios.", keepEditing: "Seguir editando", reviewed: "Texto revisado por IA", correction: (n, quote) => `Corrección ${n}: ${quote}`,
    category: { grammar: "Gramática", word_choice: "Elección de palabras", spelling: "Ortografía", punctuation: "Puntuación", word_order: "Orden de palabras", other: "Otro" }, original: "Original", showFix: "Mostrar corrección", corrected: "Texto sugerido", explanation: "Por qué", apply: "Aplicar", dismiss: "Descartar", lookUp: word => `Buscar ${word}`, level: "Nivel estimado", upgrade: "Versión mejorada", lessons: "Qué aprender", vocabulary: "Sugerencias de vocabulario",
    summary: "Resumen de comentarios", mistakesLeft: n => `Quedan ${n} ${n === 1 ? "error" : "errores"}`, targetLevel: "Nivel objetivo", mistakeStep: (n, total) => `Error ${n}/${total}`, previous: "Error anterior", next: "Error siguiente", finished: "Has revisado todos los errores.", checkAgain: "Revisar de nuevo",
    draftNote: "Tu borrador solo se guarda en esta página y se borra al salir. Solo se envía a un servicio de IA si pides comentarios de la IA.",
  },
  ja: {
    title: "AIによる作文フィードバック", note: "AIの提案は間違うことがあります。使う前に確認してください。", consent: "フィードバックのため、文章をAIサービスに送信することに同意します。文章は保存されません。",
    request: "追加の希望（任意）", requestHint: "確認してほしいことを入力（200文字以内）。", correct: "誤りを直す", coach: "詳しいフィードバック",
    loading: "文章を確認しています…", cancel: "キャンセル", cancelled: "確認を中止しました。下書きは残っています。", retry: "もう一度試す", noErrors: "誤りは見つかりませんでした。自分でも確認してください。",
    partial: "一部のフィードバックを表示しています。次の項目は確認できませんでした：", missing: (part, paragraph) => `${parts.ja[part]}${paragraph ? `（文章のパート${paragraph}）` : ""}`,
    cannot: { too_short: "もう少し書いてから確認してください。", not_english: "英語の文章ではないようです。", not_a_writing_sample: "作文を入力してください。", unreadable: "文章を十分に読み取れず、評価できませんでした。" },
    unsure: "確認したい内容を選んでください：", signedOut: "AIのフィードバックを使うにはログインしてください。", signIn: "ログイン", limit: "利用回数の上限に達しました。後でもう一度お試しください。", unavailable: "現在AIのフィードバックを利用できません。後でもう一度お試しください。", failed: "下書きを確認できませんでした。もう一度お試しください。", empty: "先に文章を書いてください。", tooLong: max => `AIの確認には${max}文字以内で入力してください。`,
    stale: "このフィードバックは以前の下書きのものです。修正を適用する前にもう一度確認してください。", keepEditing: "編集を続ける", reviewed: "AIが確認した文章", correction: (n, quote) => `修正 ${n}：${quote}`,
    category: { grammar: "文法", word_choice: "語句の選択", spelling: "つづり", punctuation: "句読点", word_order: "語順", other: "その他" }, original: "元の表現", showFix: "修正を見る", corrected: "提案された表現", explanation: "理由", apply: "適用する", dismiss: "見送る", lookUp: word => `${word}を調べる`, level: "推定レベル", upgrade: "改善例", lessons: "学ぶポイント", vocabulary: "語彙の提案",
    summary: "フィードバックの概要", mistakesLeft: n => `残り${n}件の誤り`, targetLevel: "目標レベル", mistakeStep: (n, total) => `誤り ${n}/${total}`, previous: "前の誤り", next: "次の誤り", finished: "すべての誤りを確認しました。", checkAgain: "もう一度確認する",
    draftNote: "下書きはこのページにだけ残り、課題を離れると消えます。AIのフィードバックを頼んだときだけ、AIサービスに送られます。",
  },
};
