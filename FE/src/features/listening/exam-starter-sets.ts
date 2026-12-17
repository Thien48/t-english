import { withOptionNotes } from "./with-option-notes";
import type { DictationItem, DictationKind, DictationSet, ExamListeningSet, FormField, FormSet, Localized, PhotoItem, PhotoSet, StarterLevel, WordLimit } from "./exam-listening-logic";
import { starterToeicSets } from "./starter-toeic-sets";
import type { ToeicListeningSet } from "./toeic-listening";
import type { Segment } from "./use-script-speech";

// LISTENING-009: original A1–A2+ exam-style items. Scripts and illustrations are original practice material in the
// style of public task formats (IELTS Listening Section 1, TOEIC Listening Part 1); they are not official test
// material. All audio is read by the browser's synthesized voice and is disclosed as such in the interface.
const L = (en: string, vi: string, es: string): Localized => ({ en, vi, es });

type DRow = [kind: DictationKind, label: Localized, say: string, accepted: string[]];
function dictation(id: string, level: StarterLevel, title: string, rows: DRow[]): DictationSet {
  const items: DictationItem[] = rows.map(([kind, label, say, accepted], index) => ({ id: `d${index + 1}`, kind, label, say, accepted }));
  return { id, level, kind: "dictation", title, audioSource: "browser-voice", items };
}

export const dictationSets: readonly DictationSet[] = [
  dictation("starter-dict-numbers", "A1", "Dictation: numbers", [
    ["number", L("Room number", "Số phòng", "Número de habitación"), "The room number is twelve.", ["12"]],
    ["number", L("Bus number", "Số xe buýt", "Número de autobús"), "My bus is number fifteen.", ["15"]],
    ["number", L("Price in dollars", "Giá bằng đô la", "Precio en dólares"), "The ticket costs twenty-five dollars.", ["25"]],
    ["number", L("Students in the class", "Số học sinh trong lớp", "Estudiantes en la clase"), "There are forty students in the class.", ["40"]],
    ["number", L("Door code", "Mã cửa", "Código de la puerta"), "The door code is one hundred and five.", ["105"]],
  ]),
  dictation("starter-dict-phone", "A1", "Dictation: phone and ID numbers", [
    ["number", L("Phone number", "Số điện thoại", "Número de teléfono"), "My phone number is oh seven one two, three four five, six seven eight.", ["0712345678"]],
    ["number", L("Student ID", "Mã sinh viên", "Número de estudiante"), "My student number is four four nine two.", ["4492"]],
    ["number", L("Mobile number", "Số di động", "Número de móvil"), "Call me on oh seven nine, eight one four, two six five.", ["079814265"]],
    ["number", L("Booking number", "Mã đặt chỗ", "Número de reserva"), "Your booking number is three oh seven five.", ["3075"]],
    ["number", L("Flat number", "Số căn hộ", "Número de piso"), "I live in flat number eighteen.", ["18"]],
  ]),
  dictation("starter-dict-spelling-names", "A1", "Dictation: spelling names", [
    ["spelling", L("Family name", "Họ", "Apellido"), "My family name is Brown. That is B, R, O, W, N.", ["Brown"]],
    ["spelling", L("Family name", "Họ", "Apellido"), "The name is Green. That is G, R, E, E, N.", ["Green"]],
    ["spelling", L("Family name", "Họ", "Apellido"), "Her family name is Taylor. That is T, A, Y, L, O, R.", ["Taylor"]],
    ["spelling", L("Family name", "Họ", "Apellido"), "His family name is Wilson. That is W, I, L, S, O, N.", ["Wilson"]],
    ["spelling", L("First name", "Tên", "Nombre"), "My first name is Oliver. That is O, L, I, V, E, R.", ["Oliver"]],
  ]),
  dictation("starter-dict-spelling-places", "A2", "Dictation: spelling places and streets", [
    ["spelling", L("City", "Thành phố", "Ciudad"), "The city is Leicester. That is L, E, I, C, E, S, T, E, R.", ["Leicester"]],
    ["spelling", L("Street", "Tên đường", "Calle"), "The street is Maple Road. Maple is M, A, P, L, E.", ["Maple"]],
    ["spelling", L("Airport", "Sân bay", "Aeropuerto"), "The airport is Gatwick. That is G, A, T, W, I, C, K.", ["Gatwick"]],
    ["spelling", L("Surname", "Họ", "Apellido"), "The surname is Thompson. That is T, H, O, M, P, S, O, N.", ["Thompson"]],
    ["spelling", L("Hotel name", "Tên khách sạn", "Nombre del hotel"), "The hotel is called Windsor. That is W, I, N, D, S, O, R.", ["Windsor"]],
  ]),
  dictation("starter-dict-times", "A2", "Dictation: times", [
    ["time", L("Class start time", "Giờ bắt đầu lớp", "Hora de inicio de la clase"), "The class starts at half past eight.", ["8:30"]],
    ["time", L("Train departure", "Giờ tàu chạy", "Salida del tren"), "The train leaves at quarter to six.", ["5:45"]],
    ["time", L("Shop closing time", "Giờ đóng cửa", "Hora de cierre"), "The shop closes at seven o'clock.", ["7:00"]],
    ["time", L("Meeting time", "Giờ họp", "Hora de la reunión"), "The meeting is at ten fifteen.", ["10:15"]],
    ["time", L("Lunch time", "Giờ ăn trưa", "Hora de comer"), "We have lunch at twelve thirty.", ["12:30"]],
  ]),
  dictation("starter-dict-dates", "A2+", "Dictation: dates and years", [
    ["date", L("Birthday", "Sinh nhật", "Cumpleaños"), "My birthday is on the fourteenth of March.", ["14 March"]],
    ["date", L("Shop closed on", "Ngày cửa hàng đóng", "Día de cierre"), "The shop is closed on the first of May.", ["1 May"]],
    ["date", L("Exam date", "Ngày thi", "Fecha del examen"), "The exam is on June the twenty-third.", ["June 23", "23 June"]],
    ["date", L("Festival date", "Ngày lễ hội", "Fecha del festival"), "The festival is on the twenty-second of November.", ["22 November"]],
    ["number", L("Year", "Năm", "Año"), "The museum opened in nineteen ninety-five.", ["1995"]],
  ]),
];

// ---- IELTS Section 1 style form completion --------------------------------------------------------------------
const W1: WordLimit = { words: 1, number: false }, W2: WordLimit = { words: 2, number: false }, N1: WordLimit = { words: 0, number: true }, W1N: WordLimit = { words: 1, number: true }, W2N: WordLimit = { words: 2, number: true };
type FRow = [label: string, accepted: string[], limit: WordLimit, evidence: string, around?: [before?: string, after?: string]];
function form(id: string, level: StarterLevel, title: string, lines: Segment[], rows: FRow[]): FormSet {
  const fields: FormField[] = rows.map(([label, accepted, limit, evidence, around], index) => ({ id: `f${index + 1}`, label, before: around?.[0], after: around?.[1], accepted, limit, evidence }));
  return { id, level, kind: "form", title, audioSource: "browser-voice", lines, fields };
}

export const formSets: readonly FormSet[] = [
  form("starter-form-gym", "A2", "Form completion: joining a gym", [
    { speaker: "woman", text: "Good morning, Riverside Gym. How can I help you?" },
    { speaker: "man", text: "Hello, I'd like to join the gym. My name is Peter Collins. That's C, O, L, L, I, N, S." },
    { speaker: "woman", text: "Thank you, Mr. Collins. What's your phone number?" },
    { speaker: "man", text: "It's oh seven nine, four five one, two three six." },
    { speaker: "woman", text: "Would you like a monthly or a yearly membership?" },
    { speaker: "man", text: "Monthly, please. How much is it?" },
    { speaker: "woman", text: "It's thirty-five dollars a month. You can start on the third of September." },
    { speaker: "man", text: "Perfect. And is there a swimming pool?" },
    { speaker: "woman", text: "Yes, the pool is open every day until nine in the evening." },
  ], [
    ["Surname", ["Collins"], W1, "That's C, O, L, L, I, N, S."],
    ["Phone number", ["079451236"], N1, "oh seven nine, four five one, two three six"],
    ["Membership type", ["monthly"], W1, "Monthly, please."],
    ["Cost per month", ["35", "$35"], N1, "thirty-five dollars a month", ["$"]],
    ["Start date", ["3 September", "September 3"], W1N, "start on the third of September"],
    ["Pool open until", ["9", "9 pm", "9:00 pm"], W1N, "open every day until nine in the evening"],
  ]),
  form("starter-form-course", "A1", "Form completion: an English course", [
    { speaker: "man", text: "Hello, I'd like some information about English classes." },
    { speaker: "woman", text: "Of course. Can I take your name?" },
    { speaker: "man", text: "Yes, it's Ahmed Nasser. A, H, M, E, D, and Nasser is N, A, S, S, E, R." },
    { speaker: "woman", text: "And where are you from, Ahmed?" },
    { speaker: "man", text: "I'm from Egypt." },
    { speaker: "woman", text: "We have morning and evening classes. Which do you prefer?" },
    { speaker: "man", text: "Evening classes, because I work during the day." },
    { speaker: "woman", text: "The evening class is on Tuesdays and Thursdays at six thirty. The fee is one hundred and twenty pounds for a month." },
    { speaker: "man", text: "That's fine. I'll take it." },
  ], [
    ["First name", ["Ahmed"], W1, "it's Ahmed Nasser"],
    ["Surname", ["Nasser"], W1, "Nasser is N, A, S, S, E, R."],
    ["Country", ["Egypt"], W1, "I'm from Egypt."],
    ["Class time", ["evening"], W1, "Evening classes, because I work during the day."],
    ["Start time", ["6:30"], N1, "at six thirty"],
    ["Fee per month", ["120", "£120"], N1, "one hundred and twenty pounds for a month", ["£"]],
  ]),
  form("starter-form-lost-property", "A2", "Form completion: lost property", [
    { speaker: "woman", text: "Lost property office. How can I help?" },
    { speaker: "man", text: "Hi, I left my backpack on the train yesterday." },
    { speaker: "woman", text: "What does it look like?" },
    { speaker: "man", text: "It's green, with a small black pocket at the front." },
    { speaker: "woman", text: "And what was in it?" },
    { speaker: "man", text: "My laptop and a blue umbrella." },
    { speaker: "woman", text: "Which train was it?" },
    { speaker: "man", text: "The eight forty to Leeds, on Monday morning." },
    { speaker: "woman", text: "Okay. Can I have a contact number?" },
    { speaker: "man", text: "Yes, it's oh seven seven, eight two nine, one one four." },
    { speaker: "woman", text: "We'll call you if we find it." },
  ], [
    ["Item lost", ["backpack"], W1, "I left my backpack on the train yesterday."],
    ["Colour", ["green"], W1, "It's green"],
    ["Inside the bag", ["laptop"], W1, "My laptop and a blue umbrella."],
    ["Train time", ["8:40"], N1, "The eight forty to Leeds"],
    ["Train to", ["Leeds"], W1, "to Leeds"],
    ["Contact number", ["077829114"], N1, "oh seven seven, eight two nine, one one four"],
  ]),
  form("starter-form-restaurant", "A2", "Form completion: booking a table", [
    { speaker: "woman", text: "Good evening, Blue Harbour Restaurant." },
    { speaker: "man", text: "Hello, I'd like to reserve a table, please." },
    { speaker: "woman", text: "Certainly. What's the name?" },
    { speaker: "man", text: "Walker. W, A, L, K, E, R." },
    { speaker: "woman", text: "And how many people?" },
    { speaker: "man", text: "Six people. It's my sister's birthday." },
    { speaker: "woman", text: "What day would you like?" },
    { speaker: "man", text: "This Saturday, at seven thirty." },
    { speaker: "woman", text: "I'm afraid we only have a table near the kitchen." },
    { speaker: "man", text: "That's fine. Could we have a vegetarian menu too? Two of us don't eat meat." },
    { speaker: "woman", text: "No problem. See you on Saturday." },
  ], [
    ["Surname", ["Walker"], W1, "Walker. W, A, L, K, E, R."],
    ["Number of people", ["6"], N1, "Six people."],
    ["Day", ["Saturday"], W1, "This Saturday"],
    ["Time", ["7:30"], N1, "at seven thirty"],
    ["Table near the", ["kitchen"], W1, "a table near the kitchen"],
    ["Special request", ["vegetarian menu", "vegetarian"], W2, "a vegetarian menu too"],
  ]),
  form("starter-form-library", "A2+", "Form completion: a library card", [
    { speaker: "man", text: "Welcome to Parkside Library. Are you here to get a library card?" },
    { speaker: "woman", text: "Yes, please. My name is Sofia Martinez, with a Z at the end." },
    { speaker: "man", text: "Thanks. Martinez is M, A, R, T, I, N, E, Z. And your address?" },
    { speaker: "woman", text: "It's forty-two Elm Road." },
    { speaker: "man", text: "Is that E, L, M?" },
    { speaker: "woman", text: "That's right." },
    { speaker: "man", text: "You can borrow up to eight books for three weeks." },
    { speaker: "woman", text: "Can I borrow DVDs too?" },
    { speaker: "man", text: "Yes, but only two at a time, and they must be returned after one week." },
    { speaker: "woman", text: "And how much is the card?" },
    { speaker: "man", text: "It's free for residents, but a replacement card costs four dollars." },
  ], [
    ["Surname", ["Martinez"], W1, "Martinez is M, A, R, T, I, N, E, Z."],
    ["Address", ["42 Elm Road", "42 Elm Rd"], W2N, "forty-two Elm Road"],
    ["Books allowed", ["8"], N1, "up to eight books"],
    ["Loan period (weeks)", ["3"], N1, "for three weeks"],
    ["DVDs at a time", ["2"], N1, "only two at a time"],
    ["Replacement card cost", ["4", "$4"], N1, "a replacement card costs four dollars", ["$"]],
  ]),
  form("starter-form-trip", "A2+", "Form completion: a weekend trip", [
    { speaker: "woman", text: "Sunrise Tours, good morning." },
    { speaker: "man", text: "Hi, I saw your advert for the weekend trip to the lake." },
    { speaker: "woman", text: "Yes, we leave from the bus station at eight o'clock on Saturday morning." },
    { speaker: "man", text: "How long does it take to get there?" },
    { speaker: "woman", text: "About two hours. You can go walking, boating or fishing." },
    { speaker: "man", text: "Boating sounds great. What should I bring?" },
    { speaker: "woman", text: "Warm clothes, sun cream and a packed lunch. The trip costs forty-five dollars." },
    { speaker: "man", text: "And when do we come back?" },
    { speaker: "woman", text: "We return on Sunday at five in the afternoon." },
    { speaker: "man", text: "Wonderful. I'd like to book two places." },
  ], [
    ["Leaves from the", ["bus station"], W2, "from the bus station at eight o'clock"],
    ["Departure time (Saturday)", ["8:00", "8", "8 am"], W1N, "at eight o'clock on Saturday morning"],
    ["Journey time (hours)", ["2"], N1, "About two hours."],
    ["Activity chosen", ["boating"], W1, "Boating sounds great."],
    ["Cost", ["45", "$45"], N1, "costs forty-five dollars", ["$"]],
    ["Returns on", ["Sunday"], W1, "We return on Sunday"],
  ]),
];

// ---- TOEIC Part 1 style photographs (original SVG illustrations, see photo-scenes.tsx) -------------------------
type PRow = [scene: string, description: Localized, statements: [string, string, string, string], correct: 0 | 1 | 2 | 3];
function photos(id: string, level: StarterLevel, title: string, rows: PRow[]): PhotoSet {
  const items: PhotoItem[] = rows.map(([scene, description, statements, correctIndex], index) => ({ id: `p${index + 1}`, scene, description, statements, correctIndex }));
  return { id, level, kind: "photo", part: 1, title, audioSource: "browser-voice", items };
}

const authoredPhotoSets: readonly PhotoSet[] = [
  photos("starter-photo-1", "A1", "Photographs: a café and a bus stop", [
    ["cafe-reading", L("A woman sits at a café table and reads a book. A cup is on the table.", "Một người phụ nữ ngồi ở bàn quán cà phê và đọc sách. Trên bàn có một cái tách.", "Una mujer se sienta a la mesa de un café y lee un libro. Hay una taza sobre la mesa."),
      ["A woman is reading a book.", "A woman is cooking dinner.", "A woman is riding a bike.", "A woman is talking on the phone."], 0],
    ["bus-stop", L("Two people wait at a bus stop. A bus is coming.", "Hai người đứng chờ ở trạm xe buýt. Một chiếc xe buýt đang đến.", "Dos personas esperan en una parada de autobús. Llega un autobús."),
      ["The people are playing football.", "The people are eating lunch.", "The people are waiting for a bus.", "The people are painting a wall."], 2],
  ]),
  photos("starter-photo-2", "A1", "Photographs: a kitchen and a park", [
    ["cooking", L("A man stands at a stove and stirs a pot.", "Một người đàn ông đứng bên bếp và khuấy nồi.", "Un hombre está junto a la cocina y remueve una olla."),
      ["A man is washing a car.", "A man is cooking in a kitchen.", "A man is sleeping on a sofa.", "A man is cutting the grass."], 1],
    ["bike-park", L("A girl rides a bicycle past a tree.", "Một bé gái đạp xe qua một cái cây.", "Una niña monta en bicicleta junto a un árbol."),
      ["A girl is swimming.", "A girl is reading under a tree.", "A girl is riding a bicycle.", "A girl is carrying a box."], 2],
  ]),
  photos("starter-photo-3", "A2", "Photographs: an office and a shop", [
    ["office-laptop", L("A man sits at a desk and types on a laptop. A woman stands next to him and points at the screen.", "Một người đàn ông ngồi ở bàn và gõ máy tính xách tay. Một người phụ nữ đứng cạnh và chỉ vào màn hình.", "Un hombre se sienta a un escritorio y escribe en un portátil. Una mujer está de pie a su lado y señala la pantalla."),
      ["Two people are cleaning a window.", "A man is giving a presentation.", "A woman is typing on a keyboard.", "Two people are looking at a computer screen."], 3],
    ["shop-cart", L("A woman pushes a shopping cart past shelves of goods.", "Một người phụ nữ đẩy xe mua hàng qua các kệ hàng.", "Una mujer empuja un carrito de la compra junto a unas estanterías."),
      ["A woman is pushing a shopping cart.", "A woman is paying at a cash desk.", "A woman is trying on shoes.", "A woman is taking a bus."], 0],
  ]),
  photos("starter-photo-4", "A2", "Photographs: a rainy street and a library", [
    ["rain-umbrella", L("A man holds an umbrella and walks along a wet street.", "Một người đàn ông cầm ô đi trên con đường ướt.", "Un hombre sostiene un paraguas y camina por una calle mojada."),
      ["A man is running on a beach.", "A man is holding an umbrella.", "A man is waiting at a door.", "A man is closing a window."], 1],
    ["library-shelf", L("A man takes a book from a high shelf in a library.", "Một người đàn ông lấy một cuốn sách từ giá cao trong thư viện.", "Un hombre saca un libro de una estantería alta en una biblioteca."),
      ["A man is buying a newspaper.", "A man is cleaning the floor.", "A man is putting on a coat.", "A man is taking a book from a shelf."], 3],
  ]),
  photos("starter-photo-5", "A2+", "Photographs: moving boxes and a meeting", [
    ["carrying-box", L("Two people carry a large box together.", "Hai người cùng khiêng một cái hộp lớn.", "Dos personas llevan juntas una caja grande."),
      ["They are drinking tea.", "They are carrying a box together.", "They are opening a window.", "They are sitting on the floor."], 1],
    ["meeting-board", L("Three people sit at a table while a fourth stands next to a whiteboard.", "Ba người ngồi quanh bàn trong khi người thứ tư đứng cạnh bảng trắng.", "Tres personas se sientan a una mesa mientras una cuarta está de pie junto a una pizarra."),
      ["Everyone is looking out of a window.", "Nobody is in the room.", "Some people are having a meeting.", "The people are eating at a restaurant."], 2],
  ]),
  photos("starter-photo-6", "A2+", "Photographs: a train platform and a garden", [
    ["train-platform", L("A train arrives at a platform where several people are waiting.", "Một đoàn tàu vào ga, nơi vài người đang chờ.", "Un tren llega a un andén donde esperan varias personas."),
      ["A plane is landing on the runway.", "A ship is leaving the harbour.", "Some cars are parked in a lot.", "A train is arriving at the platform."], 3],
    ["watering-plants", L("A woman waters some plants with a watering can.", "Một người phụ nữ tưới cây bằng bình tưới.", "Una mujer riega unas plantas con una regadera."),
      ["A woman is painting a fence.", "A woman is picking apples.", "A woman is watering some plants.", "A woman is planting a tree."], 2],
  ]),
];
export const photoSets: readonly PhotoSet[] = withOptionNotes(authoredPhotoSets);

/** Everything LISTENING-009 adds, in listing order. Parts 2–4 reuse the TOEIC-style set shape. */
export const starterListeningSets: readonly (ExamListeningSet | ToeicListeningSet)[] = [
  ...dictationSets, ...photoSets, ...starterToeicSets, ...formSets,
];
export const isExamSet = (set: ExamListeningSet | ToeicListeningSet): set is ExamListeningSet => "kind" in set;
