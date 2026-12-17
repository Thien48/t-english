import { withOptionNotes } from "./with-option-notes";
import type { LearningContentLocale } from "@/i18n/messages";
import type { Segment } from "./use-script-speech";
import type { AudioSource } from "./exam-listening-logic";
import type { Graphic } from "./phase2-listening";

// Original practice scripts in the style of TOEIC Listening Parts 2–4. They are read by the browser's
// synthesized voice (no human recording) and are not official test material or affiliated with ETS.
type Localized = Record<LearningContentLocale, string>;
export type Part2Item = { id: string; prompt: string; responses: [string, string, string]; correctIndex: number; explanation: Localized; optionNotes?: (Localized | null)[] };
export type ToeicQuestion = { id: string; prompt: string; options: [string, string, string, string]; correctIndex: number; explanation: Localized; optionNotes?: (Localized | null)[]; /** Exact script text that supports the answer (LISTENING-009 sets; checked by unit tests). */ evidence?: string;
  /** LISTENING-010: what the question needs. "graphic" answers come from the graphic plus the talk; "implied" answers are never said directly. */
  kind?: "detail" | "graphic" | "implied"; /** Exact text of the graphic that supports a "graphic" question. */ graphicEvidence?: string };
/** Editorial study level; the A1–A2+ sets (LISTENING-009) also say how they are voiced. */
type SetLevel = "A1" | "A2" | "A2+" | "B1" | "B2";
export type ToeicListeningSet =
  | { id: string; level: SetLevel; title: string; part: 2; items: Part2Item[]; audioSource?: AudioSource }
  | { id: string; level: SetLevel; title: string; part: 3 | 4; lines: Segment[]; questions: ToeicQuestion[]; audioSource?: AudioSource; /** LISTENING-010: a table, schedule or plan the questions refer to; always has a text version. */ graphic?: Graphic;
      /** CONTENT-017: general English, not exam practice; shown in the "Everyday" collection without TOEIC labels. */ style?: "everyday" };

const authoredToeicListeningSets: readonly ToeicListeningSet[] = [
  {
    id: "toeic-l-part2-office", level: "B1", part: 2, title: "Question–response at the office",
    items: [
      { id: "boxes", prompt: "Where should I put these boxes?", responses: ["Next to the printer, please.", "Yes, I bought them yesterday.", "About twenty kilos."], correctIndex: 0,
        explanation: { vi: "Câu hỏi ‘Where’ cần một địa điểm. (B) trả lời Yes/No, (C) nói về cân nặng.", en: "A ‘Where’ question needs a place. (B) is a yes/no answer and (C) gives a weight.", es: "Una pregunta con ‘Where’ pide un lugar. (B) responde sí/no y (C) da un peso." } },
      { id: "training", prompt: "When does the training session start?", responses: ["In Conference Room B.", "At two thirty.", "Mr. Tanaka is leading it."], correctIndex: 1,
        explanation: { vi: "‘When’ hỏi thời gian. (A) trả lời ‘Where’, (C) trả lời ‘Who’ — bẫy quen thuộc của Part 2.", en: "‘When’ asks for a time. (A) answers ‘Where’ and (C) answers ‘Who’ — classic Part 2 traps.", es: "‘When’ pide una hora. (A) responde ‘Where’ y (C) ‘Who’: trampas típicas de la Part 2." } },
      { id: "budget", prompt: "Who approved the new budget?", responses: ["It's much higher than last year's.", "By Friday at the latest.", "The finance director did."], correctIndex: 2,
        explanation: { vi: "‘Who’ cần một người hoặc chức danh. (A) lặp chủ đề ‘budget’ nhưng không trả lời câu hỏi.", en: "‘Who’ needs a person or job title. (A) repeats the topic but does not answer.", es: "‘Who’ pide una persona o cargo. (A) repite el tema sin responder." } },
      { id: "postponed", prompt: "Why was the meeting postponed?", responses: ["Because the manager is sick.", "It was very productive.", "Let's meet in the lobby."], correctIndex: 0,
        explanation: { vi: "‘Why’ cần lý do. (C) dùng lại từ ‘meet’ để đánh lừa — từ giống nhau không có nghĩa là đáp án đúng.", en: "‘Why’ needs a reason. (C) reuses ‘meet’ as a sound trap; repeated words are rarely the answer.", es: "‘Why’ pide una razón. (C) repite ‘meet’ como trampa; las palabras repetidas rara vez son la respuesta." } },
      { id: "taxi", prompt: "Would you like me to call a taxi?", responses: ["It was a long call.", "Thanks, but I'll walk.", "Yes, the taxi was late."], correctIndex: 1,
        explanation: { vi: "Đây là lời đề nghị giúp đỡ; từ chối lịch sự là câu trả lời tự nhiên. (A) và (C) lặp từ ‘call’, ‘taxi’ nhưng sai thì và sai ý.", en: "This is an offer; a polite refusal is natural. (A) and (C) repeat ‘call’ and ‘taxi’ but do not fit.", es: "Es un ofrecimiento; un rechazo cortés es natural. (A) y (C) repiten ‘call’ y ‘taxi’ pero no encajan." } },
      { id: "report", prompt: "You've finished the sales report, haven't you?", responses: ["The sales were in March.", "Report it to security.", "I'm still checking the figures."], correctIndex: 2,
        explanation: { vi: "Câu hỏi đuôi xác nhận việc đã xong chưa. Câu trả lời gián tiếp ‘vẫn đang kiểm tra số liệu’ nghĩa là chưa xong — kiểu đáp án rất hay gặp trong TOEIC.", en: "The tag question checks whether it is finished. ‘Still checking the figures’ is an indirect ‘no’, a very common TOEIC answer type.", es: "La pregunta coletilla confirma si está terminado. ‘Todavía reviso las cifras’ es un ‘no’ indirecto, muy común en el TOEIC." } },
    ],
  },
  {
    id: "toeic-l-meeting-room", level: "B1", part: 3, title: "Conversation: booking a meeting room",
    lines: [
      { speaker: "woman", text: "Hi, Daniel. I'd like to book the large meeting room for Thursday morning. We have clients visiting from Osaka." },
      { speaker: "man", text: "Let me check. I'm afraid it's already reserved until eleven. The small room is free, though." },
      { speaker: "woman", text: "The small room only seats six, and there will be ten of us. Could we start at eleven instead?" },
      { speaker: "man", text: "Sure, I'll book it from eleven to one. Do you need a projector?" },
      { speaker: "woman", text: "Yes, please. And could you arrange lunch for ten people at twelve thirty?" },
      { speaker: "man", text: "No problem. I'll send you a confirmation e-mail this afternoon." },
    ],
    questions: [
      { id: "why", prompt: "Why does the woman want to book a room?", options: ["To interview job applicants", "To meet visiting clients", "To hold a training session", "To celebrate a colleague's birthday"], correctIndex: 1,
        explanation: { vi: "Người nữ nói: ‘We have clients visiting from Osaka.’", en: "The woman says, ‘We have clients visiting from Osaka.’", es: "La mujer dice: ‘We have clients visiting from Osaka.’" } },
      { id: "small-room", prompt: "Why can't the woman use the small room?", options: ["It does not have a projector.", "It is being repaired.", "It is too small for the group.", "It is reserved all day."], correctIndex: 2,
        explanation: { vi: "‘The small room only seats six, and there will be ten of us.’ — phòng nhỏ không đủ chỗ cho 10 người.", en: "‘The small room only seats six, and there will be ten of us.’", es: "‘The small room only seats six, and there will be ten of us.’" } },
      { id: "afternoon", prompt: "What will the man do this afternoon?", options: ["Send a confirmation", "Call the clients", "Order a new projector", "Cancel a reservation"], correctIndex: 0,
        explanation: { vi: "Câu cuối: ‘I'll send you a confirmation e-mail this afternoon.’ Câu hỏi về hành động tiếp theo thường nằm ở cuối hội thoại.", en: "Last line: ‘I'll send you a confirmation e-mail this afternoon.’ Next-action questions are usually answered at the end.", es: "Última frase: ‘I'll send you a confirmation e-mail this afternoon.’ Las preguntas sobre la siguiente acción suelen responderse al final." } },
    ],
  },
  {
    id: "toeic-l-late-delivery", level: "B1", part: 3, title: "Conversation: a late delivery",
    lines: [
      { speaker: "man", text: "Good morning, this is Ray from Brightline Office Supplies. I'm calling about your order of printer paper." },
      { speaker: "woman", text: "Oh, good. It was supposed to arrive yesterday, and we've almost run out." },
      { speaker: "man", text: "I'm sorry about that. Our delivery van broke down, so some orders were delayed. Yours will arrive by three o'clock today." },
      { speaker: "woman", text: "That's a relief. Will there be an extra charge for the delay?" },
      { speaker: "man", text: "Not at all. In fact, we'll give you ten percent off your next order to apologize." },
      { speaker: "woman", text: "Thank you. I appreciate you letting me know." },
    ],
    questions: [
      { id: "purpose", prompt: "Why is the man calling?", options: ["To confirm a payment", "To advertise a new product", "To explain a delivery delay", "To ask for directions"], correctIndex: 2,
        explanation: { vi: "Anh ấy gọi về đơn giấy in đến trễ và giải thích lý do. Mục đích cuộc gọi thường nằm ở 1–2 câu đầu.", en: "He calls about the late paper order and explains why. The purpose is usually in the first lines.", es: "Llama por el pedido de papel retrasado y explica el motivo. El propósito suele estar al principio." } },
      { id: "cause", prompt: "What caused the problem?", options: ["A vehicle broke down.", "The paper was out of stock.", "The address was wrong.", "A worker was sick."], correctIndex: 0,
        explanation: { vi: "‘Our delivery van broke down’ — ‘van’ được diễn đạt lại thành ‘vehicle’.", en: "‘Our delivery van broke down’ — ‘van’ is paraphrased as ‘vehicle’.", es: "‘Our delivery van broke down’: ‘van’ se parafrasea como ‘vehicle’." } },
      { id: "offer", prompt: "What does the man offer?", options: ["Free delivery", "A discount on a future order", "A full refund", "Extra printer paper"], correctIndex: 1,
        explanation: { vi: "‘we'll give you ten percent off your next order’ — giảm giá cho đơn hàng sau.", en: "‘we'll give you ten percent off your next order’.", es: "‘we'll give you ten percent off your next order’." } },
    ],
  },
  {
    id: "toeic-l-store-announcement", level: "B2", part: 4, title: "Talk: a store announcement",
    lines: [
      { speaker: "narrator", text: "Attention, shoppers. Thank you for visiting Harbor Home Store. Today only, all kitchen appliances on the second floor are thirty percent off." },
      { speaker: "narrator", text: "If you are a member of our rewards program, you can also collect double points on every purchase." },
      { speaker: "narrator", text: "Please note that our café on the ground floor will close early today, at four P.M., for maintenance." },
      { speaker: "narrator", text: "For help finding any item, please speak to a staff member in a green uniform. Thank you for shopping with us." },
    ],
    questions: [
      { id: "where", prompt: "Where is the announcement being made?", options: ["At an airport", "At a home goods store", "At a restaurant", "At a train station"], correctIndex: 1,
        explanation: { vi: "‘Attention, shoppers… Harbor Home Store’ cùng ‘kitchen appliances’ cho thấy đây là cửa hàng đồ gia dụng.", en: "‘Attention, shoppers… Harbor Home Store’ and ‘kitchen appliances’ show it is a home goods store.", es: "‘Attention, shoppers… Harbor Home Store’ y ‘kitchen appliances’ indican una tienda de artículos para el hogar." } },
      { id: "today", prompt: "What is available today only?", options: ["Free coffee", "Free delivery", "A cooking class", "A discount on kitchen appliances"], correctIndex: 3,
        explanation: { vi: "‘Today only, all kitchen appliances… are thirty percent off.’", en: "‘Today only, all kitchen appliances… are thirty percent off.’", es: "‘Today only, all kitchen appliances… are thirty percent off.’" } },
      { id: "cafe", prompt: "Why will the café close early?", options: ["Because of maintenance work", "Because of a staff meeting", "Because it is a holiday", "Because of a special event"], correctIndex: 0,
        explanation: { vi: "‘will close early today, at four P.M., for maintenance.’", en: "‘will close early today, at four P.M., for maintenance.’", es: "‘will close early today, at four P.M., for maintenance.’" } },
    ],
  },
];
export const toeicListeningSets: readonly ToeicListeningSet[] = withOptionNotes(authoredToeicListeningSets);
