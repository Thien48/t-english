import type { LearningContentLocale } from "@/i18n/messages";

type Text = Record<LearningContentLocale, string>;

/** W01 word order, W02 Vietnamese-to-English translation, W03 listen and write (harness/english-path-plan.md). */
export type WritingTask =
  | { id: string; kind: "order"; words: readonly string[]; meaning: Pick<Text, "vi" | "es">; accepted: readonly string[] }
  | { id: string; kind: "translate"; source: string; gloss: Pick<Text, "es">; accepted: readonly string[] }
  | { id: string; kind: "dictation"; accepted: readonly string[] };

export type WritingLesson = { id: string; level: "A0" | "A1" | "A2" | "B1"; title: Text; focus: Text; tasks: readonly WritingTask[] };

/**
 * Original sentences written for this app. Word tiles are stored pre-shuffled so server and client render the
 * same order. `accepted` lists every form the checker treats as right; contractions, case and punctuation are
 * normalized, so "I'm" and "I am" need only one entry. The first accepted form is the one spoken for dictation.
 */
export const writingLessons: readonly WritingLesson[] = [
  {
    id: "first-sentences", level: "A0",
    title: { en: "Hello and introductions", vi: "Chào hỏi và giới thiệu", es: "Saludos y presentaciones" },
    focus: { en: "be (am / is / are), my / your, this is", vi: "be (am / is / are), my / your, this is", es: "be (am / is / are), my / your, this is" },
    tasks: [
      { id: "a0-order-name", kind: "order", words: ["name", "my", "Lan", "is"], meaning: { vi: "Tên tôi là Lan.", es: "Me llamo Lan." }, accepted: ["My name is Lan.", "Lan is my name."] },
      { id: "a0-order-student", kind: "order", words: ["a", "am", "student", "I"], meaning: { vi: "Tôi là sinh viên.", es: "Soy estudiante." }, accepted: ["I am a student."] },
      { id: "a0-translate-from", kind: "translate", source: "Tôi đến từ Việt Nam.", gloss: { es: "Soy de Vietnam." }, accepted: ["I am from Vietnam.", "I am from Viet Nam.", "I come from Vietnam.", "I come from Viet Nam."] },
      { id: "a0-translate-friend", kind: "translate", source: "Đây là bạn của tôi.", gloss: { es: "Este es mi amigo." }, accepted: ["This is my friend.", "This is a friend of mine."] },
      { id: "a0-dictation-meet", kind: "dictation", accepted: ["Nice to meet you."] },
      { id: "a0-dictation-teacher", kind: "dictation", accepted: ["She is my teacher."] },
    ],
  },
  {
    id: "my-day", level: "A1",
    title: { en: "My day", vi: "Một ngày của tôi", es: "Mi día" },
    focus: { en: "present simple, there is / are, a / an", vi: "thì hiện tại đơn, there is / are, a / an", es: "presente simple, there is / are, a / an" },
    tasks: [
      { id: "a1-order-get-up", kind: "order", words: ["seven", "get", "at", "I", "up"], meaning: { vi: "Tôi thức dậy lúc bảy giờ.", es: "Me levanto a las siete." }, accepted: ["I get up at seven.", "At seven I get up."] },
      { id: "a1-order-brother", kind: "order", words: ["brother", "work", "where", "your", "does"], meaning: { vi: "Anh trai bạn làm việc ở đâu?", es: "¿Dónde trabaja tu hermano?" }, accepted: ["Where does your brother work?"] },
      { id: "a1-translate-apple", kind: "translate", source: "Có một quả táo trên bàn.", gloss: { es: "Hay una manzana en la mesa." }, accepted: ["There is an apple on the table.", "There is an apple on the desk.", "There is one apple on the table.", "There is one apple on the desk."] },
      { id: "a1-translate-bus", kind: "translate", source: "Cô ấy đi làm bằng xe buýt.", gloss: { es: "Ella va al trabajo en autobús." }, accepted: ["She goes to work by bus.", "She goes to work on the bus.", "She takes the bus to work.", "She takes a bus to work."] },
      { id: "a1-dictation-monday", kind: "dictation", accepted: ["We have English on Monday.", "We have English on Mondays."] },
      { id: "a1-dictation-town", kind: "dictation", accepted: ["My parents live in a small town."] },
    ],
  },
  {
    id: "last-weekend", level: "A2",
    title: { en: "Last weekend", vi: "Cuối tuần trước", es: "El fin de semana pasado" },
    focus: { en: "past simple, plurals, some / any / no", vi: "thì quá khứ đơn, số nhiều, some / any / no", es: "pasado simple, plurales, some / any / no" },
    tasks: [
      { id: "a2-order-visited", kind: "order", words: ["grandparents", "last", "we", "Sunday", "visited", "our"], meaning: { vi: "Chủ nhật tuần trước chúng tôi đã thăm ông bà.", es: "El domingo pasado visitamos a nuestros abuelos." }, accepted: ["We visited our grandparents last Sunday.", "Last Sunday we visited our grandparents."] },
      { id: "a2-order-film", kind: "order", words: ["enjoy", "the", "did", "film", "you"], meaning: { vi: "Bạn có thích bộ phim vừa xem không?", es: "¿Te gustó la película?" }, accepted: ["Did you enjoy the film?"] },
      { id: "a2-translate-books", kind: "translate", source: "Hôm qua tôi đã mua hai cuốn sách.", gloss: { es: "Ayer compré dos libros." }, accepted: ["I bought two books yesterday.", "Yesterday I bought two books."] },
      { id: "a2-translate-milk", kind: "translate", source: "Không có sữa trong tủ lạnh.", gloss: { es: "No hay leche en la nevera." }, accepted: ["There is no milk in the fridge.", "There is not any milk in the fridge.", "There is no milk in the refrigerator.", "There is not any milk in the refrigerator."] },
      { id: "a2-dictation-rained", kind: "dictation", accepted: ["It rained all day, so we stayed at home.", "It rained all day, so we stayed home."] },
      { id: "a2-dictation-children", kind: "dictation", accepted: ["How many children were at the party?"] },
    ],
  },
  {
    id: "work-and-study", level: "B1",
    title: { en: "Work and study", vi: "Công việc và học tập", es: "Trabajo y estudios" },
    focus: { en: "present perfect, first conditional, passive", vi: "hiện tại hoàn thành, câu điều kiện loại 1, bị động", es: "presente perfecto, primer condicional, pasiva" },
    tasks: [
      { id: "b1-order-lived", kind: "order", words: ["for", "lived", "three", "I", "Hanoi", "have", "years", "in"], meaning: { vi: "Tôi đã sống ở Hà Nội được ba năm.", es: "Llevo tres años viviendo en Hanói." }, accepted: ["I have lived in Hanoi for three years.", "For three years I have lived in Hanoi.", "I have lived for three years in Hanoi."] },
      { id: "b1-order-rains", kind: "order", words: ["stay", "rains", "will", "if", "inside", "it", "we"], meaning: { vi: "Nếu trời mưa, chúng tôi sẽ ở trong nhà.", es: "Si llueve, nos quedaremos dentro." }, accepted: ["If it rains, we will stay inside.", "We will stay inside if it rains."] },
      {
        id: "b1-translate-report", kind: "translate", source: "Báo cáo phải được nộp trước thứ Sáu.", gloss: { es: "El informe debe entregarse antes del viernes." },
        accepted: [
          "The report must be submitted by Friday.", "The report must be submitted before Friday.", "The report has to be submitted by Friday.",
          "The report has to be submitted before Friday.", "The report must be handed in by Friday.", "The report must be handed in before Friday.",
          "The report has to be handed in by Friday.", "The report has to be handed in before Friday.", "The report needs to be submitted by Friday.",
          "The report needs to be submitted before Friday.", "The report must be turned in by Friday.",
        ],
      },
      {
        id: "b1-translate-plane", kind: "translate", source: "Tôi chưa bao giờ đi máy bay.", gloss: { es: "Nunca he viajado en avión." },
        accepted: ["I have never travelled by plane.", "I have never traveled by plane.", "I have never been on a plane.", "I have never flown.", "I have never taken a plane.", "I have never travelled by air.", "I have never traveled by air.",
          "I have never been on an airplane.", "I have never been on an aeroplane.", "I have never travelled by airplane.", "I have never traveled by airplane.",
          "I have never taken a flight.", "I have never flown on a plane."],
      },
      { id: "b1-dictation-meeting", kind: "dictation", accepted: ["The meeting has been moved to next Tuesday."] },
      { id: "b1-dictation-call", kind: "dictation", accepted: ["She said she would call me after work.", "She said that she would call me after work."] },
    ],
  },
];
