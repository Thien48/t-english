import listeningNotes from "../option-notes/listening.json" with { type: "json" };
import { notesFor, type LocalizedNote } from "../../lib/option-notes";
import { additionalListeningLessons } from "./additional-lessons";
import { listeningVocabulary, type ListeningWord } from "./vocabulary";
import type { LearningContentLocale } from "@/i18n/messages";
import type { GapFillExercise } from "./gap-fill";
export type AudioCue = { text: string; start: number; end: number };
export interface ListeningLesson {
 id: string; level: "A2" | "B1"; title: string; script: string; vocabulary: ListeningWord[]; support: Record<LearningContentLocale,string>;
 audio: { src: string; duration: number; reader: string; source: string; rights: string; cues: AudioCue[]; transcript: AudioCue[] };
 questions: { id: string; prompt: string; options: [string,string,string]; correctIndex: number; evidence: string; explanation: Record<LearningContentLocale,string>; optionNotes?: (LocalizedNote | null)[] }[];
 gapExercises?: readonly GapFillExercise[];
 dictationSentences?: readonly string[];
}
// Human LibriVox recordings; preparation and provenance: docs/listening-audio.md.
const authoredLessons: ListeningLesson[] = [
  {
    "id": "fox-grapes",
    vocabulary: listeningVocabulary["fox-grapes"],
    "level": "A2",
    "title": "The Fox and the Grapes",
    "script": "A hungry Fox saw some fine bunches of Grapes hanging from a vine that was trained along a high trellis, and did his best to reach them by jumping as high as he could into the air. But it was all in vain, for they were just out of reach: so he gave up trying, and walked away with an air of dignity and unconcern, remarking, \"I thought those Grapes were ripe, but I see now they are quite sour.\"",
    "support": {
      "en": "A hungry fox cannot reach some grapes on a high vine. He gives up and claims that they are sour.",
      "vi": "Cáo đói không với tới những chùm nho trên giàn cao. Cáo bỏ cuộc và nói rằng nho chua.",
      "es": "Un zorro hambriento no alcanza unas uvas en una vid alta. Se rinde y dice que están agrias."
    },
    "questions": [
      {
        "id": "food",
        "prompt": "What does the Fox want to eat?",
        "options": [
          "Grapes",
          "Apples",
          "Bread"
        ],
        "correctIndex": 0,
        "evidence": "A hungry Fox saw some fine bunches of Grapes",
        "explanation": {
          "en": "The hungry Fox sees bunches of grapes.",
          "vi": "Cáo đói nhìn thấy những chùm nho.",
          "es": "El zorro hambriento ve racimos de uvas."
        }
      },
      {
        "id": "place",
        "prompt": "Where are the grapes?",
        "options": [
          "On the ground",
          "On a high trellis",
          "In a basket"
        ],
        "correctIndex": 1,
        "evidence": "a high trellis",
        "explanation": {
          "en": "The vine is trained along a high trellis.",
          "vi": "Dây nho được trồng trên giàn cao.",
          "es": "La vid crece sobre una espaldera alta."
        }
      },
      {
        "id": "action",
        "prompt": "How does the Fox try to reach them?",
        "options": [
          "By climbing a tree",
          "By asking for help",
          "By jumping"
        ],
        "correctIndex": 2,
        "evidence": "and did his best to reach them by jumping as high as he could into the air.",
        "explanation": {
          "en": "He jumps as high as he can.",
          "vi": "Cáo nhảy cao hết sức để với tới nho.",
          "es": "Salta tan alto como puede."
        }
      },
      {
        "id": "result",
        "prompt": "Does the Fox reach the grapes?",
        "options": [
          "Yes, immediately",
          "No, they are out of reach",
          "Yes, with help"
        ],
        "correctIndex": 1,
        "evidence": "they were just out of reach",
        "explanation": {
          "en": "The grapes remain beyond his reach.",
          "vi": "Những chùm nho vẫn nằm ngoài tầm với của cáo.",
          "es": "Las uvas siguen fuera de su alcance."
        }
      },
      {
        "id": "claim",
        "prompt": "What does the Fox finally say about the grapes?",
        "options": [
          "They are sour",
          "They are sweet",
          "They are missing"
        ],
        "correctIndex": 0,
        "evidence": "I thought those Grapes were ripe, but I see now they are quite sour.",
        "explanation": {
          "en": "He calls the grapes sour after giving up.",
          "vi": "Sau khi bỏ cuộc, cáo nói nho chua.",
          "es": "Tras rendirse, dice que las uvas están agrias."
        }
      }
    ],
    "audio": {
      "src": "/audio/listening/fox-grapes.wav",
      "duration": 25,
      "reader": "Joplin James",
      "source": "https://librivox.org/aesops-fables-volume-1-fables-1-25/",
      "rights": "https://librivox.org/pages/public-domain/",
      "cues": [
        {
          "text": "A hungry Fox saw some fine bunches of Grapes",
          "start": 0,
          "end": 3.08
        },
        {
          "text": "hanging from a vine that was trained along a high trellis",
          "start": 3.0,
          "end": 6.6
        },
        {
          "text": "and did his best to reach them by jumping as high as he could into the air.",
          "start": 6.6,
          "end": 11.05
        },
        {
          "text": "But it was all in vain, for they were just out of reach:",
          "start": 11.1,
          "end": 14.65
        },
        {
          "text": "I thought those Grapes were ripe, but I see now they are quite sour.",
          "start": 20.5,
          "end": 25
        }
      ],
      "transcript": [
        {
          "text": "A hungry Fox saw some fine bunches of Grapes",
          "start": 0,
          "end": 3.05
        },
        {
          "text": "hanging from a vine that was trained along a high trellis,",
          "start": 3.05,
          "end": 6.6
        },
        {
          "text": "and did his best to reach them by jumping as high as he could into the air.",
          "start": 6.6,
          "end": 11.1
        },
        {
          "text": "But it was all in vain, for they were just out of reach:",
          "start": 11.1,
          "end": 14.75
        },
        {
          "text": "so he gave up trying, and walked away with an air of dignity and unconcern,",
          "start": 14.75,
          "end": 19.5
        },
        {
          "text": "remarking, \"I thought those Grapes were ripe, but I see now they are quite sour.\"",
          "start": 19.5,
          "end": 25
        }
      ]
    }
  },
  {
    "id": "wind-sun",
    vocabulary: listeningVocabulary["wind-sun"],
    "level": "B1",
    "title": "The North Wind and the Sun",
    "script": "A dispute arose between the North Wind and the Sun, each claiming that he was stronger than the other. At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak. The North Wind had the first try; and, gathering up all his force for the attack, he came whirling furiously down upon the man, and caught up his cloak as though he would wrest it from him by one single effort: but the harder he blew, the more closely the man wrapped it around himself. Then came the turn of the Sun. At first he beamed gently upon the traveller, who soon unclasped his cloak and walked on with it hanging loosely about his shoulders: then he shone forth in his full strength, and the man, before he had gone many steps, was glad to throw his cloak right off and complete his journey more lightly clad. Persuasion is better than force.",
    "support": {
      "en": "The Wind and the Sun compete to make a traveller remove his cloak. The Wind makes him hold it tighter; the warm Sun succeeds. Persuasion is better than force.",
      "vi": "Gió Bắc và Mặt Trời thi xem ai khiến người lữ hành cởi áo choàng. Gió càng thổi, người ấy càng quấn áo chặt. Mặt Trời tỏa nắng và thành công. Thuyết phục tốt hơn ép buộc.",
      "es": "El viento y el sol compiten para que un viajero se quite la capa. El viento hace que la apriete; el sol lo consigue con su calor. Persuadir es mejor que forzar."
    },
    "questions": [
      {
        "id": "dispute",
        "prompt": "What are the Wind and the Sun arguing about?",
        "options": [
          "Who is older",
          "Who is stronger",
          "Who is faster"
        ],
        "correctIndex": 1,
        "evidence": "A dispute arose between the North Wind and the Sun, each claiming that he was stronger than the other.",
        "explanation": {
          "en": "Both claim to be stronger than the other.",
          "vi": "Cả hai đều cho rằng mình mạnh hơn đối phương.",
          "es": "Ambos afirman ser más fuertes que el otro."
        }
      },
      {
        "id": "test",
        "prompt": "What must they make the traveller remove?",
        "options": [
          "His shoes",
          "His hat",
          "His cloak"
        ],
        "correctIndex": 2,
        "evidence": "At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.",
        "explanation": {
          "en": "Their test is to make him take off his cloak.",
          "vi": "Thử thách là khiến người lữ hành cởi áo choàng.",
          "es": "La prueba consiste en hacer que se quite la capa."
        }
      },
      {
        "id": "order",
        "prompt": "Who tries first?",
        "options": [
          "The North Wind",
          "The Sun",
          "The traveller"
        ],
        "correctIndex": 0,
        "evidence": "The North Wind had the first try;",
        "explanation": {
          "en": "The North Wind has the first try.",
          "vi": "Gió Bắc được thử trước.",
          "es": "El viento del norte lo intenta primero."
        }
      },
      {
        "id": "reaction",
        "prompt": "What happens when the Wind blows harder?",
        "options": [
          "The man removes his cloak",
          "The man holds his cloak more closely",
          "The man runs home"
        ],
        "correctIndex": 1,
        "evidence": "the harder he blew, the more closely the man wrapped it around himself",
        "explanation": {
          "en": "The man wraps the cloak more closely around himself.",
          "vi": "Người lữ hành quấn áo choàng chặt hơn quanh mình.",
          "es": "El hombre se envuelve más en la capa."
        }
      },
      {
        "id": "moral",
        "prompt": "What is the lesson of the story?",
        "options": [
          "Force is always best",
          "Never travel alone",
          "Persuasion is better than force"
        ],
        "correctIndex": 2,
        "evidence": "Persuasion is better than force.",
        "explanation": {
          "en": "The Sun succeeds with warmth rather than force.",
          "vi": "Mặt Trời thành công bằng sự ấm áp; thuyết phục tốt hơn ép buộc.",
          "es": "El sol triunfa con su calor: persuadir es mejor que forzar."
        }
      }
    ],
    "audio": {
      "src": "/audio/listening/wind-sun.wav",
      "duration": 56.0,
      "reader": "Alice Elizabeth Still",
      "source": "https://librivox.org/aesops-fables-volume-1-fables-1-25/",
      "rights": "https://librivox.org/pages/public-domain/",
      "cues": [
        {
          "text": "A dispute arose between the North Wind and the Sun, each claiming that he was stronger than the other.",
          "start": 0,
          "end": 6.55
        },
        {
          "text": "At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.",
          "start": 6.65,
          "end": 13.65
        },
        {
          "text": "The North Wind had the first try;",
          "start": 13.65,
          "end": 15.8
        },
        {
          "text": "Then came the turn of the Sun.",
          "start": 32.5,
          "end": 34.5
        },
        {
          "text": "Persuasion is better than force.",
          "start": 53.25,
          "end": 56
        }
      ],
      "transcript": [
        {
          "text": "A dispute arose between the North Wind and the Sun, each claiming that he was stronger than the other.",
          "start": 0,
          "end": 6.7
        },
        {
          "text": "At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.",
          "start": 6.7,
          "end": 13.65
        },
        {
          "text": "The North Wind had the first try; and, gathering up all his force for the attack,",
          "start": 13.65,
          "end": 18.8
        },
        {
          "text": "he came whirling furiously down upon the man, and caught up his cloak as though he would wrest it from him by one single effort:",
          "start": 18.8,
          "end": 28.05
        },
        {
          "text": "but the harder he blew, the more closely the man wrapped it around himself.",
          "start": 28.05,
          "end": 32.5
        },
        {
          "text": "Then came the turn of the Sun.",
          "start": 32.5,
          "end": 34.65
        },
        {
          "text": "At first he beamed gently upon the traveller, who soon unclasped his cloak and walked on with it hanging loosely about his shoulders:",
          "start": 34.65,
          "end": 42.8
        },
        {
          "text": "then he shone forth in his full strength,",
          "start": 42.8,
          "end": 45.35
        },
        {
          "text": "and the man, before he had gone many steps, was glad to throw his cloak right off and complete his journey more lightly clad.",
          "start": 45.35,
          "end": 53.25
        },
        {
          "text": "Persuasion is better than force.",
          "start": 53.25,
          "end": 56
        }
      ]
    }
  },
  ...additionalListeningLessons,
];
export const listeningLessons: ListeningLesson[] = authoredLessons.map(lesson => ({
  ...lesson, questions: lesson.questions.map(question => ({ ...question, optionNotes: notesFor(listeningNotes, `${lesson.id}/${question.id}`, question.options, question.correctIndex) })),
}));
export { audioCue } from "./audio-logic";
