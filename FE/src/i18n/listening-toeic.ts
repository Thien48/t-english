import type { Locale } from "./messages";
type Copy = {
  collection: string; fables: string; toeic: string; title: string; notice: string; voice: string;
  part2: string; part3: string; part4: string; part2Hint: string; scriptHint: string; playItem: string; playScript: string;
  question: string; man: string; woman: string; narrator: string; transcriptAfter: string;
  everyday: string; everydayTitle: string; everydayNotice: string; conversation: string; talk: string;
};
export const listeningToeicCopy: Record<Locale, Copy> = {
  en: { collection: "Practice set", fables: "Fables", toeic: "TOEIC-style", title: "TOEIC-style listening · Parts 2–4", notice: "Original scripts in the style of TOEIC Listening: question–response, conversations and short talks with four options. Not official test material and not affiliated with ETS.", voice: "Read by your browser's synthesized voice, not a human recording. The voice and accent depend on your device.",
    part2: "Part 2 · Question–response", part3: "Part 3 · Conversation", part4: "Part 4 · Talk", part2Hint: "Listen to a question and three responses. The responses are not printed — choose the best one.", scriptHint: "Listen, then answer the questions. The transcript is hidden until you check your answers.",
    playItem: "Play question", playScript: "Play audio", question: "Question", man: "Man", woman: "Woman", narrator: "Speaker", transcriptAfter: "Transcript",
    everyday: "Everyday", everydayTitle: "Everyday English · A1–B2", everydayNotice: "Original conversations and short talks from daily life: eating out, travel, work and opinions. Listen once for the main idea, then again for the details.", conversation: "Conversation", talk: "Talk" },
  vi: { collection: "Bộ bài", fables: "Truyện ngụ ngôn", toeic: "Kiểu TOEIC", title: "Nghe kiểu TOEIC · Part 2–4", notice: "Kịch bản tự soạn theo dạng TOEIC Listening: hỏi–đáp, hội thoại và bài nói ngắn với 4 lựa chọn. Không phải đề thi chính thức và không liên kết với ETS.", voice: "Đọc bằng giọng máy của trình duyệt, không phải ghi âm người thật. Giọng và chất giọng tùy thiết bị.",
    part2: "Part 2 · Hỏi–đáp", part3: "Part 3 · Hội thoại", part4: "Part 4 · Bài nói", part2Hint: "Nghe một câu hỏi và ba câu trả lời. Câu trả lời không được in ra — hãy chọn câu phù hợp nhất.", scriptHint: "Nghe rồi trả lời câu hỏi. Lời thoại được ẩn cho đến khi bạn kiểm tra đáp án.",
    playItem: "Phát câu hỏi", playScript: "Phát bài nghe", question: "Câu", man: "Nam", woman: "Nữ", narrator: "Người nói", transcriptAfter: "Lời thoại",
    everyday: "Đời thường", everydayTitle: "Tiếng Anh đời thường · A1–B2", everydayNotice: "Hội thoại và bài nói ngắn tự soạn về đời sống: ăn uống, đi lại, công việc và trao đổi ý kiến. Hãy nghe một lần để nắm ý chính, rồi nghe lại để bắt chi tiết.", conversation: "Hội thoại", talk: "Bài nói" },
  es: { collection: "Conjunto", fables: "Fábulas", toeic: "Estilo TOEIC", title: "Comprensión auditiva estilo TOEIC · Partes 2–4", notice: "Guiones originales al estilo de TOEIC Listening: pregunta–respuesta, conversaciones y charlas breves con cuatro opciones. No es material oficial ni está afiliado a ETS.", voice: "Lo lee la voz sintética de tu navegador, no una grabación humana. La voz y el acento dependen del dispositivo.",
    part2: "Parte 2 · Pregunta–respuesta", part3: "Parte 3 · Conversación", part4: "Parte 4 · Charla", part2Hint: "Escucha una pregunta y tres respuestas. Las respuestas no aparecen escritas: elige la mejor.", scriptHint: "Escucha y responde. La transcripción se oculta hasta que compruebes tus respuestas.",
    playItem: "Reproducir pregunta", playScript: "Reproducir audio", question: "Pregunta", man: "Hombre", woman: "Mujer", narrator: "Locutor", transcriptAfter: "Transcripción",
    everyday: "Vida diaria", everydayTitle: "Inglés de la vida diaria · A1–B2", everydayNotice: "Conversaciones y charlas breves originales sobre la vida diaria: comer fuera, viajes, trabajo y opiniones. Escucha una vez para captar la idea principal y otra para los detalles.", conversation: "Conversación", talk: "Charla" },
  ja: { collection: "教材セット", fables: "寓話", toeic: "TOEIC形式", title: "TOEIC形式のリスニング · Part 2–4", notice: "TOEIC Listening形式のオリジナル台本（応答問題・会話・説明文、4択）。公式問題ではなく、ETSとは関係ありません。", voice: "ブラウザの合成音声で読み上げます（人の録音ではありません）。声やアクセントは端末によって異なります。",
    part2: "Part 2 · 応答問題", part3: "Part 3 · 会話", part4: "Part 4 · 説明文", part2Hint: "質問と3つの応答を聞きます。応答は表示されません。最も適切なものを選びましょう。", scriptHint: "聞いてから設問に答えましょう。スクリプトは答え合わせまで非表示です。",
    playItem: "質問を再生", playScript: "音声を再生", question: "問", man: "男性", woman: "女性", narrator: "話し手", transcriptAfter: "スクリプト",
    everyday: "日常会話", everydayTitle: "日常の英語 · A1–B2", everydayNotice: "外食、旅行、仕事、意見交換など、日常生活を題材にしたオリジナルの会話と短い話です。1回目は要点を、2回目は細かい内容を聞き取りましょう。", conversation: "会話", talk: "話" },
};
