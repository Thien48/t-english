import type { LessonSlot } from "@/features/course/model";
import type { ExamFocus } from "@/features/course/phase1-units";
import type { Readiness } from "@/features/tests/test-logic";
import type { Locale } from "./messages";

export type CoursePathCopy = {
  title: string; intro: string; loading: string;
  startTitle: string; startIntro: string; suggested: (level: string) => string; aboveRange: (level: string) => string; examPaths: string; takeCheck: string;
  startOptions: { level: "A0" | "A1" | "A2" | "B1"; label: string; description: string }[]; changeStart: string; cancel: string; startHere: string;
  unit: (n: number) => string; stage: (id: string) => string; minutes: (total: number) => string; doneCount: (done: number, total: number) => string;
  current: string; continue: string; allDone: string; finishedUnit: string; nextUnit: (n: number) => string; viewing: string; backToCurrent: string;
  slots: Record<LessonSlot, string>; review: string; open: string; markDone: (label: string) => string; done: string; notDone: string;
  checkpoint: (n: number) => string;
  stages: string; showUnit: (n: number, title: string) => string; currentBadge: string;
  mock: (focus: ExamFocus) => string; focusLegend: string; focusNames: Record<ExamFocus, string>; focusNote: string; focusDefault: string;
  trackTitle: string; track: Record<ExamFocus, string>; mockResult: (correct: number, total: number, readiness: string) => string; mockFirst: string;
  readiness: Record<Readiness, string>; readinessAdvice: Record<Readiness, string>; noPromise: string; ieltsTrackHere: string;
  practiceTest: string; selfReviewLabel: string; variantLegend: string; variantNames: Record<"academic" | "general_training", string>; variantNote: string; variantDefault: string;
  descriptorsTitle: string; descriptorsIntro: string; noBand: string; descriptorsWriting: string; descriptorsSpeaking: string; band: (n: number) => string; descriptorsLink: { writing: string; speaking: string };
  progressNote: string; guestNote: string; syncFailed: string; vocabularyNote: string;
  /** COURSE-004: the TOEIC 650 track (units 29–52). */
  toeicTrackHere: string; toeicSource: string; formatLink: string; strategyLabel: (title: string) => string; strategyPanel: string;
  timed: Record<"diagnostic" | "timed" | "full", string>; timedNote: string;
  strandTitle: string; strandIntro: string; strandSelf: string; strandChecks: { speaking: string[]; writing: string[] };
};

const minutesEn = (total: number) => { const h = Math.floor(total / 60), m = total % 60; return h ? `about ${h} h${m ? ` ${m} min` : ""}` : `about ${m} min`; };
const minutesVi = (total: number) => { const h = Math.floor(total / 60), m = total % 60; return h ? `khoảng ${h} giờ${m ? ` ${m} phút` : ""}` : `khoảng ${m} phút`; };
const minutesEs = (total: number) => { const h = Math.floor(total / 60), m = total % 60; return h ? `unas ${h} h${m ? ` ${m} min` : ""}` : `unos ${m} min`; };
const minutesJa = (total: number) => { const h = Math.floor(total / 60), m = total % 60; return h ? `約 ${h} 時間${m ? ` ${m} 分` : ""}` : `約 ${m} 分`; };

export const coursePathCopy: Record<Locale, CoursePathCopy> = {
  en: {
    title: "English course", intro: "Units 1–28 take you from A0 to A2+ and end with a TOEIC or IELTS mock test. Each unit is about a week: words, sounds, one grammar point and a lesson for each skill.", loading: "Loading the course…",
    startTitle: "Where do you start?", startIntro: "Pick a starting unit. You can change it at any time.", suggested: level => `Your level check result is ${level}.`,
    aboveRange: level => `Your level check result is ${level}. Start at the Phase 1 mock (unit 28) or go straight to an exam path.`, examPaths: "TOEIC 650 path", takeCheck: "Take the level check",
    startOptions: [{ level: "A0", label: "Unit 1", description: "New to English: sounds, numbers, saying hello." }, { level: "A1", label: "Unit 9", description: "You know the basics and want to talk about the past and plans." }, { level: "A2", label: "Unit 21", description: "Everyday English is fine; start getting ready for TOEIC or IELTS." }, { level: "B1", label: "Unit 28", description: "Take the Phase 1 mock and choose a Phase 2 track." }],
    changeStart: "Change start unit", cancel: "Cancel", startHere: "Start from this unit",
    unit: n => `Unit ${n}`, stage: id => `Stage ${id}`, minutes: minutesEn, doneCount: (done, total) => `${done} of ${total} done`,
    current: "Your unit", continue: "Continue", allDone: "Every lesson in units 1–28 is done.", finishedUnit: "This unit is done.", nextUnit: n => `Go to unit ${n}`, viewing: "Viewing", backToCurrent: "Back to my unit",
    slots: { vocabulary: "Words", pronunciation: "Pronunciation", grammar: "Grammar", listening: "Listening", reading: "Reading", speaking: "Speaking", writing: "Writing", review: "Checkpoint" },
    review: "review", open: "Open", markDone: label => `Mark “${label}” as done`, done: "Done", notDone: "Not done",
    checkpoint: n => `Checkpoint: units ${n - 3}–${n}`,
    stages: "All units", showUnit: (n, title) => `Unit ${n}: ${title}`, currentBadge: "current",
    mock: focus => `Phase 1 mock test (${focus === "toeic" ? "TOEIC Listening & Reading" : "IELTS Listening & Reading"})`, focusLegend: "Exam focus for units 21–28", focusNames: { toeic: "TOEIC", ielts: "IELTS" },
    focusNote: "You can switch at any time; every lesson you finished stays marked.", focusDefault: "Units 21–28 follow TOEIC until you choose. You can switch at any time.",
    trackTitle: "What comes next", track: { toeic: "Next is the TOEIC 650 track (units 29–52). TOEIC 650 is about CEFR B1.", ielts: "Next is the IELTS 6.5 track (units 29–72). IELTS 6.5 is upper B2, so it takes longer." },
    mockResult: (correct, total, readiness) => `Your Phase 1 mock: ${correct} of ${total} correct (${readiness}).`, mockFirst: "Take the mock first: its result tells you whether to start the next track or review some units.",
    readiness: { "not-yet": "not yet", approaching: "almost there", ready: "ready" },
    readinessAdvice: { "not-yet": "Review the units behind your errors before you move on.", approaching: "You can start the next track; keep reviewing your error log.", ready: "You are ready to start the next track." },
    noPromise: "This is practice, not an official score, and it does not predict an exam result.", ieltsTrackHere: "The IELTS 6.5 track continues here from unit 29. Units 65–72 include a full-format timed Listening and Reading practice test (its Reading passages are shorter than in the real exam).",
    practiceTest: "Timed practice: full IELTS Listening & Reading test", selfReviewLabel: "Self-review with the band descriptors", variantLegend: "IELTS variant for units 29–72", variantNames: { academic: "Academic", general_training: "General Training" },
    variantNote: "Switching changes only Reading and Writing Task 1; your other marks stay.", variantDefault: "Units 29–72 follow Academic until you choose. Switching changes only Reading and Writing Task 1.",
    descriptorsTitle: "Self-review: IELTS band descriptors (bands 5–7)", descriptorsIntro: "Read your last essay or listen to your recording and find the line that fits it best for each criterion. These are our short paraphrases; the links open the full public descriptors.",
    noBand: "This is not a band score. A reliable band for Writing or Speaking needs a qualified teacher (AI feedback is not available in the app).", descriptorsWriting: "Writing", descriptorsSpeaking: "Speaking", band: n => `Band ${n}:`,
    descriptorsLink: { writing: "Full Writing band descriptors (IELTS, PDF)", speaking: "Full Speaking band descriptors (PDF)" },    progressNote: "Skill lessons are marked when you finish them; word sets when you pass Easy (1 star) or Hard (2 stars). Tick grammar, sounds and checkpoints yourself.",
    guestNote: "Guest mode: your start unit and ticks last until you close this page.", syncFailed: "Lessons finished on other devices could not be loaded; marks from this browser are shown.",
    vocabularyNote: "Word sets are shared with the TOEIC path.",
    toeicTrackHere: "The TOEIC 650 track continues here from unit 29 (Listening & Reading).", toeicSource: "Units 29–52 follow the weeks of the TOEIC 650 path: part-by-part work, then the eight-week schedule to 650 (eStudyMe) and a final review. Same lessons and word sets as that path.", formatLink: "Official TOEIC Listening & Reading format (ETS)",
    strategyLabel: title => `Strategy: ${title}`, strategyPanel: "Part strategy for this unit",
    timed: { diagnostic: "Diagnostic: timed TOEIC Listening & Reading practice", timed: "Timed TOEIC Listening & Reading practice", full: "Full TOEIC Listening & Reading test (200 questions)" }, timedNote: "The diagnostic and timed practice use the short TOEIC mock; full-test units open the 200-question test. Results are counts per part and a readiness label, not a score.",
    strandTitle: "Optional: TOEIC Speaking & Writing", strandIntro: "A separate test with its own 0–200 scales. These tasks are not counted in this unit's Listening & Reading progress.", strandSelf: "Self-assessment (only you see it; it is not a score)",
    strandChecks: { speaking: ["I answered within the time limit.", "I used the information given and answered every question.", "Someone could follow my answer without asking me to repeat."], writing: ["I used both words / answered every point the task asked for.", "My sentences are grammatically correct.", "I organised my ideas with clear linking words."] },
  },
  vi: {
    title: "Khoá học tiếng Anh", intro: "Unit 1–28 đưa bạn từ A0 đến A2+ và kết thúc bằng bài thi thử TOEIC hoặc IELTS. Mỗi unit khoảng một tuần: từ vựng, phát âm, một điểm ngữ pháp và một bài cho mỗi kỹ năng.", loading: "Đang tải khoá học…",
    startTitle: "Bạn bắt đầu từ đâu?", startIntro: "Chọn unit bắt đầu. Bạn có thể đổi bất cứ lúc nào.", suggested: level => `Kết quả kiểm tra trình độ của bạn: ${level}.`,
    aboveRange: level => `Kết quả kiểm tra trình độ của bạn là ${level}. Hãy bắt đầu từ bài thi thử chặng 1 (unit 28) hoặc chuyển thẳng sang một lộ trình thi.`, examPaths: "Lộ trình TOEIC 650", takeCheck: "Làm bài kiểm tra trình độ",
    startOptions: [{ level: "A0", label: "Unit 1", description: "Mới bắt đầu: âm, con số, chào hỏi." }, { level: "A1", label: "Unit 9", description: "Đã biết cơ bản, muốn nói về quá khứ và kế hoạch." }, { level: "A2", label: "Unit 21", description: "Đã dùng được tiếng Anh hằng ngày; bắt đầu chuẩn bị TOEIC hoặc IELTS." }, { level: "B1", label: "Unit 28", description: "Làm bài thi thử chặng 1 và chọn lộ trình chặng 2." }],
    changeStart: "Đổi unit bắt đầu", cancel: "Huỷ", startHere: "Bắt đầu từ unit này",
    unit: n => `Unit ${n}`, stage: id => `Chặng ${id}`, minutes: minutesVi, doneCount: (done, total) => `Xong ${done}/${total}`,
    current: "Unit của bạn", continue: "Tiếp tục", allDone: "Bạn đã xong mọi bài của unit 1–28.", finishedUnit: "Unit này đã xong.", nextUnit: n => `Sang unit ${n}`, viewing: "Đang xem", backToCurrent: "Về unit của tôi",
    slots: { vocabulary: "Từ vựng", pronunciation: "Phát âm", grammar: "Ngữ pháp", listening: "Nghe", reading: "Đọc", speaking: "Nói", writing: "Viết", review: "Kiểm tra" },
    review: "ôn lại", open: "Mở", markDone: label => `Đánh dấu đã xong “${label}”`, done: "Đã xong", notDone: "Chưa xong",
    checkpoint: n => `Bài kiểm tra unit ${n - 3}–${n}`,
    stages: "Tất cả unit", showUnit: (n, title) => `Unit ${n}: ${title}`, currentBadge: "hiện tại",
    mock: focus => `Bài thi thử chặng 1 (${focus === "toeic" ? "TOEIC Nghe & Đọc" : "IELTS Nghe & Đọc"})`, focusLegend: "Trọng tâm bài thi cho unit 21–28", focusNames: { toeic: "TOEIC", ielts: "IELTS" },
    focusNote: "Bạn có thể đổi bất cứ lúc nào; bài nào đã xong vẫn giữ dấu.", focusDefault: "Unit 21–28 theo TOEIC cho đến khi bạn chọn. Bạn có thể đổi bất cứ lúc nào.",
    trackTitle: "Bước tiếp theo", track: { toeic: "Tiếp theo là lộ trình TOEIC 650 (unit 29–52). TOEIC 650 tương đương khoảng CEFR B1.", ielts: "Tiếp theo là lộ trình IELTS 6.5 (unit 29–72). IELTS 6.5 ở mức B2 cao, nên cần nhiều thời gian hơn." },
    mockResult: (correct, total, readiness) => `Bài thi thử chặng 1 của bạn: đúng ${correct}/${total} (${readiness}).`, mockFirst: "Hãy làm bài thi thử trước: kết quả cho biết bạn nên bắt đầu lộ trình tiếp theo hay ôn lại một số unit.",
    readiness: { "not-yet": "chưa sẵn sàng", approaching: "gần sẵn sàng", ready: "sẵn sàng" },
    readinessAdvice: { "not-yet": "Hãy ôn lại các unit có lỗi trước khi đi tiếp.", approaching: "Bạn có thể bắt đầu lộ trình tiếp theo; tiếp tục ôn sổ lỗi.", ready: "Bạn đã sẵn sàng bắt đầu lộ trình tiếp theo." },
    noPromise: "Đây là bài luyện tập, không phải điểm chính thức và không dự đoán kết quả thi.", ieltsTrackHere: "Lộ trình IELTS 6.5 tiếp tục ngay tại đây từ unit 29. Unit 65–72 có đề luyện Nghe và Đọc đủ định dạng, có bấm giờ (bài đọc ngắn hơn đề thật).",
    practiceTest: "Luyện có bấm giờ: đề IELTS Nghe & Đọc đầy đủ", selfReviewLabel: "Tự rà theo band descriptors", variantLegend: "Biến thể IELTS cho unit 29–72", variantNames: { academic: "Academic", general_training: "General Training" },
    variantNote: "Khi đổi, chỉ phần Đọc và Writing Task 1 thay đổi; các dấu khác vẫn giữ.", variantDefault: "Unit 29–72 theo Academic cho đến khi bạn chọn. Khi đổi, chỉ phần Đọc và Writing Task 1 thay đổi.",
    descriptorsTitle: "Tự rà: band descriptors IELTS (band 5–7)", descriptorsIntro: "Đọc lại bài viết gần nhất hoặc nghe lại bản ghi âm, rồi tìm dòng mô tả khớp nhất với từng tiêu chí. Đây là phần diễn giải ngắn của chúng tôi; link mở bản đầy đủ công khai.",
    noBand: "Đây không phải điểm band. Muốn có band đáng tin cho Viết hoặc Nói cần giáo viên có chuyên môn (ứng dụng chưa có phản hồi AI).", descriptorsWriting: "Viết", descriptorsSpeaking: "Nói", band: n => `Band ${n}:`,
    descriptorsLink: { writing: "Band descriptors Writing đầy đủ (IELTS, PDF)", speaking: "Band descriptors Speaking đầy đủ (PDF)" },    progressNote: "Bài kỹ năng tự đánh dấu khi bạn học xong; bộ từ khi bạn qua bài Dễ (1 sao) hoặc Khó (2 sao). Ngữ pháp, phát âm và bài kiểm tra thì bạn tự đánh dấu.",
    guestNote: "Chế độ khách: unit bắt đầu và dấu đã xong chỉ giữ đến khi bạn đóng trang.", syncFailed: "Không tải được bài đã học trên thiết bị khác; đang hiện dấu của trình duyệt này.",
    vocabularyNote: "Bộ từ dùng chung với lộ trình TOEIC.",
    toeicTrackHere: "Lộ trình TOEIC 650 tiếp tục ngay tại đây từ unit 29 (Nghe & Đọc).", toeicSource: "Unit 29–52 đi theo các tuần của lộ trình TOEIC 650: luyện từng Part, rồi lịch 8 tuần đến 650 (eStudyMe) và phần ôn cuối. Dùng chung bài học và bộ từ với lộ trình đó.", formatLink: "Cấu trúc đề TOEIC Listening & Reading chính thức (ETS)",
    strategyLabel: title => `Chiến lược: ${title}`, strategyPanel: "Chiến lược Part của unit này",
    timed: { diagnostic: "Kiểm tra đầu vào: luyện TOEIC Nghe & Đọc có bấm giờ", timed: "Luyện TOEIC Nghe & Đọc có bấm giờ", full: "Đề TOEIC Nghe & Đọc đầy đủ (200 câu)" }, timedNote: "Kiểm tra đầu vào và luyện có bấm giờ dùng đề TOEIC rút gọn; các unit làm đề mở đề đầy đủ 200 câu. Kết quả là số câu đúng theo Part và mức sẵn sàng, không phải điểm.",
    strandTitle: "Tùy chọn: TOEIC Nói & Viết", strandIntro: "Đây là bài thi riêng với thang điểm 0–200 riêng. Các bài này không tính vào tiến độ Nghe & Đọc của unit.", strandSelf: "Tự đánh giá (chỉ bạn thấy; không phải điểm)",
    strandChecks: { speaking: ["Tôi trả lời trong thời gian cho phép.", "Tôi dùng thông tin đã cho và trả lời mọi câu hỏi.", "Người nghe hiểu được câu trả lời mà không cần hỏi lại."], writing: ["Tôi dùng đủ hai từ / trả lời mọi ý đề yêu cầu.", "Câu của tôi đúng ngữ pháp.", "Tôi sắp xếp ý với từ nối rõ ràng."] },
  },
  es: {
    title: "Curso de inglés", intro: "Las unidades 1–28 te llevan de A0 a A2+ y terminan con un simulacro de TOEIC o IELTS. Cada unidad dura una semana: palabras, sonidos, un punto de gramática y una lección por destreza.", loading: "Cargando el curso…",
    startTitle: "¿Dónde empiezas?", startIntro: "Elige la unidad inicial. Puedes cambiarla cuando quieras.", suggested: level => `Tu prueba de nivel dio ${level}.`,
    aboveRange: level => `Tu prueba de nivel dio ${level}. Empieza por el simulacro de la fase 1 (unidad 28) o pasa directamente a un itinerario de examen.`, examPaths: "Itinerario TOEIC 650", takeCheck: "Hacer la prueba de nivel",
    startOptions: [{ level: "A0", label: "Unidad 1", description: "Empiezas de cero: sonidos, números, saludos." }, { level: "A1", label: "Unidad 9", description: "Conoces lo básico y quieres hablar del pasado y de planes." }, { level: "A2", label: "Unidad 21", description: "Te defiendes en el día a día; empieza a prepararte para TOEIC o IELTS." }, { level: "B1", label: "Unidad 28", description: "Haz el simulacro de la fase 1 y elige un itinerario de la fase 2." }],
    changeStart: "Cambiar la unidad inicial", cancel: "Cancelar", startHere: "Empezar en esta unidad",
    unit: n => `Unidad ${n}`, stage: id => `Etapa ${id}`, minutes: minutesEs, doneCount: (done, total) => `${done} de ${total} hechas`,
    current: "Tu unidad", continue: "Continuar", allDone: "Has terminado todas las lecciones de las unidades 1–28.", finishedUnit: "Esta unidad está terminada.", nextUnit: n => `Ir a la unidad ${n}`, viewing: "Viendo", backToCurrent: "Volver a mi unidad",
    slots: { vocabulary: "Palabras", pronunciation: "Pronunciación", grammar: "Gramática", listening: "Comprensión auditiva", reading: "Lectura", speaking: "Expresión oral", writing: "Escritura", review: "Control" },
    review: "repaso", open: "Abrir", markDone: label => `Marcar “${label}” como hecha`, done: "Hecha", notDone: "Pendiente",
    checkpoint: n => `Control: unidades ${n - 3}–${n}`,
    stages: "Todas las unidades", showUnit: (n, title) => `Unidad ${n}: ${title}`, currentBadge: "actual",
    mock: focus => `Simulacro de la fase 1 (${focus === "toeic" ? "TOEIC comprensión auditiva y lectura" : "IELTS comprensión auditiva y lectura"})`, focusLegend: "Examen objetivo de las unidades 21–28", focusNames: { toeic: "TOEIC", ielts: "IELTS" },
    focusNote: "Puedes cambiar cuando quieras; las lecciones terminadas siguen marcadas.", focusDefault: "Las unidades 21–28 siguen TOEIC hasta que elijas. Puedes cambiar cuando quieras.",
    trackTitle: "Qué sigue", track: { toeic: "Lo siguiente es el itinerario TOEIC 650 (unidades 29–52). TOEIC 650 equivale aproximadamente a B1 del MCER.", ielts: "Lo siguiente es el itinerario IELTS 6.5 (unidades 29–72). IELTS 6.5 es un B2 alto, así que lleva más tiempo." },
    mockResult: (correct, total, readiness) => `Tu simulacro de la fase 1: ${correct} de ${total} correctas (${readiness}).`, mockFirst: "Haz primero el simulacro: su resultado indica si empezar el siguiente itinerario o repasar algunas unidades.",
    readiness: { "not-yet": "todavía no", approaching: "casi", ready: "listo" },
    readinessAdvice: { "not-yet": "Repasa las unidades de tus errores antes de seguir.", approaching: "Puedes empezar el siguiente itinerario; sigue repasando tu registro de errores.", ready: "Estás listo para empezar el siguiente itinerario." },
    noPromise: "Es práctica, no una nota oficial, y no predice el resultado del examen.", ieltsTrackHere: "El itinerario IELTS 6.5 continúa aquí desde la unidad 29. Las unidades 65–72 incluyen un examen de práctica cronometrado de comprensión auditiva y lectora con el formato completo (los textos de lectura son más cortos que en el examen real).",
    practiceTest: "Práctica cronometrada: examen IELTS completo de comprensión auditiva y lectura", selfReviewLabel: "Autoevaluación con los descriptores de banda", variantLegend: "Modalidad de IELTS para las unidades 29–72", variantNames: { academic: "Academic", general_training: "General Training" },
    variantNote: "Al cambiar, solo cambian la lectura y la Writing Task 1; tus otras marcas se mantienen.", variantDefault: "Las unidades 29–72 siguen Academic hasta que elijas. Al cambiar, solo cambian la lectura y la Writing Task 1.",
    descriptorsTitle: "Autoevaluación: descriptores de banda de IELTS (bandas 5–7)", descriptorsIntro: "Relee tu último texto o escucha tu grabación y busca la línea que mejor encaja en cada criterio. Son paráfrasis breves nuestras; los enlaces abren los descriptores públicos completos.",
    noBand: "No es una nota de banda. Una banda fiable de Writing o Speaking necesita un profesor cualificado (la aplicación no tiene evaluación con IA).", descriptorsWriting: "Escritura", descriptorsSpeaking: "Expresión oral", band: n => `Banda ${n}:`,
    descriptorsLink: { writing: "Descriptores completos de Writing (IELTS, PDF)", speaking: "Descriptores completos de Speaking (PDF)" },    progressNote: "Las lecciones de destrezas se marcan al terminarlas; las series de palabras, al superar la práctica fácil (1 estrella) o difícil (2 estrellas). La gramática, los sonidos y los controles los marcas tú.",
    guestNote: "Modo invitado: la unidad inicial y las marcas duran hasta que cierres esta página.", syncFailed: "No se pudieron cargar las lecciones terminadas en otros dispositivos; se muestran las de este navegador.",
    vocabularyNote: "Las series de palabras se comparten con el itinerario TOEIC.",
    toeicTrackHere: "El itinerario TOEIC 650 continúa aquí desde la unidad 29 (comprensión auditiva y lectura).", toeicSource: "Las unidades 29–52 siguen las semanas del itinerario TOEIC 650: trabajo parte por parte, después el plan de ocho semanas hasta 650 (eStudyMe) y un repaso final. Mismas lecciones y series de palabras que ese itinerario.", formatLink: "Formato oficial del TOEIC Listening & Reading (ETS)",
    strategyLabel: title => `Estrategia: ${title}`, strategyPanel: "Estrategia de la parte en esta unidad",
    timed: { diagnostic: "Diagnóstico: práctica cronometrada de TOEIC Listening & Reading", timed: "Práctica cronometrada de TOEIC Listening & Reading", full: "Examen TOEIC Listening & Reading completo (200 preguntas)" }, timedNote: "El diagnóstico y la práctica cronometrada usan el simulacro corto de TOEIC; las unidades de examen completo abren el examen de 200 preguntas. El resultado son aciertos por parte y un nivel de preparación, no una puntuación.",
    strandTitle: "Opcional: TOEIC Speaking & Writing", strandIntro: "Es un examen aparte con sus propias escalas de 0 a 200. Estas tareas no cuentan en el progreso de comprensión auditiva y lectura de la unidad.", strandSelf: "Autoevaluación (solo la ves tú; no es una puntuación)",
    strandChecks: { speaking: ["Respondí dentro del tiempo.", "Usé la información dada y respondí a todas las preguntas.", "Se podía seguir mi respuesta sin pedirme que la repitiera."], writing: ["Usé las dos palabras / respondí a cada punto de la tarea.", "Mis frases son gramaticalmente correctas.", "Organicé las ideas con conectores claros."] },
  },
  ja: {
    title: "英語コース", intro: "ユニット 1〜28 で A0 から A2+ まで進み、TOEIC か IELTS の模擬テストで締めくくります。各ユニットは約 1 週間：単語、発音、文法 1 項目、各技能のレッスンです。", loading: "コースを読み込んでいます…",
    startTitle: "どこから始めますか", startIntro: "開始ユニットを選んでください。いつでも変更できます。", suggested: level => `レベルチェックの結果は ${level} です。`,
    aboveRange: level => `レベルチェックの結果は ${level} です。フェーズ 1 模擬テスト（ユニット 28）から始めるか、試験対策の道筋に進んでください。`, examPaths: "TOEIC 650 の道筋", takeCheck: "レベルチェックを受ける",
    startOptions: [{ level: "A0", label: "ユニット 1", description: "英語は初めて：音、数字、あいさつ。" }, { level: "A1", label: "ユニット 9", description: "基礎は分かり、過去や予定について話したい。" }, { level: "A2", label: "ユニット 21", description: "日常の英語は大丈夫。TOEIC か IELTS の準備を始める。" }, { level: "B1", label: "ユニット 28", description: "フェーズ 1 模擬テストを受け、フェーズ 2 の道筋を選ぶ。" }],
    changeStart: "開始ユニットを変更", cancel: "キャンセル", startHere: "このユニットから始める",
    unit: n => `ユニット ${n}`, stage: id => `ステージ ${id}`, minutes: minutesJa, doneCount: (done, total) => `${total} 件中 ${done} 件完了`,
    current: "現在のユニット", continue: "続ける", allDone: "ユニット 1〜28 のレッスンはすべて完了しました。", finishedUnit: "このユニットは完了しました。", nextUnit: n => `ユニット ${n} へ`, viewing: "表示中", backToCurrent: "自分のユニットに戻る",
    slots: { vocabulary: "単語", pronunciation: "発音", grammar: "文法", listening: "リスニング", reading: "リーディング", speaking: "スピーキング", writing: "ライティング", review: "確認テスト" },
    review: "復習", open: "開く", markDone: label => `「${label}」を完了にする`, done: "完了", notDone: "未完了",
    checkpoint: n => `確認テスト：ユニット ${n - 3}〜${n}`,
    stages: "すべてのユニット", showUnit: (n, title) => `ユニット ${n}：${title}`, currentBadge: "現在",
    mock: focus => `フェーズ 1 模擬テスト（${focus === "toeic" ? "TOEIC リスニング＆リーディング" : "IELTS リスニング＆リーディング"}）`, focusLegend: "ユニット 21〜28 の試験", focusNames: { toeic: "TOEIC", ielts: "IELTS" },
    focusNote: "いつでも切り替えられます。終えたレッスンの記録は残ります。", focusDefault: "選ぶまでユニット 21〜28 は TOEIC 向けです。いつでも切り替えられます。",
    trackTitle: "次のステップ", track: { toeic: "次は TOEIC 650 の道筋（ユニット 29〜52）です。TOEIC 650 は CEFR の B1 程度です。", ielts: "次は IELTS 6.5 の道筋（ユニット 29〜72）です。IELTS 6.5 は B2 の上位なので、時間がかかります。" },
    mockResult: (correct, total, readiness) => `フェーズ 1 模擬テスト：${total} 問中 ${correct} 問正解（${readiness}）。`, mockFirst: "まず模擬テストを受けてください。結果で、次の道筋に進むか、ユニットを復習するかが分かります。",
    readiness: { "not-yet": "まだ", approaching: "もう少し", ready: "準備完了" },
    readinessAdvice: { "not-yet": "先に進む前に、間違えたユニットを復習しましょう。", approaching: "次の道筋を始められます。間違いノートの復習を続けましょう。", ready: "次の道筋を始める準備ができています。" },
    noPromise: "これは練習で、公式スコアではなく、試験結果の予測でもありません。", ieltsTrackHere: "IELTS 6.5 の道筋はユニット 29 からここで続きます。ユニット 65〜72 には、本番と同じ形式で時間を計るリスニング・リーディングの模擬試験があります（リーディングの文章は本番より短めです）。",
    practiceTest: "時間を計る練習：IELTS リスニング＆リーディング（フルテスト）", selfReviewLabel: "バンド記述による自己チェック", variantLegend: "ユニット 29〜72 の IELTS の種類", variantNames: { academic: "Academic", general_training: "General Training" },
    variantNote: "切り替えるとリーディングと Writing Task 1 だけが変わり、ほかの記録は残ります。", variantDefault: "選ぶまでユニット 29〜72 は Academic です。切り替えるとリーディングと Writing Task 1 だけが変わります。",
    descriptorsTitle: "自己チェック：IELTS バンド記述（バンド 5〜7）", descriptorsIntro: "最後に書いた文章や録音を見直し、各観点で最も当てはまる行を探してください。これは短い言い換えで、リンクから公開されている全文を開けます。",
    noBand: "これはバンドスコアではありません。ライティングやスピーキングの信頼できるバンドには資格のある教師が必要です（アプリに AI 評価はありません）。", descriptorsWriting: "ライティング", descriptorsSpeaking: "スピーキング", band: n => `バンド ${n}：`,
    descriptorsLink: { writing: "ライティングのバンド記述（全文、IELTS、PDF）", speaking: "スピーキングのバンド記述（全文、PDF）" },    progressNote: "技能レッスンは終えると完了になります。単語セットはやさしい練習（星1）かむずかしい練習（星2）に合格すると完了です。文法・発音・確認テストは自分でチェックします。",
    guestNote: "ゲストモード：開始ユニットとチェックはこのページを閉じるまで保持されます。", syncFailed: "他の端末で終えたレッスンを読み込めませんでした。このブラウザの記録を表示しています。",
    vocabularyNote: "単語セットは TOEIC の道筋と共通です。",
    toeicTrackHere: "TOEIC 650 の道筋はユニット 29 からここで続きます（リスニング＆リーディング）。", toeicSource: "ユニット 29〜52 は TOEIC 650 の道筋の週に沿っています。パートごとの練習、650 までの 8 週間の計画（eStudyMe）、最後の復習です。レッスンと単語セットはその道筋と共通です。", formatLink: "TOEIC Listening & Reading の公式形式（ETS）",
    strategyLabel: title => `戦略：${title}`, strategyPanel: "このユニットのパート戦略",
    timed: { diagnostic: "診断：時間を計る TOEIC リスニング＆リーディング練習", timed: "時間を計る TOEIC リスニング＆リーディング練習", full: "TOEIC リスニング＆リーディング フルテスト（200 問）" }, timedNote: "診断と時間を計る練習は短い TOEIC 模擬テストを使います。フルテストのユニットでは 200 問のテストを開きます。結果はパートごとの正答数と準備度で、スコアではありません。",
    strandTitle: "任意：TOEIC スピーキング＆ライティング", strandIntro: "0〜200 の独自の尺度をもつ別の試験です。これらの課題はこのユニットのリスニング＆リーディングの進み具合に数えません。", strandSelf: "自己評価（あなただけが見ます。スコアではありません）",
    strandChecks: { speaking: ["制限時間内に答えた。", "与えられた情報を使い、すべての質問に答えた。", "聞き返されなくても伝わる答えだった。"], writing: ["2 つの語を使った／課題の指示すべてに答えた。", "文法的に正しい文を書いた。", "わかりやすいつなぎの言葉で考えを整理した。"] },
  },
};
