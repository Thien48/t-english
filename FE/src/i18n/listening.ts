import type { Locale } from "./messages";

const en = {
  eyebrow: "LISTENING PRACTICE", title: "Listen for the details", description: "Practice English with short human-read fables at suggested A2 and B1 levels.",
  notice: "Sample practice: answers and results last only for this session. Leaving or reloading clears them. This practice does not update progress or study streaks.",
  voiceNote: "Synthesized English speech, not a human recording. Voice quality, accent and connection requirements depend on your browser and available voices.",
  level: "Level", all: "All", questions: "questions", start: "Start listening", back: "Back to listening lessons",
  player: "Listen to the passage", play: "Play passage", replay: "Play again", stop: "Stop playback", speed: "Playback speed", slow: "Slow", normal: "Normal",
  idle: "Ready when you are. Listen first, then answer the questions.", starting: "Preparing audio…", playing: "Playing passage…", ended: "Playback finished. You can listen again.",
  unsupported: "Speech playback is unavailable in this browser. Open the transcript to continue practicing.", failed: "Audio could not play. Try again or open the transcript.",
  transcript: "Show English transcript", translation: "Show reference translation", summary: "Show summary", transcriptHint: "Need help? Open the transcript at any time; this is practice, not a graded exam.",
  quiz: "Check your understanding", answered: "Answered", answerAll: "Answer every question before checking.", check: "Check answers", result: "Practice result",
  correct: "Correct", incorrect: "Review this answer", yourAnswer: "You chose", answer: "Correct answer", retry: "Try again", review: "Review the explanations, then try again or choose another lesson.",
};
type Copy = { [K in keyof typeof en]: string };
export const listeningCopy: Record<Locale, Copy> = {
  en,
  vi: {
    eyebrow: "LUYỆN NGHE", title: "Nghe kỹ, hiểu rõ hơn", description: "Luyện nghe truyện ngụ ngôn qua bản thu người thật, trình độ gợi ý A2 và B1.",
    notice: "Bài luyện mẫu: câu trả lời và kết quả chỉ có trong lượt này. Rời bài hoặc tải lại sẽ xóa kết quả; bài luyện không cập nhật tiến độ hay chuỗi ngày học.",
    voiceNote: "Giọng đọc tiếng Anh tổng hợp, không phải bản thu người thật. Chất lượng, giọng và yêu cầu kết nối phụ thuộc trình duyệt và giọng đọc sẵn có.",
    level: "Trình độ", all: "Tất cả", questions: "câu hỏi", start: "Bắt đầu nghe", back: "Về danh sách bài nghe",
    player: "Nghe nội dung bài", play: "Phát bài nghe", replay: "Nghe lại", stop: "Dừng phát", speed: "Tốc độ đọc", slow: "Chậm", normal: "Bình thường",
    idle: "Sẵn sàng khi bạn muốn. Hãy nghe trước rồi trả lời câu hỏi.", starting: "Đang chuẩn bị giọng đọc…", playing: "Đang phát bài nghe…", ended: "Đã nghe xong. Bạn có thể nghe lại.",
    unsupported: "Trình duyệt này không hỗ trợ giọng đọc. Mở transcript để tiếp tục luyện tập.", failed: "Không phát được bài nghe. Thử lại hoặc mở transcript.",
    transcript: "Xem transcript tiếng Anh", translation: "Xem bản dịch tham khảo", summary: "Xem tóm tắt", transcriptHint: "Cần hỗ trợ? Bạn có thể mở transcript bất cứ lúc nào; đây là luyện tập, không phải bài thi tính điểm.",
    quiz: "Kiểm tra nghe hiểu", answered: "Đã trả lời", answerAll: "Trả lời tất cả câu hỏi trước khi kiểm tra.", check: "Kiểm tra đáp án", result: "Kết quả lượt luyện",
    correct: "Đúng", incorrect: "Cần xem lại", yourAnswer: "Bạn chọn", answer: "Đáp án đúng", retry: "Luyện lại", review: "Xem giải thích rồi thử lại hoặc chọn bài nghe khác.",
  },
  es: {
    eyebrow: "PRÁCTICA AUDITIVA", title: "Escucha los detalles", description: "Practica inglés con fábulas narradas por personas, de nivel orientativo A2 y B1.",
    notice: "Práctica de muestra: las respuestas y los resultados solo duran esta sesión. Salir o recargar los borra. No se actualizan el progreso ni las rachas.",
    voiceNote: "Voz inglesa sintetizada, no una grabación humana. La calidad, el acento y la conexión necesaria dependen del navegador y de las voces disponibles.",
    level: "Nivel", all: "Todos", questions: "preguntas", start: "Empezar a escuchar", back: "Volver a las lecciones",
    player: "Escucha el texto", play: "Reproducir texto", replay: "Escuchar de nuevo", stop: "Detener reproducción", speed: "Velocidad de lectura", slow: "Lenta", normal: "Normal",
    idle: "Cuando quieras. Escucha primero y después responde las preguntas.", starting: "Preparando el audio…", playing: "Reproduciendo el texto…", ended: "Reproducción terminada. Puedes escuchar de nuevo.",
    unsupported: "Este navegador no permite reproducir la voz. Abre la transcripción para seguir practicando.", failed: "No se pudo reproducir el audio. Reintenta o abre la transcripción.",
    transcript: "Ver transcripción en inglés", translation: "Ver traducción de referencia", summary: "Ver resumen", transcriptHint: "¿Necesitas ayuda? Puedes abrir la transcripción cuando quieras; es una práctica, no un examen con nota.",
    quiz: "Comprueba tu comprensión", answered: "Respondidas", answerAll: "Responde todas las preguntas antes de comprobar.", check: "Comprobar respuestas", result: "Resultado de la práctica",
    correct: "Correcta", incorrect: "Revisa esta respuesta", yourAnswer: "Elegiste", answer: "Respuesta correcta", retry: "Reintentar", review: "Revisa las explicaciones y vuelve a intentarlo o elige otra lección.",
  },
};
