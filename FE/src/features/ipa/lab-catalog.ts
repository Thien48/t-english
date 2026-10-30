export type IpaGroupSlug = "monophthongs" | "diphthongs" | "fricatives" | "plosives" | "affricates" | "approximants" | "lateral" | "nasals";

export interface IpaLesson {
  key: string;
  symbol: string;
  examples: [string, string, string];
  guide: string;
}

export interface IpaLessonGroup {
  slug: IpaGroupSlug;
  title: string;
  vietnamese: string;
  description: string;
  lessons: IpaLesson[];
}

export interface IpaVideo {
  id: string;
  title: string;
  source: string;
}

export const ipaVideoBySymbol: Record<string, IpaVideo> = {
  "/iː/": { id: "RZmGzSb-6OM", title: "Long vowel /iː/", source: "BBC Learning English" },
  "/ɪ/": { id: "TNFKG0yvDx4", title: "Short vowel /ɪ/", source: "BBC Learning English" },
  "/e/ or /ɛ/": { id: "hLN1cdSTDo8", title: "Short vowel /e/", source: "BBC Learning English" },
  "/æ/": { id: "qVhaIHk88a8", title: "Short vowel /æ/", source: "BBC Learning English" },
  "/ʌ/": { id: "PZwKFFp7V50", title: "Short vowel /ʌ/", source: "BBC Learning English" },
  "/ɑː/": { id: "uDHMuMQdBNw", title: "Long vowel /ɑː/", source: "BBC Learning English" },
  "/ɒ/": { id: "MAk-XtHsyzM", title: "Short vowel /ɒ/", source: "BBC Learning English" },
  "/ɔː/": { id: "KHllC40_u1Q", title: "Long vowel /ɔː/", source: "BBC Learning English" },
  "/ʊ/": { id: "eJ7dM_LU9t4", title: "Short vowel /ʊ/", source: "BBC Learning English" },
  "/uː/": { id: "mnKEGLuEzV4", title: "Long vowel /uː/", source: "BBC Learning English" },
  "/ɜː/": { id: "zSJJWHymEPw", title: "Long vowel /ɜː/", source: "BBC Learning English" },
  "/ə/": { id: "wg0P0oYkniE", title: "Short vowel /ə/", source: "BBC Learning English" },
  "/eɪ/": { id: "5FMPlqlFt9g", title: "Diphthong /eɪ/", source: "BBC Learning English" },
  "/aɪ/": { id: "Hb8COxAtl14", title: "Diphthong /aɪ/", source: "BBC Learning English" },
  "/ɔɪ/": { id: "lFRrEI85IcM", title: "Diphthong /ɔɪ/", source: "BBC Learning English" },
  "/əʊ/": { id: "r1BRCG0P9C8", title: "Diphthong /əʊ/", source: "BBC Learning English" },
  "/aʊ/": { id: "9WDnVMQIaTs", title: "Diphthong /aʊ/", source: "BBC Learning English" },
  "/ɪə/": { id: "vC0h4S0YPJc", title: "Diphthong /ɪə/", source: "BBC Learning English" },
  "/eə/": { id: "0J7-5maJJIk", title: "Diphthong /eə/", source: "BBC Learning English" },
  "/ʊə/": { id: "nHSqluHrD-U", title: "Diphthong /ʊə/", source: "BBC Learning English" },
  "/f/": { id: "vE12RFyH-hY", title: "Voiceless consonant /f/", source: "BBC Learning English" },
  "/v/": { id: "mO04G0v5a_c", title: "Voiced consonant /v/", source: "BBC Learning English" },
  "/θ/": { id: "b4Aj3k65HSo", title: "Voiceless consonant /θ/", source: "BBC Learning English" },
  "/ð/": { id: "tu1t3Fn5Lw8", title: "Voiced consonant /ð/", source: "BBC Learning English" },
  "/s/": { id: "QtH3vRXmvvo", title: "Voiceless consonant /s/", source: "BBC Learning English" },
  "/z/": { id: "o1ZvmX80t7Q", title: "Voiced consonant /z/", source: "BBC Learning English" },
  "/ʃ/": { id: "NF92RdZC6wE", title: "Voiceless consonant /ʃ/", source: "BBC Learning English" },
  "/ʒ/": { id: "bTxeAiBF61I", title: "Voiced consonant /ʒ/", source: "BBC Learning English" },
  "/h/": { id: "DM_gN6imoC8", title: "Consonant /h/", source: "BBC Learning English" },
  "/p/": { id: "AZRREr7DqqM", title: "Voiceless consonant /p/", source: "BBC Learning English" },
  "/b/": { id: "yP7aCKO6bTE", title: "Voiced consonant /b/", source: "BBC Learning English" },
  "/t/": { id: "0T1QYByMxrs", title: "Voiceless consonant /t/", source: "BBC Learning English" },
  "/d/": { id: "qA5ZYC89oso", title: "Voiced consonant /d/", source: "BBC Learning English" },
  "/k/": { id: "d1jyIpAmLe8", title: "Voiceless consonant /k/", source: "BBC Learning English" },
  "/g/": { id: "9eAqj9EfeK0", title: "Voiced consonant /g/", source: "BBC Learning English" },
  "/tʃ/": { id: "PykxZ5kkrjs", title: "Voiceless consonant /tʃ/", source: "BBC Learning English" },
  "/dʒ/": { id: "0IeQmGdo7gQ", title: "Voiced consonant /dʒ/", source: "BBC Learning English" },
  "/r/": { id: "Lxuo14hjP_8", title: "Consonant /r/", source: "BBC Learning English" },
  "/w/": { id: "HzhPB1hXG-o", title: "Consonant /w/", source: "BBC Learning English" },
  "/j/": { id: "_Fi9E6Yw-qg", title: "Consonant /j/", source: "BBC Learning English" },
  "/l/": { id: "CwWLgmMk0Z0", title: "Consonant /l/", source: "BBC Learning English" },
  "/m/": { id: "0Te4Us8Tsv8", title: "Consonant /m/", source: "BBC Learning English" },
  "/n/": { id: "qkgucMjv4T0", title: "Consonant /n/", source: "BBC Learning English" },
  "/ŋ/": { id: "rgWse3tloTw", title: "Consonant /ŋ/", source: "BBC Learning English" },
};

const lesson = (key: string, symbol: string, examples: [string, string, string], guide: string): IpaLesson => ({ key, symbol, examples, guide });

export const ipaLessonGroups: IpaLessonGroup[] = [
  {
    slug: "monophthongs", title: "Monophthongs", vietnamese: "Nguyên âm đơn",
    description: "Nguyên âm phát ra với một vị trí miệng ổn định.",
    lessons: [
      lesson("i-long", "/iː/", ["see", "green", "tea"], "Môi hơi căng, nâng lưỡi cao và giữ âm dài."),
      lesson("i-short", "/ɪ/", ["sit", "ship", "live"], "Thả lỏng môi, nâng lưỡi vừa phải và phát âm ngắn."),
      lesson("e", "/e/ or /ɛ/", ["bed", "head", "said"], "Mở miệng vừa, giữ lưỡi ở phía trước và phát âm ngắn."),
      lesson("ae", "/æ/", ["cat", "map", "black"], "Hạ hàm, kéo nhẹ khóe môi và đặt lưỡi thấp phía trước."),
      lesson("uh", "/ʌ/", ["cup", "sun", "love"], "Giữ môi tự nhiên, lưỡi ở giữa và phát âm ngắn."),
      lesson("a-long", "/ɑː/", ["car", "father", "start"], "Mở miệng rộng, lưỡi thấp phía sau và giữ âm dài."),
      lesson("o-short", "/ɒ/", ["hot", "clock", "job"], "Tròn môi nhẹ, hạ lưỡi phía sau và phát âm ngắn."),
      lesson("o-long", "/ɔː/", ["law", "talk", "door"], "Tròn môi, nâng phần sau của lưỡi và giữ âm dài."),
      lesson("u-short", "/ʊ/", ["book", "good", "put"], "Tròn môi nhẹ, lưỡi cao phía sau và phát âm ngắn."),
      lesson("u-long", "/uː/", ["food", "blue", "shoe"], "Tròn môi rõ, nâng lưỡi cao phía sau và giữ âm dài."),
      lesson("er-long", "/ɜː/", ["bird", "learn", "work"], "Môi trung tính, lưỡi ở giữa và giữ âm dài."),
      lesson("schwa", "/ə/", ["about", "teacher", "sofa"], "Thả lỏng hoàn toàn và phát âm rất nhẹ, ngắn."),
    ],
  },
  {
    slug: "diphthongs", title: "Diphthongs", vietnamese: "Nguyên âm đôi",
    description: "Âm bắt đầu ở một vị trí và lướt sang vị trí khác.",
    lessons: [
      lesson("ei", "/eɪ/", ["day", "name", "eight"], "Bắt đầu với /e/ rồi lướt lên /ɪ/."),
      lesson("ai", "/aɪ/", ["my", "time", "light"], "Mở miệng ở /a/ rồi lướt lên /ɪ/."),
      lesson("oi", "/ɔɪ/", ["boy", "choice", "noise"], "Bắt đầu tròn môi ở /ɔ/ rồi lướt sang /ɪ/."),
      lesson("ou", "/əʊ/", ["go", "home", "boat"], "Bắt đầu trung tính rồi từ từ tròn môi về /ʊ/."),
      lesson("au", "/aʊ/", ["now", "house", "out"], "Mở miệng rộng rồi lướt lên âm /ʊ/."),
      lesson("ia", "/ɪə/", ["near", "here", "idea"], "Bắt đầu ở /ɪ/ rồi thả lỏng về /ə/."),
      lesson("ea", "/eə/", ["hair", "care", "there"], "Bắt đầu ở /e/ rồi lướt nhẹ về /ə/."),
      lesson("ua", "/ʊə/", ["tour", "pure", "cure"], "Bắt đầu ở /ʊ/ rồi thả lỏng về /ə/."),
    ],
  },
  {
    slug: "fricatives", title: "Fricatives", vietnamese: "Phụ âm xát",
    description: "Luồng hơi đi qua khe hẹp và tạo tiếng ma sát.",
    lessons: [
      lesson("f", "/f/", ["fish", "coffee", "leaf"], "Chạm răng trên vào môi dưới và đẩy hơi, không rung cổ."),
      lesson("v", "/v/", ["voice", "seven", "love"], "Giữ vị trí như /f/ nhưng làm rung dây thanh."),
      lesson("th-voiceless", "/θ/", ["think", "three", "bath"], "Đặt đầu lưỡi nhẹ giữa hai răng và thổi hơi, không rung cổ."),
      lesson("th-voiced", "/ð/", ["this", "mother", "breathe"], "Đặt lưỡi như /θ/ nhưng làm rung dây thanh."),
      lesson("s", "/s/", ["see", "city", "bus"], "Đưa hơi qua rãnh giữa lưỡi và răng, không rung cổ."),
      lesson("z", "/z/", ["zoo", "easy", "nose"], "Giữ vị trí như /s/ nhưng làm rung dây thanh."),
      lesson("sh", "/ʃ/", ["she", "nation", "wash"], "Tròn môi nhẹ, đưa lưỡi gần vòm miệng và thổi hơi."),
      lesson("zh", "/ʒ/", ["vision", "measure", "beige"], "Giữ vị trí như /ʃ/ nhưng làm rung dây thanh."),
      lesson("h", "/h/", ["hat", "ahead", "home"], "Mở thanh môn và thở hơi nhẹ ra, không chặn luồng hơi."),
    ],
  },
  {
    slug: "plosives", title: "Plosives", vietnamese: "Phụ âm bật hơi",
    description: "Chặn luồng hơi trong chốc lát rồi bật ra.",
    lessons: [
      lesson("p", "/p/", ["pen", "happy", "cap"], "Khép hai môi, giữ hơi rồi bật ra, không rung cổ."),
      lesson("b", "/b/", ["book", "baby", "cab"], "Khép hai môi và bật hơi ra cùng độ rung dây thanh."),
      lesson("t", "/t/", ["tea", "water", "cat"], "Chạm đầu lưỡi sau răng trên rồi bật hơi, không rung cổ."),
      lesson("d", "/d/", ["dog", "ready", "bed"], "Giữ vị trí như /t/ nhưng làm rung dây thanh."),
      lesson("k", "/k/", ["key", "school", "back"], "Chặn hơi bằng phần sau lưỡi rồi bật ra, không rung cổ."),
      lesson("g", "/g/", ["go", "again", "bag"], "Giữ vị trí như /k/ nhưng làm rung dây thanh."),
    ],
  },
  {
    slug: "affricates", title: "Affricates", vietnamese: "Âm tắc xát",
    description: "Bắt đầu bằng âm tắc rồi nhả thành âm xát.",
    lessons: [
      lesson("ch", "/tʃ/", ["chair", "teacher", "watch"], "Chặn hơi như /t/ rồi nhả ngay thành /ʃ/."),
      lesson("jh", "/dʒ/", ["job", "giant", "bridge"], "Chặn hơi rồi nhả thành âm xát có rung dây thanh."),
    ],
  },
  {
    slug: "approximants", title: "Approximants", vietnamese: "Âm gần",
    description: "Các bộ phận phát âm tiến gần nhau nhưng không tạo ma sát.",
    lessons: [
      lesson("r", "/r/", ["red", "around", "car"], "Cong nhẹ đầu lưỡi nhưng không chạm vòm miệng."),
      lesson("y", "/j/", ["yes", "use", "young"], "Nâng giữa lưỡi gần vòm cứng rồi lướt nhanh sang nguyên âm."),
      lesson("w", "/w/", ["we", "away", "quick"], "Tròn môi rồi mở nhanh sang nguyên âm tiếp theo."),
    ],
  },
  {
    slug: "lateral", title: "Lateral", vietnamese: "Âm L",
    description: "Luồng hơi đi qua hai bên lưỡi.",
    lessons: [lesson("l", "/l/", ["light", "yellow", "feel"], "Chạm đầu lưỡi vào lợi trên và để hơi thoát qua hai bên.")],
  },
  {
    slug: "nasals", title: "Nasals", vietnamese: "Âm mũi",
    description: "Luồng hơi thoát qua mũi trong khi khoang miệng bị chặn.",
    lessons: [
      lesson("m", "/m/", ["man", "summer", "team"], "Khép môi, rung dây thanh và để hơi đi qua mũi."),
      lesson("n", "/n/", ["no", "dinner", "sun"], "Chạm đầu lưỡi vào lợi trên và để hơi đi qua mũi."),
      lesson("ng", "/ŋ/", ["sing", "English", "long"], "Nâng phần sau lưỡi, để hơi qua mũi và không thêm /g/."),
    ],
  },
];

// One deliberately confusable comparison for every lesson-card quiz. The
// current lesson remains the target; this sound only supplies distractors.
export const ipaContrastBySoundKey: Readonly<Record<string, string>> = {
  "i-long": "i-short",
  "i-short": "i-long",
  e: "ae",
  ae: "e",
  uh: "a-long",
  "a-long": "uh",
  "o-short": "o-long",
  "o-long": "o-short",
  "u-short": "u-long",
  "u-long": "u-short",
  "er-long": "schwa",
  schwa: "er-long",
  ei: "i-long",
  ai: "ei",
  oi: "ai",
  ou: "au",
  au: "ou",
  ia: "ea",
  ea: "ia",
  ua: "u-long",
  f: "v",
  v: "f",
  "th-voiceless": "th-voiced",
  "th-voiced": "th-voiceless",
  s: "z",
  z: "s",
  sh: "zh",
  zh: "sh",
  h: "th-voiceless",
  p: "b",
  b: "p",
  t: "d",
  d: "t",
  k: "g",
  g: "k",
  ch: "jh",
  jh: "ch",
  r: "l",
  y: "jh",
  w: "v",
  l: "r",
  m: "n",
  n: "ng",
  ng: "n",
};

