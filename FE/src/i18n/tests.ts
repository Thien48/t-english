import type { PartId, Readiness } from "@/features/tests/test-logic";
import type { Locale } from "./messages";

type Copy = {
  eyebrow: string; title: string; description: string; loading: string; loadFailed: string;
  tabs: { checkpoints: string; mock: string; full: string; log: string }; tabsLabel: string;
  full: {
    intro: string; variant: string; variants: Record<"academic" | "general_training", string>; timing: (listening: number, reading: number) => string;
    composition: string; audioNote: string; shortReading: string; noBand: string; start: string; eyebrow: (variant: string) => string;
    /** COURSE-004-AC2: the full TOEIC Listening & Reading test. */
    exam: string; toeic: { intro: string; timing: (listening: number, reading: number) => string; composition: string; noScore: string; eyebrow: string; photo: (n: number) => string };
  };
  checkpoints: { intro: string; unit: (unit: number) => string; covers: (from: number, to: number) => string; composition: (grammar: number, vocabulary: number) => string; untimed: string; start: string };
  mock: {
    intro: string; format: string; formats: Record<"toeic" | "ielts", string>; mode: string; modes: Record<"practice" | "exam", string>; modeHelp: Record<"practice" | "exam", string>;
    section: string; sections: Record<"both" | "listening" | "reading", string>; minutes: (n: number) => string; start: string; shortForm: string;
    thresholds: (approaching: number, ready: number) => string; noPrediction: string;
  };
  selfAssess: { title: string; intro: string; speaking: string; writing: string; levels: [string, string, string] };
  parts: Record<PartId, string>;
  run: {
    question: (index: number, total: number) => string; section: (index: number, total: number, name: string) => string; previous: string; next: string; finish: string; quit: string;
    play: string; stop: string; audioFailed: string; audioUnsupported: string; transcript: string; showTranscript: string; hideTranscript: string; passage: string;
    options: string; answer: string; wordLimit: (words: number, number: boolean) => string; empty: string; timer: string; paused: string; pause: string; resume: string;
    timeUpPractice: string; timeUpExam: string; warnings: { half: string; quarter: string; minute: string };
    unanswered: (n: number) => string; confirmTitle: string; confirmSubmit: string; keepWorking: string; nextSection: (name: string) => string;
  };
  result: {
    title: string; score: (correct: number, total: number) => string; byPart: string; partScore: (correct: number, total: number) => string; readinessTitle: string;
    readiness: Record<Readiness, string>; readinessNote: string; suggestionTitle: string; suggestionContinue: string; suggestionReview: string; suggestionNote: string;
    unit: (unit: number, wrong: number) => string; reviewTitle: string; allCorrect: string; your: string; correct: string; blank: string; explanation: string; evidence: string;
    addToLog: string; inLog: string; addAll: string; allLogged: string; again: string; back: string;
    links: Record<"grammar" | "unit-words" | "listening" | "reading", string>; skills: Record<"grammar" | "vocabulary" | "listening" | "reading", string>;
  };
  log: { title: string; intro: string; empty: string; groupBy: string; byType: string; byPoint: string; count: (n: number) => string; clear: string; remove: string; sessionOnly: string };
  attribution: string;
};

const en: Copy = {
  eyebrow: "Practice tests", title: "Checkpoints and mock tests",
  description: "A checkpoint after every four units, timed Listening and Reading sections in TOEIC or IELTS format, and a log of the questions you missed.",
  loading: "Preparing your test…", loadFailed: "The test could not be prepared. Go back and try again.",
  tabs: { checkpoints: "Checkpoints", mock: "Mock test", full: "Full IELTS test", log: "Error log" }, tabsLabel: "Test type",
  full: {
    intro: "A full-length IELTS-format practice test for the 6.5 target: Listening has 40 questions in 4 parts, Reading has 40 questions in 3 sections. The Listening test is the same for both variants.",
    variant: "Variant", variants: { academic: "Academic", general_training: "General Training" },
    timing: (listening, reading) => `Listening: ${listening} minutes (about 30 minutes of audio plus 2 minutes to check). Reading: ${reading} minutes, as in the official test.`,
    composition: "Results show correct answers for each part and a readiness label.",
    audioNote: "The audio is read by your browser's voice. In the real test you hear each part once; to practise that, play each part only once.",
    shortReading: "The Reading passages are shorter than in the real test (about 300–450 words per section instead of about 700–900), so 60 minutes gives you more time than the real exam does.",
    noBand: "No IELTS band is shown: these forms are original practice material, and no official raw-score table applies to them.",
    start: "Start full test", eyebrow: variant => `Full IELTS test · ${variant}`,
    exam: "Exam", toeic: { intro: "A full-length TOEIC-format Listening & Reading practice test: 200 questions in seven parts (Listening Parts 1–4: 6, 25, 39 and 30; Reading Parts 5–7: 30, 16 and 54).", timing: (listening, reading) => `Listening: about ${listening} minutes. Reading: ${reading} minutes, as in the official test.`, composition: "Results show correct answers for each part and a readiness label.", noScore: "No TOEIC score is shown: this is an original practice form, and no official conversion table applies to it.", eyebrow: "Full TOEIC test", photo: n => `Picture for question ${n}` },
  },
  checkpoints: {
    intro: "Twenty mixed questions from the four units before each checkpoint. The result is a suggestion about what to do next, not a grade.",
    unit: unit => `Checkpoint after unit ${unit}`, covers: (from, to) => `Units ${from}–${to}`,
    composition: (grammar, vocabulary) => `${grammar} grammar and ${vocabulary} vocabulary questions`, untimed: "No timer", start: "Start checkpoint",
  },
  mock: {
    intro: "A short Phase 1 form for the TOEIC 450 or IELTS 4.0–4.5 targets. Speaking and Writing are self-assessed below.",
    format: "Test format", formats: { toeic: "TOEIC format", ielts: "IELTS format" }, mode: "Mode", modes: { practice: "Practice", exam: "Exam" },
    modeHelp: { practice: "You can pause the timer. Finishing asks you to confirm, and time running out does not end the test.", exam: "The timer cannot be paused. Finishing, or the time running out, submits your answers without asking." },
    section: "Sections", sections: { both: "Listening, then Reading", listening: "Listening only", reading: "Reading only" }, minutes: n => `${n} minutes`, start: "Start test",
    shortForm: "Short form: about a quarter of the length of the real test, so the minutes are shorter than the official ones.",
    thresholds: (approaching, ready) => `Readiness label: “Not yet” below ${approaching}% correct, “Approaching” from ${approaching}%, “Ready” from ${ready}%. These thresholds are editorial study guidance, not a score prediction.`,
    noPrediction: "Results show correct answers and a readiness label only. There is no predicted TOEIC score or IELTS band and no conversion between the two exams.",
  },
  selfAssess: {
    title: "Speaking and Writing self-assessment", intro: "These skills are not scored here. Rate yourself honestly; the label is for your own planning.",
    speaking: "Speaking: I can answer a simple question with two or three connected sentences.", writing: "Writing: I can write a short message or paragraph with few mistakes.",
    levels: ["Not yet", "Sometimes", "Usually"],
  },
  parts: { grammar: "Grammar", vocabulary: "Vocabulary", "toeic-l1": "TOEIC Part 1", "toeic-l2": "TOEIC Part 2", "toeic-l3": "TOEIC Part 3", "toeic-l4": "TOEIC Part 4", "toeic-r5": "TOEIC Part 5", "toeic-r6": "TOEIC Part 6", "toeic-r7": "TOEIC Part 7", "ielts-l1": "IELTS Section 1", "ielts-r": "IELTS True/False/Not Given", "ielts-s1": "Listening Part 1", "ielts-s2": "Listening Part 2", "ielts-s3": "Listening Part 3", "ielts-s4": "Listening Part 4", "ielts-p1": "Reading Section 1", "ielts-p2": "Reading Section 2", "ielts-p3": "Reading Section 3" },
  run: {
    question: (index, total) => `Question ${index} of ${total}`, section: (index, total, name) => `Section ${index} of ${total}: ${name}`, previous: "Previous", next: "Next", finish: "Finish", quit: "Leave the test",
    play: "Play audio", stop: "Stop audio", audioFailed: "The audio could not be played. Read the transcript instead.", audioUnsupported: "This browser cannot read the audio aloud. Read the transcript instead.",
    transcript: "Transcript", showTranscript: "Show transcript", hideTranscript: "Hide transcript", passage: "Passage", options: "Choose one answer", answer: "Your answer",
    wordLimit: (words, number) => `Write ${words === 0 ? "a number" : `no more than ${words} word${words === 1 ? "" : "s"}${number ? " and/or a number" : ""}`}.`, empty: "Not answered", timer: "Time left",
    paused: "Timer paused", pause: "Pause timer", resume: "Resume timer",
    timeUpPractice: "Time is up. You can keep working without a timer or finish the test.", timeUpExam: "Time is up. Your answers were submitted.",
    warnings: { half: "Half of the time has passed.", quarter: "A quarter of the time is left.", minute: "One minute left." },
    unanswered: n => n === 0 ? "You answered every question." : `${n} question${n === 1 ? " is" : "s are"} not answered.`, confirmTitle: "Finish this test?", confirmSubmit: "Yes, finish", keepWorking: "Keep working",
    nextSection: name => `Continue to ${name}`,
  },
  result: {
    title: "Results", score: (correct, total) => `${correct} of ${total} correct`, byPart: "Correct answers by part", partScore: (correct, total) => `${correct} / ${total}`,
    readinessTitle: "Readiness label", readiness: { "not-yet": "Not yet", approaching: "Approaching", ready: "Ready" }, readinessNote: "Editorial study guidance for this short form, not a predicted score or band.",
    suggestionTitle: "Suggestion", suggestionContinue: "You can continue with the next units.", suggestionReview: "Consider reviewing these units first:",
    suggestionNote: "This is a suggestion based on this one test, not a grade.", unit: (unit, wrong) => `Unit ${unit} (${wrong} missed)`,
    reviewTitle: "Questions to review", allCorrect: "Every question was correct.", your: "Your answer", correct: "Correct answer", blank: "(no answer)", explanation: "Why", evidence: "Evidence",
    addToLog: "Add to error log", inLog: "In the error log", addAll: "Add all missed to the error log", allLogged: "All missed questions are in the error log.", again: "Try another test", back: "Back to tests",
    links: { grammar: "Review this grammar point", "unit-words": "Review the unit words", listening: "Practise listening", reading: "Practise reading" },
    skills: { grammar: "Grammar", vocabulary: "Vocabulary", listening: "Listening", reading: "Reading" },
  },
  log: {
    title: "Error log", intro: "Questions you added from your results, kept for this session only.", empty: "Nothing here yet. After a test, add the questions you missed.",
    groupBy: "Group by", byType: "Item type", byPoint: "Grammar point", count: n => `${n} question${n === 1 ? "" : "s"}`, clear: "Clear the log", remove: "Remove", sessionOnly: "The log is not saved: it is cleared when you leave this page or reload.",
  },
  attribution: "Questions are original practice material in the style of public task formats. They are not official TOEIC or IELTS material.",
};

const vi: Copy = {
  eyebrow: "Bài kiểm tra", title: "Checkpoint và thi thử",
  description: "Checkpoint sau mỗi bốn unit, phần Nghe và Đọc có bấm giờ theo dạng TOEIC hoặc IELTS, và sổ lỗi cho các câu bạn làm sai.",
  loading: "Đang chuẩn bị bài…", loadFailed: "Không chuẩn bị được bài. Hãy quay lại và thử lại.",
  tabs: { checkpoints: "Checkpoint", mock: "Thi thử", full: "Đề IELTS đầy đủ", log: "Sổ lỗi" }, tabsLabel: "Loại bài",
  full: {
    intro: "Đề luyện IELTS dài đủ cho mục tiêu 6.5: Listening 40 câu trong 4 phần, Reading 40 câu trong 3 phần. Bài Listening giống nhau cho cả hai biến thể.",
    variant: "Biến thể", variants: { academic: "Academic", general_training: "General Training" },
    timing: (listening, reading) => `Listening: ${listening} phút (khoảng 30 phút nghe và 2 phút soát lại). Reading: ${reading} phút, như đề chính thức.`,
    composition: "Kết quả gồm số câu đúng từng phần và một nhãn sẵn sàng.",
    audioNote: "Phần nghe do giọng đọc của trình duyệt phát. Trong đề thật bạn chỉ nghe mỗi phần một lần; để luyện như vậy, chỉ phát mỗi phần một lần.",
    shortReading: "Bài đọc ở đây là bản rút gọn, ngắn hơn đề thật (khoảng 300–450 từ mỗi phần thay vì khoảng 700–900), nên 60 phút sẽ dư thời gian hơn so với khi thi thật.",
    noBand: "Không hiển thị band IELTS: đây là đề luyện tự soạn và không có bảng quy đổi điểm chính thức nào áp dụng cho chúng.",
    start: "Làm đề đầy đủ", eyebrow: variant => `Đề IELTS đầy đủ · ${variant}`,
    exam: "Bài thi", toeic: { intro: "Đề luyện TOEIC Nghe & Đọc dài đủ: 200 câu trong 7 Part (Nghe Part 1–4: 6, 25, 39 và 30 câu; Đọc Part 5–7: 30, 16 và 54 câu).", timing: (listening, reading) => `Nghe: khoảng ${listening} phút. Đọc: ${reading} phút, như đề chính thức.`, composition: "Kết quả gồm số câu đúng từng Part và một nhãn sẵn sàng.", noScore: "Không hiển thị điểm TOEIC: đây là đề luyện tự soạn và không có bảng quy đổi chính thức nào áp dụng cho nó.", eyebrow: "Đề TOEIC đầy đủ", photo: n => `Tranh cho câu ${n}` },
  },
  checkpoints: {
    intro: "Hai mươi câu trộn từ bốn unit trước mỗi checkpoint. Kết quả là gợi ý nên làm gì tiếp, không phải điểm số.",
    unit: unit => `Checkpoint sau unit ${unit}`, covers: (from, to) => `Unit ${from}–${to}`,
    composition: (grammar, vocabulary) => `${grammar} câu ngữ pháp và ${vocabulary} câu từ vựng`, untimed: "Không bấm giờ", start: "Làm checkpoint",
  },
  mock: {
    intro: "Bài ngắn của Giai đoạn 1 cho mục tiêu TOEIC 450 hoặc IELTS 4.0–4.5. Nói và Viết bạn tự đánh giá ở dưới.",
    format: "Dạng đề", formats: { toeic: "Dạng TOEIC", ielts: "Dạng IELTS" }, mode: "Chế độ", modes: { practice: "Luyện tập", exam: "Thi" },
    modeHelp: { practice: "Bạn có thể tạm dừng đồng hồ. Khi nộp bài sẽ có bước xác nhận, và hết giờ thì bài không tự kết thúc.", exam: "Không thể tạm dừng đồng hồ. Khi bạn bấm nộp hoặc hết giờ, bài được nộp ngay, không hỏi lại." },
    section: "Phần thi", sections: { both: "Nghe rồi Đọc", listening: "Chỉ phần Nghe", reading: "Chỉ phần Đọc" }, minutes: n => `${n} phút`, start: "Bắt đầu",
    shortForm: "Bài rút gọn, dài khoảng một phần tư đề thật nên số phút ngắn hơn đề chính thức.",
    thresholds: (approaching, ready) => `Nhãn sẵn sàng: “Chưa” khi đúng dưới ${approaching}%, “Gần đạt” từ ${approaching}%, “Sẵn sàng” từ ${ready}%. Các ngưỡng này là gợi ý học tập của biên tập viên, không phải dự đoán điểm.`,
    noPrediction: "Kết quả chỉ gồm số câu đúng và một nhãn sẵn sàng. Không có điểm TOEIC hay band IELTS dự đoán và không quy đổi giữa hai kỳ thi.",
  },
  selfAssess: {
    title: "Tự đánh giá Nói và Viết", intro: "Hai kỹ năng này không chấm điểm ở đây. Hãy tự đánh giá trung thực; nhãn chỉ để bạn lập kế hoạch học.",
    speaking: "Nói: tôi trả lời được một câu hỏi đơn giản bằng hai hoặc ba câu liên kết.", writing: "Viết: tôi viết được tin nhắn hoặc đoạn văn ngắn ít lỗi.",
    levels: ["Chưa được", "Thỉnh thoảng", "Thường xuyên"],
  },
  parts: { grammar: "Ngữ pháp", vocabulary: "Từ vựng", "toeic-l1": "TOEIC Part 1", "toeic-l2": "TOEIC Part 2", "toeic-l3": "TOEIC Part 3", "toeic-l4": "TOEIC Part 4", "toeic-r5": "TOEIC Part 5", "toeic-r6": "TOEIC Part 6", "toeic-r7": "TOEIC Part 7", "ielts-l1": "IELTS Section 1", "ielts-r": "IELTS True/False/Not Given", "ielts-s1": "Listening Part 1", "ielts-s2": "Listening Part 2", "ielts-s3": "Listening Part 3", "ielts-s4": "Listening Part 4", "ielts-p1": "Reading Section 1", "ielts-p2": "Reading Section 2", "ielts-p3": "Reading Section 3" },
  run: {
    question: (index, total) => `Câu ${index}/${total}`, section: (index, total, name) => `Phần ${index}/${total}: ${name}`, previous: "Trước", next: "Tiếp", finish: "Nộp bài", quit: "Rời bài kiểm tra",
    play: "Phát âm thanh", stop: "Dừng âm thanh", audioFailed: "Không phát được âm thanh. Hãy đọc bản ghi chữ.", audioUnsupported: "Trình duyệt này không đọc to được. Hãy đọc bản ghi chữ.",
    transcript: "Bản ghi chữ", showTranscript: "Hiện bản ghi chữ", hideTranscript: "Ẩn bản ghi chữ", passage: "Đoạn văn", options: "Chọn một đáp án", answer: "Câu trả lời của bạn",
    wordLimit: (words, number) => `Viết ${words === 0 ? "một con số" : `không quá ${words} từ${number ? " và/hoặc một con số" : ""}`}.`, empty: "Chưa trả lời", timer: "Thời gian còn lại",
    paused: "Đồng hồ đang tạm dừng", pause: "Tạm dừng đồng hồ", resume: "Tiếp tục đồng hồ",
    timeUpPractice: "Hết giờ. Bạn có thể làm tiếp không bấm giờ hoặc nộp bài.", timeUpExam: "Hết giờ. Bài của bạn đã được nộp.",
    warnings: { half: "Đã qua một nửa thời gian.", quarter: "Còn một phần tư thời gian.", minute: "Còn một phút." },
    unanswered: n => n === 0 ? "Bạn đã trả lời mọi câu." : `Còn ${n} câu chưa trả lời.`, confirmTitle: "Nộp bài này?", confirmSubmit: "Có, nộp bài", keepWorking: "Làm tiếp",
    nextSection: name => `Sang phần ${name}`,
  },
  result: {
    title: "Kết quả", score: (correct, total) => `Đúng ${correct}/${total} câu`, byPart: "Số câu đúng theo phần", partScore: (correct, total) => `${correct} / ${total}`,
    readinessTitle: "Nhãn sẵn sàng", readiness: { "not-yet": "Chưa", approaching: "Gần đạt", ready: "Sẵn sàng" }, readinessNote: "Gợi ý học tập của biên tập viên cho bài rút gọn này, không phải điểm hay band dự đoán.",
    suggestionTitle: "Gợi ý", suggestionContinue: "Bạn có thể học tiếp các unit sau.", suggestionReview: "Nên ôn lại các unit sau trước:",
    suggestionNote: "Đây chỉ là gợi ý dựa trên một bài kiểm tra, không phải điểm số.", unit: (unit, wrong) => `Unit ${unit} (sai ${wrong} câu)`,
    reviewTitle: "Các câu cần xem lại", allCorrect: "Bạn đúng tất cả các câu.", your: "Câu trả lời của bạn", correct: "Đáp án đúng", blank: "(chưa trả lời)", explanation: "Giải thích", evidence: "Căn cứ",
    addToLog: "Thêm vào sổ lỗi", inLog: "Đã có trong sổ lỗi", addAll: "Thêm tất cả câu sai vào sổ lỗi", allLogged: "Mọi câu sai đã có trong sổ lỗi.", again: "Làm bài khác", back: "Về trang bài kiểm tra",
    links: { grammar: "Ôn điểm ngữ pháp này", "unit-words": "Ôn từ vựng của unit", listening: "Luyện nghe", reading: "Luyện đọc" },
    skills: { grammar: "Ngữ pháp", vocabulary: "Từ vựng", listening: "Nghe", reading: "Đọc" },
  },
  log: {
    title: "Sổ lỗi", intro: "Các câu bạn thêm từ kết quả, chỉ lưu trong phiên này.", empty: "Chưa có gì. Sau khi làm bài, hãy thêm các câu bạn làm sai.",
    groupBy: "Nhóm theo", byType: "Dạng bài", byPoint: "Điểm ngữ pháp", count: n => `${n} câu`, clear: "Xóa sổ lỗi", remove: "Bỏ", sessionOnly: "Sổ lỗi không được lưu: sẽ mất khi bạn rời trang hoặc tải lại.",
  },
  attribution: "Câu hỏi là tài liệu luyện tập gốc theo định dạng đề công khai, không phải đề TOEIC hay IELTS chính thức.",
};

const es: Copy = {
  eyebrow: "Pruebas", title: "Puntos de control y simulacros",
  description: "Un punto de control cada cuatro unidades, secciones cronometradas de Listening y Reading en formato TOEIC o IELTS y un registro de las preguntas falladas.",
  loading: "Preparando la prueba…", loadFailed: "No se pudo preparar la prueba. Vuelve e inténtalo de nuevo.",
  tabs: { checkpoints: "Puntos de control", mock: "Simulacro", full: "IELTS completo", log: "Registro de errores" }, tabsLabel: "Tipo de prueba",
  full: {
    intro: "Un examen de práctica IELTS de longitud completa para el objetivo 6.5: Listening tiene 40 preguntas en 4 partes y Reading 40 preguntas en 3 secciones. El Listening es el mismo en ambas modalidades.",
    variant: "Modalidad", variants: { academic: "Academic", general_training: "General Training" },
    timing: (listening, reading) => `Listening: ${listening} minutos (unos 30 minutos de audio y 2 minutos para revisar). Reading: ${reading} minutos, como en el examen oficial.`,
    composition: "Los resultados muestran los aciertos de cada parte y una etiqueta de preparación.",
    audioNote: "El audio lo lee la voz de tu navegador. En el examen real oyes cada parte una sola vez; para practicarlo, reproduce cada parte solo una vez.",
    shortReading: "Los textos de Reading son más cortos que en el examen real (unas 300–450 palabras por sección en lugar de unas 700–900), así que 60 minutos te dan más tiempo que el examen real.",
    noBand: "No se muestra banda IELTS: estos exámenes son material de práctica original y no se les aplica ninguna tabla oficial de puntuación.",
    start: "Empezar examen completo", eyebrow: variant => `IELTS completo · ${variant}`,
    exam: "Examen", toeic: { intro: "Un examen de práctica TOEIC Listening & Reading de longitud completa: 200 preguntas en siete partes (Listening, partes 1–4: 6, 25, 39 y 30; Reading, partes 5–7: 30, 16 y 54).", timing: (listening, reading) => `Listening: unos ${listening} minutos. Reading: ${reading} minutos, como en el examen oficial.`, composition: "Los resultados muestran los aciertos de cada parte y una etiqueta de preparación.", noScore: "No se muestra puntuación TOEIC: es un examen de práctica original y no se le aplica ninguna tabla oficial de conversión.", eyebrow: "TOEIC completo", photo: n => `Imagen de la pregunta ${n}` },
  },
  checkpoints: {
    intro: "Veinte preguntas mixtas de las cuatro unidades anteriores. El resultado es una sugerencia sobre qué hacer después, no una nota.",
    unit: unit => `Punto de control tras la unidad ${unit}`, covers: (from, to) => `Unidades ${from}–${to}`,
    composition: (grammar, vocabulary) => `${grammar} preguntas de gramática y ${vocabulary} de vocabulario`, untimed: "Sin cronómetro", start: "Empezar",
  },
  mock: {
    intro: "Una forma corta de la Fase 1 para los objetivos TOEIC 450 o IELTS 4.0–4.5. Speaking y Writing se autoevalúan abajo.",
    format: "Formato", formats: { toeic: "Formato TOEIC", ielts: "Formato IELTS" }, mode: "Modo", modes: { practice: "Práctica", exam: "Examen" },
    modeHelp: { practice: "Puedes pausar el cronómetro. Al terminar se pide confirmación y, si se acaba el tiempo, la prueba no termina sola.", exam: "El cronómetro no se puede pausar. Al terminar, o al acabarse el tiempo, las respuestas se envían sin preguntar." },
    section: "Secciones", sections: { both: "Listening y luego Reading", listening: "Solo Listening", reading: "Solo Reading" }, minutes: n => `${n} minutos`, start: "Empezar la prueba",
    shortForm: "Forma corta: alrededor de una cuarta parte del examen real, por eso los minutos son menos que los oficiales.",
    thresholds: (approaching, ready) => `Etiqueta de preparación: “Aún no” por debajo del ${approaching}% de aciertos, “Casi” desde el ${approaching}%, “Listo” desde el ${ready}%. Son umbrales editoriales de orientación, no una predicción de puntuación.`,
    noPrediction: "Los resultados muestran solo aciertos y una etiqueta de preparación. No hay puntuación TOEIC ni banda IELTS previstas ni conversión entre ambos exámenes.",
  },
  selfAssess: {
    title: "Autoevaluación de Speaking y Writing", intro: "Estas destrezas no se puntúan aquí. Valórate con sinceridad; la etiqueta es para planificar tu estudio.",
    speaking: "Speaking: puedo responder una pregunta sencilla con dos o tres frases enlazadas.", writing: "Writing: puedo escribir un mensaje o párrafo corto con pocos errores.",
    levels: ["Todavía no", "A veces", "Normalmente"],
  },
  parts: { grammar: "Gramática", vocabulary: "Vocabulario", "toeic-l1": "TOEIC Part 1", "toeic-l2": "TOEIC Part 2", "toeic-l3": "TOEIC Part 3", "toeic-l4": "TOEIC Part 4", "toeic-r5": "TOEIC Part 5", "toeic-r6": "TOEIC Part 6", "toeic-r7": "TOEIC Part 7", "ielts-l1": "IELTS Section 1", "ielts-r": "IELTS True/False/Not Given", "ielts-s1": "Listening Parte 1", "ielts-s2": "Listening Parte 2", "ielts-s3": "Listening Parte 3", "ielts-s4": "Listening Parte 4", "ielts-p1": "Reading Sección 1", "ielts-p2": "Reading Sección 2", "ielts-p3": "Reading Sección 3" },
  run: {
    question: (index, total) => `Pregunta ${index} de ${total}`, section: (index, total, name) => `Sección ${index} de ${total}: ${name}`, previous: "Anterior", next: "Siguiente", finish: "Terminar", quit: "Salir de la prueba",
    play: "Reproducir audio", stop: "Detener audio", audioFailed: "No se pudo reproducir el audio. Lee la transcripción.", audioUnsupported: "Este navegador no puede leer el audio en voz alta. Lee la transcripción.",
    transcript: "Transcripción", showTranscript: "Mostrar transcripción", hideTranscript: "Ocultar transcripción", passage: "Texto", options: "Elige una respuesta", answer: "Tu respuesta",
    wordLimit: (words, number) => `Escribe ${words === 0 ? "un número" : `no más de ${words} palabra${words === 1 ? "" : "s"}${number ? " y/o un número" : ""}`}.`, empty: "Sin responder", timer: "Tiempo restante",
    paused: "Cronómetro en pausa", pause: "Pausar cronómetro", resume: "Reanudar cronómetro",
    timeUpPractice: "Se acabó el tiempo. Puedes seguir sin cronómetro o terminar la prueba.", timeUpExam: "Se acabó el tiempo. Tus respuestas se enviaron.",
    warnings: { half: "Ha pasado la mitad del tiempo.", quarter: "Queda una cuarta parte del tiempo.", minute: "Queda un minuto." },
    unanswered: n => n === 0 ? "Has respondido todas las preguntas." : `Quedan ${n} pregunta${n === 1 ? "" : "s"} sin responder.`, confirmTitle: "¿Terminar la prueba?", confirmSubmit: "Sí, terminar", keepWorking: "Seguir",
    nextSection: name => `Continuar con ${name}`,
  },
  result: {
    title: "Resultados", score: (correct, total) => `${correct} de ${total} correctas`, byPart: "Aciertos por parte", partScore: (correct, total) => `${correct} / ${total}`,
    readinessTitle: "Etiqueta de preparación", readiness: { "not-yet": "Aún no", approaching: "Casi", ready: "Listo" }, readinessNote: "Orientación editorial para esta forma corta, no una puntuación ni banda previstas.",
    suggestionTitle: "Sugerencia", suggestionContinue: "Puedes seguir con las unidades siguientes.", suggestionReview: "Conviene repasar primero estas unidades:",
    suggestionNote: "Es una sugerencia basada en esta prueba, no una nota.", unit: (unit, wrong) => `Unidad ${unit} (${wrong} falladas)`,
    reviewTitle: "Preguntas para repasar", allCorrect: "Todas las preguntas fueron correctas.", your: "Tu respuesta", correct: "Respuesta correcta", blank: "(sin respuesta)", explanation: "Por qué", evidence: "Prueba",
    addToLog: "Añadir al registro de errores", inLog: "En el registro de errores", addAll: "Añadir todas las falladas", allLogged: "Todas las falladas están en el registro.", again: "Hacer otra prueba", back: "Volver a las pruebas",
    links: { grammar: "Repasar este punto gramatical", "unit-words": "Repasar las palabras de la unidad", listening: "Practicar listening", reading: "Practicar reading" },
    skills: { grammar: "Gramática", vocabulary: "Vocabulario", listening: "Listening", reading: "Reading" },
  },
  log: {
    title: "Registro de errores", intro: "Preguntas que añades desde tus resultados, guardadas solo en esta sesión.", empty: "Aún no hay nada. Tras una prueba, añade las preguntas falladas.",
    groupBy: "Agrupar por", byType: "Tipo de ejercicio", byPoint: "Punto gramatical", count: n => `${n} pregunta${n === 1 ? "" : "s"}`, clear: "Vaciar el registro", remove: "Quitar", sessionOnly: "El registro no se guarda: se borra al salir de la página o recargar.",
  },
  attribution: "Las preguntas son material de práctica original con el estilo de los formatos públicos. No son material oficial de TOEIC ni de IELTS.",
};

const ja: Copy = {
  eyebrow: "確認テスト", title: "チェックポイントと模擬テスト",
  description: "4ユニットごとのチェックポイント、TOEIC形式・IELTS形式の時間制限つきリスニング／リーディング、間違えた問題の記録です。",
  loading: "テストを準備しています…", loadFailed: "テストを準備できませんでした。戻ってもう一度お試しください。",
  tabs: { checkpoints: "チェックポイント", mock: "模擬テスト", full: "IELTS フルテスト", log: "間違いノート" }, tabsLabel: "テストの種類",
  full: {
    intro: "目標 6.5 向けの IELTS 形式フルテストです。Listening は 4 パート 40 問、Reading は 3 セクション 40 問です。Listening は両方の種類で共通です。",
    variant: "種類", variants: { academic: "Academic", general_training: "General Training" },
    timing: (listening, reading) => `Listening：${listening} 分（音声約 30 分＋見直し 2 分）。Reading：${reading} 分（公式と同じ）。`,
    composition: "結果はパートごとの正解数と準備ラベルを表示します。",
    audioNote: "音声はブラウザの読み上げで再生されます。本番では各パートを一度しか聞けません。本番に近づけるには各パートを一度だけ再生してください。",
    shortReading: "リーディングの本文は本試験より短い短縮版です（各セクション約300〜450語、本試験は約700〜900語）。そのため60分は本試験より時間に余裕があります。",
    noBand: "IELTS のバンドは表示しません。これはオリジナルの練習問題で、公式の素点換算表は当てはまりません。",
    start: "フルテストを始める", eyebrow: variant => `IELTS フルテスト · ${variant}`,
    exam: "試験", toeic: { intro: "TOEIC Listening & Reading 形式のフルテストです。7 パート 200 問（Listening パート 1〜4：6・25・39・30 問、Reading パート 5〜7：30・16・54 問）。", timing: (listening, reading) => `Listening：約 ${listening} 分。Reading：${reading} 分（公式と同じ）。`, composition: "結果はパートごとの正解数と準備ラベルを表示します。", noScore: "TOEIC スコアは表示しません。これはオリジナルの練習問題で、公式の換算表は当てはまりません。", eyebrow: "TOEIC フルテスト", photo: n => `問題 ${n} の写真` },
  },
  checkpoints: {
    intro: "直前の4ユニットから20問を混ぜて出題します。結果は点数ではなく、次に何をするかの提案です。",
    unit: unit => `ユニット${unit}のあとのチェックポイント`, covers: (from, to) => `ユニット${from}〜${to}`,
    composition: (grammar, vocabulary) => `文法${grammar}問・語彙${vocabulary}問`, untimed: "時間制限なし", start: "チェックポイントを始める",
  },
  mock: {
    intro: "TOEIC 450・IELTS 4.0〜4.5を目指す第1段階の短縮版です。スピーキングとライティングは下で自己評価します。",
    format: "形式", formats: { toeic: "TOEIC形式", ielts: "IELTS形式" }, mode: "モード", modes: { practice: "練習", exam: "本番" },
    modeHelp: { practice: "タイマーを一時停止できます。終了時に確認があり、時間切れでもテストは終わりません。", exam: "タイマーは止められません。終了ボタンまたは時間切れで、確認なしに提出されます。" },
    section: "セクション", sections: { both: "リスニング → リーディング", listening: "リスニングのみ", reading: "リーディングのみ" }, minutes: n => `${n}分`, start: "テストを始める",
    shortForm: "本番の約4分の1の短縮版なので、公式の時間より短くなっています。",
    thresholds: (approaching, ready) => `準備ラベル：正答率${approaching}%未満は「まだ」、${approaching}%以上で「あと少し」、${ready}%以上で「準備OK」。これは編集部の学習の目安で、点数の予測ではありません。`,
    noPrediction: "結果は正解数と準備ラベルのみです。TOEICのスコアやIELTSのバンドの予測、両試験の換算は表示しません。",
  },
  selfAssess: {
    title: "スピーキングとライティングの自己評価", intro: "この2技能はここでは採点しません。正直に自己評価してください。ラベルは学習計画のためのものです。",
    speaking: "スピーキング：簡単な質問に2〜3文でつなげて答えられる。", writing: "ライティング：短いメッセージや段落を、ほぼ間違いなく書ける。",
    levels: ["まだ", "ときどき", "たいてい"],
  },
  parts: { grammar: "文法", vocabulary: "語彙", "toeic-l1": "TOEIC Part 1", "toeic-l2": "TOEIC Part 2", "toeic-l3": "TOEIC Part 3", "toeic-l4": "TOEIC Part 4", "toeic-r5": "TOEIC Part 5", "toeic-r6": "TOEIC Part 6", "toeic-r7": "TOEIC Part 7", "ielts-l1": "IELTS Section 1", "ielts-r": "IELTS True/False/Not Given", "ielts-s1": "Listening パート1", "ielts-s2": "Listening パート2", "ielts-s3": "Listening パート3", "ielts-s4": "Listening パート4", "ielts-p1": "Reading セクション1", "ielts-p2": "Reading セクション2", "ielts-p3": "Reading セクション3" },
  run: {
    question: (index, total) => `${index} / ${total} 問`, section: (index, total, name) => `セクション ${index} / ${total}：${name}`, previous: "前へ", next: "次へ", finish: "提出", quit: "テストをやめる",
    play: "音声を再生", stop: "音声を停止", audioFailed: "音声を再生できませんでした。スクリプトをお読みください。", audioUnsupported: "このブラウザは音声読み上げに対応していません。スクリプトをお読みください。",
    transcript: "スクリプト", showTranscript: "スクリプトを表示", hideTranscript: "スクリプトを隠す", passage: "本文", options: "答えを一つ選んでください", answer: "あなたの答え",
    wordLimit: (words, number) => `${words === 0 ? "数字を書いてください" : `${words}語以内${number ? "（数字も可）" : ""}で書いてください`}。`, empty: "未回答", timer: "残り時間",
    paused: "タイマー一時停止中", pause: "タイマーを止める", resume: "タイマーを再開",
    timeUpPractice: "時間切れです。タイマーなしで続けるか、提出できます。", timeUpExam: "時間切れです。答えを提出しました。",
    warnings: { half: "時間の半分が過ぎました。", quarter: "残り時間は4分の1です。", minute: "残り1分です。" },
    unanswered: n => n === 0 ? "すべての問題に答えました。" : `未回答が${n}問あります。`, confirmTitle: "テストを提出しますか？", confirmSubmit: "提出する", keepWorking: "続ける",
    nextSection: name => `${name}へ進む`,
  },
  result: {
    title: "結果", score: (correct, total) => `${total}問中${correct}問正解`, byPart: "パート別の正解数", partScore: (correct, total) => `${correct} / ${total}`,
    readinessTitle: "準備ラベル", readiness: { "not-yet": "まだ", approaching: "あと少し", ready: "準備OK" }, readinessNote: "この短縮版についての編集部の学習の目安で、予測スコアやバンドではありません。",
    suggestionTitle: "提案", suggestionContinue: "次のユニットに進んで大丈夫です。", suggestionReview: "先に次のユニットを復習するとよいでしょう：",
    suggestionNote: "このテスト一回に基づく提案であり、成績ではありません。", unit: (unit, wrong) => `ユニット${unit}（${wrong}問ミス）`,
    reviewTitle: "見直す問題", allCorrect: "すべて正解でした。", your: "あなたの答え", correct: "正解", blank: "（未回答）", explanation: "理由", evidence: "根拠",
    addToLog: "間違いノートに追加", inLog: "間違いノートに追加済み", addAll: "間違えた問題をすべて追加", allLogged: "間違えた問題はすべて追加済みです。", again: "別のテストをする", back: "テスト一覧へ戻る",
    links: { grammar: "この文法を復習", "unit-words": "ユニットの単語を復習", listening: "リスニングを練習", reading: "リーディングを練習" },
    skills: { grammar: "文法", vocabulary: "語彙", listening: "リスニング", reading: "リーディング" },
  },
  log: {
    title: "間違いノート", intro: "結果から追加した問題です。このセッションの間だけ保存されます。", empty: "まだありません。テストのあとで間違えた問題を追加してください。",
    groupBy: "分け方", byType: "問題の種類", byPoint: "文法項目", count: n => `${n}問`, clear: "ノートを空にする", remove: "削除", sessionOnly: "ノートは保存されません。ページを離れるか再読み込みすると消えます。",
  },
  attribution: "問題は公開されている出題形式に沿った自作の練習教材で、TOEICやIELTSの公式教材ではありません。",
};

export const testsCopy: Record<Locale, Copy> = { en, vi, es, ja };
