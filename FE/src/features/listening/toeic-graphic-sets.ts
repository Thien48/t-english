import { withOptionNotes } from "./with-option-notes";
import type { Localized } from "./exam-listening-logic";
import { hotelPlan, mallPlan, officePlan, venuePlan } from "./listening-plans";
import type { Graphic } from "./phase2-listening";
import type { ToeicListeningSet, ToeicQuestion } from "./toeic-listening";
import type { Segment } from "./use-script-speech";

// LISTENING-010: twelve original B1–B2 sets in the style of TOEIC Listening Parts 3 and 4 that come with a graphic (a
// table, a schedule or a plan) and an implied-meaning question. The scripts are read by the browser's synthesized
// voice. Not official test material and not affiliated with ETS.
const L = (en: string, vi: string, es: string): Localized => ({ en, vi, es });
const says: Localized = { en: "The script says", vi: "Lời thoại nói", es: "El guion dice" };
const shows: Localized = { en: "The graphic shows", vi: "Đồ họa cho thấy", es: "El gráfico muestra" };
const implies: Localized = { en: "Meaning", vi: "Ý nghĩa ngầm", es: "Significado implícito" };
const locales = ["en", "vi", "es"] as const;
const build = (parts: (locale: (typeof locales)[number]) => string): Localized => Object.fromEntries(locales.map(locale => [locale, parts(locale)])) as Localized;

/** detail: the answer is said in the talk. graphic: the answer needs the talk and the graphic. implied: the speaker never says the answer; `extra` explains the meaning. */
type QRow = [kind: "detail" | "graphic" | "implied", prompt: string, options: [string, string, string, string], correct: 0 | 1 | 2 | 3, evidence: string, extra?: string | Localized];
function questions(rows: QRow[]): ToeicQuestion[] {
  return rows.map(([kind, prompt, options, correctIndex, evidence, extra], index) => ({
    id: `q${index + 1}`, kind, prompt, options, correctIndex, evidence, ...(kind === "graphic" ? { graphicEvidence: extra as string } : {}),
    explanation: kind === "implied"
      ? build(locale => `${implies[locale]}: ${(extra as Localized)[locale]} ${says[locale]}: “${evidence}”`)
      : build(locale => `${says[locale]}: “${evidence}”${kind === "graphic" ? ` ${shows[locale]}: “${extra as string}”` : ""}`),
  }));
}
/** Part 3/4 only: Part 2 has no script to refer to a graphic. */
export type GraphicToeicSet = Extract<ToeicListeningSet, { part: 3 | 4 }>;
function set(id: string, level: "B1" | "B2", part: 3 | 4, title: string, graphic: Graphic, lines: Segment[], rows: QRow[]): GraphicToeicSet {
  return { id, level, part, title, audioSource: "browser-voice", graphic, lines, questions: questions(rows) };
}
const table = (caption: string, headers: string[], rows: string[][]): Graphic => ({ kind: "table", caption, headers, rows });
const W = (text: string): Segment => ({ speaker: "woman", text });
const M = (text: string): Segment => ({ speaker: "man", text });
const N = (text: string): Segment => ({ speaker: "narrator", text });

const authoredGraphicToeicSets: readonly GraphicToeicSet[] = [
  set("toeic-g-conference", "B1", 3, "Conversation: a conference schedule",
    table("Conference schedule, Friday", ["Time", "Session", "Room"], [["9:00", "Opening speech", "Hall A"], ["10:00", "Social media marketing", "Room 2"], ["11:00", "Customer service basics", "Room 3"], ["13:30", "Budget planning", "Room 2"], ["15:00", "Closing discussion", "Hall A"]]),
    [W("Hi, Marcus. Have you seen Friday's conference schedule? I'd like to go to the session on customer service."),
      M("Good idea. I'll join you. I'm giving a talk of my own in the afternoon, so I can only attend one morning session."),
      W("Then let's meet outside the room before it starts. Do you know where it is?"),
      M("Not yet. I'll check the board when I arrive."),
      W("Great. And have you finished your slides?"),
      M("Well, I still have to find a good photo for the first one.")],
    [["detail", "What will the man do in the afternoon?", ["Give a presentation", "Meet some clients", "Catch a train", "Check the board"], 0, "I'm giving a talk of my own in the afternoon"],
      ["graphic", "Look at the graphic. Which room will the speakers go to?", ["Hall A", "Room 2", "Room 3", "Room 4"], 2, "I'd like to go to the session on customer service", "Customer service basics Room 3"],
      ["implied", "What does the man imply when he says, “I still have to find a good photo for the first one”?", ["He lost his camera", "He wants to change his topic", "He will not give a talk", "His slides are not ready yet"], 3, "I still have to find a good photo for the first one",
        L("He is still looking for a photo for his first slide, so his presentation is not finished, but he does not say so directly.", "Anh ấy vẫn đang tìm ảnh cho slide đầu, nghĩa là bài thuyết trình chưa xong dù anh không nói thẳng.", "Todavía busca una foto para la primera diapositiva, así que su presentación no está terminada, aunque no lo dice directamente.")]]),

  set("toeic-g-car-wash", "B1", 3, "Conversation: choosing a car service",
    table("Price list", ["Service", "Price"], [["Basic wash", "$10"], ["Wash and wax", "$25"], ["Interior cleaning", "$35"], ["Full service", "$50"]]),
    [M("Hi, I'd like to get my car cleaned. It's quite dirty inside and outside, and I only have forty dollars."),
      W("I can help with that. We have a basic wash, a wash with wax, an interior cleaning and a full service."),
      M("I don't need the wax. But the inside really needs cleaning. What would you recommend?"),
      W("For the inside, you'd want the interior cleaning. It takes about forty minutes."),
      M("That's fine. Can I pay by card?"),
      W("Of course. And if you come back next week, you get ten percent off.")],
    [["detail", "How long does the cleaning take?", ["About ten minutes", "About twenty minutes", "About forty minutes", "About one hour"], 2, "It takes about forty minutes"],
      ["graphic", "Look at the graphic. How much will the man probably pay?", ["$10", "$25", "$50", "$35"], 3, "For the inside, you'd want the interior cleaning", "Interior cleaning $35"],
      ["implied", "What does the man imply when he says, “I only have forty dollars”?", ["He wants a discount", "He cannot afford the full service", "He has no time to wait", "He forgot his card"], 1, "I only have forty dollars",
        L("The most expensive service costs fifty dollars, which is more than he can spend. He does not say this directly.", "Gói đắt nhất giá năm mươi đô, hơn số tiền anh có. Anh không nói thẳng điều này.", "El servicio más caro cuesta cincuenta dólares, más de lo que puede gastar. No lo dice directamente.")]]),

  set("toeic-g-departures", "B1", 3, "Conversation: a delayed flight",
    table("Departures board", ["Flight", "Destination", "Gate", "Status"], [["BA214", "London", "12", "On time"], ["JL052", "Tokyo", "7", "Delayed"], ["QF011", "Sydney", "15", "Boarding"], ["AF330", "Paris", "3", "On time"]]),
    [W("Excuse me, I'm flying to Tokyo this evening. The board shows a delay. Is that right?"),
      M("Yes, I'm afraid so. There was a technical check, and the plane will leave about an hour late."),
      W("Oh no. I have a connecting train at the other end."),
      M("Don't worry. The airline will help you change your ticket. Please wait near your gate, and an announcement will be made if it changes."),
      W("Thank you. Is there somewhere I can get something to eat?"),
      M("There's a food court on the upper level.")],
    [["detail", "Why is the flight late?", ["Bad weather", "A technical check", "A strike", "A late crew"], 1, "There was a technical check"],
      ["graphic", "Look at the graphic. Which gate should the woman wait near?", ["Gate 3", "Gate 12", "Gate 15", "Gate 7"], 3, "I'm flying to Tokyo this evening", "JL052 Tokyo 7 Delayed"],
      ["implied", "What does the woman imply when she says, “I have a connecting train at the other end”?", ["She wants a refund", "She has never been to Tokyo", "She is worried about arriving late", "She prefers to travel by train"], 2, "I have a connecting train at the other end",
        L("A late plane could make her miss the train. She is worried, but she does not say the word.", "Máy bay trễ có thể làm cô lỡ chuyến tàu nối. Cô lo lắng nhưng không nói ra.", "Un avión retrasado podría hacerle perder el tren. Está preocupada, pero no lo dice.")]]),

  set("toeic-g-first-day", "B1", 3, "Conversation: a first day at the office",
    { kind: "plan", plan: officePlan },
    [W("Hi, I'm Priya. Today's my first day. Could you show me where things are?"),
      M("Welcome, Priya! Reception is right here by the entrance. Your desk is in marketing, across the corridor."),
      W("Great. Where can I get a coffee?"),
      M("The coffee machine is in the room right next to the print room. I'll take you there in a minute."),
      W("Thanks. And when do I meet the manager?"),
      M("She's in meetings until noon, so I'd say after lunch.")],
    [["detail", "Where will the woman work?", ["In reception", "In marketing", "In accounting", "In the print room"], 1, "Your desk is in marketing"],
      ["graphic", "Look at the graphic. Which location has the coffee machine?", ["Location B", "Location E", "Location F", "Location G"], 2, "The coffee machine is in the room right next to the print room", "Kitchen Bottom, between the meeting room and the print room."],
      ["implied", "What does the man imply when he says, “She's in meetings until noon”?", ["The woman cannot see the manager this morning", "The manager is on holiday", "The meeting room is closed", "The woman should join the meetings"], 0, "She's in meetings until noon",
        L("If the manager is busy until noon, Priya can only meet her in the afternoon.", "Nếu quản lý bận đến trưa thì Priya chỉ gặp được cô vào buổi chiều.", "Si la directora está ocupada hasta el mediodía, Priya solo puede verla por la tarde.")]]),

  set("toeic-g-mall", "B1", 4, "Talk: a shopping centre announcement",
    { kind: "plan", plan: mallPlan },
    [N("Attention, shoppers. Welcome to Eastgate Shopping Centre."),
      N("To thank you for visiting, we are giving away a free gift bag this afternoon. You can collect one at the desk just before the toilets."),
      N("Don't forget that the car park closes at ten tonight."),
      N("And if you are looking for something to eat, our café is offering two coffees for the price of one.")],
    [["detail", "What does the café offer today?", ["A free dessert", "A cheaper breakfast", "Two coffees for the price of one", "A cooking class"], 2, "our café is offering two coffees for the price of one"],
      ["graphic", "Look at the graphic. Where can shoppers collect a gift bag?", ["Location D", "Location E", "Location F", "Location G"], 2, "You can collect one at the desk just before the toilets", "Info desk Bottom right, next to the electronics store."],
      ["implied", "What does the speaker imply when she says, “Don't forget that the car park closes at ten tonight”?", ["The centre opens at ten", "Parking is expensive", "Shoppers should leave before ten", "The café closes at ten"], 2, "Don't forget that the car park closes at ten tonight",
        L("Shoppers who stay too late will not be able to get their cars, so she is telling them to leave in time.", "Ai ở quá muộn sẽ không lấy được xe, nên người nói nhắc họ ra về đúng giờ.", "Quien se quede demasiado tarde no podrá recoger su coche, así que les pide salir a tiempo.")]]),

  set("toeic-g-timetable", "B1", 3, "Conversation: planning a business trip",
    table("Train timetable", ["Train", "Departs", "Platform", "To"], [["T14", "8:10", "2", "Manchester"], ["T16", "8:40", "5", "Leeds"], ["T18", "9:15", "1", "Manchester"], ["T20", "9:45", "4", "Birmingham"]]),
    [W("Our meeting in Manchester starts at eleven. What time should we leave?"),
      M("The trip takes about ninety minutes. I don't like to rush, so let's take the earliest train to Manchester."),
      W("Fine. Who is buying the tickets?"),
      M("I'll buy the tickets online. Could you bring the sales figures?"),
      W("Of course. I'll print the sales figures this evening.")],
    [["detail", "What will the woman do this evening?", ["Buy the tickets", "Print some figures", "Call a client", "Book a taxi"], 1, "I'll print the sales figures this evening"],
      ["graphic", "Look at the graphic. Which platform will the speakers go to?", ["Platform 1", "Platform 5", "Platform 2", "Platform 4"], 2, "let's take the earliest train to Manchester", "T14 8:10 2 Manchester"],
      ["implied", "What does the man imply when he says, “I don't like to rush”?", ["He is afraid of trains", "He wants to cancel the trip", "He has not packed yet", "He prefers to arrive well before the meeting"], 3, "I don't like to rush",
        L("A man who does not like to rush wants extra time, so he picks the earliest train.", "Người không thích vội vàng muốn có thêm thời gian nên chọn chuyến tàu sớm nhất.", "Quien no quiere ir con prisas busca margen, por eso elige el primer tren.")]]),

  set("toeic-g-evening-classes", "B2", 3, "Conversation: signing up for a course",
    table("Evening and weekend classes", ["Day", "Class", "Time", "Teacher"], [["Monday", "Beginner Spanish", "6:00 pm", "Ms. Ortiz"], ["Tuesday", "Yoga", "7:30 pm", "Mr. Lee"], ["Wednesday", "Photography", "6:30 pm", "Ms. Novak"], ["Thursday", "Public Speaking", "7:00 pm", "Mr. Adams"], ["Saturday", "Cooking", "10:00 am", "Chef Rossi"]]),
    [W("Hello, I'd like to sign up for an evening course. I finish work at six, so anything earlier is out."),
      M("No problem. Are you interested in languages or something more creative?"),
      W("I use languages at work all day, so I'd like to try something different. I've just bought a camera."),
      M("Then you'll love our photography class. It has only two places left, though."),
      W("I'll take one. Is there a fee?"),
      M("It's sixty dollars for the term. You can pay at the front desk.")],
    [["detail", "What does the man say about the photography class?", ["It is free", "It has two places left", "It is for beginners only", "It starts at six"], 1, "It has only two places left"],
      ["graphic", "Look at the graphic. Who will teach the woman's class?", ["Ms. Ortiz", "Mr. Lee", "Mr. Adams", "Ms. Novak"], 3, "Then you'll love our photography class", "Wednesday Photography 6:30 pm Ms. Novak"],
      ["implied", "What does the woman imply when she says, “I use languages at work all day”?", ["She works as a teacher", "She does not want a language class", "She is learning Spanish", "She cannot speak English well"], 1, "I use languages at work all day",
        L("Because she already uses languages all day, she wants something different, so a language class is not what she is looking for.", "Vì cô đã dùng ngoại ngữ cả ngày nên cô muốn thứ khác, tức là không tìm một lớp ngôn ngữ.", "Como ya usa idiomas todo el día, quiere algo distinto; no busca una clase de idiomas.")]]),

  set("toeic-g-hotel-welcome", "B2", 4, "Talk: a welcome at a hotel",
    { kind: "plan", plan: hotelPlan },
    [N("Good evening, everyone, and welcome to the Grand Lakeside Hotel. Breakfast is served from six thirty in the restaurant, right next to the lobby."),
      N("If you would like to swim, the pool is open until ten, and towels are available at the entrance."),
      N("Please note that the area to the right of the pool is closed for repairs this week, but guests can use the gym for free to make up for it."),
      N("If you need anything, please dial zero for reception.")],
    [["detail", "What time does the pool close?", ["At eight", "At nine", "At ten", "At eleven"], 2, "the pool is open until ten"],
      ["graphic", "Look at the graphic. Which location is closed this week?", ["Location A", "Location B", "Location C", "Location F"], 2, "the area to the right of the pool is closed for repairs", "Spa Top right."],
      ["implied", "What does the speaker imply when she says, “guests can use the gym for free to make up for it”?", ["The hotel is sorry about the closed area", "The gym is cheaper than the spa", "The gym is always free", "The spa will open soon"], 0, "guests can use the gym for free to make up for it",
        L("To “make up for” a problem means to offer something in return, so the hotel is apologizing for the closed area.", "“Make up for” nghĩa là bù đắp cho một vấn đề, nên khách sạn đang xin lỗi vì khu vực bị đóng.", "“Make up for” significa compensar un problema, así que el hotel se disculpa por la zona cerrada.")]]),

  set("toeic-g-lunch-special", "B2", 3, "Conversation: choosing a lunch place",
    table("Weekly specials", ["Day", "Special", "Price"], [["Mon", "Mushroom soup", "$6"], ["Tue", "Grilled salmon", "$14"], ["Wed", "Vegetable curry", "$11"], ["Thu", "Roast chicken", "$13"], ["Fri", "Fish and chips", "$12"]]),
    [W("Do you want to try the new restaurant on Elm Street for lunch tomorrow?"),
      M("Sure. Tomorrow is Wednesday, and I'm trying to eat less meat these days."),
      W("Then you'll like the special tomorrow. It's a curry, and I think it's cheaper than the salmon."),
      M("Perfect. I'll call to book a table for twelve thirty."),
      W("Make it twelve fifteen. I have a meeting at one forty-five and I can't be late.")],
    [["detail", "What does the woman ask the man to change?", ["The restaurant", "The number of people", "The day", "The time of the reservation"], 3, "Make it twelve fifteen"],
      ["graphic", "Look at the graphic. How much will the man's meal probably cost?", ["$6", "$11", "$13", "$14"], 1, "It's a curry, and I think it's cheaper than the salmon", "Wed Vegetable curry $11"],
      ["implied", "What does the man imply when he says, “I'm trying to eat less meat these days”?", ["He does not like the restaurant", "He is on a strict diet", "He wants a meal without meat", "He cannot afford meat"], 2, "I'm trying to eat less meat these days",
        L("He wants to eat less meat, so he is looking for a meal without it, such as a vegetable dish.", "Anh muốn ăn ít thịt nên tìm món không có thịt, chẳng hạn món rau.", "Quiere comer menos carne, así que busca un plato sin ella, como uno de verduras.")]]),

  set("toeic-g-conference-centre", "B2", 4, "Talk: opening a design forum",
    { kind: "plan", plan: venuePlan },
    [N("Welcome to the National Design Forum. Before the first session starts, here is some useful information."),
      N("Registration is next to the main entrance, so please collect your badge there. The opening speeches will take place in the larger of the two halls at the top of the building."),
      N("Lunch will be served in the lounge. A reminder: the final session has been moved from four o'clock to three thirty. One of our speakers has to catch a flight this evening.")],
    [["detail", "What has changed about the final session?", ["The speaker", "The room", "The start time", "The topic"], 2, "the final session has been moved from four o'clock to three thirty"],
      ["graphic", "Look at the graphic. Where will the opening speeches take place?", ["Location D", "Location B", "Location A", "Location C"], 1, "The opening speeches will take place in the larger of the two halls at the top of the building", "Hall B Top right, the larger of the two halls."],
      ["implied", "What does the speaker imply when she says, “One of our speakers has to catch a flight this evening”?", ["The conference is cancelled", "The airport is closed", "A speaker is late", "The change helps one speaker to leave on time"], 3, "One of our speakers has to catch a flight this evening",
        L("She does not give a reason directly, but a speaker with a flight to catch must leave early, so the session was moved earlier.", "Người nói không nêu lý do trực tiếp, nhưng một diễn giả phải kịp chuyến bay nên phải về sớm, vì vậy phiên cuối được dời sớm hơn.", "No da la razón directamente, pero un ponente que tiene que tomar un vuelo debe irse antes, por eso se adelantó la sesión.")]]),

  set("toeic-g-deliveries", "B2", 3, "Conversation: moving a delivery",
    table("Delivery schedule", ["Order", "Item", "Day", "Time window"], [["#4471", "Desks", "Monday", "9–11 am"], ["#4472", "Chairs", "Tuesday", "1–3 pm"], ["#4473", "Shelves", "Thursday", "9–11 am"], ["#4474", "Lamps", "Friday", "2–4 pm"]]),
    [W("Hello, this is Karen from Brightway Design. I'm calling about our furniture delivery."),
      M("Yes, Karen. The desks are scheduled for Monday morning. Is that still convenient?"),
      W("Actually, no. We're having the carpets replaced on Monday, so nobody will be in the office. Could you deliver the desks with the chairs instead?"),
      M("Let me check. The chairs are coming on Tuesday afternoon, so that works. I'll move the desks to then."),
      W("Perfect. And please call me thirty minutes before you arrive."),
      M("Of course. The driver will call you on the way.")],
    [["detail", "Why can't the woman take the desks on Monday?", ["The carpets are being replaced", "The desks are damaged", "She will be on holiday", "The street will be closed"], 0, "We're having the carpets replaced on Monday"],
      ["graphic", "Look at the graphic. When will the desks now be delivered?", ["Monday, 9–11 am", "Tuesday, 1–3 pm", "Thursday, 9–11 am", "Friday, 2–4 pm"], 1, "Could you deliver the desks with the chairs instead", "#4472 Chairs Tuesday 1–3 pm"],
      ["implied", "What does the woman imply when she says, “nobody will be in the office”?", ["The office is moving", "Nobody will be there to accept the delivery", "The carpets are new", "The staff are on strike"], 1, "nobody will be in the office",
        L("If nobody is there, nobody can receive the desks, which is why the Monday delivery does not work.", "Nếu không có ai ở văn phòng thì không ai nhận được bàn, nên lịch thứ Hai không phù hợp.", "Si no hay nadie en la oficina, nadie puede recibir los escritorios, por eso el lunes no sirve.")]]),

  set("toeic-g-gym-voicemail", "B2", 4, "Talk: a voicemail from a gym",
    table("Membership plans", ["Plan", "Per month", "Includes"], [["Basic", "$20", "Gym only"], ["Plus", "$35", "Gym and classes"], ["Premium", "$50", "Gym, classes and pool"]]),
    [N("Hello, this is Tom from Fitwell Gym, returning your call about membership."),
      N("You said you want to join group classes, and that swimming is not important to you, so I'd suggest the plan that includes classes but not the pool."),
      N("Right now we have a special offer: if you sign up before the end of the month, the registration fee of forty dollars is waived."),
      N("I'll be at the front desk until six this evening. Please bring a form of identification.")],
    [["detail", "What will happen if the listener signs up this month?", ["The listener will win a prize", "The fee will be waived", "The listener will get a free towel", "The price will be halved"], 1, "the registration fee of forty dollars is waived"],
      ["graphic", "Look at the graphic. How much will the listener pay each month?", ["$20", "$35", "$50", "$40"], 1, "I'd suggest the plan that includes classes but not the pool", "Plus $35 Gym and classes"],
      ["implied", "What does the speaker imply when he says, “I'll be at the front desk until six this evening”?", ["The listener can come in today", "The gym closes at six", "He will call back at six", "Registration is online only"], 0, "I'll be at the front desk until six this evening",
        L("By saying when he will be at the desk, he is inviting the listener to come in before six today.", "Khi nói giờ anh có mặt ở quầy, anh mời người nghe đến trước sáu giờ hôm nay.", "Al decir hasta cuándo estará en el mostrador, invita al oyente a pasar hoy antes de las seis.")]]),
];
export const graphicToeicSets: readonly GraphicToeicSet[] = withOptionNotes(authoredGraphicToeicSets);
