import type { Locale } from "@/i18n/messages";

/**
 * IPA-009: word stress, sentence stress and weak forms, and linking drills (Phase 1, stage 1B-1C).
 * Session-only: nothing is saved or scored on the server. Audio is the disclosed browser voice (en-GB), like the IPA
 * lab. Transcriptions follow British English (Cambridge / Oxford Learner's UK). Stress is shown with capital letters,
 * the IPA stress mark ˈ and the linking mark ‿, never with color alone.
 */
export type ProsodySection = "word" | "sentence" | "linking";
export type ProsodyQuestion = "syllable" | "mainStress" | "weakForm" | "linkPlace" | "linkSound";
type Localized = Readonly<Record<Locale, string>>;

export type ProsodyItem = Readonly<{
  /** What the browser voice reads. */
  speak: string;
  /** The English shown on screen. */
  text: string;
  /** The word the question is about (syllable and weak-form questions). */
  target?: string;
  /** Context line before the sentence (contrastive stress). */
  context?: string;
  options: readonly string[];
  answer: number;
  /** Shown after checking: the stressed or linked form, language-neutral. */
  reveal: string;
  ipa?: string;
}>;

export type ProsodyDrill = Readonly<{
  id: string;
  section: ProsodySection;
  question: ProsodyQuestion;
  title: Localized;
  rule: Localized;
  /** Browser voices rarely show contrastive stress, so learners decide from the meaning. */
  voiceLimited?: boolean;
  items: readonly ProsodyItem[];
}>;

const syllable = (word: string, options: string[], answer: number, ipa: string, text = word, speak = text): ProsodyItem =>
  ({ speak, text, target: word, options, answer, ipa, reveal: options.map((part, index) => index === answer ? part.toUpperCase() : part).join("·") });
const main = (text: string, options: string[], answer: number, reveal: string, context?: string): ProsodyItem =>
  ({ speak: text, text, options, answer, reveal, context });
const weak = (text: string, target: string, weakForm: string, strongForm: string, isWeak: boolean): ProsodyItem =>
  ({ speak: text, text, target, options: [weakForm, strongForm], answer: isWeak ? 0 : 1, reveal: `${target} = ${isWeak ? weakForm : strongForm}` });
const place = (text: string, options: string[], answer: number): ProsodyItem => ({ speak: text, text, options, answer, reveal: options[answer] });
const LINK_SOUNDS = ["/j/", "/w/", "/r/"];
const sound = (text: string, answer: 0 | 1 | 2): ProsodyItem => {
  const [first, ...rest] = text.split(" ");
  return { speak: text, text, options: LINK_SOUNDS, answer, reveal: `${first} ${LINK_SOUNDS[answer]} ${rest.join(" ")}` };
};

export const prosodyDrills: readonly ProsodyDrill[] = [
  { id: "two-syllable-nouns", section: "word", question: "syllable",
    title: { en: "Two-syllable nouns and adjectives", vi: "Danh từ và tính từ hai âm tiết", es: "Sustantivos y adjetivos de dos sílabas", ja: "2音節の名詞・形容詞" },
    rule: { en: "Most two-syllable nouns and adjectives stress the first syllable. Some words, like hotel, are exceptions.", vi: "Phần lớn danh từ và tính từ hai âm tiết nhấn âm tiết đầu. Một số từ như hotel là ngoại lệ.", es: "La mayoría de los sustantivos y adjetivos de dos sílabas acentúan la primera. Algunas palabras, como hotel, son excepciones.", ja: "2音節の名詞・形容詞の多くは第1音節に強勢があります。hotel のような例外もあります。" },
    items: [syllable("table", ["ta", "ble"], 0, "/ˈteɪbl/"), syllable("happy", ["hap", "py"], 0, "/ˈhæpi/"), syllable("pencil", ["pen", "cil"], 0, "/ˈpensl/"),
      syllable("hotel", ["ho", "tel"], 1, "/həʊˈtel/"), syllable("doctor", ["doc", "tor"], 0, "/ˈdɒktə/"), syllable("yellow", ["yel", "low"], 0, "/ˈjeləʊ/")] },
  { id: "two-syllable-verbs", section: "word", question: "syllable",
    title: { en: "Two-syllable verbs", vi: "Động từ hai âm tiết", es: "Verbos de dos sílabas", ja: "2音節の動詞" },
    rule: { en: "Most two-syllable verbs stress the second syllable. Some common verbs, like answer, stress the first.", vi: "Phần lớn động từ hai âm tiết nhấn âm tiết thứ hai. Một số động từ thông dụng như answer lại nhấn âm đầu.", es: "La mayoría de los verbos de dos sílabas acentúan la segunda. Algunos verbos comunes, como answer, acentúan la primera.", ja: "2音節の動詞の多くは第2音節に強勢があります。answer のように第1音節に置く動詞もあります。" },
    items: [syllable("begin", ["be", "gin"], 1, "/bɪˈɡɪn/"), syllable("decide", ["de", "cide"], 1, "/dɪˈsaɪd/"), syllable("answer", ["an", "swer"], 0, "/ˈɑːnsə/", "Please answer the question."),
      syllable("relax", ["re", "lax"], 1, "/rɪˈlæks/"), syllable("forget", ["for", "get"], 1, "/fəˈɡet/"), syllable("prefer", ["pre", "fer"], 1, "/prɪˈfɜː/")] },
  { id: "noun-verb-pairs", section: "word", question: "syllable",
    title: { en: "Same spelling: noun or verb", vi: "Cùng chữ viết: danh từ hay động từ", es: "Misma escritura: sustantivo o verbo", ja: "同じつづり：名詞か動詞か" },
    rule: { en: "In some pairs the noun stresses the first syllable and the verb stresses the second: a REcord, to reCORD.", vi: "Ở một số cặp từ, danh từ nhấn âm đầu còn động từ nhấn âm sau: a REcord, to reCORD.", es: "En algunos pares el sustantivo acentúa la primera sílaba y el verbo la segunda: a REcord, to reCORD.", ja: "一部の語は名詞なら第1音節、動詞なら第2音節に強勢を置きます：a REcord, to reCORD。" },
    items: [syllable("record", ["re", "cord"], 0, "/ˈrekɔːd/", "I bought a new record."), syllable("record", ["re", "cord"], 1, "/rɪˈkɔːd/", "Can you record the meeting?"),
      syllable("present", ["pres", "ent"], 0, "/ˈpreznt/", "Thank you for the present."), syllable("present", ["pre", "sent"], 1, "/prɪˈzent/", "She will present her plan."),
      syllable("export", ["ex", "port"], 0, "/ˈekspɔːt/", "Rice is our main export."), syllable("export", ["ex", "port"], 1, "/ɪkˈspɔːt/", "We export rice to Japan.")] },
  { id: "three-syllable-words", section: "word", question: "syllable",
    title: { en: "Three-syllable words", vi: "Từ ba âm tiết", es: "Palabras de tres sílabas", ja: "3音節の語" },
    rule: { en: "Many three-syllable words stress the first syllable. Unstressed prefixes such as im- and com- move the stress to the second.", vi: "Nhiều từ ba âm tiết nhấn âm đầu. Tiền tố không nhấn như im-, com- khiến trọng âm rơi vào âm thứ hai.", es: "Muchas palabras de tres sílabas acentúan la primera. Prefijos átonos como im- y com- llevan el acento a la segunda.", ja: "3音節語の多くは第1音節に強勢があります。im-, com- のような弱い接頭辞があると第2音節に移ります。" },
    items: [syllable("beautiful", ["beau", "ti", "ful"], 0, "/ˈbjuːtɪfl/"), syllable("camera", ["cam", "er", "a"], 0, "/ˈkæmərə/"), syllable("computer", ["com", "pu", "ter"], 1, "/kəmˈpjuːtə/"),
      syllable("family", ["fam", "i", "ly"], 0, "/ˈfæməli/"), syllable("important", ["im", "por", "tant"], 1, "/ɪmˈpɔːtnt/"), syllable("hospital", ["hos", "pi", "tal"], 0, "/ˈhɒspɪtl/")] },
  { id: "suffix-tion-ic", section: "word", question: "syllable",
    title: { en: "Endings -tion, -sion and -ic", vi: "Đuôi -tion, -sion và -ic", es: "Terminaciones -tion, -sion e -ic", ja: "語尾 -tion, -sion, -ic" },
    rule: { en: "Words ending in -tion, -sion or -ic stress the syllable just before the ending.", vi: "Từ có đuôi -tion, -sion hoặc -ic nhấn vào âm tiết ngay trước đuôi.", es: "Las palabras terminadas en -tion, -sion o -ic acentúan la sílaba justo antes de la terminación.", ja: "-tion, -sion, -ic で終わる語は、語尾の直前の音節に強勢があります。" },
    items: [syllable("education", ["ed", "u", "ca", "tion"], 2, "/ˌedʒuˈkeɪʃn/"), syllable("decision", ["de", "ci", "sion"], 1, "/dɪˈsɪʒn/"), syllable("fantastic", ["fan", "tas", "tic"], 1, "/fænˈtæstɪk/"),
      syllable("conversation", ["con", "ver", "sa", "tion"], 2, "/ˌkɒnvəˈseɪʃn/"), syllable("economic", ["e", "co", "nom", "ic"], 2, "/ˌiːkəˈnɒmɪk/"), syllable("information", ["in", "for", "ma", "tion"], 2, "/ˌɪnfəˈmeɪʃn/")] },
  { id: "suffix-ity-graphy", section: "word", question: "syllable",
    title: { en: "Endings -ity, -ical and -graphy", vi: "Đuôi -ity, -ical và -graphy", es: "Terminaciones -ity, -ical y -graphy", ja: "語尾 -ity, -ical, -graphy" },
    rule: { en: "Words ending in -ity, -ical or -graphy stress the third syllable from the end.", vi: "Từ có đuôi -ity, -ical hoặc -graphy nhấn vào âm tiết thứ ba tính từ cuối.", es: "Las palabras terminadas en -ity, -ical o -graphy acentúan la tercera sílaba desde el final.", ja: "-ity, -ical, -graphy で終わる語は、後ろから3番目の音節に強勢があります。" },
    items: [syllable("ability", ["a", "bil", "i", "ty"], 1, "/əˈbɪləti/"), syllable("political", ["po", "lit", "i", "cal"], 1, "/pəˈlɪtɪkl/"), syllable("photography", ["pho", "tog", "ra", "phy"], 1, "/fəˈtɒɡrəfi/"),
      syllable("electricity", ["e", "lec", "tric", "i", "ty"], 2, "/ɪˌlekˈtrɪsəti/"), syllable("university", ["u", "ni", "ver", "si", "ty"], 2, "/ˌjuːnɪˈvɜːsəti/"), syllable("geography", ["ge", "og", "ra", "phy"], 1, "/dʒiˈɒɡrəfi/")] },
  { id: "compound-nouns", section: "word", question: "syllable",
    title: { en: "Compound nouns", vi: "Danh từ ghép", es: "Sustantivos compuestos", ja: "複合名詞" },
    rule: { en: "Compound nouns usually stress the first part: AIRport, BUS stop.", vi: "Danh từ ghép thường nhấn vào phần đầu: AIRport, BUS stop.", es: "Los sustantivos compuestos suelen acentuar la primera parte: AIRport, BUS stop.", ja: "複合名詞はふつう前の部分に強勢があります：AIRport, BUS stop。" },
    items: [syllable("blackboard", ["black", "board"], 0, "/ˈblækbɔːd/"), syllable("bookshop", ["book", "shop"], 0, "/ˈbʊkʃɒp/"), syllable("airport", ["air", "port"], 0, "/ˈeəpɔːt/"),
      syllable("toothbrush", ["tooth", "brush"], 0, "/ˈtuːθbrʌʃ/"), syllable("bus stop", ["bus", "stop"], 0, "/ˈbʌs stɒp/")] },
  { id: "content-words", section: "sentence", question: "mainStress",
    title: { en: "Content words and the main stress", vi: "Từ nội dung và trọng âm chính", es: "Palabras de contenido y acento principal", ja: "内容語と文の主な強勢" },
    rule: { en: "Nouns, main verbs, adjectives and adverbs are stressed; small grammar words are weak. In a neutral sentence the strongest stress falls on the last content word.", vi: "Danh từ, động từ chính, tính từ và trạng từ được nhấn; các từ ngữ pháp nhỏ đọc nhẹ. Trong câu trung tính, trọng âm mạnh nhất rơi vào từ nội dung cuối cùng.", es: "Se acentúan sustantivos, verbos principales, adjetivos y adverbios; las palabras gramaticales pequeñas son débiles. En una frase neutra el acento más fuerte cae en la última palabra de contenido.", ja: "名詞・本動詞・形容詞・副詞は強く、文法上の小さな語は弱く読みます。中立的な文では最後の内容語がいちばん強くなります。" },
    items: [main("I'd like a cup of tea.", ["like", "cup", "tea"], 2, "I'd like a cup of TEA."), main("She works in a bank.", ["bank", "works", "She"], 0, "She works in a BANK."),
      main("We're going to the station.", ["going", "station", "to"], 1, "We're going to the STATION."), main("He lives near the park.", ["near", "lives", "park"], 2, "He lives near the PARK."),
      main("Can you open the window?", ["window", "open", "Can"], 0, "Can you open the WINDOW?")] },
  { id: "contrastive-stress", section: "sentence", question: "mainStress", voiceLimited: true,
    title: { en: "Stress for contrast", vi: "Nhấn để đối chiếu", es: "Acento de contraste", ja: "対比の強勢" },
    rule: { en: "When you correct someone, the main stress moves to the new or corrected information.", vi: "Khi sửa lại thông tin, trọng âm chính chuyển sang phần thông tin mới hoặc được sửa.", es: "Cuando corriges a alguien, el acento principal pasa a la información nueva o corregida.", ja: "相手の言ったことを訂正するときは、新しい情報・訂正した情報に主な強勢が移ります。" },
    items: [main("No, I bought the blue car.", ["bought", "blue", "car"], 1, "No, I bought the BLUE car.", "Did you buy the red car?"),
      main("No, it's her book.", ["book", "her", "it's"], 1, "No, it's HER book.", "Is it your book?"),
      main("No, I work in London.", ["London", "in", "work"], 2, "No, I WORK in London.", "Do you live in London?"),
      main("No, it's on Tuesday.", ["on", "it's", "Tuesday"], 2, "No, it's on TUESDAY.", "Is the meeting on Monday?"),
      main("No, Anna called me.", ["Anna", "called", "me"], 0, "No, ANNA called me.", "Did Tom call you?")] },
  { id: "weak-forms", section: "sentence", question: "weakForm",
    title: { en: "Weak and strong forms", vi: "Dạng yếu và dạng mạnh", es: "Formas débiles y fuertes", ja: "弱形と強形" },
    rule: { en: "Grammar words such as to, can, of, are and was usually take a weak form with /ə/. They are strong at the end of a sentence or when stressed.", vi: "Các từ ngữ pháp như to, can, of, are, was thường đọc ở dạng yếu với /ə/. Chúng đọc mạnh khi đứng cuối câu hoặc được nhấn.", es: "Palabras gramaticales como to, can, of, are y was suelen tener forma débil con /ə/. Son fuertes al final de la frase o cuando se acentúan.", ja: "to, can, of, are, was などの文法語はふつう /ə/ を含む弱形で読みます。文末や強調するときは強形になります。" },
    items: [weak("I want to go home.", "to", "/tə/", "/tuː/", true), weak("Where are you from?", "from", "/frəm/", "/frɒm/", false), weak("Can you help me?", "Can", "/kən/", "/kæn/", true),
      weak("Yes, I can.", "can", "/kən/", "/kæn/", false), weak("I'd like a cup of tea.", "of", "/əv/", "/ɒv/", true), weak("What are you doing?", "are", "/ə/", "/ɑː/", true),
      weak("I was late.", "was", "/wəz/", "/wɒz/", true)] },
  { id: "consonant-vowel-linking", section: "linking", question: "linkPlace",
    title: { en: "Consonant to vowel", vi: "Phụ âm nối nguyên âm", es: "Consonante con vocal", ja: "子音から母音へのリンキング" },
    rule: { en: "When a word ends in a consonant sound and the next word starts with a vowel sound, the consonant moves across: look‿at.", vi: "Khi một từ kết thúc bằng âm phụ âm và từ sau bắt đầu bằng nguyên âm, phụ âm được nối sang từ sau: look‿at.", es: "Cuando una palabra termina en consonante y la siguiente empieza por vocal, la consonante pasa a la siguiente: look‿at.", ja: "子音で終わる語の次に母音で始まる語が来ると、子音が次の語につながります：look‿at。" },
    items: [place("look at me", ["look‿at me", "look at‿me"], 0), place("I need it", ["I‿need it", "I need‿it"], 1), place("black and white", ["black‿and white", "black and‿white"], 0),
      place("give me an answer", ["give‿me an answer", "give me an‿answer"], 1), place("this is good", ["this‿is good", "this is‿good"], 0), place("stop it now", ["stop it‿now", "stop‿it now"], 1)] },
  { id: "linking-sounds", section: "linking", question: "linkSound",
    title: { en: "Linking sounds /j/, /w/ and /r/", vi: "Âm nối /j/, /w/ và /r/", es: "Sonidos de enlace /j/, /w/ y /r/", ja: "つなぎの音 /j/, /w/, /r/" },
    rule: { en: "Between two vowel sounds English adds a small sound: /j/ after /iː, aɪ, eɪ, ɔɪ/, /w/ after /uː, əʊ, aʊ/, and in British English /r/ after words spelled with r.", vi: "Giữa hai nguyên âm, tiếng Anh thêm một âm nhỏ: /j/ sau /iː, aɪ, eɪ, ɔɪ/, /w/ sau /uː, əʊ, aʊ/, và trong tiếng Anh-Anh là /r/ sau từ có chữ r ở cuối.", es: "Entre dos vocales el inglés añade un sonido breve: /j/ después de /iː, aɪ, eɪ, ɔɪ/, /w/ después de /uː, əʊ, aʊ/ y, en inglés británico, /r/ tras palabras escritas con r.", ja: "母音と母音の間には小さな音が入ります：/iː, aɪ, eɪ, ɔɪ/ の後は /j/、/uː, əʊ, aʊ/ の後は /w/、イギリス英語では r で終わる語の後に /r/。" },
    items: [sound("go out", 1), sound("I agree", 0), sound("far away", 2), sound("she is", 0), sound("two eggs", 1), sound("after all", 2), sound("do it", 1), sound("the end", 0)] },
];

export const prosodySections: readonly ProsodySection[] = ["word", "sentence", "linking"];

export function wordsOf(text: string): string[] {
  return text.split(/\s+/).map(word => word.replace(/^[^\p{L}']+|[^\p{L}']+$/gu, "")).filter(Boolean);
}

export const isCorrect = (item: ProsodyItem, choice: number | undefined) => choice === item.answer;
export const scoreOf = (items: readonly ProsodyItem[], answers: readonly (number | undefined)[]) =>
  items.reduce((total, item, index) => total + (isCorrect(item, answers[index]) ? 1 : 0), 0);
