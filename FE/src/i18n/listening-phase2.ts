import type { Locale } from "./messages";

// LISTENING-010: copy for the B1–B2 listening item types (TOEIC Part 3/4 with a graphic, IELTS Sections 2–4).
type Copy = {
  ielts: string; ieltsTitle: string; ieltsNotice: string; accentLimit: string; section: string;
  label: string; match: string; multi: string; notes: string; table: string; flow: string;
  labelHint: string; matchHint: string; matchReuseHint: string; multiHint: string; completionHint: string;
  playRecording: string; chooseLetter: string; noLetter: string; planText: string; graphic: string; graphicHint: string; graphicLabel: string; textVersion: string;
  pickCount: string; pickedCount: string; graphicQuestion: string; impliedQuestion: string;
  yourPicks: string; correctLetters: string; marks: string; letterUsed: string; place: string; gap: string; answerCount: string;
};
export const listeningPhase2Copy: Record<Locale, Copy> = {
  en: {
    ielts: "IELTS-style", ieltsTitle: "IELTS-style listening · Sections 2–4 · B1–B2",
    ieltsNotice: "Original practice in the style of public IELTS tasks: labelling a plan, matching, choosing several answers and completing notes, a table or a flow-chart. Not official test material.",
    accentLimit: "Accent: every recording is read by one synthesized browser voice, so you hear a single accent. Real IELTS recordings use British, Australian, North American and other accents, so also listen to speakers from those places.",
    section: "Section", label: "Plan labelling", match: "Matching", multi: "Multiple answers", notes: "Note completion", table: "Table completion", flow: "Flow-chart completion",
    labelHint: "Play the recording once. For each place, choose the letter where it is on the plan. Each letter is used once at most.",
    matchHint: "Play the recording once. For each item, choose the letter of the best match. Each letter is used once at most.",
    matchReuseHint: "Play the recording once. For each item, choose the letter of the best match. You may use a letter more than once.",
    multiHint: "Play the recording once. Choose exactly the number of letters the question asks for. You get one mark for each correct letter.",
    completionHint: "Play the recording once, then fill every gap. Keep to the word limit and write the words you hear.",
    playRecording: "Play recording", chooseLetter: "Choose a letter", noLetter: "No letter", planText: "Text version of the plan", graphic: "Graphic", graphicHint: "Look at the graphic before you listen. Some questions need it.", graphicLabel: "Graphic for this set", textVersion: "Text version of the graphic",
    pickCount: "Choose {n} letters", pickedCount: "{done} of {n} chosen", graphicQuestion: "Needs the graphic", impliedQuestion: "Implied meaning",
    yourPicks: "Your letters", correctLetters: "Correct letters", marks: "marks", letterUsed: "Already used in another answer", place: "Item", gap: "Gap", answerCount: "answered",
  },
  vi: {
    ielts: "Kiểu IELTS", ieltsTitle: "Nghe kiểu IELTS · Section 2–4 · B1–B2",
    ieltsNotice: "Bài luyện tự soạn theo dạng bài IELTS công khai: gán nhãn sơ đồ, ghép cặp, chọn nhiều đáp án, điền ghi chú, bảng hoặc sơ đồ quy trình. Không phải đề thi chính thức.",
    accentLimit: "Giọng đọc: mọi bản ghi đều do một giọng tổng hợp của trình duyệt đọc nên bạn chỉ nghe một giọng. Bản ghi IELTS thật có giọng Anh, Úc, Bắc Mỹ và nhiều giọng khác, vì vậy hãy nghe thêm người bản ngữ ở các nơi đó.",
    section: "Section", label: "Gán nhãn sơ đồ", match: "Ghép cặp", multi: "Chọn nhiều đáp án", notes: "Điền ghi chú", table: "Điền bảng", flow: "Điền sơ đồ quy trình",
    labelHint: "Phát bản ghi một lần. Với mỗi địa điểm, chọn chữ cái đúng vị trí trên sơ đồ. Mỗi chữ cái dùng nhiều nhất một lần.",
    matchHint: "Phát bản ghi một lần. Với mỗi mục, chọn chữ cái ghép đúng nhất. Mỗi chữ cái dùng nhiều nhất một lần.",
    matchReuseHint: "Phát bản ghi một lần. Với mỗi mục, chọn chữ cái ghép đúng nhất. Một chữ cái có thể dùng nhiều lần.",
    multiHint: "Phát bản ghi một lần. Chọn đúng số chữ cái mà câu hỏi yêu cầu. Mỗi chữ cái đúng được một điểm.",
    completionHint: "Phát bản ghi một lần rồi điền mọi chỗ trống. Giữ đúng giới hạn từ và viết đúng từ bạn nghe.",
    playRecording: "Phát bản ghi", chooseLetter: "Chọn một chữ cái", noLetter: "Chưa chọn", planText: "Bản mô tả bằng chữ của sơ đồ", graphic: "Đồ họa", graphicHint: "Hãy xem đồ họa trước khi nghe. Một số câu cần đến nó.", graphicLabel: "Đồ họa của bộ đề này", textVersion: "Bản chữ của đồ họa",
    pickCount: "Chọn {n} chữ cái", pickedCount: "Đã chọn {done}/{n}", graphicQuestion: "Cần đồ họa", impliedQuestion: "Ý nghĩa ngầm",
    yourPicks: "Chữ cái bạn chọn", correctLetters: "Chữ cái đúng", marks: "điểm", letterUsed: "Đã dùng ở đáp án khác", place: "Mục", gap: "Chỗ trống", answerCount: "đã trả lời",
  },
  es: {
    ielts: "Estilo IELTS", ieltsTitle: "Comprensión auditiva estilo IELTS · Secciones 2–4 · B1–B2",
    ieltsNotice: "Práctica original al estilo de las tareas públicas de IELTS: etiquetar un plano, emparejar, elegir varias respuestas y completar notas, una tabla o un diagrama de flujo. No es material oficial.",
    accentLimit: "Acento: todas las grabaciones las lee una voz sintética del navegador, así que oyes un solo acento. Las grabaciones reales de IELTS usan acentos británicos, australianos, norteamericanos y otros; escucha también a hablantes de esos lugares.",
    section: "Sección", label: "Etiquetar un plano", match: "Emparejar", multi: "Varias respuestas", notes: "Completar notas", table: "Completar una tabla", flow: "Completar un diagrama de flujo",
    labelHint: "Reproduce la grabación una vez. Para cada lugar, elige la letra donde está en el plano. Cada letra se usa como máximo una vez.",
    matchHint: "Reproduce la grabación una vez. Para cada elemento, elige la letra que mejor encaja. Cada letra se usa como máximo una vez.",
    matchReuseHint: "Reproduce la grabación una vez. Para cada elemento, elige la letra que mejor encaja. Puedes usar una letra más de una vez.",
    multiHint: "Reproduce la grabación una vez. Elige exactamente el número de letras que pide la pregunta. Ganas un punto por cada letra correcta.",
    completionHint: "Reproduce la grabación una vez y rellena todos los huecos. Respeta el límite de palabras y escribe lo que oyes.",
    playRecording: "Reproducir grabación", chooseLetter: "Elige una letra", noLetter: "Sin letra", planText: "Versión en texto del plano", graphic: "Gráfico", graphicHint: "Mira el gráfico antes de escuchar. Algunas preguntas lo necesitan.", graphicLabel: "Gráfico de este conjunto", textVersion: "Versión en texto del gráfico",
    pickCount: "Elige {n} letras", pickedCount: "{done} de {n} elegidas", graphicQuestion: "Necesita el gráfico", impliedQuestion: "Significado implícito",
    yourPicks: "Tus letras", correctLetters: "Letras correctas", marks: "puntos", letterUsed: "Ya usada en otra respuesta", place: "Elemento", gap: "Hueco", answerCount: "respondidas",
  },
  ja: {
    ielts: "IELTS形式", ieltsTitle: "IELTS形式のリスニング · Section 2–4 · B1–B2",
    ieltsNotice: "公開されているIELTSの出題形式を参考にしたオリジナル練習です（地図・平面図のラベル付け、マッチング、複数選択、メモ・表・フローチャートの完成）。公式の試験問題ではありません。",
    accentLimit: "アクセント：すべての録音はブラウザの合成音声1種類で読み上げられるため、聞こえるアクセントは1つだけです。本物のIELTSの録音には英国・豪州・北米などのアクセントがあるので、それらの話者の音声も聞いてください。",
    section: "Section", label: "地図・平面図のラベル付け", match: "マッチング", multi: "複数選択", notes: "メモの完成", table: "表の完成", flow: "フローチャートの完成",
    labelHint: "録音を1回再生します。それぞれの場所について、平面図上の位置を表す文字を選びます。同じ文字は1回までです。",
    matchHint: "録音を1回再生します。それぞれの項目に最も合う文字を選びます。同じ文字は1回までです。",
    matchReuseHint: "録音を1回再生します。それぞれの項目に最も合う文字を選びます。同じ文字を何度使ってもかまいません。",
    multiHint: "録音を1回再生します。問題が求める数だけ文字を選びます。正しい文字1つにつき1点です。",
    completionHint: "録音を1回再生してから、すべての空欄を埋めます。語数制限を守り、聞こえた語を書きます。",
    playRecording: "録音を再生", chooseLetter: "文字を選ぶ", noLetter: "未選択", planText: "平面図の文章版", graphic: "図表", graphicHint: "聞く前に図表を見てください。図表が必要な問題があります。", graphicLabel: "このセットの図表", textVersion: "図表の文章版",
    pickCount: "{n}つ選ぶ", pickedCount: "{done}/{n} 選択済み", graphicQuestion: "図表が必要", impliedQuestion: "言外の意味",
    yourPicks: "あなたの選択", correctLetters: "正解の文字", marks: "点", letterUsed: "他の答えで使用済み", place: "項目", gap: "空欄", answerCount: "回答済み",
  },
};
