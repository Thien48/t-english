import type { Locale } from "./messages";
import type { GrammarPoint } from "@/features/reading/exam-reading";

// READING-004: copy for the A1–A2+ exam-style reading sets (Part 5, Part 6, Part 7, notices, True/False/Not Given).
type Copy = {
  starter: string; starterTitle: string; starterNotice: string;
  part5: string; part6: string; part7: string; notice: string; tfng: string;
  part5Hint: string; part6Hint: string; part7Hint: string; noticeHint: string; tfngHint: string;
  blank: string; testedPoint: string; points: Record<GrammarPoint, string>; pointRules: Record<GrammarPoint, string>;
  showEvidence: string; evidenceHere: string; evidenceFor: (n: number) => string; goToQuestion: (n: number) => string;
  notGiven: string; filledSentence: string; clue: string; textTypes: Record<"email" | "notice" | "advertisement" | "article" | "message", string>;
};
const jaPoints: Record<GrammarPoint, string> = { "word-form": "語形", tense: "時制", preposition: "前置詞", conjunction: "接続詞", pronoun: "代名詞", vocabulary: "文脈の語彙" };
export const readingExamCopy: Record<Locale, Copy> = {
  en: { starter: "Exam starter", starterTitle: "Exam-style reading · A1–A2+", starterNotice: "Original practice in the style of public exam tasks: TOEIC-style Part 5 sentences, Part 6 text completion and Part 7 passages, short notices and messages with true/false, and IELTS-style True / False / Not Given. Not official test material and not affiliated with ETS or IELTS.",
    part5: "Part 5 · Sentences", part6: "Part 6 · Text completion", part7: "Part 7 · Passage", notice: "Notice · True / False", tfng: "True / False / Not Given",
    part5Hint: "Choose the word or phrase that completes each sentence. After checking, each answer names the tested point.", part6Hint: "Read the text, then choose the best word or phrase for each numbered blank.", part7Hint: "Read the passage, then answer the questions. After checking, the evidence is highlighted in the passage.", noticeHint: "Read the notice or message, then decide whether each statement is true or false.", tfngHint: "Decide whether each statement is True, False or Not Given. Not Given means the passage does not say.",
    blank: "Blank", testedPoint: "Tested point", points: { "word-form": "Word form", tense: "Verb tense", preposition: "Preposition", conjunction: "Conjunction", pronoun: "Pronoun", vocabulary: "Vocabulary in context" },
    pointRules: { "word-form": "Choose the form (noun, verb, adjective or adverb) that fits the position in the sentence.", tense: "Choose the verb form that matches the time clue.", preposition: "Choose the preposition that goes with the noun, verb or adjective.", conjunction: "Choose the word that links the ideas correctly (reason, result, contrast, condition or time).", pronoun: "Choose the pronoun with the right role: subject, object, possessive or reflexive.", vocabulary: "Choose the word that fits the meaning in context." },
    showEvidence: "Show the evidence in the passage", evidenceHere: "Evidence", evidenceFor: n => `Evidence for question ${n}`, goToQuestion: n => `Go to the review of question ${n}`,
    notGiven: "Not Given: the passage does not say this, so there is no evidence to highlight.", filledSentence: "Completed sentence", clue: "Clue",
    textTypes: { email: "E-mail", notice: "Notice", advertisement: "Advertisement", article: "Article", message: "Message" } },
  vi: { starter: "Khởi động thi", starterTitle: "Đọc kiểu thi · A1–A2+", starterNotice: "Bài luyện tự soạn theo dạng bài thi công khai: câu Part 5, điền chỗ trống Part 6 và bài đọc Part 7 kiểu TOEIC, thông báo và tin nhắn ngắn đúng/sai, và True / False / Not Given kiểu IELTS. Không phải đề thi chính thức và không liên kết với ETS hay IELTS.",
    part5: "Part 5 · Câu", part6: "Part 6 · Điền văn bản", part7: "Part 7 · Bài đọc", notice: "Thông báo · Đúng / Sai", tfng: "True / False / Not Given",
    part5Hint: "Chọn từ hoặc cụm từ hoàn thành câu. Sau khi kiểm tra, mỗi đáp án nêu rõ điểm kiến thức được kiểm tra.", part6Hint: "Đọc văn bản rồi chọn từ hoặc cụm từ phù hợp nhất cho từng chỗ trống có số.", part7Hint: "Đọc bài rồi trả lời câu hỏi. Sau khi kiểm tra, bằng chứng được tô sáng trong bài đọc.", noticeHint: "Đọc thông báo hoặc tin nhắn rồi quyết định từng câu là đúng hay sai.", tfngHint: "Quyết định mỗi câu là True, False hay Not Given. Not Given nghĩa là bài đọc không nói đến.",
    blank: "Chỗ trống", testedPoint: "Điểm kiến thức", points: { "word-form": "Dạng từ", tense: "Thì của động từ", preposition: "Giới từ", conjunction: "Liên từ", pronoun: "Đại từ", vocabulary: "Từ vựng theo ngữ cảnh" },
    pointRules: { "word-form": "Chọn dạng từ (danh từ, động từ, tính từ hay trạng từ) phù hợp với vị trí trong câu.", tense: "Chọn dạng động từ khớp với dấu hiệu thời gian.", preposition: "Chọn giới từ đi với danh từ, động từ hoặc tính từ đó.", conjunction: "Chọn từ nối các ý đúng (lý do, kết quả, tương phản, điều kiện hoặc thời gian).", pronoun: "Chọn đại từ đúng vai trò: chủ ngữ, tân ngữ, sở hữu hay phản thân.", vocabulary: "Chọn từ phù hợp nghĩa trong ngữ cảnh." },
    showEvidence: "Xem bằng chứng trong bài đọc", evidenceHere: "Bằng chứng", evidenceFor: n => `Bằng chứng cho câu ${n}`, goToQuestion: n => `Đến phần xem lại câu ${n}`,
    notGiven: "Not Given: bài đọc không nói điều này, nên không có bằng chứng để tô sáng.", filledSentence: "Câu hoàn chỉnh", clue: "Gợi ý",
    textTypes: { email: "Email", notice: "Thông báo", advertisement: "Quảng cáo", article: "Bài báo", message: "Tin nhắn" } },
  es: { starter: "Primeros pasos", starterTitle: "Lectura de examen · A1–A2+", starterNotice: "Práctica original al estilo de tareas públicas de examen: frases de la Parte 5, textos con huecos de la Parte 6 y pasajes de la Parte 7 estilo TOEIC, avisos y mensajes breves de verdadero/falso, y True / False / Not Given estilo IELTS. No es material oficial ni está afiliado a ETS o IELTS.",
    part5: "Parte 5 · Frases", part6: "Parte 6 · Texto con huecos", part7: "Parte 7 · Pasaje", notice: "Aviso · Verdadero / Falso", tfng: "True / False / Not Given",
    part5Hint: "Elige la palabra o expresión que completa cada frase. Al comprobar, cada respuesta indica el punto evaluado.", part6Hint: "Lee el texto y elige la mejor palabra o expresión para cada hueco numerado.", part7Hint: "Lee el pasaje y responde. Al comprobar, la prueba queda resaltada en el pasaje.", noticeHint: "Lee el aviso o mensaje y decide si cada afirmación es verdadera o falsa.", tfngHint: "Decide si cada afirmación es True, False o Not Given. Not Given significa que el texto no lo dice.",
    blank: "Hueco", testedPoint: "Punto evaluado", points: { "word-form": "Forma de la palabra", tense: "Tiempo verbal", preposition: "Preposición", conjunction: "Conjunción", pronoun: "Pronombre", vocabulary: "Vocabulario en contexto" },
    pointRules: { "word-form": "Elige la forma (sustantivo, verbo, adjetivo o adverbio) que encaja en esa posición.", tense: "Elige la forma verbal que coincide con la pista de tiempo.", preposition: "Elige la preposición que acompaña al sustantivo, verbo o adjetivo.", conjunction: "Elige la palabra que une bien las ideas (causa, resultado, contraste, condición o tiempo).", pronoun: "Elige el pronombre con la función correcta: sujeto, objeto, posesivo o reflexivo.", vocabulary: "Elige la palabra que encaja por el significado en el contexto." },
    showEvidence: "Ver la prueba en el pasaje", evidenceHere: "Prueba", evidenceFor: n => `Prueba de la pregunta ${n}`, goToQuestion: n => `Ir a la revisión de la pregunta ${n}`,
    notGiven: "Not Given: el texto no dice esto, así que no hay prueba que resaltar.", filledSentence: "Frase completa", clue: "Pista",
    textTypes: { email: "Correo", notice: "Aviso", advertisement: "Anuncio", article: "Artículo", message: "Mensaje" } },
  ja: { starter: "試験入門", starterTitle: "試験形式のリーディング · A1–A2+", starterNotice: "公開されている試験形式を参考にしたオリジナル練習です（TOEIC形式のPart 5・Part 6・Part 7、短いお知らせとメッセージの正誤問題、IELTS形式のTrue / False / Not Given）。公式問題ではなく、ETS・IELTSとは関係ありません。",
    part5: "Part 5 · 短文穴埋め", part6: "Part 6 · 長文穴埋め", part7: "Part 7 · 読解", notice: "お知らせ · 正誤", tfng: "True / False / Not Given",
    part5Hint: "文を完成させる語句を選びます。答え合わせ後、各問題の出題ポイントが表示されます。", part6Hint: "文章を読み、番号付きの空所に最も合う語句を選びます。", part7Hint: "文章を読んで設問に答えます。答え合わせ後、根拠が本文でハイライトされます。", noticeHint: "お知らせやメッセージを読み、各文が正しいか誤りかを判断します。", tfngHint: "各文が True・False・Not Given のどれかを判断します。Not Given は本文に書かれていないという意味です。",
    blank: "空所", testedPoint: "出題ポイント", points: jaPoints,
    pointRules: { "word-form": "文中の位置に合う語形（名詞・動詞・形容詞・副詞）を選びます。", tense: "時を表す手がかりに合う動詞の形を選びます。", preposition: "名詞・動詞・形容詞と結びつく前置詞を選びます。", conjunction: "理由・結果・対比・条件・時を正しくつなぐ語を選びます。", pronoun: "主語・目的語・所有・再帰のうち正しい役割の代名詞を選びます。", vocabulary: "文脈の意味に合う語を選びます。" },
    showEvidence: "本文で根拠を見る", evidenceHere: "根拠", evidenceFor: n => `問${n}の根拠`, goToQuestion: n => `問${n}の解説へ移動`,
    notGiven: "Not Given: 本文に書かれていないため、ハイライトする根拠はありません。", filledSentence: "完成した文", clue: "手がかり",
    textTypes: { email: "メール", notice: "お知らせ", advertisement: "広告", article: "記事", message: "メッセージ" } },
};
