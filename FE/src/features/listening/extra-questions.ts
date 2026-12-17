import { notesFor } from "../../lib/option-notes";
import listeningNotes from "../option-notes/listening.json" with { type: "json" };
import type { ListeningLesson } from "./catalog";

// Additional original questions, each grounded by an exact script excerpt.
const authoredQuestions: Record<string, ListeningLesson["questions"]> = {
  "saturday-picnic": [
    {
      "id": "speaker",
      "prompt": "Who is leaving the message?",
      "options": [
        "Maya",
        "Sofia",
        "Alex"
      ],
      "correctIndex": 0,
      "evidence": "Hi Leo, it's Maya.",
      "explanation": {
        "en": "The speaker introduces herself as Maya.",
        "vi": "Người nói tự giới thiệu là Maya.",
        "es": "La persona que habla se presenta como Maya."
      }
    },
    {
      "id": "listener",
      "prompt": "Who is the invitation for?",
      "options": [
        "Anna",
        "Leo",
        "Sam"
      ],
      "correctIndex": 1,
      "evidence": "Hi Leo, it's Maya.",
      "explanation": {
        "en": "Maya begins by greeting Leo.",
        "vi": "Maya bắt đầu bằng lời chào Leo.",
        "es": "Maya empieza saludando a Leo."
      }
    }
  ],
  "book-club-change": [
    {
      "id": "usual-time",
      "prompt": "When is the usual book club meeting?",
      "options": [
        "Friday at six",
        "Saturday at ten",
        "Thursday at eight"
      ],
      "correctIndex": 0,
      "evidence": "Our usual meeting on Friday at six has been moved because the library room needs repairs.",
      "explanation": {
        "en": "The usual meeting is Friday at six; this week it changes.",
        "vi": "Lịch họp thường lệ là thứ Sáu lúc 6 giờ; tuần này lịch được đổi.",
        "es": "La reunión habitual es el viernes a las seis; esta semana cambia."
      }
    },
    {
      "id": "new-time",
      "prompt": "When is the meeting this week?",
      "options": [
        "Friday at ten",
        "Saturday at ten",
        "Sunday at six"
      ],
      "correctIndex": 1,
      "evidence": "This week, we'll meet on Saturday at ten in the community garden.",
      "explanation": {
        "en": "This week they meet on Saturday at ten.",
        "vi": "Tuần này họ gặp lúc 10 giờ thứ Bảy.",
        "es": "Esta semana se reúnen el sábado a las diez."
      }
    }
  ]
};

export const extraListeningQuestions: Record<string, ListeningLesson["questions"]> = Object.fromEntries(Object.entries(authoredQuestions).map(([lesson, questions]) =>
  [lesson, questions.map(question => ({ ...question, optionNotes: notesFor(listeningNotes, `${lesson}/${question.id}`, question.options, question.correctIndex) }))]));
