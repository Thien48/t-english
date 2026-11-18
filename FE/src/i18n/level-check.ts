import type { StartLevel, SuggestionSkill } from "@/features/onboarding/level-check";
import type { Locale } from "./messages";

type Copy = {
  region: string;
  offerTitle: string;
  offerBody: string;
  start: string;
  skip: string;
  skipped: string;
  takeNow: string;
  checkTitle: string;
  checkIntro: string;
  read: string;
  dontKnow: string;
  next: string;
  finish: string;
  cancel: string;
  chooseFirst: string;
  step: (current: number, total: number) => string;
  resultTitle: string;
  levelNames: Record<StartLevel, string>;
  levelDescriptions: Record<StartLevel, string>;
  score: (correct: number, total: number) => string;
  manual: string;
  disclaimer: string;
  suggestionsTitle: string;
  skills: Record<SuggestionSkill, string>;
  soundsCourse: string;
  retake: string;
  change: string;
  changeLegend: string;
  close: string;
  selected: string;
};

export const levelCheckCopy: Record<Locale, Copy> = {
  en: {
    region: "Level check",
    offerTitle: "Not sure where to start?",
    offerBody: "Answer 8 short questions (about 3 minutes) and get a first lesson for each skill. It is optional.",
    start: "Start the level check", skip: "Skip for now",
    skipped: "You skipped the level check. You can take it whenever you like.", takeNow: "Take the level check",
    checkTitle: "Level check",
    checkIntro: "Choose the best answer. If you do not know, choose “I don’t know yet”: guessing makes the suggestion less useful.",
    read: "Read", dontKnow: "I don’t know yet", next: "Next question", finish: "See my result", cancel: "Stop the check",
    chooseFirst: "Choose an answer, or “I don’t know yet”.",
    step: (current, total) => `Question ${current} of ${total}`,
    resultTitle: "Your suggested starting level",
    levelNames: { A0: "Starter (A0)", A1: "Beginner (A1)", A2: "Elementary (A2)", B1: "Intermediate (B1)" },
    levelDescriptions: {
      A0: "Start with English sounds and first words, then short A1 texts.",
      A1: "You know some basics. Build everyday words and simple sentences.",
      A2: "You can handle everyday topics. Practise longer texts and listening.",
      B1: "You can follow familiar topics. Work on detail, speed and exam formats.",
    },
    score: (correct, total) => `You answered ${correct} of ${total} correctly.`,
    manual: "You chose this level yourself.",
    disclaimer: "This is a quick guide, not a test score. You can change it at any time.",
    suggestionsTitle: "Suggested first lessons",
    skills: { pronunciation: "Pronunciation", reading: "Reading", listening: "Listening", speaking: "Speaking" },
    soundsCourse: "English sounds (IPA)",
    retake: "Retake the check", change: "Change level", changeLegend: "Choose your starting level", close: "Done", selected: "selected",
  },
  vi: {
    region: "Kiểm tra trình độ",
    offerTitle: "Chưa biết nên bắt đầu từ đâu?",
    offerBody: "Trả lời 8 câu ngắn (khoảng 3 phút) để nhận bài học đầu tiên cho từng kỹ năng. Bạn có thể bỏ qua.",
    start: "Bắt đầu kiểm tra", skip: "Để sau",
    skipped: "Bạn đã bỏ qua bài kiểm tra trình độ. Bạn có thể làm bất cứ lúc nào.", takeNow: "Làm bài kiểm tra",
    checkTitle: "Kiểm tra trình độ",
    checkIntro: "Chọn đáp án đúng nhất. Nếu chưa biết, hãy chọn “Mình chưa biết”: đoán bừa sẽ làm gợi ý kém chính xác.",
    read: "Đọc", dontKnow: "Mình chưa biết", next: "Câu tiếp", finish: "Xem kết quả", cancel: "Dừng kiểm tra",
    chooseFirst: "Hãy chọn một đáp án, hoặc “Mình chưa biết”.",
    step: (current, total) => `Câu ${current}/${total}`,
    resultTitle: "Trình độ gợi ý để bắt đầu",
    levelNames: { A0: "Mới bắt đầu (A0)", A1: "Cơ bản (A1)", A2: "Sơ cấp (A2)", B1: "Trung cấp (B1)" },
    levelDescriptions: {
      A0: "Bắt đầu với âm tiếng Anh và những từ đầu tiên, sau đó đọc bài A1 ngắn.",
      A1: "Bạn đã biết một ít cơ bản. Hãy xây vốn từ hằng ngày và câu đơn giản.",
      A2: "Bạn xử lý được chủ đề hằng ngày. Luyện bài đọc dài hơn và nghe.",
      B1: "Bạn theo kịp chủ đề quen thuộc. Luyện chi tiết, tốc độ và dạng đề thi.",
    },
    score: (correct, total) => `Bạn trả lời đúng ${correct}/${total} câu.`,
    manual: "Bạn tự chọn trình độ này.",
    disclaimer: "Đây là gợi ý nhanh, không phải điểm thi. Bạn có thể đổi bất cứ lúc nào.",
    suggestionsTitle: "Bài học đầu tiên gợi ý",
    skills: { pronunciation: "Phát âm", reading: "Đọc", listening: "Nghe", speaking: "Nói" },
    soundsCourse: "Âm tiếng Anh (IPA)",
    retake: "Làm lại bài kiểm tra", change: "Đổi trình độ", changeLegend: "Chọn trình độ bắt đầu", close: "Xong", selected: "đang chọn",
  },
  es: {
    region: "Prueba de nivel",
    offerTitle: "¿No sabes por dónde empezar?",
    offerBody: "Responde 8 preguntas cortas (unos 3 minutos) y recibe una primera lección para cada habilidad. Es opcional.",
    start: "Empezar la prueba de nivel", skip: "Ahora no",
    skipped: "Has omitido la prueba de nivel. Puedes hacerla cuando quieras.", takeNow: "Hacer la prueba de nivel",
    checkTitle: "Prueba de nivel",
    checkIntro: "Elige la mejor respuesta. Si no lo sabes, elige “Todavía no lo sé”: adivinar hace que la sugerencia sea menos útil.",
    read: "Lee", dontKnow: "Todavía no lo sé", next: "Siguiente pregunta", finish: "Ver mi resultado", cancel: "Detener la prueba",
    chooseFirst: "Elige una respuesta o “Todavía no lo sé”.",
    step: (current, total) => `Pregunta ${current} de ${total}`,
    resultTitle: "Tu nivel sugerido para empezar",
    levelNames: { A0: "Inicial (A0)", A1: "Principiante (A1)", A2: "Elemental (A2)", B1: "Intermedio (B1)" },
    levelDescriptions: {
      A0: "Empieza con los sonidos del inglés y las primeras palabras, y luego textos A1 cortos.",
      A1: "Conoces algunas bases. Amplía el vocabulario diario y las frases sencillas.",
      A2: "Te manejas en temas cotidianos. Practica textos más largos y comprensión auditiva.",
      B1: "Sigues temas conocidos. Trabaja el detalle, la velocidad y los formatos de examen.",
    },
    score: (correct, total) => `Has acertado ${correct} de ${total}.`,
    manual: "Has elegido este nivel tú mismo.",
    disclaimer: "Es una guía rápida, no una nota de examen. Puedes cambiarla en cualquier momento.",
    suggestionsTitle: "Primeras lecciones sugeridas",
    skills: { pronunciation: "Pronunciación", reading: "Lectura", listening: "Comprensión auditiva", speaking: "Expresión oral" },
    soundsCourse: "Sonidos del inglés (IPA)",
    retake: "Repetir la prueba", change: "Cambiar nivel", changeLegend: "Elige tu nivel inicial", close: "Listo", selected: "seleccionado",
  },
  ja: {
    region: "レベルチェック",
    offerTitle: "どこから始めればよいか迷っていますか？",
    offerBody: "短い問題 8 問（約 3 分）に答えると、技能ごとに最初のレッスンをおすすめします。受けなくてもかまいません。",
    start: "レベルチェックを始める", skip: "あとで",
    skipped: "レベルチェックをスキップしました。いつでも受けられます。", takeNow: "レベルチェックを受ける",
    checkTitle: "レベルチェック",
    checkIntro: "いちばん適切な答えを選んでください。分からないときは「まだ分からない」を選んでください。当て推量だとおすすめの精度が下がります。",
    read: "読む", dontKnow: "まだ分からない", next: "次の問題", finish: "結果を見る", cancel: "チェックをやめる",
    chooseFirst: "答えか「まだ分からない」を選んでください。",
    step: (current, total) => `問題 ${current} / ${total}`,
    resultTitle: "おすすめの開始レベル",
    levelNames: { A0: "入門（A0）", A1: "初級（A1）", A2: "初中級（A2）", B1: "中級（B1）" },
    levelDescriptions: {
      A0: "英語の音と最初の単語から始め、その後 A1 の短い文章を読みましょう。",
      A1: "基礎は少し分かっています。日常の単語と簡単な文を増やしましょう。",
      A2: "日常的な話題に対応できます。長めの文章とリスニングを練習しましょう。",
      B1: "身近な話題についていけます。細部、速さ、試験形式に取り組みましょう。",
    },
    score: (correct, total) => `${total} 問中 ${correct} 問正解しました。`,
    manual: "このレベルはご自身で選びました。",
    disclaimer: "これは簡単な目安で、試験のスコアではありません。いつでも変更できます。",
    suggestionsTitle: "おすすめの最初のレッスン",
    skills: { pronunciation: "発音", reading: "リーディング", listening: "リスニング", speaking: "スピーキング" },
    soundsCourse: "英語の音（IPA）",
    retake: "もう一度チェックする", change: "レベルを変更", changeLegend: "開始レベルを選ぶ", close: "完了", selected: "選択中",
  },
};
