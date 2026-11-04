import type { Locale } from "./messages";
const en = {
  open: "Sentence dictation", title: "Listen and write", close: "Close dictation", sentence: "Sentence", instruction: "Play the sentence, then write what you hear.",
  rules: "Capital letters, punctuation and extra spaces are ignored. Keep the same words and word order; contractions are not expanded.",
  input: "What did you hear?", check: "Check sentence", correct: "Your words match the sentence.", incorrect: "Some words are missing, different or out of order. Listen again, edit and recheck, or reveal the answer.",
  reveal: "Show answer", assisted: "Answer shown · this sentence counts as supported practice.", reference: "Reference sentence", next: "Next sentence", finish: "Finish round", complete: "Dictation round complete", independent: "Matched without showing the answer", supported: "Practiced with the answer", restart: "Start a new round", session: "Answers stay in this round only. Closing or reloading clears them; no grades, progress or streaks are saved.",
};
type Copy = { [K in keyof typeof en]: string };
export const dictationCopy: Record<Locale, Copy> = {
  en,
  vi: {
    open: "Chép chính tả", title: "Nghe và chép lại", close: "Đóng chép chính tả", sentence: "Câu", instruction: "Phát từng câu rồi viết lại nội dung bạn nghe được.",
    rules: "Bỏ qua chữ hoa, dấu câu và khoảng trắng thừa. Giữ đúng từ và thứ tự; không tự đổi dạng viết tắt thành dạng đầy đủ.",
    input: "Bạn nghe được gì?", check: "Kiểm tra câu", correct: "Các từ bạn viết khớp với câu nghe.", incorrect: "Có từ còn thiếu, khác hoặc sai thứ tự. Nghe lại, sửa rồi kiểm tra, hoặc xem đáp án.",
    reveal: "Xem đáp án", assisted: "Đã xem đáp án · câu này được tính là luyện có hỗ trợ.", reference: "Câu tham khảo", next: "Câu tiếp theo", finish: "Kết thúc lượt", complete: "Đã xong lượt chép chính tả", independent: "Khớp câu mà không xem đáp án", supported: "Luyện có xem đáp án", restart: "Bắt đầu lượt mới", session: "Câu trả lời chỉ giữ trong lượt này. Đóng hoặc tải lại sẽ xóa; không lưu điểm, tiến độ hay chuỗi ngày học.",
  },
  es: {
    open: "Dictado de frases", title: "Escucha y escribe", close: "Cerrar dictado", sentence: "Frase", instruction: "Reproduce cada frase y escribe lo que escuchas.",
    rules: "Se ignoran mayúsculas, puntuación y espacios extra. Conserva las palabras y su orden; no se expanden las contracciones.",
    input: "¿Qué escuchaste?", check: "Comprobar frase", correct: "Tus palabras coinciden con la frase.", incorrect: "Faltan palabras, son distintas o están en otro orden. Escucha otra vez, corrige y comprueba, o muestra la respuesta.",
    reveal: "Mostrar respuesta", assisted: "Respuesta mostrada · esta frase cuenta como práctica con ayuda.", reference: "Frase de referencia", next: "Siguiente frase", finish: "Terminar ronda", complete: "Ronda de dictado terminada", independent: "Coincidencias sin mostrar la respuesta", supported: "Practicadas con la respuesta", restart: "Empezar otra ronda", session: "Las respuestas solo duran esta ronda. Cerrar o recargar las borra; no se guardan notas, progreso ni rachas.",
  },
  ja: {
    open: "英文ディクテーション", title: "聞いて書く", close: "ディクテーションを閉じる", sentence: "文", instruction: "文を再生して、聞こえた内容を書きましょう。",
    rules: "大文字小文字、句読点、余分な空白は無視されます。単語と語順はそのままにしてください。短縮形は展開しません。",
    input: "何と聞こえましたか？", check: "文を確認", correct: "入力した単語が文と一致しています。", incorrect: "単語が抜けている、異なる、または順番が違います。もう一度聞いて修正するか、答えを表示してください。",
    reveal: "答えを表示", assisted: "答えを表示済み · この文はヒント付き練習です。", reference: "正解の文", next: "次の文", finish: "ラウンドを終了", complete: "ディクテーション完了", independent: "答えを見ずに一致", supported: "答えを見て練習", restart: "新しいラウンド", session: "回答はこのラウンド中のみ保持されます。閉じるか再読み込みすると消去され、得点、進捗、連続学習日数は保存されません。",
  },
};
