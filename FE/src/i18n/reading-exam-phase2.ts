import type { Locale } from "./messages";
import type { CompletionForm, IeltsGroupType } from "@/features/reading/exam-reading";

// READING-005: copy for the B1–B2 exam-style reading sets (TOEIC Parts 5–7 incl. double/triple passages, IELTS Reading)
// and the timed mode. Task instructions inside the sets stay in English, as on the real tests.
export type ReadingPhase2Filter = "all" | "part5" | "part6" | "multi" | "ielts";
type Copy = {
  phase2: string; phase2Title: string; phase2Notice: string; typeLegend: string; filters: Record<ReadingPhase2Filter, string>;
  multi: string; multiHint: string; ielts: Record<"academic" | "general", string>; ieltsHint: string;
  /** "Text 2 · E-mail" heading above each passage of a double/triple set. */
  textLabel: (n: number, type: string) => string; textSays: (n: number) => string; passageSays: string; paragraphSays: (letter: string) => string;
  groups: Record<Exclude<IeltsGroupType, "completion"> | CompletionForm, string>;
  groupRange: (from: number, to: number) => string; gap: string; paragraph: (letter: string) => string;
  typeAnswer: string; limit: string; overLimit: string; acceptedAnswers: string; noAnswer: string;
  notGivenYn: string; headingFor: (letter: string) => string;
  practice: string; timed: (minutes: number) => string; timeLeft: string; timeUp: string; submitNow: string; unanswered: (n: number) => string;
  timedNote: (minutes: number, count: number, exam: "toeic" | "ielts") => string; warnings: Record<"half" | "quarter" | "minute", string>; timeUsed: (clock: string) => string;
};

export const readingPhase2Copy: Record<Locale, Copy> = {
  en: {
    phase2: "Exam B1–B2", phase2Title: "Exam-style reading · B1–B2", phase2Notice: "Original practice in the style of public exam tasks: TOEIC-style Part 5 at B1, Part 6 with sentence insertion and Part 7 double and triple passages, and IELTS-style Academic and General Training sets. Each set can be done untimed or timed. Not official test material and not affiliated with ETS or IELTS.",
    typeLegend: "Task type", filters: { all: "All", part5: "Part 5", part6: "Part 6", multi: "Part 7 · 2–3 texts", ielts: "IELTS" },
    multi: "Part 7 · Multiple texts", multiHint: "Read all the texts, then answer. Some questions need information from two texts. After checking, each answer names the text that proves it.",
    ielts: { academic: "IELTS Academic", general: "IELTS General Training" }, ieltsHint: "Read the passage (paragraphs are lettered), then answer each group of questions. Typed answers ignore capital letters and punctuation; keep to the word limit.",
    textLabel: (n, type) => `Text ${n} · ${type}`, textSays: n => `Text ${n} says`, passageSays: "The passage says", paragraphSays: letter => `Paragraph ${letter} says`,
    groups: { tfng: "Do the statements agree with the information in the passage? Choose True, False or Not Given.", ynng: "Do the statements agree with the views of the writer? Choose Yes, No or Not Given.", headings: "Choose the best heading for each paragraph. There are more headings than paragraphs.", information: "Which paragraph contains the following information?", features: "Match each statement with the correct option.", sentence: "Complete the sentences with words from the passage.", summary: "Complete the summary with words from the passage.", table: "Complete the table with words from the passage.", "flow-chart": "Complete the flow-chart with words from the passage.", "short-answer": "Answer the questions with words from the passage." },
    groupRange: (from, to) => from === to ? `Question ${from}` : `Questions ${from}–${to}`, gap: "Gap", paragraph: letter => `Paragraph ${letter}`,
    typeAnswer: "Your answer", limit: "Limit", overLimit: "Over the word limit, so it is marked wrong.", acceptedAnswers: "Accepted answers", noAnswer: "No answer",
    notGivenYn: "Not Given: the writer does not give a view on this, so there is no evidence to highlight.", headingFor: letter => `Heading for paragraph ${letter}`,
    practice: "Start", timed: minutes => `Timed · ${minutes} min`, timeLeft: "Time left", timeUp: "Time is up. Your answers were checked; unanswered questions count as wrong.", submitNow: "Submit answers", unanswered: n => `${n} unanswered`,
    timedNote: (minutes, count, exam) => `Timed mode: ${minutes} min for ${count} questions, the ${exam === "toeic" ? "TOEIC Reading pace (75 min for 100 questions)" : "IELTS Reading pace (60 min for 40 questions)"}. Answers are checked when the time is up.`,
    warnings: { half: "Half of the time is left.", quarter: "A quarter of the time is left.", minute: "One minute left." }, timeUsed: clock => `Time used: ${clock}`,
  },
  vi: {
    phase2: "Luyện thi B1–B2", phase2Title: "Đọc kiểu thi · B1–B2", phase2Notice: "Bài luyện tự soạn theo dạng bài thi công khai: Part 5 trình độ B1, Part 6 có chèn câu và Part 7 hai, ba văn bản kiểu TOEIC, cùng các bộ IELTS Academic và General Training. Mỗi bộ làm được ở chế độ thường hoặc bấm giờ. Không phải đề thi chính thức và không liên kết với ETS hay IELTS.",
    typeLegend: "Dạng bài", filters: { all: "Tất cả", part5: "Part 5", part6: "Part 6", multi: "Part 7 · 2–3 văn bản", ielts: "IELTS" },
    multi: "Part 7 · Nhiều văn bản", multiHint: "Đọc tất cả văn bản rồi trả lời. Một số câu cần thông tin từ hai văn bản. Sau khi kiểm tra, mỗi đáp án ghi rõ văn bản nào chứng minh.",
    ielts: { academic: "IELTS Academic", general: "IELTS General Training" }, ieltsHint: "Đọc bài (các đoạn được đánh chữ cái), rồi trả lời từng nhóm câu hỏi. Câu trả lời gõ không phân biệt chữ hoa và dấu câu; hãy giữ đúng giới hạn số từ.",
    textLabel: (n, type) => `Văn bản ${n} · ${type}`, textSays: n => `Văn bản ${n} nói`, passageSays: "Bài đọc nói", paragraphSays: letter => `Đoạn ${letter} nói`,
    groups: { tfng: "Các câu sau có khớp với thông tin trong bài không? Chọn True, False hoặc Not Given.", ynng: "Các câu sau có khớp với quan điểm của tác giả không? Chọn Yes, No hoặc Not Given.", headings: "Chọn tiêu đề phù hợp nhất cho mỗi đoạn. Số tiêu đề nhiều hơn số đoạn.", information: "Đoạn nào chứa thông tin sau?", features: "Ghép mỗi câu với lựa chọn đúng.", sentence: "Hoàn thành câu bằng từ trong bài.", summary: "Hoàn thành bản tóm tắt bằng từ trong bài.", table: "Hoàn thành bảng bằng từ trong bài.", "flow-chart": "Hoàn thành sơ đồ quy trình bằng từ trong bài.", "short-answer": "Trả lời câu hỏi bằng từ trong bài." },
    groupRange: (from, to) => from === to ? `Câu ${from}` : `Câu ${from}–${to}`, gap: "Chỗ trống", paragraph: letter => `Đoạn ${letter}`,
    typeAnswer: "Câu trả lời của bạn", limit: "Giới hạn", overLimit: "Vượt quá giới hạn số từ nên bị tính sai.", acceptedAnswers: "Đáp án được chấp nhận", noAnswer: "Chưa trả lời",
    notGivenYn: "Not Given: tác giả không nêu quan điểm về điều này, nên không có bằng chứng để tô sáng.", headingFor: letter => `Tiêu đề cho đoạn ${letter}`,
    practice: "Bắt đầu", timed: minutes => `Bấm giờ · ${minutes} phút`, timeLeft: "Thời gian còn lại", timeUp: "Hết giờ. Bài đã được chấm; câu chưa trả lời bị tính sai.", submitNow: "Nộp bài", unanswered: n => `${n} câu chưa trả lời`,
    timedNote: (minutes, count, exam) => `Chế độ bấm giờ: ${minutes} phút cho ${count} câu, theo nhịp ${exam === "toeic" ? "TOEIC Reading (75 phút cho 100 câu)" : "IELTS Reading (60 phút cho 40 câu)"}. Bài được chấm khi hết giờ.`,
    warnings: { half: "Còn một nửa thời gian.", quarter: "Còn một phần tư thời gian.", minute: "Còn một phút." }, timeUsed: clock => `Thời gian đã dùng: ${clock}`,
  },
  es: {
    phase2: "Examen B1–B2", phase2Title: "Lectura de examen · B1–B2", phase2Notice: "Práctica original al estilo de tareas públicas de examen: Parte 5 de nivel B1, Parte 6 con inserción de oraciones y Parte 7 con dos y tres textos estilo TOEIC, y series estilo IELTS Academic y General Training. Cada serie se puede hacer sin tiempo o cronometrada. No es material oficial ni está afiliado a ETS o IELTS.",
    typeLegend: "Tipo de tarea", filters: { all: "Todas", part5: "Parte 5", part6: "Parte 6", multi: "Parte 7 · 2–3 textos", ielts: "IELTS" },
    multi: "Parte 7 · Varios textos", multiHint: "Lee todos los textos y responde. Algunas preguntas necesitan información de dos textos. Al comprobar, cada respuesta indica qué texto la prueba.",
    ielts: { academic: "IELTS Academic", general: "IELTS General Training" }, ieltsHint: "Lee el pasaje (los párrafos llevan letra) y responde cada grupo de preguntas. Las respuestas escritas ignoran mayúsculas y puntuación; respeta el límite de palabras.",
    textLabel: (n, type) => `Texto ${n} · ${type}`, textSays: n => `El texto ${n} dice`, passageSays: "El texto dice", paragraphSays: letter => `El párrafo ${letter} dice`,
    groups: { tfng: "¿Coinciden las afirmaciones con la información del texto? Elige True, False o Not Given.", ynng: "¿Coinciden las afirmaciones con las opiniones del autor? Elige Yes, No o Not Given.", headings: "Elige el mejor título para cada párrafo. Hay más títulos que párrafos.", information: "¿Qué párrafo contiene la siguiente información?", features: "Relaciona cada afirmación con la opción correcta.", sentence: "Completa las frases con palabras del texto.", summary: "Completa el resumen con palabras del texto.", table: "Completa la tabla con palabras del texto.", "flow-chart": "Completa el diagrama de flujo con palabras del texto.", "short-answer": "Responde las preguntas con palabras del texto." },
    groupRange: (from, to) => from === to ? `Pregunta ${from}` : `Preguntas ${from}–${to}`, gap: "Hueco", paragraph: letter => `Párrafo ${letter}`,
    typeAnswer: "Tu respuesta", limit: "Límite", overLimit: "Supera el límite de palabras, así que cuenta como incorrecta.", acceptedAnswers: "Respuestas aceptadas", noAnswer: "Sin respuesta",
    notGivenYn: "Not Given: el autor no da su opinión sobre esto, así que no hay prueba que resaltar.", headingFor: letter => `Título del párrafo ${letter}`,
    practice: "Empezar", timed: minutes => `Cronometrado · ${minutes} min`, timeLeft: "Tiempo restante", timeUp: "Se acabó el tiempo. Tus respuestas se han comprobado; las preguntas sin responder cuentan como incorrectas.", submitNow: "Entregar respuestas", unanswered: n => `${n} sin responder`,
    timedNote: (minutes, count, exam) => `Modo cronometrado: ${minutes} min para ${count} preguntas, al ritmo de ${exam === "toeic" ? "TOEIC Reading (75 min para 100 preguntas)" : "IELTS Reading (60 min para 40 preguntas)"}. Las respuestas se comprueban al acabar el tiempo.`,
    warnings: { half: "Queda la mitad del tiempo.", quarter: "Queda una cuarta parte del tiempo.", minute: "Queda un minuto." }, timeUsed: clock => `Tiempo usado: ${clock}`,
  },
  ja: {
    phase2: "試験 B1–B2", phase2Title: "試験形式のリーディング · B1–B2", phase2Notice: "公開されている試験形式を参考にしたオリジナル練習です（TOEIC形式のB1レベルPart 5、文挿入のあるPart 6、2〜3文書のPart 7、IELTS形式のAcademicとGeneral Training）。各セットは時間制限なし・ありのどちらでも解けます。公式問題ではなく、ETS・IELTSとは関係ありません。",
    typeLegend: "問題形式", filters: { all: "すべて", part5: "Part 5", part6: "Part 6", multi: "Part 7 · 2〜3文書", ielts: "IELTS" },
    multi: "Part 7 · 複数文書", multiHint: "すべての文書を読んでから答えます。2つの文書の情報が必要な設問もあります。答え合わせ後、根拠となる文書が示されます。",
    ielts: { academic: "IELTS Academic", general: "IELTS General Training" }, ieltsHint: "本文（段落にアルファベットが付いています）を読み、各設問グループに答えます。記述式の解答は大文字・句読点を区別しません。語数制限を守ってください。",
    textLabel: (n, type) => `文書${n} · ${type}`, textSays: n => `文書${n}より`, passageSays: "本文より", paragraphSays: letter => `段落${letter}より`,
    groups: { tfng: "各文は本文の情報と一致しますか。True、False、Not Given から選びます。", ynng: "各文は筆者の考えと一致しますか。Yes、No、Not Given から選びます。", headings: "各段落に最も合う見出しを選びます。見出しは段落より多くあります。", information: "次の情報はどの段落にありますか。", features: "各文を正しい選択肢と組み合わせます。", sentence: "本文の語句で文を完成させます。", summary: "本文の語句で要約を完成させます。", table: "本文の語句で表を完成させます。", "flow-chart": "本文の語句でフローチャートを完成させます。", "short-answer": "本文の語句で質問に答えます。" },
    groupRange: (from, to) => from === to ? `問${from}` : `問${from}–${to}`, gap: "空所", paragraph: letter => `段落${letter}`,
    typeAnswer: "あなたの解答", limit: "制限", overLimit: "語数制限を超えているため不正解です。", acceptedAnswers: "正解として認める答え", noAnswer: "未回答",
    notGivenYn: "Not Given: 筆者はこれについて考えを述べていないため、ハイライトする根拠はありません。", headingFor: letter => `段落${letter}の見出し`,
    practice: "開始", timed: minutes => `時間制限 · ${minutes}分`, timeLeft: "残り時間", timeUp: "時間切れです。解答を採点しました。未回答の問題は不正解になります。", submitNow: "解答を提出", unanswered: n => `未回答 ${n}問`,
    timedNote: (minutes, count, exam) => `時間制限モード: ${count}問で${minutes}分（${exam === "toeic" ? "TOEIC Reading のペース：100問75分" : "IELTS Reading のペース：40問60分"}）。時間切れで採点します。`,
    warnings: { half: "残り時間が半分になりました。", quarter: "残り時間が4分の1になりました。", minute: "残り1分です。" }, timeUsed: clock => `使った時間: ${clock}`,
  },
};
