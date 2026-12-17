import { withOptionNotes } from "./with-option-notes";
import type { Localized, StarterLevel } from "./exam-listening-logic";
import type { Part2Item, ToeicListeningSet, ToeicQuestion } from "./toeic-listening";
import type { Segment } from "./use-script-speech";

// LISTENING-009: original A1–A2+ practice in the style of TOEIC Listening Parts 2–4. The scripts are read by the
// browser's synthesized voice (no human recording). Not official test material and not affiliated with ETS.
type Part2Type = "where" | "when" | "who" | "what" | "how" | "howmuch" | "howmany" | "howoften" | "yesno" | "request" | "offer" | "choice" | "which" | "why" | "suggest" | "invite" | "tag";

// One reusable explanation per question type, so every Part 2 answer is explained in English, Vietnamese and Spanish.
const part2Why: Record<Part2Type, Localized> = {
  where: { en: "A ‘Where’ question needs a place.", vi: "Câu hỏi ‘Where’ cần một địa điểm.", es: "Una pregunta con ‘Where’ pide un lugar." },
  when: { en: "A ‘When’ or ‘What time’ question needs a time.", vi: "Câu hỏi ‘When’ hoặc ‘What time’ cần một thời gian.", es: "Una pregunta con ‘When’ o ‘What time’ pide un momento o una hora." },
  who: { en: "A ‘Who’ question needs a person.", vi: "Câu hỏi ‘Who’ cần một người.", es: "Una pregunta con ‘Who’ pide una persona." },
  what: { en: "A ‘What’ question needs a thing, a job or an event.", vi: "Câu hỏi ‘What’ cần một vật, một nghề hoặc một sự việc.", es: "Una pregunta con ‘What’ pide una cosa, un trabajo o un hecho." },
  how: { en: "A ‘How’ question needs a way or a description.", vi: "Câu hỏi ‘How’ cần một cách thức hoặc lời mô tả.", es: "Una pregunta con ‘How’ pide una manera o una descripción." },
  howmuch: { en: "‘How much’ needs a price or an amount.", vi: "‘How much’ cần một giá tiền hoặc một lượng.", es: "‘How much’ pide un precio o una cantidad." },
  howmany: { en: "‘How many’ needs a number.", vi: "‘How many’ cần một con số.", es: "‘How many’ pide un número." },
  howoften: { en: "‘How often’ needs a frequency such as ‘twice a week’.", vi: "‘How often’ cần tần suất như ‘hai lần một tuần’.", es: "‘How often’ pide una frecuencia como ‘dos veces por semana’." },
  yesno: { en: "A yes/no question is answered with yes or no, or with a short reply that gives the same information.", vi: "Câu hỏi Yes/No được trả lời bằng có/không, hoặc một câu ngắn cho cùng thông tin.", es: "Una pregunta de sí/no se responde con sí o no, o con una frase corta que da la misma información." },
  request: { en: "A polite request is answered by agreeing or by refusing politely.", vi: "Một lời nhờ lịch sự được đáp lại bằng đồng ý hoặc từ chối lịch sự.", es: "Una petición cortés se responde aceptando o rechazando con educación." },
  offer: { en: "An offer is accepted or politely refused.", vi: "Một lời đề nghị giúp đỡ được nhận hoặc từ chối lịch sự.", es: "Un ofrecimiento se acepta o se rechaza con educación." },
  choice: { en: "An ‘or’ question needs one of the choices. Answering ‘Yes’ or ‘No’ does not work.", vi: "Câu hỏi có ‘or’ cần chọn một trong các lựa chọn. Trả lời ‘Yes’ hay ‘No’ là không phù hợp.", es: "Una pregunta con ‘or’ pide elegir una opción. Responder ‘Yes’ o ‘No’ no sirve." },
  which: { en: "‘Which’ asks you to pick one.", vi: "‘Which’ yêu cầu chọn một.", es: "‘Which’ pide elegir uno." },
  why: { en: "A ‘Why’ question needs a reason.", vi: "Câu hỏi ‘Why’ cần một lý do.", es: "Una pregunta con ‘Why’ pide una razón." },
  suggest: { en: "A suggestion is accepted or politely turned down.", vi: "Một lời gợi ý được đồng ý hoặc từ chối lịch sự.", es: "Una sugerencia se acepta o se rechaza con educación." },
  invite: { en: "An invitation is accepted or politely declined, often with a reason.", vi: "Một lời mời được nhận lời hoặc từ chối lịch sự, thường kèm lý do.", es: "Una invitación se acepta o se declina con educación, a menudo con un motivo." },
  tag: { en: "A tag question checks something; the answer confirms or corrects it.", vi: "Câu hỏi đuôi để xác nhận; câu trả lời xác nhận hoặc đính chính.", es: "Una pregunta coletilla comprueba algo; la respuesta lo confirma o lo corrige." },
};
const correctWord: Localized = { en: "Correct answer", vi: "Đáp án đúng", es: "Respuesta correcta" };
const trap: Localized = { en: "The other replies repeat sounds or words from the question but do not answer it.", vi: "Các câu còn lại lặp âm hoặc từ trong câu hỏi nhưng không trả lời câu hỏi.", es: "Las otras respuestas repiten sonidos o palabras de la pregunta pero no la contestan." };

type Row = [type: Part2Type, prompt: string, responses: [string, string, string], correct: 0 | 1 | 2];
function part2(id: string, level: StarterLevel, title: string, rows: Row[]): ToeicListeningSet {
  const items: Part2Item[] = rows.map(([type, prompt, responses, correctIndex], index) => ({
    id: `q${index + 1}`, prompt, responses, correctIndex,
    explanation: Object.fromEntries((["en", "vi", "es"] as const).map(locale => [locale, `${part2Why[type][locale]} ${correctWord[locale]}: “${responses[correctIndex]}”. ${trap[locale]}`])) as Localized,
  }));
  return { id, level, part: 2, title, audioSource: "browser-voice", items };
}

const scriptSays: Localized = { en: "The script says", vi: "Lời thoại nói", es: "El guion dice" };
type QRow = [prompt: string, options: [string, string, string, string], correct: 0 | 1 | 2 | 3, evidence: string];
function listeningSet(id: string, level: StarterLevel, part: 3 | 4, title: string, lines: Segment[], rows: QRow[]): ToeicListeningSet {
  const questions: ToeicQuestion[] = rows.map(([prompt, options, correctIndex, evidence], index) => ({
    id: `q${index + 1}`, prompt, options, correctIndex, evidence,
    explanation: Object.fromEntries((["en", "vi", "es"] as const).map(locale => [locale, `${scriptSays[locale]}: “${evidence}”`])) as Localized,
  }));
  return { id, level, part, title, audioSource: "browser-voice", lines, questions };
}

const authoredStarterToeicSets: readonly ToeicListeningSet[] = [
  part2("starter-p2-places", "A1", "Question–response: places", [
    ["where", "Where is the bank?", ["It's next to the post office.", "Yes, I have some money.", "At nine o'clock."], 0],
    ["where", "Where do you live?", ["I like my new phone.", "In a small town near the sea.", "Yes, I do."], 1],
    ["where", "Where are my keys?", ["Two keys, please.", "I'm fine, thanks.", "They are on the kitchen table."], 2],
    ["where", "Where can I buy a ticket?", ["It costs ten dollars.", "At the window over there.", "I bought it yesterday."], 1],
  ]),
  part2("starter-p2-time", "A1", "Question–response: days and times", [
    ["when", "When is your birthday?", ["In July.", "Yes, it is a gift.", "It is twelve dollars."], 0],
    ["when", "What time does the shop open?", ["It's near the station.", "At nine thirty.", "About five minutes."], 1],
    ["when", "When do you go to work?", ["By bus.", "Yes, I work here.", "Every morning at eight."], 2],
    ["when", "When is the next train?", ["In ten minutes.", "Platform two.", "Two tickets, please."], 0],
  ]),
  part2("starter-p2-people", "A1", "Question–response: people and jobs", [
    ["who", "Who is that man?", ["He is my English teacher.", "It is a blue bag.", "Yes, he is tall."], 0],
    ["who", "Who made this cake?", ["It tastes very sweet.", "My sister did.", "At the party."], 1],
    ["what", "What do you do?", ["I do it every day.", "Yes, I can.", "I'm a nurse."], 2],
    ["who", "Who is calling?", ["Thirty minutes.", "I'm calling a taxi.", "It's Mark from the bank."], 2],
  ]),
  part2("starter-p2-shopping", "A1", "Question–response: shopping", [
    ["howmuch", "How much is this shirt?", ["It's blue and white.", "It's twenty dollars.", "Yes, I like it."], 1],
    ["yesno", "Do you have this in a larger size?", ["I'll look in the back.", "It's very large.", "Next Friday."], 0],
    ["howmany", "How many apples do you want?", ["They are very fresh.", "Six, please.", "Yes, I want one."], 1],
    ["yesno", "Is this seat free?", ["Yes, please sit down.", "It's three o'clock.", "I have a free day."], 0],
  ]),
  part2("starter-p2-routines", "A2", "Question–response: daily routines", [
    ["howoften", "How often do you go to the gym?", ["Three times a week.", "About two hours.", "At the sports center."], 0],
    ["when", "When did you get home last night?", ["By taxi.", "It was a long way.", "Around eleven."], 2],
    ["how", "How do you get to work?", ["I usually take the subway.", "At half past eight.", "Yes, it's far."], 0],
    ["what", "What did you have for breakfast?", ["At seven o'clock.", "Just coffee and toast.", "Yes, I was hungry."], 1],
  ]),
  part2("starter-p2-requests", "A2", "Question–response: requests and offers", [
    ["request", "Could you open the window, please?", ["Sure, it's very warm in here.", "Yes, it is a big window.", "I opened it yesterday."], 0],
    ["request", "Can you help me carry these bags?", ["They are very heavy.", "Of course. Which one first?", "I bought three bags."], 1],
    ["offer", "Would you like some tea?", ["It's on the table.", "I'd like a new job.", "Yes, with a little milk, please."], 2],
    ["offer", "Shall I carry your suitcase?", ["Yes, it's a black one.", "No, thanks. It's not heavy.", "Two weeks ago."], 1],
  ]),
  part2("starter-p2-reasons", "A2", "Question–response: reasons", [
    ["why", "Why are you studying English?", ["Because I want a better job.", "For two years.", "At a language school."], 0],
    ["why", "Why is the road closed?", ["It's very long.", "Yes, it is open.", "There was an accident."], 2],
    ["why", "Why didn't you come to the party?", ["On Saturday night.", "I was ill.", "With my brother."], 1],
    ["why", "Why are you late?", ["The bus broke down.", "About ten minutes.", "Yes, I'm very late."], 0],
  ]),
  part2("starter-p2-choices", "A2", "Question–response: choices", [
    ["choice", "Would you like tea or coffee?", ["Yes, I would.", "Coffee, please.", "At the café."], 1],
    ["choice", "Is the meeting on Monday or Tuesday?", ["Tuesday morning.", "In the meeting room.", "Yes, it is."], 0],
    ["which", "Which bag is yours?", ["I carried it home.", "Yes, it is red.", "It's the red one."], 2],
    ["choice", "Do you prefer walking or cycling?", ["Cycling is faster.", "I prefer the park.", "Yes, I walk."], 0],
  ]),
  part2("starter-p2-invitations", "A2+", "Question–response: suggestions and invitations", [
    ["suggest", "Why don't we have lunch together?", ["Good idea. Where shall we go?", "Yes, it was delicious.", "At twelve thirty-five."], 0],
    ["invite", "Would you like to come to the cinema on Friday?", ["It starts at nine.", "Yes, I watched a film.", "I'd love to, but I have a class."], 2],
    ["suggest", "Shall we take a taxi?", ["The taxi was yellow.", "It's too far to walk, so yes.", "No, I don't know him."], 1],
    ["invite", "How about meeting at six?", ["Six is fine with me.", "It was six dollars.", "Yes, I met her."], 0],
  ]),
  part2("starter-p2-office", "A2+", "Question–response: at the office", [
    ["tag", "You sent the invoice, didn't you?", ["It's a long invoice.", "Send it to Mr. Lee.", "Yes, this morning."], 2],
    ["where", "Where should I leave the report?", ["It's thirty pages long.", "On my desk is fine.", "Yesterday afternoon."], 1],
    ["what", "What's wrong with the printer?", ["It's out of paper.", "Yes, I printed it.", "Next to the copier."], 0],
    ["how", "How was the training session?", ["In room 204.", "Very useful, thanks.", "Yes, at two."], 1],
  ]),

  listeningSet("starter-p3-bus-stop", "A1", 3, "Conversation: at the bus stop", [
    { speaker: "woman", text: "Excuse me, does this bus go to the station?" },
    { speaker: "man", text: "No, this is the number twelve. You need the number five." },
    { speaker: "woman", text: "When does the number five come?" },
    { speaker: "man", text: "It comes at ten past three. That is in five minutes." },
    { speaker: "woman", text: "Thank you very much." },
  ], [
    ["Where does the woman want to go?", ["To the station", "To the airport", "To the hospital", "To the market"], 0, "does this bus go to the station"],
    ["Which bus does she need?", ["Number twelve", "Number five", "Number fifteen", "Number ten"], 1, "You need the number five."],
    ["What time does the bus come?", ["At ten past three", "At five past three", "At ten to three", "At three thirty"], 0, "It comes at ten past three."],
  ]),
  listeningSet("starter-p3-lunch", "A2", 3, "Conversation: ordering lunch", [
    { speaker: "man", text: "Hi, I'd like a chicken sandwich and a small salad, please." },
    { speaker: "woman", text: "Sure. Would you like something to drink?" },
    { speaker: "man", text: "An orange juice, please. How much is that?" },
    { speaker: "woman", text: "That's eight dollars fifty. Are you eating here or taking it away?" },
    { speaker: "man", text: "I'll take it away. I have a meeting at one o'clock." },
  ], [
    ["What does the man order to eat?", ["A chicken sandwich and a salad", "A chicken salad only", "A burger and chips", "Soup and bread"], 0, "I'd like a chicken sandwich and a small salad, please."],
    ["How much is the order?", ["Eight dollars", "Eight dollars fifty", "Eighteen dollars", "Eighty dollars"], 1, "That's eight dollars fifty."],
    ["Why will he take the food away?", ["He has a meeting.", "He does not like the café.", "The café is full.", "He is on a bus."], 0, "I have a meeting at one o'clock."],
  ]),
  listeningSet("starter-p3-hotel", "A2+", 3, "Conversation: a hotel booking", [
    { speaker: "man", text: "Good afternoon. I'd like to book a double room for three nights, from the fifth of June." },
    { speaker: "woman", text: "Let me check. We have a room with a garden view for ninety dollars a night, or a room with a sea view for one hundred and ten." },
    { speaker: "man", text: "The garden view is fine. Does the price include breakfast?" },
    { speaker: "woman", text: "Yes, breakfast is served from seven to ten." },
    { speaker: "man", text: "Perfect. My name is Carlos Ruiz. Can I pay when I arrive?" },
    { speaker: "woman", text: "Of course. We'll see you on the fifth." },
  ], [
    ["How long will the man stay?", ["One night", "Two nights", "Three nights", "Five nights"], 2, "for three nights"],
    ["Which room does he choose?", ["A garden-view room", "A sea-view room", "A room with a kitchen", "A single room"], 0, "The garden view is fine."],
    ["What does the woman say about breakfast?", ["It costs extra.", "It is included.", "It is not available.", "It is only at ten."], 1, "Yes, breakfast is served from seven to ten."],
  ]),
  listeningSet("starter-p4-train", "A2", 4, "Talk: a train announcement", [
    { speaker: "narrator", text: "May I have your attention, please. The train to Brighton, leaving from platform four at nine fifteen, is delayed by twenty minutes." },
    { speaker: "narrator", text: "The new departure time is nine thirty-five." },
    { speaker: "narrator", text: "Passengers can wait in the café on platform three. We are sorry for the delay." },
  ], [
    ["Where is the train going?", ["Brighton", "Bristol", "Birmingham", "Bath"], 0, "The train to Brighton"],
    ["How late is the train?", ["Ten minutes", "Twenty minutes", "Thirty minutes", "One hour"], 1, "delayed by twenty minutes"],
    ["Where can passengers wait?", ["In the café", "On platform four", "In the ticket office", "Outside the station"], 0, "wait in the café on platform three"],
  ]),
  listeningSet("starter-p4-weather", "A2+", 4, "Talk: a radio weather report", [
    { speaker: "narrator", text: "Good morning. Here is the weather for today. It will be cloudy in the north with some rain in the afternoon." },
    { speaker: "narrator", text: "In the south it will be sunny and warm, with temperatures up to twenty-eight degrees." },
    { speaker: "narrator", text: "Tomorrow will be cooler everywhere, so take a jacket if you are going out in the evening." },
  ], [
    ["What will the weather be in the north?", ["Sunny", "Cloudy with some rain", "Snowy", "Very windy"], 1, "It will be cloudy in the north with some rain in the afternoon."],
    ["How warm will it be in the south?", ["Eighteen degrees", "Twenty degrees", "Twenty-eight degrees", "Thirty-eight degrees"], 2, "temperatures up to twenty-eight degrees"],
    ["Why should listeners take a jacket?", ["Tomorrow will be cooler.", "It will snow today.", "The wind will be strong.", "The south will be cold."], 0, "Tomorrow will be cooler everywhere"],
  ]),
  listeningSet("starter-p4-museum", "A2+", 4, "Talk: a museum guide", [
    { speaker: "narrator", text: "Welcome to the City Museum. I'm Anna, and I'll be your guide this morning." },
    { speaker: "narrator", text: "The tour takes about forty-five minutes. We'll start on the ground floor with the old maps, then go upstairs to see the paintings." },
    { speaker: "narrator", text: "Please don't use flash when you take photos, and keep your bags in the lockers near the entrance." },
    { speaker: "narrator", text: "At the end of the tour, you can buy tickets for the special exhibition in the gift shop." },
  ], [
    ["How long is the tour?", ["About fifteen minutes", "About thirty minutes", "About forty-five minutes", "About an hour"], 2, "The tour takes about forty-five minutes."],
    ["What will visitors see first?", ["Paintings", "Old maps", "Statues", "Clothes"], 1, "start on the ground floor with the old maps"],
    ["What are visitors asked to do with their bags?", ["Leave them in the lockers", "Carry them in front", "Give them to the guide", "Take them upstairs"], 0, "keep your bags in the lockers near the entrance"],
  ]),
];
export const starterToeicSets: readonly ToeicListeningSet[] = withOptionNotes(authoredStarterToeicSets);
