import type { GrammarPoint, Localized, Part6Blank, Part6Set, PassageQuestion, PassageSet, PassageVariant, StarterLevel, TextType } from "./exam-reading";

// READING-004: original A1–A2+ texts in the style of TOEIC Reading Part 6 (blanks, no sentence insertion) and Part 7
// (single passages), short true/false notices and IELTS-style True / False / Not Given. Not official test material.
let counter = 0;
const spread = () => (counter++ * 3 + 1) % 4;

const passageSays: Localized = { en: "The passage says", vi: "Bài đọc nói", es: "El texto dice" };
const noMention: Localized = { en: "The passage does not say this, so the answer is Not Given.", vi: "Bài đọc không nói điều này, nên đáp án là Not Given.", es: "El texto no dice esto, así que la respuesta es Not Given." };
const evidenceText = (evidence: string): Localized => ({ en: `${passageSays.en}: “${evidence}”`, vi: `${passageSays.vi}: “${evidence}”`, es: `${passageSays.es}: “${evidence}”` });

/** Four-option question; the correct answer is placed by a rotating pattern so the letter does not give the key away. */
function mc(id: string, prompt: string, correct: string, d1: string, d2: string, d3: string, evidence: string): PassageQuestion {
  const position = spread(); const options = [d1, d2, d3]; options.splice(position, 0, correct);
  return { id, prompt, options, correctIndex: position, evidence, explanation: evidenceText(evidence) };
}
/** True / False statement (notices) or True / False / Not Given statement (`evidence` null = Not Given). */
function statement(id: string, prompt: string, answer: "True" | "False" | "Not Given", evidence: string | null, three: boolean): PassageQuestion {
  const options = three ? ["True", "False", "Not Given"] : ["True", "False"];
  return { id, prompt, options, correctIndex: options.indexOf(answer), evidence, explanation: evidence === null ? noMention : evidenceText(evidence) };
}
function passage(id: string, variant: PassageVariant, level: StarterLevel, title: string, textType: TextType, heading: string[] | undefined, paragraphs: string[], questions: PassageQuestion[]): PassageSet {
  return { id, kind: "passage", variant, level, title, textType, ...(heading ? { heading } : {}), paragraphs, questions };
}

// ---- Part 6 text completion ---------------------------------------------------------------------------------------
type BlankRow = [point: GrammarPoint, correct: string, d1: string, d2: string, d3: string, clue: string];
function part6(id: string, level: StarterLevel, title: string, textType: TextType, heading: string[] | undefined, paragraphs: string[], rows: BlankRow[]): Part6Set {
  const blanks: Part6Blank[] = rows.map(([point, correct, d1, d2, d3, clue], index) => {
    const position = (index * 3 + paragraphs.length + level.length) % 4; const options = [d1, d2, d3]; options.splice(position, 0, correct);
    return { id: `b${index + 1}`, point, options: options as Part6Blank["options"], correctIndex: position, clue };
  });
  return { id, kind: "part6", level, title, textType, ...(heading ? { heading } : {}), paragraphs, blanks };
}

export const part6Sets: readonly Part6Set[] = [
  part6("exam-part6-gym-hours", "A2", "Text completion: new gym hours", "email", ["To: All members", "Subject: New opening hours"], [
    "Dear members, the gym [1] new opening hours from next Monday. It will open at six in the morning [2] close at ten at night.",
    "Please bring your card [3] you come, because we cannot let you in without it. If you have any questions, please speak [4] the front desk.",
  ], [
    ["tense", "will have", "had", "having", "has had", "‘from next Monday’ points to the future"],
    ["conjunction", "and", "but", "because", "if", "‘and’ joins two actions"],
    ["conjunction", "when", "but", "so", "or", "‘when’ = every time you come"],
    ["preposition", "to", "at", "of", "by", "‘speak to’ someone"],
  ]),
  part6("exam-part6-library-closed", "A2", "Text completion: library holiday", "notice", ["Riverside Library", "Notice"], [
    "The library will be [1] on Monday because of a public holiday. You can still return books [2] the box outside the door.",
    "The library [3] again on Tuesday at nine o'clock. We hope [4] all enjoy the long weekend.",
  ], [
    ["word-form", "closed", "close", "closing", "closes", "‘will be’ + past participle"],
    ["preposition", "in", "at", "by", "with", "‘in the box’"],
    ["tense", "opens", "opened", "opening", "has opened", "a timetable uses the present simple"],
    ["pronoun", "you", "your", "yours", "yourself", "‘you’ is the subject of ‘enjoy’"],
  ]),
  part6("exam-part6-cafe-welcome", "A1", "Text completion: a café advertisement", "advertisement", ["Sunny Café"], [
    "Welcome to Sunny Café! We make fresh bread [1] day. [2] customers get a free coffee on Sundays.",
    "Come and try our cakes [3] they are the best in town. You can find [4] on Park Street.",
  ], [
    ["vocabulary", "every", "all", "some", "any", "‘every day’ = each day"],
    ["pronoun", "Our", "We", "Us", "Ours", "a possessive adjective goes before ‘customers’"],
    ["conjunction", "because", "but", "so", "or", "‘because’ gives the reason"],
    ["pronoun", "us", "we", "our", "ours", "an object pronoun follows ‘find’"],
  ]),
  part6("exam-part6-party-message", "A2", "Text completion: a message about a party", "message", ["Message to Sam"], [
    "Hi Sam, I am sorry, but I [1] come to the party on Friday. I have a lot of work [2] do, and my boss needs the report on Saturday.",
    "[3] you free on Sunday instead? We could meet [4] lunch.",
  ], [
    ["vocabulary", "can't", "didn't", "haven't", "mustn't", "‘can't’ = I am not able to"],
    ["word-form", "to", "for", "at", "on", "‘work to do’ uses to + base verb"],
    ["tense", "Are", "Is", "Do", "Does", "‘you’ takes ‘are’"],
    ["preposition", "for", "to", "in", "on", "‘meet for lunch’"],
  ]),
  part6("exam-part6-bike-city", "A2+", "Text completion: cycling in the city", "article", ["Cycling is growing"], [
    "More people in our city are riding bikes [1] they want to save money. The city has built twenty new bike lanes this year, [2] makes cycling safer.",
    "A recent survey [3] that three out of four riders feel happier after their journey. Experts say this trend [4] continue for many years.",
  ], [
    ["conjunction", "because", "so", "but", "although", "‘because’ gives the reason"],
    ["pronoun", "which", "who", "what", "where", "‘which’ refers to the whole idea before it"],
    ["tense", "shows", "show", "showing", "showed", "a survey states a result: present simple"],
    ["tense", "will", "did", "does", "is", "‘for many years’ looks to the future"],
  ]),
  part6("exam-part6-complaint", "A2+", "Text completion: a complaint e-mail", "email", ["To: Mr. Brown", "Subject: My meal"], [
    "Dear Mr. Brown, I am writing [1] the meal I had at your restaurant last night. The soup was cold, [2] the waiter was very polite.",
    "I [3] to speak to the manager, but he was not there. I would be [4] if you could refund my money.",
  ], [
    ["preposition", "about", "for", "at", "with", "‘write about’ a topic"],
    ["conjunction", "but", "so", "because", "or", "‘but’ joins opposite ideas"],
    ["tense", "wanted", "want", "wants", "wanting", "‘last night’ → past simple"],
    ["word-form", "grateful", "gratefully", "gratitude", "grate", "an adjective follows ‘would be’"],
  ]),
  part6("exam-part6-swim-lessons", "A1", "Text completion: swimming lessons", "notice", ["City Pool", "Swimming lessons for children"], [
    "Swimming lessons for children start [1] September. Lessons are [2] Saturday mornings at ten o'clock.",
    "Every child must bring [3] own towel. Parents can watch the lesson [4] the café above the pool.",
  ], [
    ["preposition", "in", "on", "at", "by", "‘in’ + month"],
    ["preposition", "on", "in", "at", "to", "‘on’ + day"],
    ["pronoun", "their", "them", "they", "theirs", "a possessive adjective goes before ‘own’"],
    ["preposition", "from", "to", "of", "by", "‘from the café’ = the place they watch from"],
  ]),
  part6("exam-part6-job-letter", "A2+", "Text completion: a job application", "email", ["To: Ms. Green", "Subject: Sales assistant"], [
    "Dear Ms. Green, I would like to apply [1] the position of sales assistant. I [2] in a shop for three years, so I have a lot of experience with customers.",
    "I am friendly, [3] and always on time. I look forward [4] hearing from you.",
  ], [
    ["preposition", "for", "to", "at", "of", "‘apply for’ a job"],
    ["tense", "have worked", "work", "worked", "will work", "‘for three years’ up to now → present perfect"],
    ["word-form", "reliable", "rely", "reliably", "reliability", "an adjective, like ‘friendly’"],
    ["preposition", "to", "for", "at", "on", "‘look forward to’ + -ing"],
  ]),
];

// ---- Part 7 single passages (four options) -----------------------------------------------------------------------
export const part7Sets: readonly PassageSet[] = [
  passage("exam-part7-meeting-room", "part7", "A2", "Reading: a change of meeting room", "email", ["To: Team", "From: Jo Park", "Subject: Meeting room"], [
    "The team meeting on Tuesday will be in Room 5, not Room 2. Room 2 is being painted this week. The meeting starts at ten o'clock and finishes at eleven thirty. Please bring your laptop because we will look at the new schedule together.",
  ], [
    mc("why", "Why is the meeting in a different room?", "Room 2 is being painted.", "Room 5 is bigger.", "Jo likes Room 5.", "Room 2 is closed all year.", "Room 2 is being painted this week."),
    mc("length", "How long is the meeting?", "One and a half hours", "One hour", "Two hours", "Thirty minutes", "starts at ten o'clock and finishes at eleven thirty"),
    mc("bring", "What should people bring?", "A laptop", "A notebook", "The new schedule", "A drink", "Please bring your laptop"),
  ]),
  passage("exam-part7-park-rules", "part7", "A1", "Reading: rules of a park", "notice", ["Green Park"], [
    "Welcome to Green Park. The park is open from seven in the morning until eight at night. Dogs are welcome, but they must stay on a lead. Please do not play loud music. Picnic tables are free to use, and there is a café near the lake.",
  ], [
    mc("close", "When does the park close?", "At eight at night", "At seven in the morning", "At six in the evening", "At midnight", "until eight at night"),
    mc("dogs", "What must dogs do?", "Stay on a lead", "Stay at home", "Wear a coat", "Stay near the lake", "they must stay on a lead"),
    mc("cafe", "Where is the café?", "Near the lake", "At the gate", "Beside the tables", "In the car park", "a café near the lake"),
  ]),
  passage("exam-part7-english-class", "part7", "A2", "Reading: an advertisement for English classes", "advertisement", ["Easy English Evening Classes"], [
    "Learn English in 10 weeks! Classes are on Monday and Wednesday from 6:30 to 8:00 p.m. at the Central Library. The price is $80 for the whole course, and books are included.",
    "Students who register before 1 May get a 10% discount. Call 555-0142 to join.",
  ], [
    mc("weeks", "How many weeks is the course?", "Ten", "Six", "Eight", "Twelve", "Learn English in 10 weeks!"),
    mc("included", "What is included in the price?", "Books", "Dinner", "A dictionary app", "Bus tickets", "books are included"),
    mc("discount", "Who gets a discount?", "People who register before 1 May", "All new students", "Library members", "People who call on Monday", "Students who register before 1 May get a 10% discount."),
  ]),
  passage("exam-part7-text-messages", "part7", "A1", "Reading: text messages about dinner", "message", ["Text messages"], [
    "Lena: Hi Paul! Are you free this evening?",
    "Paul: Sorry, I'm at the dentist until five. Then I need to buy bread.",
    "Lena: No problem. Shall we have dinner at seven at my flat?",
    "Paul: Great! I'll bring the bread and some fruit.",
  ], [
    mc("where", "Where is Paul now?", "At the dentist", "At Lena's flat", "At the shop", "At work", "I'm at the dentist until five"),
    mc("time", "What time is dinner?", "At seven", "At five", "At six", "At eight", "dinner at seven at my flat"),
    mc("bring", "What will Paul bring?", "Bread and fruit", "Only bread", "The dinner", "Fruit and tea", "I'll bring the bread and some fruit."),
  ]),
  passage("exam-part7-new-library", "part7", "A2+", "Reading: a new city library", "article", ["A new library for the city"], [
    "Last Saturday, the city opened a new library near the river. It has more than thirty thousand books and a quiet room for students. For children there is a reading corner with soft chairs.",
    "The library is open every day, but on Sundays it closes at four o'clock. Visitors can get a library card for free if they bring an ID.",
  ], [
    mc("children", "What is special for children?", "A reading corner", "A cinema", "A playground", "Free toys", "a reading corner with soft chairs"),
    mc("sunday", "When does the library close on Sundays?", "At four o'clock", "At noon", "At six o'clock", "It is closed", "on Sundays it closes at four o'clock"),
    mc("card", "How can visitors get a free card?", "By bringing an ID", "By paying online", "By joining a class", "By reading five books", "for free if they bring an ID"),
  ]),
  passage("exam-part7-hotel-booking", "part7", "A2", "Reading: a hotel booking e-mail", "email", ["To: Mr. Lopez", "From: Sea View Hotel", "Subject: Your booking"], [
    "Thank you for booking a double room from 12 to 15 July. Your room has a view of the sea. Breakfast is served from seven to ten in the restaurant.",
    "Check-in is after two o'clock, but you can leave your bags with us if you arrive earlier. Please call us if you need a taxi from the station.",
  ], [
    mc("nights", "How long will Mr. Lopez stay?", "Three nights", "Four nights", "Two nights", "One week", "from 12 to 15 July"),
    mc("early", "What can guests do before two o'clock?", "Leave their bags", "Have a free lunch", "Use their room", "Take a free taxi", "you can leave your bags with us if you arrive earlier"),
    mc("breakfast", "When is breakfast served?", "From seven to ten", "From six to nine", "After ten", "From eight to eleven", "Breakfast is served from seven to ten"),
  ]),
  passage("exam-part7-office-kitchen", "part7", "A2", "Reading: a notice about the office kitchen", "notice", ["Office notice"], [
    "Dear colleagues, from Monday the office kitchen will have a new coffee machine. Please wash your cup after use, because the cleaner now comes only on Fridays.",
    "Food in the fridge must be taken home by Friday evening. Thank you for helping us keep the kitchen clean.",
  ], [
    mc("new", "What is new in the kitchen?", "A coffee machine", "A fridge", "A cleaner", "A table", "a new coffee machine"),
    mc("cups", "Why should people wash their cups?", "The cleaner comes only on Fridays.", "The cups are expensive.", "There are no cups.", "The machine is broken.", "the cleaner now comes only on Fridays"),
    mc("friday", "What must be done by Friday evening?", "Food must be taken home.", "The fridge must be cleaned.", "Cups must be bought.", "The machine must be tested.", "must be taken home by Friday evening"),
  ]),
  passage("exam-part7-class-trip", "part7", "A2+", "Reading: a letter about a class trip", "email", ["To: Parents", "Subject: Science museum trip"], [
    "Dear parents, our class trip to the science museum will be on Thursday, 9 October. The bus leaves school at 8:30 a.m. and returns at 3:00 p.m.",
    "Children should wear comfortable shoes and bring a packed lunch. The museum will provide water. The trip costs $12; please pay by Friday so we can book the tickets.",
  ], [
    mc("return", "When does the bus return?", "At 3:00 p.m.", "At 2:00 p.m.", "At 4:30 p.m.", "At 8:30 a.m.", "returns at 3:00 p.m."),
    mc("bring", "What should children bring?", "A packed lunch", "Water", "Money", "A camera", "bring a packed lunch"),
    mc("pay", "Why should parents pay by Friday?", "To book the tickets", "To choose a bus", "To buy lunch", "To get a refund", "please pay by Friday so we can book the tickets"),
  ]),
  passage("exam-part7-bike-sale", "part7", "A2+", "Reading: a bicycle shop sale", "advertisement", ["Big Wheel Bikes — Spring Sale"], [
    "All city bikes are 20% off until the end of April. Buy any bike and get a free helmet. We also repair bikes while you wait; most repairs take less than an hour.",
    "Open Monday to Saturday, 9 a.m. to 6 p.m. Closed on Sundays.",
  ], [
    mc("gift", "What do customers get with a bike?", "A free helmet", "A free lock", "A free map", "A free repair", "get a free helmet"),
    mc("repair", "How long do most repairs take?", "Less than an hour", "One day", "Two hours", "A week", "most repairs take less than an hour"),
    mc("closed", "When is the shop closed?", "On Sundays", "On Saturdays", "On Mondays", "At lunchtime", "Closed on Sundays."),
  ]),
  passage("exam-part7-lost-wallet", "part7", "A1", "Reading: a lost wallet", "message", ["Lost and found"], [
    "I lost my brown wallet on bus 14 yesterday afternoon. It has my student card and some money inside. If you find it, please call Tina at 555-0178 or leave it at the bus station office. There is a small reward.",
  ], [
    mc("where", "Where did Tina lose the wallet?", "On a bus", "In a shop", "At school", "In a park", "on bus 14 yesterday afternoon"),
    mc("inside", "What is inside the wallet?", "A student card and some money", "Only some money", "A phone", "Keys and a map", "It has my student card and some money inside."),
    mc("reward", "What will the finder get?", "A small reward", "A new wallet", "A bus ticket", "A free coffee", "There is a small reward."),
  ]),
];

// ---- Short notices and messages: True / False ----------------------------------------------------------------------
const tf = (id: string, prompt: string, answer: "True" | "False", evidence: string) => statement(id, prompt, answer, evidence, false);
export const noticeSets: readonly PassageSet[] = [
  passage("exam-notice-pool", "notice", "A1", "Notice: swimming pool rules", "notice", ["City Pool"], [
    "The swimming pool is open every day from 8 a.m. to 9 p.m. Children under ten must be with an adult. Please shower before you swim. Lockers cost one dollar.",
  ], [
    tf("opens", "The pool opens at 8 a.m.", "True", "open every day from 8 a.m. to 9 p.m."),
    tf("alone", "Children under ten can swim alone.", "False", "Children under ten must be with an adult."),
    tf("lockers", "Lockers are free.", "False", "Lockers cost one dollar."),
    tf("shower", "Swimmers should shower first.", "True", "Please shower before you swim."),
  ]),
  passage("exam-notice-bus-change", "notice", "A2", "Notice: a bus route change", "notice", ["Bus 22"], [
    "From Monday, bus 22 will stop at the new station instead of the market. The first bus leaves at 6:15 a.m., and the last bus leaves at 10:45 p.m. Tickets can be bought from the driver.",
  ], [
    tf("market", "Bus 22 will stop at the market.", "False", "will stop at the new station instead of the market"),
    tf("first", "The first bus leaves at 6:15 a.m.", "True", "The first bus leaves at 6:15 a.m."),
    tf("tickets", "Passengers can buy tickets from the driver.", "True", "Tickets can be bought from the driver."),
    tf("last", "The last bus leaves at 10:15 p.m.", "False", "the last bus leaves at 10:45 p.m."),
  ]),
  passage("exam-notice-school-friday", "notice", "A2", "Message: no school on Friday", "message", ["Message to parents"], [
    "Dear parents, there is no school on Friday because of a teachers' meeting. Lessons start again on Monday at the usual time. Please remember that the school photo day is on Tuesday.",
  ], [
    tf("friday", "School is closed on Friday.", "True", "there is no school on Friday"),
    tf("photo", "The school photo day is on Monday.", "False", "the school photo day is on Tuesday"),
    tf("monday", "Lessons start on Monday at the usual time.", "True", "Lessons start again on Monday at the usual time."),
    tf("meeting", "The Friday meeting is for parents.", "False", "because of a teachers' meeting"),
  ]),
  passage("exam-notice-printer", "notice", "A2", "Notice: a broken printer", "notice", ["Office notice"], [
    "The printer on the second floor is broken. Please use the printer in the meeting room until Wednesday. A technician will come on Tuesday morning.",
  ], [
    tf("works", "The second-floor printer works.", "False", "The printer on the second floor is broken."),
    tf("technician", "A technician will come on Tuesday.", "True", "A technician will come on Tuesday morning."),
    tf("room", "There is a printer in the meeting room.", "True", "use the printer in the meeting room"),
    tf("until", "Staff must use the meeting-room printer until Monday.", "False", "until Wednesday"),
  ]),
  passage("exam-notice-pizza", "notice", "A1", "Sign: Mario's Pizza", "advertisement", ["Mario's Pizza"], [
    "Mario's Pizza is open from noon to midnight on weekends. On weekdays we close at ten. We bring your pizza to your home for free if your order is over twenty dollars.",
  ], [
    tf("weekend", "The shop is open until midnight on weekends.", "True", "open from noon to midnight on weekends"),
    tf("weekday", "The shop closes at ten on weekdays.", "True", "On weekdays we close at ten."),
    tf("always", "The shop always brings pizza to your home for free.", "False", "We bring your pizza to your home for free if your order is over twenty dollars."),
    tf("small", "Orders under twenty dollars come to your home for free.", "False", "if your order is over twenty dollars"),
  ]),
  passage("exam-notice-water-off", "notice", "A2", "Message: the water will be off", "message", ["Message to neighbors"], [
    "Hi everyone, the water will be off tomorrow from nine to twelve because workers are fixing a pipe. Please fill a bottle or two the night before. Sorry for the trouble!",
  ], [
    tf("hours", "The water will be off for three hours.", "True", "from nine to twelve"),
    tf("stairs", "Workers are painting the stairs.", "False", "workers are fixing a pipe"),
    tf("bottle", "People should fill bottles in advance.", "True", "Please fill a bottle or two the night before."),
    tf("tonight", "The water will be off tonight.", "False", "the water will be off tomorrow"),
  ]),
  passage("exam-notice-library-due", "notice", "A2", "E-mail: a book is due", "email", ["From: City Library", "Subject: Book due"], [
    "Your book “Sea Stories” is due on 14 June. You can renew it online once. If you return it late, the fee is 50 cents a day.",
  ], [
    tf("due", "The book is due on 14 June.", "True", "is due on 14 June"),
    tf("renew", "You can renew the book twice online.", "False", "You can renew it online once."),
    tf("fee", "Late returns cost 50 cents a day.", "True", "the fee is 50 cents a day"),
    tf("dollar", "The late fee is one dollar a day.", "False", "the fee is 50 cents a day"),
  ]),
  passage("exam-notice-yoga", "notice", "A1", "Notice: yoga class moved", "notice", ["Gym notice"], [
    "Yoga class is moved from Tuesday to Thursday this week only. It will start at 7 p.m. in Studio 3. Bring your own mat.",
  ], [
    tf("day", "Yoga is on Thursday this week.", "True", "moved from Tuesday to Thursday this week only"),
    tf("time", "The class starts at 7 p.m.", "True", "It will start at 7 p.m. in Studio 3."),
    tf("mats", "The gym provides mats.", "False", "Bring your own mat."),
    tf("studio", "The class is in Studio 2.", "False", "in Studio 3"),
  ]),
];

// ---- IELTS-style True / False / Not Given -------------------------------------------------------------------------
const tfng = (id: string, prompt: string, answer: "True" | "False" | "Not Given", evidence: string | null) => statement(id, prompt, answer, evidence, true);
export const tfngSets: readonly PassageSet[] = [
  passage("exam-tfng-school-garden", "tfng", "A2", "True / False / Not Given: a school garden", "article", ["A school garden"], [
    "Pupils at Oak Primary School have built a garden behind the sports hall. They grow tomatoes, beans and herbs, and the kitchen uses the vegetables for lunch. Every Wednesday, a parent helps the children water the plants. Next year the school hopes to add a small greenhouse.",
  ], [
    tfng("behind", "The garden is behind the sports hall.", "True", "built a garden behind the sports hall"),
    tfng("market", "The vegetables are sold at a market.", "Not Given", null),
    tfng("parent", "A parent helps the children on Wednesdays.", "True", "Every Wednesday, a parent helps the children water the plants."),
    tfng("greenhouse", "The school already has a greenhouse.", "False", "hopes to add a small greenhouse"),
    tfng("enjoy", "The children enjoy gardening.", "Not Given", null),
  ]),
  passage("exam-tfng-walking", "tfng", "A2", "True / False / Not Given: walking to work", "article", ["Walking to work"], [
    "A study of 500 office workers found that people who walk to work are more relaxed at their desks. The workers who walked took fewer days off. However, most people in the study still travel by car because their offices are far from home. The researchers want companies to offer showers for walkers.",
  ], [
    tfng("relaxed", "Walkers were more relaxed at work.", "True", "people who walk to work are more relaxed at their desks"),
    tfng("days", "Walkers took more days off.", "False", "The workers who walked took fewer days off."),
    tfng("car", "Most people in the study go to work by car.", "True", "most people in the study still travel by car"),
    tfng("faster", "Walking to work is faster than driving.", "Not Given", null),
    tfng("showers", "The researchers want companies to offer showers.", "True", "offer showers for walkers"),
  ]),
  passage("exam-tfng-tea", "tfng", "A2+", "True / False / Not Given: tea in England", "article", ["Tea in England"], [
    "Tea became popular in England in the seventeenth century. At first, only rich families could buy it because it came from China and was very expensive. By the nineteenth century, tea was cheap enough for everyone, and many workers drank it with milk and sugar. Today, the British drink about one hundred million cups of tea a day.",
  ], [
    tfng("china", "Tea came from China.", "True", "it came from China"),
    tfng("cheap", "Tea was always cheap in England.", "False", "only rich families could buy it because it came from China and was very expensive"),
    tfng("workers", "In the nineteenth century, ordinary people could afford tea.", "True", "tea was cheap enough for everyone"),
    tfng("coffee", "Coffee was more popular than tea in 1700.", "Not Given", null),
    tfng("cups", "The British drink about one million cups of tea a day.", "False", "about one hundred million cups of tea a day"),
  ]),
  passage("exam-tfng-summer-job", "tfng", "A2+", "True / False / Not Given: a summer job", "article", ["A summer job"], [
    "Last summer, Ravi worked at a hotel by the sea. He started at seven every morning and helped guests with their bags. The pay was low, but the guests often gave him tips. He liked the job because he practised his English every day, although he found the long hours tiring. This year he wants to work at a restaurant instead.",
  ], [
    tfng("hotel", "Ravi worked at a hotel.", "True", "worked at a hotel by the sea"),
    tfng("start", "Ravi started work at nine.", "False", "He started at seven every morning"),
    tfng("tips", "Guests sometimes gave Ravi extra money.", "True", "the guests often gave him tips"),
    tfng("near", "Ravi lives near the hotel.", "Not Given", null),
    tfng("restaurant", "Ravi wants a different job this year.", "True", "wants to work at a restaurant instead"),
  ]),
  // CONTENT-011: A2, not A1: the notice needs "bin" and "rubbish" (CEFR-J B1).
  passage("exam-tfng-recycling", "tfng", "A2", "True / False / Not Given: recycling in our town", "notice", ["Recycling in our town"], [
    "Our town has three recycling bins on every street. The green bin is for glass, the blue bin is for paper and the yellow bin is for plastic. Rubbish trucks come on Mondays and Thursdays. People who do not recycle must pay a small fine.",
  ], [
    tfng("paper", "Paper goes in the blue bin.", "True", "the blue bin is for paper"),
    tfng("tuesday", "Rubbish trucks come on Tuesdays.", "False", "Rubbish trucks come on Mondays and Thursdays."),
    tfng("fine", "People may have to pay if they do not recycle.", "True", "People who do not recycle must pay a small fine."),
    tfng("tendollars", "The fine is ten dollars.", "Not Given", null),
    tfng("onebin", "There is only one bin on each street.", "False", "three recycling bins on every street"),
  ]),
  passage("exam-tfng-swimming", "tfng", "A1", "True / False / Not Given: learning to swim", "article", ["Learning to swim"], [
    "Sara is thirty years old and she is learning to swim. She goes to the pool on Tuesday evenings with her friend Nina. Their teacher, Mr. Evans, says they are doing well. Sara was afraid of water as a child, but now she loves it. She wants to swim in the sea next summer.",
  ], [
    tfng("tuesday", "Sara goes to the pool on Tuesdays.", "True", "She goes to the pool on Tuesday evenings"),
    tfng("afraid", "Sara is afraid of water now.", "False", "now she loves it"),
    tfng("nina", "Nina can already swim well.", "Not Given", null),
    tfng("sea", "Sara hopes to swim in the sea.", "True", "She wants to swim in the sea next summer."),
    tfng("badly", "Mr. Evans thinks they are doing badly.", "False", "says they are doing well"),
  ]),
];
