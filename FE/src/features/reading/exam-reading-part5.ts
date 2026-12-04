import type { GrammarPoint, Part5Item, Part5Set, StarterLevel } from "./exam-reading";

// READING-004: 120 original Part 5 style sentence-completion items (A1–A2+), 24 per tested point. Row = sentence with one
// blank, the correct answer, three distractors, and a short English clue that the explanation quotes. Not official test material.
type Row = [sentence: string, correct: string, d1: string, d2: string, d3: string, clue: string];

/** The correct answer moves through positions A–D in a fixed pattern, so answer letters do not give the key away. */
function items(point: GrammarPoint, offset: number, rows: Row[]): Part5Item[] {
  return rows.map(([sentence, correct, d1, d2, d3, clue], index) => {
    const position = (index * 3 + offset) % 4;
    const options = [d1, d2, d3]; options.splice(position, 0, correct);
    return { id: `${point}-${index + 1}`, point, sentence, options: options as Part5Item["options"], correctIndex: position, clue };
  });
}

const wordForm = items("word-form", 0, [
  ["Mia is a very ____ student.", "careful", "carefully", "care", "carelessly", "an adjective describes the noun ‘student’"],
  ["Please drive ____ in the rain.", "carefully", "careful", "care", "cared", "an adverb describes the verb ‘drive’"],
  ["The ____ of the new phone is very good.", "quality", "qualify", "qualified", "qualifying", "a noun follows ‘the’"],
  ["She sings ____.", "beautifully", "beautiful", "beauty", "beautify", "an adverb describes the verb ‘sings’"],
  ["Thank you for your ____.", "help", "helpful", "helpfully", "helped", "a noun follows ‘your’"],
  ["This is an ____ book for children.", "interesting", "interest", "interestingly", "interested", "an adjective describes the book"],
  ["The bus runs ____.", "regularly", "regular", "regularity", "regulate", "an adverb describes how often it runs"],
  ["It was a ____ day, so we stayed home.", "rainy", "rain", "rainfall", "rains", "an adjective goes before ‘day’"],
  ["She was ____ about the news.", "happy", "happily", "happiness", "happen", "an adjective follows ‘was’"],
  ["Please read the ____ carefully.", "instructions", "instruct", "instructive", "instructed", "a noun follows ‘the’"],
  ["He is a ____ driver.", "safe", "safely", "safety", "save", "an adjective goes before the noun ‘driver’"],
  ["They are ____ to see you.", "pleased", "please", "pleasing", "pleasure", "‘be pleased to’ + verb"],
  ["The meeting was very ____.", "useful", "use", "usefully", "usefulness", "an adjective follows ‘was very’"],
  ["Her ____ is excellent.", "performance", "perform", "performing", "performed", "a noun follows ‘her’"],
  ["It was a ____ surprise.", "pleasant", "pleasantly", "pleasure", "please", "an adjective goes before the noun ‘surprise’"],
  ["He answered the questions ____.", "correctly", "correct", "correction", "corrects", "an adverb describes the verb ‘answered’"],
  ["There was a ____ in the schedule.", "change", "changed", "changing", "changeable", "a noun follows ‘a’"],
  ["I'm ____ in learning French.", "interested", "interesting", "interest", "interestingly", "‘be interested in’ describes a person’s feeling"],
  ["We saw an ____ film.", "amazing", "amaze", "amazingly", "amazement", "an adjective goes before the noun ‘film’"],
  ["She walked ____ to the door.", "slowly", "slow", "slowness", "slows", "an adverb describes the verb ‘walked’"],
  ["Her ____ helped us a lot.", "advice", "advise", "advised", "advising", "a noun follows ‘her’"],
  ["He gave a clear ____ of the rules.", "explanation", "explain", "explained", "explanatory", "a noun follows the adjective ‘clear’"],
  ["Our new teacher is very ____.", "friendly", "friend", "friendship", "friends", "an adjective follows ‘very’"],
  ["The ____ of this town is about ten thousand.", "population", "populate", "popular", "popularly", "a noun follows ‘the’"],
]);

const tense = items("tense", 1, [
  ["She ____ to work by bus every day.", "goes", "go", "going", "went", "‘every day’ → present simple, third person"],
  ["Yesterday we ____ a movie.", "watched", "watch", "watches", "watching", "‘yesterday’ → past simple"],
  ["I ____ my homework now.", "am doing", "do", "did", "done", "‘now’ → present continuous"],
  ["They ____ in Paris next month.", "will arrive", "arrived", "has arrived", "arriving", "‘next month’ → future"],
  ["He ____ lunch when I called.", "was eating", "eats", "has eaten", "will eat", "an action in progress at a past moment"],
  ["We ____ here since 2019.", "have lived", "live", "lived", "are living", "‘since’ → present perfect"],
  ["Look! It ____.", "is raining", "rains", "rained", "will rain", "‘Look!’ → something happening now"],
  ["My brother ____ football on Saturdays.", "plays", "play", "played", "playing", "‘on Saturdays’ → present simple, third person"],
  ["She ____ her keys yesterday.", "lost", "loses", "has lost", "losing", "‘yesterday’ → past simple"],
  ["If it rains, we ____ at home.", "will stay", "stayed", "would stayed", "staying", "‘if’ + present → will + verb"],
  ["I ____ him for ten years.", "have known", "know", "knew", "will know", "‘for ten years’ up to now → present perfect"],
  ["The train ____ at 6:30 tomorrow.", "leaves", "left", "has left", "leaving", "a timetable uses the present simple"],
  ["When I was young, I ____ a lot of fruit.", "ate", "eat", "have eaten", "am eating", "‘when I was young’ → past simple"],
  ["They ____ dinner at the moment.", "are having", "have", "had", "will have", "‘at the moment’ → present continuous"],
  ["Tom ____ a new car last month.", "bought", "buys", "has bought", "buying", "‘last month’ → past simple"],
  ["I ____ you tomorrow.", "will call", "called", "have called", "am called", "‘tomorrow’ → future"],
  ["The children ____ asleep when we arrived.", "were", "are", "have been", "will be", "a past situation, so past simple"],
  ["She ____ the piano very well.", "plays", "playing", "is play", "play", "a general fact → present simple, third person"],
  ["We ____ to the beach next Sunday.", "are going", "went", "have gone", "were going", "‘next Sunday’ → a plan for the future"],
  ["He ____ his homework before dinner every day.", "does", "do", "doing", "did", "‘every day’ → present simple, third person"],
  ["I ____ a shower when the phone rang.", "was taking", "take", "have taken", "am taking", "an action in progress when another began"],
  ["The museum ____ at ten on weekdays.", "opens", "open", "opened", "opening", "a regular schedule → present simple"],
  ["Please ____ the door when you leave.", "close", "closes", "closing", "closed", "an instruction uses the base form"],
  ["She ____ here for two years before she moved.", "had worked", "has worked", "works", "working", "an earlier past action → past perfect"],
]);

const preposition = items("preposition", 2, [
  ["The meeting is ____ Monday.", "on", "in", "at", "by", "‘on’ + day of the week"],
  ["I get up ____ seven o'clock.", "at", "on", "in", "to", "‘at’ + clock time"],
  ["She lives ____ London.", "in", "on", "at", "to", "‘in’ + city"],
  ["We arrived ____ the airport early.", "at", "to", "on", "for", "‘arrive at’ + a place"],
  ["He is good ____ math.", "at", "in", "on", "for", "‘good at’ + subject"],
  ["The book is ____ the table.", "on", "in", "at", "by", "‘on’ for a surface"],
  ["I'm waiting ____ the bus.", "for", "to", "at", "on", "‘wait for’"],
  ["They walked ____ the park.", "through", "between", "among", "during", "‘through’ = from one side to the other"],
  ["The shop is ____ the bank and the post office.", "between", "among", "in", "under", "‘between’ two things"],
  ["We study ____ the morning.", "in", "on", "at", "by", "‘in’ + part of the day"],
  ["She's afraid ____ dogs.", "of", "from", "to", "at", "‘afraid of’"],
  ["The cat jumped ____ the wall.", "over", "at", "for", "of", "‘over’ = from one side to the other"],
  ["She is interested ____ music.", "in", "on", "at", "for", "‘interested in’"],
  ["I have lived here ____ 2018.", "since", "for", "from", "at", "‘since’ + a starting point"],
  ["He paid ____ the tickets by card.", "for", "to", "at", "of", "‘pay for’ + thing"],
  ["The bank is ____ the street from the hotel.", "across", "between", "among", "into", "‘across the street’"],
  ["She is looking ____ her lost keys.", "for", "at", "to", "on", "‘look for’ = search"],
  ["We go to school ____ bus.", "by", "with", "on", "in", "‘by’ + type of transport"],
  ["He was born ____ 1995.", "in", "on", "at", "by", "‘in’ + year"],
  ["The plane flew ____ the mountains.", "over", "in", "at", "on", "‘over’ = above and across"],
  ["Please finish the report ____ Friday.", "by", "until", "since", "during", "‘by’ = no later than"],
  ["She sat ____ her mother on the sofa.", "next to", "between", "through", "among", "‘next to’ = beside"],
  ["Tom is different ____ his brother.", "from", "with", "at", "of", "‘different from’"],
  ["We talked ____ the problem for an hour.", "about", "at", "in", "by", "‘talk about’ + topic"],
]);

const conjunction = items("conjunction", 3, [
  ["I like tea ____ coffee.", "and", "but", "so", "because", "‘and’ joins two similar things"],
  ["He was tired, ____ he went to bed early.", "so", "but", "because", "although", "‘so’ shows a result"],
  ["She is poor ____ happy.", "but", "so", "because", "or", "‘but’ joins two opposite ideas"],
  ["We stayed home ____ it was raining.", "because", "so", "but", "if", "‘because’ gives a reason"],
  ["Do you want tea ____ coffee?", "or", "and", "but", "so", "‘or’ offers a choice"],
  ["____ it rains, we will stay at home.", "If", "Because", "Although", "Or", "‘if’ starts a condition"],
  ["I was hungry, ____ I made a sandwich.", "so", "because", "although", "but", "‘so’ shows a result"],
  ["He didn't go out ____ he was ill.", "because", "so", "but", "although", "‘because’ gives a reason"],
  ["Call me ____ you arrive.", "when", "but", "or", "because", "‘when’ links two moments in time"],
  ["____ she was tired, she kept working.", "Although", "Because", "So", "If", "‘although’ shows a contrast"],
  ["I will wait ____ you finish.", "until", "because", "although", "so", "‘until’ = up to the time that"],
  ["Wash your hands ____ you eat.", "before", "but", "so", "or", "‘before’ links two moments in time"],
  ["He studied hard, ____ he passed the exam.", "so", "but", "although", "because", "‘so’ shows a result"],
  ["You can come ____ you want.", "if", "because", "but", "so", "‘if’ gives a condition"],
  ["We can walk ____ take a taxi.", "or", "but", "because", "so", "‘or’ offers a choice"],
  ["____ the shop was closed, we went to another one.", "Because", "Although", "If", "Or", "‘because’ gives the reason"],
  ["He speaks English ____ French.", "and", "so", "because", "although", "‘and’ adds a similar item"],
  ["She is tall ____ her sister is short.", "but", "so", "because", "if", "‘but’ joins opposite ideas"],
  ["I'll lend you the book ____ you promise to return it.", "if", "although", "but", "because", "‘if’ gives a condition"],
  ["Turn off the light ____ you leave.", "when", "but", "so", "or", "‘when’ links two moments in time"],
  ["Neither Tom ____ Ann came.", "nor", "or", "and", "but", "‘neither … nor’ is a pair"],
  ["Both the manager ____ the assistant attended.", "and", "or", "but", "nor", "‘both … and’ is a pair"],
  ["He is rich, ____ he is not happy.", "but", "so", "because", "and", "‘but’ joins opposite ideas"],
  ["____ you study hard, you will pass.", "If", "Because", "But", "So", "‘if’ starts a condition"],
]);

const pronoun = items("pronoun", 0, [
  ["Anna is my friend. ____ lives next door.", "She", "Her", "He", "They", "a subject pronoun for one woman"],
  ["Anna has a new bag. I like ____ bag.", "her", "she", "hers", "herself", "a possessive adjective goes before a noun"],
  ["Tom and I are friends. ____ play football together.", "We", "Us", "They", "Our", "a subject pronoun for ‘Tom and I’"],
  ["Give ____ the book, please.", "me", "I", "my", "mine", "an object pronoun follows the verb"],
  ["This is not your pen. It's ____.", "mine", "my", "me", "I", "a possessive pronoun stands alone"],
  ["The students did ____ homework.", "their", "them", "they", "theirs", "a possessive adjective goes before a noun"],
  ["She made the cake ____.", "herself", "her", "hers", "she", "a reflexive pronoun = she did it alone"],
  ["Where are the keys? I can't find ____.", "them", "they", "their", "theirs", "an object pronoun for ‘the keys’"],
  ["He told ____ a funny story.", "us", "we", "our", "ours", "an object pronoun follows the verb"],
  ["That bag is ____. I bought it yesterday.", "mine", "my", "me", "myself", "a possessive pronoun stands alone"],
  ["My sister and ____ went shopping.", "I", "me", "my", "mine", "a subject pronoun in a pair"],
  ["Please send the report to ____ and my colleague.", "me", "I", "my", "mine", "an object pronoun after ‘to’"],
  ["The dog wagged ____ tail.", "its", "it's", "it", "their", "‘its’ is the possessive of ‘it’"],
  ["____ is raining outside.", "It", "He", "They", "Its", "‘it’ is the subject for weather"],
  ["Is this your book, or is it ____?", "hers", "her", "she", "herself", "a possessive pronoun stands alone"],
  ["Our teacher gave ____ a test.", "us", "we", "our", "ours", "an object pronoun follows the verb"],
  ["I hurt ____ while playing football.", "myself", "me", "my", "mine", "a reflexive pronoun: subject and object are the same person"],
  ["The children enjoyed ____ at the party.", "themselves", "them", "their", "theirs", "a reflexive pronoun after ‘enjoy’"],
  ["____ are my keys on the table.", "These", "This", "It", "Its", "a plural demonstrative for ‘keys’"],
  ["Lucy forgot ____ umbrella.", "her", "she", "hers", "herself", "a possessive adjective goes before a noun"],
  ["Some of ____ are late.", "them", "they", "their", "theirs", "an object pronoun after ‘of’"],
  ["Everyone must bring ____ own lunch.", "their", "them", "they", "theirs", "a possessive adjective goes before ‘own’"],
  ["He and ____ are neighbors.", "she", "her", "hers", "herself", "a subject pronoun"],
  ["Is that ____ phone?", "your", "you", "yours", "yourself", "a possessive adjective goes before a noun"],
]);

const byPoint = [wordForm, tense, preposition, conjunction, pronoun];
const levels: StarterLevel[] = ["A1", "A1", "A1", "A2", "A2", "A2", "A2", "A2", "A2+", "A2+", "A2+", "A2+"];

/** 12 sets of 10: each set takes two items from every tested point, interleaved (easier items first, so early sets are A1). */
export const part5Sets: readonly Part5Set[] = Array.from({ length: 12 }, (_, setIndex): Part5Set => ({
  id: `exam-part5-${String(setIndex + 1).padStart(2, "0")}`, kind: "part5", level: levels[setIndex],
  title: `Part 5 sentences · set ${setIndex + 1}`,
  items: [0, 1].flatMap(round => byPoint.map(list => list[setIndex * 2 + round])).map((item, index) => ({ ...item, id: `q${index + 1}-${item.id}` })),
}));
