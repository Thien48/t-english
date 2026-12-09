import type { KanaGroup } from "@/features/japanese/kana";
import type { Locale } from "./messages";

export type KanaScript = "hiragana" | "katakana" | "both";
export type JapaneseKanaCopy = {
  title: string; meta: (n: number) => string; intro: string;
  asideLabel: string; asideNote: string;
  script: string; scripts: Record<KanaScript, string>;
  group: string; groups: Record<KanaGroup, string>; groupHelp: Record<KanaGroup, string>;
  hideRomaji: string; tapToHear: string;
  notesTitle: string; notes: { title: string; body: string; example: string }[];
  lookAlikeTitle: string; lookAlikeIntro: string; lookAlikeScript: Record<"hiragana" | "katakana", string>;
  usage: string;
};

export const japaneseKanaCopy: Record<Locale, JapaneseKanaCopy> = {
  vi: {
    title: "Bảng chữ cái Kana", meta: n => `${n} âm · Hiragana và Katakana`,
    intro: "Mỗi âm có hai cách viết: Hiragana (chữ mềm) dùng cho từ thuần Nhật và đuôi ngữ pháp, Katakana (chữ cứng) dùng cho từ mượn nước ngoài, tên riêng. Bấm vào một chữ để nghe.",
    asideLabel: "Cách học gợi ý", asideNote: "Học Hiragana trước, sau đó Katakana theo cùng thứ tự hàng a–ka–sa…",
    script: "Kiểu chữ", scripts: { hiragana: "Hiragana", katakana: "Katakana", both: "So sánh hai bảng" },
    group: "Nhóm âm", groups: { basic: "Âm cơ bản", voiced: "Âm đục", combo: "Âm ghép" },
    groupHelp: {
      basic: "46 âm gốc, đọc theo hàng a–i–u–e–o.",
      voiced: "Thêm dấu ゛ (hai chấm) để âm đục: か → が; thêm ゜ (vòng tròn) để có âm p: は → ぱ.",
      combo: "Chữ cột i ghép với や/ゆ/よ viết nhỏ thành một âm: き + ゃ → きゃ (kya).",
    },
    hideRomaji: "Ẩn romaji để tự kiểm tra", tapToHear: "Bấm vào chữ để nghe",
    notesTitle: "Ghi chú quan trọng",
    notes: [
      { title: "っ / ッ nhỏ", body: "Âm ngắt: phụ âm sau được nhân đôi, ngừng một nhịp.", example: "きって (kitte) · ベッド (beddo)" },
      { title: "Trường âm", body: "Hiragana kéo dài bằng nguyên âm; Katakana dùng dấu gạch ー.", example: "おかあさん (okaasan) · コーヒー (koohii)" },
      { title: "は, へ, を khi là trợ từ", body: "は đọc wa, へ đọc e, を đọc o.", example: "わたしは (watashi wa)" },
    ],
    lookAlikeTitle: "Các chữ dễ nhầm", lookAlikeIntro: "Đặt cạnh nhau để thấy khác biệt nét và hướng nét.",
    lookAlikeScript: { hiragana: "Hiragana", katakana: "Katakana" },
    usage: "Giọng đọc từ trình duyệt.",
  },
  en: {
    title: "Kana chart", meta: n => `${n} sounds · Hiragana and Katakana`,
    intro: "Every sound has two scripts: Hiragana for native words and grammar endings, Katakana for loanwords and foreign names. Tap a character to hear it.",
    asideLabel: "Suggested order", asideNote: "Learn Hiragana first, then Katakana in the same a–ka–sa… row order.",
    script: "Script", scripts: { hiragana: "Hiragana", katakana: "Katakana", both: "Compare both" },
    group: "Sound group", groups: { basic: "Basic", voiced: "Voiced", combo: "Combined" },
    groupHelp: {
      basic: "The 46 basic sounds, read along the a–i–u–e–o rows.",
      voiced: "Add ゛ (two marks) to voice a sound: か → が; add ゜ (a circle) for p: は → ぱ.",
      combo: "An i-column character plus a small や/ゆ/よ makes one sound: き + ゃ → きゃ (kya).",
    },
    hideRomaji: "Hide romaji to test yourself", tapToHear: "Tap a character to hear it",
    notesTitle: "Key notes",
    notes: [
      { title: "Small っ / ッ", body: "A short pause: the next consonant is doubled.", example: "きって (kitte) · ベッド (beddo)" },
      { title: "Long vowels", body: "Hiragana adds a vowel; Katakana uses the bar ー.", example: "おかあさん (okaasan) · コーヒー (koohii)" },
      { title: "は, へ, を as particles", body: "は is read wa, へ is read e, を is read o.", example: "わたしは (watashi wa)" },
    ],
    lookAlikeTitle: "Easy to confuse", lookAlikeIntro: "Side by side, so the strokes and their direction stand out.",
    lookAlikeScript: { hiragana: "Hiragana", katakana: "Katakana" },
    usage: "Browser voice.",
  },
  es: {
    title: "Tabla de kana", meta: n => `${n} sonidos · Hiragana y Katakana`,
    intro: "Cada sonido tiene dos escrituras: Hiragana para palabras japonesas y terminaciones gramaticales, Katakana para préstamos y nombres extranjeros. Toca un carácter para oírlo.",
    asideLabel: "Orden sugerido", asideNote: "Aprende primero Hiragana y después Katakana en el mismo orden de filas a–ka–sa…",
    script: "Escritura", scripts: { hiragana: "Hiragana", katakana: "Katakana", both: "Comparar ambas" },
    group: "Grupo de sonidos", groups: { basic: "Básicos", voiced: "Sonoros", combo: "Combinados" },
    groupHelp: {
      basic: "Los 46 sonidos básicos, por filas a–i–u–e–o.",
      voiced: "Añade ゛ (dos marcas) para sonorizar: か → が; añade ゜ (un círculo) para la p: は → ぱ.",
      combo: "Un carácter de la columna i más や/ゆ/よ pequeña forma un sonido: き + ゃ → きゃ (kya).",
    },
    hideRomaji: "Ocultar el romaji para practicar", tapToHear: "Toca un carácter para oírlo",
    notesTitle: "Notas clave",
    notes: [
      { title: "っ / ッ pequeña", body: "Una pausa breve: la consonante siguiente se duplica.", example: "きって (kitte) · ベッド (beddo)" },
      { title: "Vocales largas", body: "Hiragana añade una vocal; Katakana usa la raya ー.", example: "おかあさん (okaasan) · コーヒー (koohii)" },
      { title: "は, へ, を como partículas", body: "は se lee wa, へ se lee e, を se lee o.", example: "わたしは (watashi wa)" },
    ],
    lookAlikeTitle: "Fáciles de confundir", lookAlikeIntro: "Uno al lado del otro, para ver los trazos y su dirección.",
    lookAlikeScript: { hiragana: "Hiragana", katakana: "Katakana" },
    usage: "Voz del navegador.",
  },
  ja: {
    title: "かな表", meta: n => `${n} 音 · ひらがな と カタカナ`,
    intro: "どの音にも二つの書き方があります。ひらがなは和語や文法の語尾に、カタカナは外来語や外国の名前に使います。文字を押すと音声が流れます。",
    asideLabel: "おすすめの順番", asideNote: "まずひらがな、次にカタカナを同じ あ・か・さ… の行の順で。",
    script: "文字", scripts: { hiragana: "ひらがな", katakana: "カタカナ", both: "両方を比べる" },
    group: "音のグループ", groups: { basic: "清音", voiced: "濁音・半濁音", combo: "拗音" },
    groupHelp: {
      basic: "基本の 46 音。あ・い・う・え・お の順に読みます。",
      voiced: "゛を付けると濁音（か → が）、゜を付けると半濁音（は → ぱ）。",
      combo: "い段の文字＋小さい や・ゆ・よ で一つの音：き＋ゃ → きゃ（kya）。",
    },
    hideRomaji: "ローマ字を隠して確認する", tapToHear: "文字を押すと音声が流れます",
    notesTitle: "大事なポイント",
    notes: [
      { title: "小さい っ／ッ", body: "促音：次の子音を重ね、一拍止めます。", example: "きって (kitte) · ベッド (beddo)" },
      { title: "長音", body: "ひらがなは母音を足し、カタカナは ー を使います。", example: "おかあさん (okaasan) · コーヒー (koohii)" },
      { title: "助詞の は・へ・を", body: "は は wa、へ は e、を は o と読みます。", example: "わたしは (watashi wa)" },
    ],
    lookAlikeTitle: "まちがえやすい文字", lookAlikeIntro: "並べて、線と向きの違いを確かめましょう。",
    lookAlikeScript: { hiragana: "ひらがな", katakana: "カタカナ" },
    usage: "ブラウザーの音声。",
  },
};
