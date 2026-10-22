export type IpaGroupSlug = "monophthongs" | "diphthongs" | "fricatives" | "plosives" | "affricates" | "approximants" | "lateral" | "nasals";

export interface IpaLesson {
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

export const ipaVideos: IpaVideo[] = [
  { id: "QxQUapA-2w4", title: "Hướng dẫn đầy đủ 44 âm tiếng Anh", source: "BBC Learning English" },
  { id: "fdRmGvmeY1U", title: "Giới thiệu series Sounds of English", source: "BBC Learning English" },
];

const lesson = (symbol: string, examples: [string, string, string], guide: string): IpaLesson => ({ symbol, examples, guide });

export const ipaLessonGroups: IpaLessonGroup[] = [
  {
    slug: "monophthongs", title: "Monophthongs", vietnamese: "Nguyên âm đơn",
    description: "Nguyên âm phát ra với một vị trí miệng ổn định.",
    lessons: [
      lesson("/iː/", ["see", "green", "tea"], "Môi hơi căng, nâng lưỡi cao và giữ âm dài."),
      lesson("/ɪ/", ["sit", "ship", "live"], "Thả lỏng môi, nâng lưỡi vừa phải và phát âm ngắn."),
      lesson("/e/ or /ɛ/", ["bed", "head", "said"], "Mở miệng vừa, giữ lưỡi ở phía trước và phát âm ngắn."),
      lesson("/æ/", ["cat", "map", "black"], "Hạ hàm, kéo nhẹ khóe môi và đặt lưỡi thấp phía trước."),
      lesson("/ʌ/", ["cup", "sun", "love"], "Giữ môi tự nhiên, lưỡi ở giữa và phát âm ngắn."),
      lesson("/ɑː/", ["car", "father", "start"], "Mở miệng rộng, lưỡi thấp phía sau và giữ âm dài."),
      lesson("/ɒ/", ["hot", "clock", "job"], "Tròn môi nhẹ, hạ lưỡi phía sau và phát âm ngắn."),
      lesson("/ɔː/", ["law", "talk", "door"], "Tròn môi, nâng phần sau của lưỡi và giữ âm dài."),
      lesson("/ʊ/", ["book", "good", "put"], "Tròn môi nhẹ, lưỡi cao phía sau và phát âm ngắn."),
      lesson("/uː/", ["food", "blue", "shoe"], "Tròn môi rõ, nâng lưỡi cao phía sau và giữ âm dài."),
      lesson("/ɜː/", ["bird", "learn", "work"], "Môi trung tính, lưỡi ở giữa và giữ âm dài."),
      lesson("/ə/", ["about", "teacher", "sofa"], "Thả lỏng hoàn toàn và phát âm rất nhẹ, ngắn."),
    ],
  },
  {
    slug: "diphthongs", title: "Diphthongs", vietnamese: "Nguyên âm đôi",
    description: "Âm bắt đầu ở một vị trí và lướt sang vị trí khác.",
    lessons: [
      lesson("/eɪ/", ["day", "name", "eight"], "Bắt đầu với /e/ rồi lướt lên /ɪ/."),
      lesson("/aɪ/", ["my", "time", "light"], "Mở miệng ở /a/ rồi lướt lên /ɪ/."),
      lesson("/ɔɪ/", ["boy", "choice", "noise"], "Bắt đầu tròn môi ở /ɔ/ rồi lướt sang /ɪ/."),
      lesson("/əʊ/", ["go", "home", "boat"], "Bắt đầu trung tính rồi từ từ tròn môi về /ʊ/."),
      lesson("/aʊ/", ["now", "house", "out"], "Mở miệng rộng rồi lướt lên âm /ʊ/."),
      lesson("/ɪə/", ["near", "here", "idea"], "Bắt đầu ở /ɪ/ rồi thả lỏng về /ə/."),
      lesson("/eə/", ["hair", "care", "there"], "Bắt đầu ở /e/ rồi lướt nhẹ về /ə/."),
      lesson("/ʊə/", ["tour", "pure", "cure"], "Bắt đầu ở /ʊ/ rồi thả lỏng về /ə/."),
    ],
  },
  {
    slug: "fricatives", title: "Fricatives", vietnamese: "Phụ âm xát",
    description: "Luồng hơi đi qua khe hẹp và tạo tiếng ma sát.",
    lessons: [
      lesson("/f/", ["fish", "coffee", "leaf"], "Chạm răng trên vào môi dưới và đẩy hơi, không rung cổ."),
      lesson("/v/", ["voice", "seven", "love"], "Giữ vị trí như /f/ nhưng làm rung dây thanh."),
      lesson("/θ/", ["think", "three", "bath"], "Đặt đầu lưỡi nhẹ giữa hai răng và thổi hơi, không rung cổ."),
      lesson("/ð/", ["this", "mother", "breathe"], "Đặt lưỡi như /θ/ nhưng làm rung dây thanh."),
      lesson("/s/", ["see", "city", "bus"], "Đưa hơi qua rãnh giữa lưỡi và răng, không rung cổ."),
      lesson("/z/", ["zoo", "easy", "nose"], "Giữ vị trí như /s/ nhưng làm rung dây thanh."),
      lesson("/ʃ/", ["she", "nation", "wash"], "Tròn môi nhẹ, đưa lưỡi gần vòm miệng và thổi hơi."),
      lesson("/ʒ/", ["vision", "measure", "beige"], "Giữ vị trí như /ʃ/ nhưng làm rung dây thanh."),
      lesson("/h/", ["hat", "ahead", "home"], "Mở thanh môn và thở hơi nhẹ ra, không chặn luồng hơi."),
    ],
  },
  {
    slug: "plosives", title: "Plosives", vietnamese: "Phụ âm bật hơi",
    description: "Chặn luồng hơi trong chốc lát rồi bật ra.",
    lessons: [
      lesson("/p/", ["pen", "happy", "cap"], "Khép hai môi, giữ hơi rồi bật ra, không rung cổ."),
      lesson("/b/", ["book", "baby", "cab"], "Khép hai môi và bật hơi ra cùng độ rung dây thanh."),
      lesson("/t/", ["tea", "water", "cat"], "Chạm đầu lưỡi sau răng trên rồi bật hơi, không rung cổ."),
      lesson("/d/", ["dog", "ready", "bed"], "Giữ vị trí như /t/ nhưng làm rung dây thanh."),
      lesson("/k/", ["key", "school", "back"], "Chặn hơi bằng phần sau lưỡi rồi bật ra, không rung cổ."),
      lesson("/g/", ["go", "again", "bag"], "Giữ vị trí như /k/ nhưng làm rung dây thanh."),
    ],
  },
  {
    slug: "affricates", title: "Affricates", vietnamese: "Âm tắc xát",
    description: "Bắt đầu bằng âm tắc rồi nhả thành âm xát.",
    lessons: [
      lesson("/tʃ/", ["chair", "teacher", "watch"], "Chặn hơi như /t/ rồi nhả ngay thành /ʃ/."),
      lesson("/dʒ/", ["job", "giant", "bridge"], "Chặn hơi rồi nhả thành âm xát có rung dây thanh."),
    ],
  },
  {
    slug: "approximants", title: "Approximants", vietnamese: "Âm gần",
    description: "Các bộ phận phát âm tiến gần nhau nhưng không tạo ma sát.",
    lessons: [
      lesson("/r/", ["red", "around", "car"], "Cong nhẹ đầu lưỡi nhưng không chạm vòm miệng."),
      lesson("/j/", ["yes", "use", "young"], "Nâng giữa lưỡi gần vòm cứng rồi lướt nhanh sang nguyên âm."),
      lesson("/w/", ["we", "away", "quick"], "Tròn môi rồi mở nhanh sang nguyên âm tiếp theo."),
    ],
  },
  {
    slug: "lateral", title: "Lateral", vietnamese: "Âm L",
    description: "Luồng hơi đi qua hai bên lưỡi.",
    lessons: [lesson("/l/", ["light", "yellow", "feel"], "Chạm đầu lưỡi vào lợi trên và để hơi thoát qua hai bên.")],
  },
  {
    slug: "nasals", title: "Nasals", vietnamese: "Âm mũi",
    description: "Luồng hơi thoát qua mũi trong khi khoang miệng bị chặn.",
    lessons: [
      lesson("/m/", ["man", "summer", "team"], "Khép môi, rung dây thanh và để hơi đi qua mũi."),
      lesson("/n/", ["no", "dinner", "sun"], "Chạm đầu lưỡi vào lợi trên và để hơi đi qua mũi."),
      lesson("/ŋ/", ["sing", "English", "long"], "Nâng phần sau lưỡi, để hơi qua mũi và không thêm /g/."),
    ],
  },
];

