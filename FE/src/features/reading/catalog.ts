import readingNotes from "../option-notes/reading.json" with { type: "json" };
import { notesFor, type LocalizedNote } from "../../lib/option-notes";
import { extraReadingLessons } from "./extra-lessons";
import { everydayReadingLessons } from "./everyday-lessons";
import type { LearningContentLocale } from "@/i18n/messages";
import type { DictionaryEntry } from "@/features/vocabulary/word-notes-api";

type Localized = Record<LearningContentLocale, string>;
export type ReadingLesson = {
  id: string;
  level: "A1" | "A2" | "B1" | "B2" | "C1";
  title: string;
  /** "toeic" lessons are original TOEIC-style Part 7 practice with four options (A–D). */
  format?: "story" | "toeic" | "ielts";
  textType?: "email" | "notice" | "advertisement" | "article" | "essay";
  /** Header lines shown above the text, such as e-mail To/From/Subject lines. */
  heading?: string[];
  paragraphs: string[];
  translation: Localized;
  vocabulary: { word: string; meaning: Localized }[];
  questions: {
    id: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: Localized;
    /** Why each wrong option is wrong, aligned with `options`, `null` at the key ($option-feedback). */
    optionNotes?: (LocalizedNote | null)[];
  }[];
  authoredWords?: Record<string, DictionaryEntry>;
  sentenceTranslations?: { vi?: string[][]; es?: string[][] };
  exampleTranslations?: Record<string, { vi: string; es: string }>;
};

// Original practice material. These local exercises are not published DB lesson
// versions and must not submit trusted scores or progress. Since PROGRESS-005 (D1, approved 2026-11-21) finishing
// one earns a completion-only streak credit through POST /api/v1/me/lesson-activities; the score stays local.
const authoredLessons: readonly ReadingLesson[] = [
  {
    id: "morning-at-the-cafe", level: "A1", title: "A morning at the café",
    paragraphs: [
      "Every Saturday, Mia walks to a small café near her home. She arrives at nine o’clock and orders a cup of tea. Her friend Ben usually arrives ten minutes later.",
      "Today, Ben brings a book about birds. They read the book together by the window. At ten o’clock, they leave the café and visit the park to look for birds. Mia takes her camera, but Ben leaves his phone in his bag.",
    ],
    translation: {
      vi: "Thứ Bảy nào Mia cũng đi bộ đến một quán cà phê nhỏ gần nhà. Cô đến lúc chín giờ và gọi một tách trà. Bạn cô, Ben, thường đến muộn hơn mười phút. Hôm nay Ben mang theo một cuốn sách về các loài chim. Họ cùng đọc sách bên cửa sổ. Lúc mười giờ, họ rời quán và đến công viên tìm chim. Mia mang máy ảnh, còn Ben để điện thoại trong túi.",
      en: "Mia and Ben meet at a café on Saturdays. Today they read about birds before going to the park. Mia brings a camera, while Ben keeps his phone in his bag.",
      es: "Cada sábado, Mia camina hasta una pequeña cafetería cerca de su casa. Llega a las nueve y pide una taza de té. Su amigo Ben suele llegar diez minutos después. Hoy Ben trae un libro sobre aves. Lo leen juntos junto a la ventana. A las diez salen y van al parque a buscar aves. Mia lleva su cámara, pero Ben deja el teléfono en su bolso.",
    },
    vocabulary: [
      { word: "arrives", meaning: { vi: "đến nơi", en: "reaches a place", es: "llega" } },
      { word: "usually", meaning: { vi: "thường", en: "on most occasions", es: "normalmente" } },
      { word: "look for", meaning: { vi: "tìm kiếm", en: "try to find", es: "buscar" } },
    ],
    questions: [
      { id: "drink", prompt: "What does Mia order?", options: ["A cup of tea", "A glass of milk", "A cup of coffee"], correctIndex: 0,
        explanation: { vi: "Đoạn đầu nói Mia gọi một tách trà: ‘orders a cup of tea’.", en: "The first paragraph says she ‘orders a cup of tea’.", es: "El primer párrafo dice que pide una taza de té: ‘orders a cup of tea’." } },
      { id: "time", prompt: "When does Ben usually arrive?", options: ["At nine o’clock", "At ten past nine", "At ten o’clock"], correctIndex: 1,
        explanation: { vi: "Mia đến lúc 9 giờ. Ben thường đến sau mười phút, tức 9 giờ 10.", en: "Mia arrives at nine. Ben usually arrives ten minutes later, at 9:10.", es: "Mia llega a las nueve. Ben suele llegar diez minutos después, a las 9:10." } },
      { id: "reason", prompt: "Why do they visit the park today?", options: ["To buy a book", "To meet a photographer", "To look for birds"], correctIndex: 2,
        explanation: { vi: "Đoạn hai nêu rõ họ đến công viên để tìm chim.", en: "The second paragraph says they visit the park ‘to look for birds’.", es: "El segundo párrafo dice que van al parque a buscar aves." } },
    ],
  },
  {
    id: "a-different-way-to-travel", level: "A2", title: "A different way to travel",
    paragraphs: [
      "Last month, Daniel started cycling to work instead of taking the bus. The bus stop is close to his flat, but morning traffic often makes the journey slow. On his bicycle, he can use a quiet path beside the river.",
      "His first journey took forty minutes because he stopped twice to check the map. Now it takes only twenty-five minutes. He keeps a clean shirt at the office and checks the weather before leaving home. When heavy rain is forecast, he still takes the bus. Daniel enjoys the fresh air, but says the best part is knowing when he will arrive.",
    ],
    translation: {
      vi: "Tháng trước Daniel bắt đầu đạp xe đi làm thay vì đi xe buýt. Trạm xe buýt gần căn hộ, nhưng giao thông buổi sáng thường làm chuyến đi chậm. Khi đạp xe, anh có thể đi theo lối yên tĩnh bên sông. Lần đầu mất bốn mươi phút vì anh dừng hai lần để xem bản đồ. Giờ chỉ mất hai mươi lăm phút. Anh để áo sạch ở văn phòng và xem thời tiết trước khi ra khỏi nhà. Khi dự báo mưa lớn, anh vẫn đi xe buýt. Anh thích không khí trong lành, nhưng điều tuyệt nhất là biết mình sẽ đến nơi lúc nào.",
      en: "Daniel cycles along a river path to avoid slow traffic. With practice, his journey has become shorter. He prepares for work and the weather, choosing the bus on days with heavy rain. A predictable arrival time matters most to him.",
      es: "El mes pasado, Daniel empezó a ir al trabajo en bicicleta en vez de tomar el autobús. La parada está cerca de su piso, pero el tráfico matinal suele retrasar el viaje. En bicicleta puede seguir un camino tranquilo junto al río. El primer viaje duró cuarenta minutos porque paró dos veces para mirar el mapa. Ahora tarda solo veinticinco minutos. Deja una camisa limpia en la oficina y consulta el tiempo antes de salir. Si se prevén lluvias fuertes, toma el autobús. Disfruta del aire fresco, pero lo mejor para él es saber cuándo llegará.",
    },
    vocabulary: [
      { word: "instead of", meaning: { vi: "thay vì", en: "in place of", es: "en vez de" } },
      { word: "forecast", meaning: { vi: "được dự báo", en: "predicted, especially weather", es: "previsto, especialmente el tiempo" } },
      { word: "journey", meaning: { vi: "chuyến đi", en: "a trip from one place to another", es: "trayecto" } },
    ],
    questions: [
      { id: "route", prompt: "Why can Daniel avoid the morning traffic on his bicycle?", options: ["He leaves before sunrise", "He uses a path beside the river", "His office has moved"], correctIndex: 1,
        explanation: { vi: "Bài đọc nói anh dùng một lối yên tĩnh bên sông khi đạp xe.", en: "He can use ‘a quiet path beside the river’ rather than the slow bus route.", es: "Puede usar un camino tranquilo junto al río en vez de la ruta lenta del autobús." } },
      { id: "first-trip", prompt: "Why did his first bicycle journey take longer?", options: ["He stopped to check the map", "It rained heavily", "He forgot his shirt"], correctIndex: 0,
        explanation: { vi: "Lần đầu anh dừng hai lần để xem bản đồ, nên mất bốn mươi phút.", en: "His first journey took forty minutes because he stopped twice to check the map.", es: "El primer trayecto duró cuarenta minutos porque paró dos veces para consultar el mapa." } },
      { id: "priority", prompt: "What does Daniel value most about cycling to work?", options: ["Never using the bus again", "Buying fewer shirts", "Knowing when he will arrive"], correctIndex: 2,
        explanation: { vi: "Câu cuối nói điều tuyệt nhất là biết khi nào anh sẽ đến nơi. Anh vẫn đi xe buýt khi có mưa lớn.", en: "The final sentence identifies a predictable arrival time as the best part. He still takes the bus when heavy rain is forecast.", es: "La última frase destaca saber cuándo llegará. Sigue tomando el autobús si se prevén lluvias fuertes." } },
    ],
  },
  ...extraReadingLessons,
  ...everydayReadingLessons,
];

export const readingLessons: readonly ReadingLesson[] = authoredLessons.map(lesson => ({
  ...lesson, questions: lesson.questions.map(question => ({ ...question, optionNotes: notesFor(readingNotes, `${lesson.id}/${question.id}`, question.options, question.correctIndex) })),
}));
