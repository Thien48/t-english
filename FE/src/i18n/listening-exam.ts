import type { Locale } from "./messages";

// LISTENING-009: copy for the A1–A2+ exam-style listening sets (dictation, Part 1 photographs, IELTS Section 1 forms).
type Copy = {
  starter: string; starterTitle: string; starterNotice: string;
  dictation: string; photo: string; form: string; part1: string;
  dictationHint: string; photoHint: string; formHint: string; part2StarterHint: string;
  playItem: string; playRecording: string; playStatements: string; sceneLabel: string; sceneShows: string;
  typeHere: string; limitLabel: string; overLimit: string; blank: string; accepted: string; evidence: string; spoken: string;
  yourAnswer: string; statement: string; fieldCount: string; speakingNow: string;
};
export const listeningExamCopy: Record<Locale, Copy> = {
  en: { starter: "Exam starter", starterTitle: "Exam-style listening · A1–A2+", starterNotice: "Original practice in the style of public exam tasks: number, spelling and time dictation, TOEIC-style photographs and question–response, short conversations and talks, and IELTS-style form completion. Not official test material and not affiliated with ETS or IELTS.",
    dictation: "Dictation · numbers, spelling, time", photo: "Photographs", form: "Form completion · IELTS Section 1", part1: "Part 1 · Photographs",
    dictationHint: "Play each sentence, then type only the number, letters or time you hear. Digits and words are both accepted (25 or twenty-five).", photoHint: "Look at the picture, then listen to four statements. Choose the one that matches the picture. The statements are not printed.", formHint: "Listen to the conversation once or more, then fill in the form. Respect the word limit for each answer.", part2StarterHint: "Listen to a question and three responses. The responses are not printed — choose the best one.",
    playItem: "Play sentence", playRecording: "Play recording", playStatements: "Play statements", sceneLabel: "Illustration for photograph", sceneShows: "The picture shows",
    typeHere: "Your answer", limitLabel: "Word limit", overLimit: "Too many words for this answer", blank: "No answer", accepted: "Accepted", evidence: "Evidence from the script", spoken: "What was said",
    yourAnswer: "Your answer", statement: "Statement", fieldCount: "answered", speakingNow: "Playing" },
  vi: { starter: "Khởi động thi", starterTitle: "Nghe kiểu thi · A1–A2+", starterNotice: "Bài luyện tự soạn theo dạng bài thi công khai: chép số, chính tả và giờ; mô tả ảnh và hỏi–đáp kiểu TOEIC; hội thoại và bài nói ngắn; điền biểu mẫu kiểu IELTS. Không phải đề thi chính thức và không liên kết với ETS hay IELTS.",
    dictation: "Chép chính tả · số, đánh vần, giờ", photo: "Mô tả ảnh", form: "Điền biểu mẫu · IELTS Section 1", part1: "Part 1 · Mô tả ảnh",
    dictationHint: "Phát từng câu rồi chỉ gõ số, chữ cái hoặc giờ bạn nghe được. Viết chữ số hay chữ đều được (25 hoặc twenty-five).", photoHint: "Nhìn ảnh, rồi nghe bốn câu mô tả. Chọn câu đúng với ảnh. Các câu không được in ra.", formHint: "Nghe hội thoại một hoặc nhiều lần rồi điền vào biểu mẫu. Tuân thủ giới hạn số từ của từng đáp án.", part2StarterHint: "Nghe một câu hỏi và ba câu trả lời. Câu trả lời không được in ra — hãy chọn câu phù hợp nhất.",
    playItem: "Phát câu", playRecording: "Phát bản ghi", playStatements: "Phát các câu mô tả", sceneLabel: "Hình minh họa cho ảnh", sceneShows: "Bức ảnh cho thấy",
    typeHere: "Đáp án của bạn", limitLabel: "Giới hạn từ", overLimit: "Đáp án dùng quá nhiều từ", blank: "Chưa trả lời", accepted: "Đáp án chấp nhận", evidence: "Bằng chứng trong lời thoại", spoken: "Nội dung đã nói",
    yourAnswer: "Bạn trả lời", statement: "Câu", fieldCount: "đã trả lời", speakingNow: "Đang phát" },
  es: { starter: "Primeros pasos", starterTitle: "Comprensión auditiva de examen · A1–A2+", starterNotice: "Práctica original al estilo de tareas públicas de examen: dictado de números, deletreo y horas, fotografías y pregunta–respuesta estilo TOEIC, conversaciones y charlas breves, y formularios estilo IELTS. No es material oficial ni está afiliado a ETS o IELTS.",
    dictation: "Dictado · números, deletreo, hora", photo: "Fotografías", form: "Formulario · IELTS Section 1", part1: "Parte 1 · Fotografías",
    dictationHint: "Reproduce cada frase y escribe solo el número, las letras o la hora que oyes. Valen cifras y palabras (25 o twenty-five).", photoHint: "Mira la imagen y escucha cuatro frases. Elige la que corresponde a la imagen. Las frases no aparecen escritas.", formHint: "Escucha la conversación una o más veces y rellena el formulario. Respeta el límite de palabras de cada respuesta.", part2StarterHint: "Escucha una pregunta y tres respuestas. Las respuestas no aparecen escritas: elige la mejor.",
    playItem: "Reproducir frase", playRecording: "Reproducir grabación", playStatements: "Reproducir frases", sceneLabel: "Ilustración de la fotografía", sceneShows: "La imagen muestra",
    typeHere: "Tu respuesta", limitLabel: "Límite de palabras", overLimit: "Demasiadas palabras para esta respuesta", blank: "Sin respuesta", accepted: "Aceptado", evidence: "Prueba en el guion", spoken: "Lo que se dijo",
    yourAnswer: "Tu respuesta", statement: "Frase", fieldCount: "respondidas", speakingNow: "Reproduciendo" },
  ja: { starter: "試験入門", starterTitle: "試験形式のリスニング · A1–A2+", starterNotice: "公開されている試験形式を参考にしたオリジナル練習です（数字・スペル・時刻のディクテーション、TOEIC形式の写真描写と応答問題、短い会話と説明文、IELTS形式のフォーム完成）。公式問題ではなく、ETS・IELTSとは関係ありません。",
    dictation: "ディクテーション · 数字・スペル・時刻", photo: "写真描写", form: "フォーム完成 · IELTS Section 1", part1: "Part 1 · 写真描写",
    dictationHint: "各文を再生して、聞こえた数字・文字・時刻だけを入力します。数字でも単語でも正解になります（25 / twenty-five）。", photoHint: "写真を見てから4つの文を聞き、写真に合うものを選びます。文は表示されません。", formHint: "会話を聞いてフォームに記入します。各解答の語数制限を守ってください。", part2StarterHint: "質問と3つの応答を聞きます。応答は表示されません。最も適切なものを選びましょう。",
    playItem: "文を再生", playRecording: "録音を再生", playStatements: "文を再生", sceneLabel: "写真のイラスト", sceneShows: "写真の内容",
    typeHere: "あなたの答え", limitLabel: "語数制限", overLimit: "語数が多すぎます", blank: "未回答", accepted: "正解", evidence: "スクリプトの根拠", spoken: "読み上げた内容",
    yourAnswer: "あなたの答え", statement: "文", fieldCount: "回答済み", speakingNow: "再生中" },
};
