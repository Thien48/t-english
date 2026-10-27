import type { ListeningLesson } from "./catalog";
import type { GapFillExercise } from "./gap-fill";
// LISTENING-007: provenance and timing in docs/listening-audio.md.
export const additionalListeningLessons: ListeningLesson[] = [
  {
    "id": "goose-golden-eggs",
    "level": "B1",
    "title": "The Goose That Laid the Golden Eggs",
    "script": "A Man and his Wife had the good fortune to possess a Goose which laid a Golden Egg every day. Lucky though they were, they soon began to think that they were not getting rich fast enough, and, imagining the bird must be made of gold inside, they decided to kill it in order to secure the whole store of precious metal at once. But when they cut it open they found it was just like any other goose. Thus, they neither got rich all at once, as they had hoped, nor enjoyed any longer the daily addition to their wealth. Much wants more and loses all.",
    "support": {
      "en": "A couple own a Goose that lays a golden egg every day. Wanting wealth faster, they kill it to look for gold inside, but lose their daily source of wealth.",
      "vi": "Một cặp vợ chồng có con ngỗng đẻ trứng vàng mỗi ngày. Muốn giàu nhanh hơn, họ giết ngỗng để lấy vàng bên trong, nhưng chỉ đánh mất nguồn của cải hằng ngày.",
      "es": "Una pareja tiene una oca que pone un huevo de oro cada día. Por querer enriquecerse más rápido, la mata buscando oro dentro y pierde su fuente diaria de riqueza."
    },
    "vocabulary": [
      {
        "word": "fortune",
        "ipa": "/ˈfɔː.tʃuːn/",
        "meaning": {
          "en": "Luck; here, a lucky situation",
          "vi": "May mắn; ở đây là việc có con ngỗng quý",
          "es": "Suerte; aquí, una situación afortunada"
        },
        "clip": "the good fortune",
        "start": 1.4,
        "end": 2.5,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/fortune"
      },
      {
        "word": "possess",
        "ipa": "/pəˈzes/",
        "meaning": {
          "en": "To have or own something",
          "vi": "Có, sở hữu một thứ gì đó",
          "es": "Tener o poseer algo"
        },
        "clip": "to possess a Goose",
        "start": 2.32,
        "end": 3.75,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/possess"
      },
      {
        "word": "Goose",
        "ipa": "/ɡuːs/",
        "meaning": {
          "en": "A large water bird with a long neck",
          "vi": "Con ngỗng, loài chim nước có cổ dài",
          "es": "Oca; ave acuática grande de cuello largo"
        },
        "clip": "a Goose",
        "start": 3,
        "end": 3.75,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/goose"
      },
      {
        "word": "Golden",
        "ipa": "/ˈɡəʊl.dən/",
        "meaning": {
          "en": "Made of gold in this story",
          "vi": "Bằng vàng trong câu chuyện này",
          "es": "Hecho de oro en este relato"
        },
        "clip": "a Golden Egg every day.",
        "start": 4.3,
        "end": 6.5,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/golden"
      },
      {
        "word": "precious",
        "ipa": "/ˈpreʃ.əs/",
        "meaning": {
          "en": "Very valuable",
          "vi": "Quý giá, có giá trị cao",
          "es": "Precioso; de gran valor"
        },
        "clip": "precious metal at once.",
        "start": 20.15,
        "end": 21.9,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/precious"
      },
      {
        "word": "wealth",
        "ipa": "/welθ/",
        "meaning": {
          "en": "Money and valuable possessions",
          "vi": "Của cải, tiền bạc và tài sản có giá trị",
          "es": "Riqueza; dinero y bienes valiosos"
        },
        "clip": "the daily addition to their wealth.",
        "start": 32.25,
        "end": 34.35,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/wealth"
      }
    ],
    "audio": {
      "src": "/audio/listening/goose-golden-eggs.wav",
      "duration": 37.85,
      "reader": "Joplin James",
      "source": "https://librivox.org/aesops-fables-volume-1-fables-1-25/",
      "rights": "https://librivox.org/pages/public-domain/",
      "cues": [
        {
          "text": "A Man and his Wife had the good fortune to possess a Goose which laid a Golden Egg every day.",
          "start": 0,
          "end": 6.6
        },
        {
          "text": "Lucky though they were, they soon began to think that they were not getting rich fast enough",
          "start": 7.1,
          "end": 12.5
        },
        {
          "text": "they decided to kill it in order to secure the whole store of precious metal at once.",
          "start": 16.5,
          "end": 22
        },
        {
          "text": "But when they cut it open they found it was just like any other goose.",
          "start": 22.2,
          "end": 26.9
        },
        {
          "text": "Much wants more and loses all.",
          "start": 34.9,
          "end": 37.85
        }
      ],
      "transcript": [
        {
          "text": "A Man and his Wife had the good fortune to possess a Goose which laid a Golden Egg every day.",
          "start": 0,
          "end": 7.1
        },
        {
          "text": "Lucky though they were, they soon began to think that they were not getting rich fast enough,",
          "start": 7.1,
          "end": 12.5
        },
        {
          "text": "and, imagining the bird must be made of gold inside,",
          "start": 12.5,
          "end": 16.5
        },
        {
          "text": "they decided to kill it in order to secure the whole store of precious metal at once.",
          "start": 16.5,
          "end": 22.2
        },
        {
          "text": "But when they cut it open they found it was just like any other goose.",
          "start": 22.2,
          "end": 27
        },
        {
          "text": "Thus, they neither got rich all at once, as they had hoped,",
          "start": 27,
          "end": 30.65
        },
        {
          "text": "nor enjoyed any longer the daily addition to their wealth.",
          "start": 30.65,
          "end": 34.9
        },
        {
          "text": "Much wants more and loses all.",
          "start": 34.9,
          "end": 37.85
        }
      ]
    },
    "questions": [
      {
        "id": "frequency",
        "prompt": "How often did the Goose lay a golden egg?",
        "options": [
          "Every week",
          "Every day",
          "Only once"
        ],
        "correctIndex": 1,
        "evidence": "A Man and his Wife had the good fortune to possess a Goose which laid a Golden Egg every day.",
        "explanation": {
          "en": "The Goose laid a golden egg every day.",
          "vi": "Con ngỗng đẻ một quả trứng vàng mỗi ngày.",
          "es": "La oca ponía un huevo de oro cada día."
        }
      },
      {
        "id": "problem",
        "prompt": "Why were the owners dissatisfied?",
        "options": [
          "They wanted to become rich faster",
          "The Goose had stopped laying eggs",
          "They wanted a different bird"
        ],
        "correctIndex": 0,
        "evidence": "Lucky though they were, they soon began to think that they were not getting rich fast enough",
        "explanation": {
          "en": "They thought their wealth was not growing fast enough.",
          "vi": "Họ cho rằng mình giàu lên chưa đủ nhanh.",
          "es": "Creían que no se estaban enriqueciendo lo bastante rápido."
        }
      },
      {
        "id": "belief",
        "prompt": "What did they imagine was inside the bird?",
        "options": [
          "Food",
          "Silver",
          "Gold"
        ],
        "correctIndex": 2,
        "evidence": "imagining the bird must be made of gold inside",
        "explanation": {
          "en": "They imagined the whole bird was made of gold inside.",
          "vi": "Họ tưởng bên trong con ngỗng làm bằng vàng.",
          "es": "Imaginaban que el interior del ave era de oro."
        }
      },
      {
        "id": "discovery",
        "prompt": "What did they find when they cut the Goose open?",
        "options": [
          "An ordinary goose",
          "A store of gold",
          "More golden eggs"
        ],
        "correctIndex": 0,
        "evidence": "But when they cut it open they found it was just like any other goose.",
        "explanation": {
          "en": "It was just like any other goose.",
          "vi": "Bên trong nó cũng như những con ngỗng khác.",
          "es": "Era igual que cualquier otra oca."
        }
      },
      {
        "id": "loss",
        "prompt": "What did they lose after killing the Goose?",
        "options": [
          "Their house",
          "Their daily increase in wealth",
          "All the eggs they had already sold"
        ],
        "correctIndex": 1,
        "evidence": "nor enjoyed any longer the daily addition to their wealth.",
        "explanation": {
          "en": "They no longer received the daily addition to their wealth.",
          "vi": "Họ không còn nguồn tài sản tăng thêm mỗi ngày.",
          "es": "Ya no recibían el aumento diario de su riqueza."
        }
      }
    ]
  },
  {
    "id": "horse-groom",
    "level": "A2",
    "title": "The Horse and the Groom",
    "script": "There was once a Groom who used to spend long hours clipping and combing the Horse of which he had charge, but who daily stole a portion of his allowance of oats, and sold it for his own profit. The Horse gradually got into worse and worse condition, and at last cried to the Groom, \"If you really want me to look sleek and well, you must comb me less and feed me more.\"",
    "support": {
      "en": "A Groom spends hours making a Horse look tidy but steals some of its oats and sells them. The Horse becomes unhealthy and asks for less combing and more food.",
      "vi": "Người chăm ngựa dành hàng giờ chải chuốt nhưng lấy trộm yến mạch của ngựa để bán. Ngựa ngày càng yếu, nên yêu cầu được chải ít đi và cho ăn nhiều hơn.",
      "es": "Un mozo dedica horas a peinar a un caballo, pero roba parte de su avena para venderla. El caballo empeora y pide menos peinado y más comida."
    },
    "vocabulary": [
      {
        "word": "Groom",
        "ipa": "/ɡruːm/",
        "meaning": {
          "en": "Someone employed to care for horses",
          "vi": "Người làm công chăm sóc ngựa",
          "es": "Persona empleada para cuidar caballos"
        },
        "clip": "a Groom",
        "start": 0.82,
        "end": 1.55,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/groom"
      },
      {
        "word": "combing",
        "ipa": "/ˈkəʊ.mɪŋ/",
        "meaning": {
          "en": "Making hair tidy with a comb",
          "vi": "Chải lông cho gọn bằng lược",
          "es": "Peinar el pelo con un peine"
        },
        "clip": "clipping and combing",
        "start": 3.36,
        "end": 4.48,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/comb"
      },
      {
        "word": "allowance",
        "ipa": "/əˈlaʊ.əns/",
        "meaning": {
          "en": "A regular amount given; here, a ration of food",
          "vi": "Phần được cấp định kỳ; ở đây là khẩu phần thức ăn",
          "es": "Cantidad asignada; aquí, una ración de comida"
        },
        "clip": "his allowance of oats",
        "start": 8.22,
        "end": 9.45,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/allowance"
      },
      {
        "word": "oats",
        "ipa": "/əʊts/",
        "meaning": {
          "en": "A grain used as food for horses",
          "vi": "Yến mạch, loại hạt dùng làm thức ăn cho ngựa",
          "es": "Avena; cereal usado para alimentar caballos"
        },
        "clip": "of oats",
        "start": 8.82,
        "end": 9.45,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/oats"
      },
      {
        "word": "profit",
        "ipa": "/ˈprɒf.ɪt/",
        "meaning": {
          "en": "Money gained from selling something",
          "vi": "Lợi nhuận thu được từ việc bán hàng",
          "es": "Ganancia obtenida al vender algo"
        },
        "clip": "for his own profit.",
        "start": 10.15,
        "end": 11.45,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/profit"
      },
      {
        "word": "sleek",
        "ipa": "/sliːk/",
        "meaning": {
          "en": "Smooth, shiny and healthy-looking",
          "vi": "Mượt, bóng và trông khỏe mạnh",
          "es": "Liso, brillante y de aspecto saludable"
        },
        "clip": "to look sleek and well",
        "start": 18.55,
        "end": 20.15,
        "reference": "https://dictionary.cambridge.org/pronunciation/english/sleek"
      }
    ],
    "audio": {
      "src": "/audio/listening/horse-groom.wav",
      "duration": 23.05,
      "reader": "Kristin LeMoine",
      "source": "https://librivox.org/aesops-fables-volume-1-fables-1-25/",
      "rights": "https://librivox.org/pages/public-domain/",
      "cues": [
        {
          "text": "There was once a Groom who used to spend long hours",
          "start": 0,
          "end": 3.36
        },
        {
          "text": "clipping and combing the Horse of which he had charge,",
          "start": 3.36,
          "end": 6.6
        },
        {
          "text": "but who daily stole a portion of his allowance of oats,",
          "start": 6.6,
          "end": 9.5
        },
        {
          "text": "and sold it for his own profit.",
          "start": 9.5,
          "end": 11.6
        },
        {
          "text": "If you really want me to look sleek and well, you must comb me less and feed me more.",
          "start": 17.55,
          "end": 23.05
        }
      ],
      "transcript": [
        {
          "text": "There was once a Groom who used to spend long hours",
          "start": 0,
          "end": 3.36
        },
        {
          "text": "clipping and combing the Horse of which he had charge,",
          "start": 3.36,
          "end": 6.6
        },
        {
          "text": "but who daily stole a portion of his allowance of oats,",
          "start": 6.6,
          "end": 9.5
        },
        {
          "text": "and sold it for his own profit.",
          "start": 9.5,
          "end": 12.15
        },
        {
          "text": "The Horse gradually got into worse and worse condition,",
          "start": 12.15,
          "end": 15.3
        },
        {
          "text": "and at last cried to the Groom,",
          "start": 15.3,
          "end": 17.55
        },
        {
          "text": "\"If you really want me to look sleek and well,",
          "start": 17.55,
          "end": 20.15
        },
        {
          "text": "you must comb me less and feed me more.\"",
          "start": 20.15,
          "end": 23.05
        }
      ]
    },
    "questions": [
      {
        "id": "work",
        "prompt": "What did the Groom spend long hours doing?",
        "options": [
          "Training the Horse to race",
          "Clipping and combing the Horse",
          "Growing oats"
        ],
        "correctIndex": 1,
        "evidence": "clipping and combing the Horse of which he had charge",
        "explanation": {
          "en": "He spent his time clipping and combing the Horse.",
          "vi": "Người chăm ngựa dành nhiều giờ cắt tỉa và chải lông ngựa.",
          "es": "Pasaba mucho tiempo recortando y peinando al caballo."
        }
      },
      {
        "id": "theft",
        "prompt": "What did the Groom steal?",
        "options": [
          "Some of the Horse's oats",
          "The Horse's comb",
          "Money from a visitor"
        ],
        "correctIndex": 0,
        "evidence": "but who daily stole a portion of his allowance of oats",
        "explanation": {
          "en": "He stole part of the oats intended for the Horse.",
          "vi": "Anh ta lấy trộm một phần yến mạch dành cho ngựa.",
          "es": "Robaba parte de la avena destinada al caballo."
        }
      },
      {
        "id": "sale",
        "prompt": "Why did he sell what he stole?",
        "options": [
          "To buy a better comb",
          "To pay for more food",
          "For his own profit"
        ],
        "correctIndex": 2,
        "evidence": "and sold it for his own profit.",
        "explanation": {
          "en": "The sale brought profit to the Groom himself.",
          "vi": "Anh ta bán phần lấy trộm để thu lợi cho bản thân.",
          "es": "Vendía lo robado para obtener un beneficio propio."
        }
      },
      {
        "id": "condition",
        "prompt": "What happened to the Horse's condition?",
        "options": [
          "It improved quickly",
          "It became worse",
          "It stayed the same"
        ],
        "correctIndex": 1,
        "evidence": "The Horse gradually got into worse and worse condition",
        "explanation": {
          "en": "The Horse became less healthy as its food was taken.",
          "vi": "Sức khỏe của ngựa ngày càng kém đi khi thức ăn bị lấy mất.",
          "es": "La salud del caballo empeoraba al perder su alimento."
        }
      },
      {
        "id": "request",
        "prompt": "What did the Horse ask the Groom to do?",
        "options": [
          "Comb it more and feed it less",
          "Stop all care",
          "Comb it less and feed it more"
        ],
        "correctIndex": 2,
        "evidence": "you must comb me less and feed me more.",
        "explanation": {
          "en": "The Horse needed more food rather than more grooming.",
          "vi": "Ngựa cần được cho ăn nhiều hơn, thay vì chỉ được chải lông.",
          "es": "El caballo necesitaba más alimento y menos peinado."
        }
      }
    ]
  }
];
export const additionalGapExercises: Record<string, readonly GapFillExercise[]> = {
  "goose-golden-eggs": [
    {
      "id": "1",
      "clip": "A Man and his Wife had the good fortune to possess a Goose which laid a Golden Egg every day.",
      "sentence": "A Man and his Wife had the good fortune to possess a Goose which laid a Golden Egg every day.",
      "answer": "Golden"
    },
    {
      "id": "2",
      "clip": "Lucky though they were, they soon began to think that they were not getting rich fast enough",
      "sentence": "Lucky though they were, they soon began to think that they were not getting rich fast enough",
      "answer": "rich"
    },
    {
      "id": "3",
      "clip": "they decided to kill it in order to secure the whole store of precious metal at once.",
      "sentence": "they decided to kill it in order to secure the whole store of precious metal at once.",
      "answer": "metal"
    },
    {
      "id": "4",
      "clip": "But when they cut it open they found it was just like any other goose.",
      "sentence": "But when they cut it open they found it was just like any other goose.",
      "answer": "goose"
    },
    {
      "id": "5",
      "clip": "Much wants more and loses all.",
      "sentence": "Much wants more and loses all.",
      "answer": "more"
    }
  ],
  "horse-groom": [
    {
      "id": "1",
      "clip": "There was once a Groom who used to spend long hours",
      "sentence": "There was once a Groom who used to spend long hours",
      "answer": "Groom"
    },
    {
      "id": "2",
      "clip": "clipping and combing the Horse of which he had charge,",
      "sentence": "clipping and combing the Horse of which he had charge,",
      "answer": "combing"
    },
    {
      "id": "3",
      "clip": "but who daily stole a portion of his allowance of oats,",
      "sentence": "but who daily stole a portion of his allowance of oats,",
      "answer": "oats"
    },
    {
      "id": "4",
      "clip": "and sold it for his own profit.",
      "sentence": "and sold it for his own profit.",
      "answer": "profit"
    },
    {
      "id": "5",
      "clip": "If you really want me to look sleek and well, you must comb me less and feed me more.",
      "sentence": "If you really want me to look sleek and well, you must comb me less and feed me more.",
      "answer": "feed"
    }
  ]
};
export const additionalDictationSentences: Record<string, readonly string[]> = {
  "goose-golden-eggs": [
    "A Man and his Wife had the good fortune to possess a Goose which laid a Golden Egg every day.",
    "But when they cut it open they found it was just like any other goose.",
    "Much wants more and loses all."
  ],
  "horse-groom": [
    "There was once a Groom who used to spend long hours",
    "and sold it for his own profit.",
    "If you really want me to look sleek and well, you must comb me less and feed me more."
  ]
};
