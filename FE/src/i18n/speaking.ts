import type { Locale } from "./messages";
const en = {
  eyebrow: "Speaking practice", title: "Speak with a clear plan", description: "Choose a topic, prepare your ideas, then speak and listen back.", open: "Practice topic", back: "Back to speaking topics", guide: "Ideas to include", sample: "See a sample response", model: "Listen to sample", modelStop: "Stop sample", checklist: "Review your own response", checklistHint: "Tick the ideas you included. This is self-review, not a pronunciation score.",
  notice: "Recording is optional and stays in memory for this topic visit only. Closing, leaving or reloading deletes it. No audio is uploaded, synced or scored; progress and streaks are unchanged.", limit: "Up to 60 seconds · 8 MB. You may use invented details.",
  modelPlaying: "Playing sample…", sampleFailed: "The sample could not play. You can still read it and practice.",
  recorder: "Your speaking practice", start: "Start recording", stop: "Stop recording", again: "Record again", play: "Play my recording", pause: "Stop my recording", remove: "Delete recording", idle: "Ready when you are. Allow the microphone only when you choose to record.", requesting: "Opening microphone…", recording: "Recording…", ready: "Your recording is ready to replay in this topic.", playing: "Playing your recording…", deleted: "Recording deleted.",
  unsupported: "Audio recording is unavailable in this browser.", denied: "The microphone is unavailable. Check its permission or connection and try again.", interrupted: "Recording was interrupted. Try again; any previous recording is kept.", tooLarge: "The recording exceeded 8 MB and was discarded. Try a shorter response.", playback: "The recording could not play. Try again or record a new response.",
};
type Copy = { [K in keyof typeof en]: string };
export const speakingCopy: Record<Locale, Copy> = {
  en,
  vi: {
    eyebrow: "Luyện nói", title: "Luyện nói theo chủ đề", description: "Chọn chủ đề, chuẩn bị ý rồi nói và nghe lại để tự đối chiếu.", open: "Luyện chủ đề", back: "Về danh sách chủ đề", guide: "Các ý nên có", sample: "Xem câu trả lời mẫu", model: "Nghe câu mẫu", modelStop: "Dừng câu mẫu", checklist: "Tự xem lại phần nói", checklistHint: "Đánh dấu những ý bạn đã nói. Đây là tự đối chiếu, không phải điểm phát âm.",
    notice: "Ghi âm là tùy chọn, chỉ giữ trong bộ nhớ khi mở chủ đề này. Đóng, rời bài hoặc tải lại sẽ xóa bản ghi. Âm thanh không được tải lên, đồng bộ hay chấm điểm; không cập nhật tiến độ và chuỗi ngày học.", limit: "Tối đa 60 giây · 8 MB. Bạn có thể dùng thông tin tưởng tượng.",
    modelPlaying: "Đang phát câu mẫu…", sampleFailed: "Chưa phát được câu mẫu. Bạn vẫn có thể đọc và luyện nói.",
    recorder: "Phần luyện nói của bạn", start: "Bắt đầu ghi âm", stop: "Dừng ghi âm", again: "Ghi âm lại", play: "Nghe bản ghi của tôi", pause: "Dừng bản ghi", remove: "Xóa bản ghi", idle: "Sẵn sàng khi bạn muốn. Micro chỉ được mở khi bạn chọn ghi âm.", requesting: "Đang mở micro…", recording: "Đang ghi âm…", ready: "Bản ghi đã sẵn sàng để nghe lại trong chủ đề này.", playing: "Đang phát bản ghi…", deleted: "Đã xóa bản ghi.",
    unsupported: "Trình duyệt này không hỗ trợ ghi âm.", denied: "Không thể dùng micro. Kiểm tra quyền truy cập hoặc thiết bị rồi thử lại.", interrupted: "Ghi âm bị gián đoạn. Hãy thử lại; bản ghi trước đó vẫn được giữ.", tooLarge: "Bản ghi vượt quá 8 MB nên đã bị bỏ. Hãy thử nói ngắn hơn.", playback: "Chưa phát được bản ghi. Hãy thử lại hoặc ghi âm lại.",
  },
  es: {
    eyebrow: "Práctica oral", title: "Habla con un plan claro", description: "Elige un tema, prepara tus ideas, habla y escúchate.", open: "Practicar tema", back: "Volver a los temas", guide: "Ideas que puedes incluir", sample: "Ver respuesta de ejemplo", model: "Escuchar ejemplo", modelStop: "Detener ejemplo", checklist: "Revisa tu respuesta", checklistHint: "Marca las ideas que incluiste. Es una revisión propia, no una nota de pronunciación.",
    notice: "Grabar es opcional y el audio solo permanece en memoria mientras visitas este tema. Cerrar, salir o recargar lo borra. No se sube, sincroniza ni evalúa; no cambia el progreso ni las rachas.", limit: "Máximo 60 segundos · 8 MB. Puedes inventar los datos.",
    modelPlaying: "Reproduciendo ejemplo…", sampleFailed: "No se pudo reproducir el ejemplo. Puedes leerlo y seguir practicando.",
    recorder: "Tu práctica oral", start: "Iniciar grabación", stop: "Detener grabación", again: "Grabar de nuevo", play: "Escuchar mi grabación", pause: "Detener mi grabación", remove: "Borrar grabación", idle: "Cuando quieras. El micrófono solo se abre cuando eliges grabar.", requesting: "Abriendo micrófono…", recording: "Grabando…", ready: "Tu grabación está lista para escuchar en este tema.", playing: "Reproduciendo tu grabación…", deleted: "Grabación borrada.",
    unsupported: "Este navegador no permite grabar audio.", denied: "El micrófono no está disponible. Revisa el permiso o la conexión y reintenta.", interrupted: "La grabación se interrumpió. Reintenta; se conserva la grabación anterior.", tooLarge: "La grabación superó 8 MB y se descartó. Prueba una respuesta más corta.", playback: "No se pudo reproducir la grabación. Reintenta o graba otra respuesta.",
  },
  ja: {
    eyebrow: "スピーキング練習", title: "計画して話す", description: "テーマを選び、考えをまとめてから話し、録音を聞き返しましょう。", open: "テーマを練習", back: "テーマ一覧に戻る", guide: "含めるアイデア", sample: "回答例を見る", model: "例を聞く", modelStop: "例を停止", checklist: "自分の回答を確認", checklistHint: "話した内容にチェックしてください。発音の採点ではなく自己確認です。",
    notice: "録音は任意です。このテーマを開いている間だけメモリーに保持され、閉じる・移動・再読み込みで削除されます。音声はアップロード、同期、採点されず、進捗や連続学習日数にも影響しません。", limit: "最大60秒 · 8 MB。設定は自由に作れます。",
    modelPlaying: "例を再生中…", sampleFailed: "例を再生できませんでした。読んで練習することはできます。", recorder: "スピーキング練習", start: "録音開始", stop: "録音停止", again: "もう一度録音", play: "録音を聞く", pause: "再生を停止", remove: "録音を削除", idle: "録音を選んだときだけマイクを使用します。", requesting: "マイクを起動中…", recording: "録音中…", ready: "録音を再生できます。", playing: "録音を再生中…", deleted: "録音を削除しました。",
    unsupported: "このブラウザーでは録音できません。", denied: "マイクを利用できません。権限や接続を確認して再試行してください。", interrupted: "録音が中断されました。もう一度お試しください。以前の録音は保持されています。", tooLarge: "録音が8 MBを超えたため破棄されました。短く話してください。", playback: "録音を再生できませんでした。再試行するか、録音し直してください。",
  },
};
