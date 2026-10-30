// Authored British-English practice transcriptions. Space-delimited IPA tokens
// preserve affricates/diphthongs as single phonemes; stress is display-only.
// Reference symbol conventions: Oxford Learner's Dictionaries pronunciation guide
// https://www.oxfordlearnersdictionaries.com/about/pronunciation_english.html
// /ʊə/ uses the traditional British forms, not every modern speaker's realization.
export type QuizWord = { word: string; transcription: string; phonemes: readonly string[] };
function word(text: string, tokens: string): QuizWord {
  return { word: text, transcription: `/${tokens.replaceAll(" ", "")}/`, phonemes: tokens.split(" ").map(token => token.replace(/[ˈˌ]/g, "")) };
}
export const quizLexicon: readonly QuizWord[] = [
  word("see", "s iː"), word("green", "g r iː n"), word("tea", "t iː"),
  word("sit", "s ɪ t"), word("ship", "ʃ ɪ p"), word("lip", "l ɪ p"),
  word("bed", "b e d"), word("head", "h e d"), word("said", "s e d"),
  word("cat", "k æ t"), word("map", "m æ p"), word("black", "b l æ k"),
  word("cup", "k ʌ p"), word("sun", "s ʌ n"), word("love", "l ʌ v"),
  word("car", "k ɑː"), word("father", "ˈf ɑː ð ə"), word("start", "s t ɑː t"),
  word("hot", "h ɒ t"), word("clock", "k l ɒ k"), word("job", "dʒ ɒ b"),
  word("law", "l ɔː"), word("talk", "t ɔː k"), word("door", "d ɔː"),
  word("book", "b ʊ k"), word("good", "g ʊ d"), word("put", "p ʊ t"), word("foot", "f ʊ t"),
  word("food", "f uː d"), word("blue", "b l uː"), word("shoe", "ʃ uː"),
  word("bird", "b ɜː d"), word("learn", "l ɜː n"), word("work", "w ɜː k"), word("nurse", "n ɜː s"),
  word("about", "ə ˈb aʊ t"), word("teacher", "ˈt iː tʃ ə"), word("sofa", "ˈs əʊ f ə"),
  word("day", "d eɪ"), word("name", "n eɪ m"), word("eight", "eɪ t"),
  word("my", "m aɪ"), word("time", "t aɪ m"), word("light", "l aɪ t"),
  word("boy", "b ɔɪ"), word("choice", "tʃ ɔɪ s"), word("noise", "n ɔɪ z"),
  word("go", "g əʊ"), word("home", "h əʊ m"), word("boat", "b əʊ t"),
  word("now", "n aʊ"), word("loud", "l aʊ d"), word("out", "aʊ t"),
  word("near", "n ɪə"), word("here", "h ɪə"), word("idea", "aɪ ˈd ɪə"), word("ear", "ɪə"), word("beer", "b ɪə"),
  word("hair", "h eə"), word("care", "k eə"), word("there", "ð eə"),
  word("pure", "p j ʊə"), word("cure", "k j ʊə"), word("secure", "s ɪ ˈk j ʊə"), word("tour", "t ʊə"),
  word("fish", "f ɪ ʃ"), word("coffee", "ˈk ɒ f i"), word("leaf", "l iː f"),
  word("voice", "v ɔɪ s"), word("seven", "ˈs e v ə n"),
  word("think", "θ ɪ ŋ k"), word("three", "θ r iː"), word("bath", "b ɑː θ"), word("mouth", "m aʊ θ"),
  word("this", "ð ɪ s"), word("mother", "ˈm ʌ ð ə"), word("breathe", "b r iː ð"),
  word("city", "ˈs ɪ t i"), word("bus", "b ʌ s"),
  word("zoo", "z uː"), word("easy", "ˈiː z i"), word("nose", "n əʊ z"),
  word("she", "ʃ iː"), word("nation", "ˈn eɪ ʃ ə n"), word("wash", "w ɒ ʃ"),
  word("vision", "ˈv ɪ ʒ ə n"), word("measure", "ˈm e ʒ ə"), word("beige", "b eɪ ʒ"), word("usual", "ˈj uː ʒ u ə l"),
  word("hat", "h æ t"), word("ahead", "ə ˈh e d"),
  word("pen", "p e n"), word("happy", "ˈh æ p i"), word("cap", "k æ p"),
  word("baby", "ˈb eɪ b i"), word("cab", "k æ b"),
  word("water", "ˈw ɔː t ə"), word("dog", "d ɒ g"), word("ready", "ˈr e d i"),
  word("key", "k iː"), word("school", "s k uː l"), word("back", "b æ k"),
  word("gate", "g eɪ t"), word("bag", "b æ g"),
  word("chair", "tʃ eə"), word("watch", "w ɒ tʃ"),
  word("giant", "ˈdʒ aɪ ə n t"), word("bridge", "b r ɪ dʒ"), word("jump", "dʒ ʌ m p"), word("jeans", "dʒ iː n z"),
  word("red", "r e d"), word("road", "r əʊ d"), word("rain", "r eɪ n"),
  word("yes", "j e s"), word("yellow", "ˈj e l əʊ"), word("young", "j ʌ ŋ"),
  word("we", "w iː"), word("away", "ə ˈw eɪ"), word("quick", "k w ɪ k"),
  word("feel", "f iː l"), word("man", "m æ n"), word("summer", "ˈs ʌ m ə"), word("team", "t iː m"),
  word("no", "n əʊ"), word("dinner", "ˈd ɪ n ə"),
  word("sing", "s ɪ ŋ"), word("English", "ˈɪ ŋ g l ɪ ʃ"), word("long", "l ɒ ŋ"),
];
