import { grammarReviewB1B2, point, type GrammarPoint } from "./model";

// GRAMMAR-002: B1 points, part 1 (units 29–34). Original content; Core Inventory wording per harness/grammar-core-inventory-check.md.
// Reviewed by the project owner on 2026-12-04 (GRAMMAR-002-V3). Composition per point: 3 choice (2 TOEIC Part 5/6 style),
// 2 gap, 1 reorder, 1 error correction and 3 sentence transformations.
const L = (en: string, vi: string, es: string) => ({ en, vi, es });
const reviewed = (spec: Parameters<typeof point>[0]): GrammarPoint => point(spec, grammarReviewB1B2);

export const b1aPoints: GrammarPoint[] = [
  reviewed({
    id: "grammar.b1.present-perfect-vs-past-simple", unit: 29, cefr: "B1", coreInventory: { level: "B1", wording: "Present perfect/past simple" },
    title: L("Present perfect or past simple", "Hiện tại hoàn thành hay quá khứ đơn", "Present perfect o pasado simple"),
    rule: L(
      "Use the past simple for a finished action at a stated or known past time (yesterday, in 2020, last week). Use the present perfect (have/has + past participle) when the time is not stated or the action connects with now: experience (ever, never), result (just, already, yet) or unfinished time (since, for, so far, this week).",
      "Dùng **quá khứ đơn** cho hành động đã kết thúc ở **thời điểm quá khứ được nêu hoặc đã biết** (yesterday, in 2020, last week). Dùng **hiện tại hoàn thành** (have/has + quá khứ phân từ) khi không nêu thời điểm hoặc hành động còn liên quan đến hiện tại: **kinh nghiệm** (ever, never), **kết quả** (just, already, yet) hoặc **khoảng thời gian chưa kết thúc** (since, for, so far, this week).",
      "Usa el pasado simple para una acción terminada en un momento pasado indicado o conocido (yesterday, in 2020, last week). Usa el present perfect (have/has + participio) cuando no se indica el momento o la acción se conecta con el presente: experiencia (ever, never), resultado (just, already, yet) o tiempo no terminado (since, for, so far, this week)."),
    forms: ["I saw it yesterday. (past simple)", "I have seen it twice. (present perfect)", "since 2019 · for three years · so far · already · yet", "Have you ever been to Japan? — Yes, I have."],
    examples: [
      { en: "I have never eaten sushi.", vi: "Tôi chưa bao giờ ăn sushi.", es: "Nunca he comido sushi." },
      { en: "She moved to Hanoi in 2021.", vi: "Cô ấy chuyển đến Hà Nội năm 2021.", es: "Se mudó a Hanói en 2021." },
      { en: "We have lived here for ten years.", vi: "Chúng tôi sống ở đây được mười năm rồi.", es: "Vivimos aquí desde hace diez años." },
    ],
    errors: [
      { wrong: "I have seen him yesterday.", right: "I saw him yesterday.", note: L("Yesterday names a finished time, so use the past simple.", "Yesterday là thời điểm đã qua, nên dùng quá khứ đơn.", "Yesterday indica un momento terminado: pasado simple.") },
      { wrong: "She lives here since 2020.", right: "She has lived here since 2020.", note: L("**Since** links the past to now, so use the present perfect.", "Since nối quá khứ với hiện tại: hiện tại hoàn thành.", "Since une el pasado con ahora: present perfect.") },
    ],
    drills: [
      { mode: "choice", prompt: "I ___ to Japan twice, but I have never been to Korea.", options: ["have been", "went", "was going"], answer: 0, why: L("Experience up to now: present perfect.", "Kinh nghiệm đến hiện tại: hiện tại hoàn thành.", "Experiencia hasta ahora: present perfect.") },
      { mode: "choice", prompt: "The company ___ three new employees since January.", options: ["hired", "has hired", "is hiring", "hire"], answer: 1, why: L("Since + present perfect.", "Since + hiện tại hoàn thành.", "Since + present perfect."), toeic: true },
      { mode: "choice", prompt: "Our manager ___ the factory last Tuesday and spoke to the workers.", options: ["visited", "has visited", "visits", "has been visiting"], answer: 0, why: L("**Last Tuesday** is finished time, so use the past simple.", "Last Tuesday là thời điểm đã qua: quá khứ đơn.", "Last Tuesday es tiempo terminado: pasado simple."), toeic: true },
      { mode: "gap", prompt: "How long have you ___ (live) here?", accepted: ["lived"], why: L("Have you + past participle.", "Have you + quá khứ phân từ.", "Have you + participio.") },
      { mode: "gap", prompt: "I ___ (not / see) him since last month.", accepted: ["haven't seen", "have not seen"], why: L("Since last month: present perfect negative.", "Since last month: phủ định hiện tại hoàn thành.", "Since last month: negativo de present perfect.") },
      { mode: "order", answer: "I have never eaten such spicy food.", why: L("Have + never + past participle.", "Have + never + quá khứ phân từ.", "Have + never + participio.") },
      { mode: "error", parts: ["I have visited", "Paris", "last summer", "with my family."], wrong: 0, fix: "I visited Paris last summer with my family.", why: L("**Last summer** needs the past simple.", "Last summer cần quá khứ đơn.", "Last summer pide pasado simple.") },
      { mode: "transform", prompt: "“I started learning English in 2019 and I still learn it.” → “I have ___ English since 2019.”", accepted: ["been learning", "learned", "learnt"], why: L("Since 2019 + present perfect.", "Since 2019 + hiện tại hoàn thành.", "Since 2019 + present perfect.") },
      { mode: "transform", prompt: "“This is my first time in Vietnam.” → “I have never ___ to Vietnam before.”", accepted: ["been"], why: L("Never + have + been.", "Never + have + been.", "Never + have + been.") },
      { mode: "transform", prompt: "“The last time I saw him was in May.” → “I haven't ___ him since May.”", accepted: ["seen"], why: L("Haven't + seen + since.", "Haven't + seen + since.", "Haven't + seen + since.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.present-perfect-continuous", unit: 30, cefr: "B1", coreInventory: { level: "B1", wording: "Present perfect continuous" },
    title: L("Present perfect continuous", "Hiện tại hoàn thành tiếp diễn", "Presente perfecto continuo (present perfect continuous)"),
    rule: L(
      "Use have/has been + -ing for an action that began in the past and is still happening, or has just stopped and you can see the result. It stresses the activity and how long it has lasted (How long…? for, since, all day). State verbs such as know or like usually take the simple form.",
      "Dùng have/has been + -ing cho **hành động bắt đầu trong quá khứ và vẫn đang tiếp diễn**, hoặc **vừa dừng và còn thấy kết quả**. Cấu trúc nhấn vào **hoạt động và thời gian kéo dài** (How long…? for, since, all day). Động từ trạng thái như know, like thường dùng dạng đơn.",
      "Usa have/has been + -ing para una acción que empezó en el pasado y continúa, o que acaba de parar y se ve el resultado. Destaca la actividad y su duración (How long…? for, since, all day). Los verbos de estado como know o like suelen ir en forma simple."),
    forms: ["I have been waiting for an hour.", "She has been working here since 2020.", "How long have you been learning English?", "I haven't been sleeping well."],
    examples: [
      { en: "It has been raining all morning.", vi: "Trời mưa suốt cả buổi sáng.", es: "Ha estado lloviendo toda la mañana." },
      { en: "How long have you been studying?", vi: "Bạn học được bao lâu rồi?", es: "¿Cuánto tiempo llevas estudiando?" },
      { en: "They have been building the bridge since March.", vi: "Họ xây cây cầu từ tháng Ba.", es: "Llevan construyendo el puente desde marzo." },
    ],
    errors: [
      { wrong: "I am waiting here since two hours.", right: "I have been waiting here for two hours.", note: L("An action lasting up to now needs have been + -ing, and for + a period.", "Hành động kéo dài đến nay cần have been + -ing, và for + khoảng thời gian.", "Una acción que dura hasta ahora pide have been + -ing y for + periodo.") },
      { wrong: "I have been knowing him for years.", right: "I have known him for years.", note: L("**Know** is a state verb, so use the simple form.", "Know là động từ trạng thái: dùng dạng đơn.", "Know es un verbo de estado: forma simple.") },
    ],
    drills: [
      { mode: "choice", prompt: "She is tired because she ___ all day.", options: ["has been working", "is working", "was work"], answer: 0, why: L("An activity up to now with a visible result.", "Hoạt động kéo dài đến nay có kết quả thấy được.", "Actividad hasta ahora con resultado visible.") },
      { mode: "choice", prompt: "Our team ___ on the new software for six months, and the launch is next week.", options: ["has been working", "works", "is worked", "was working"], answer: 0, why: L("For six months up to now: present perfect continuous.", "For six months đến nay: hiện tại hoàn thành tiếp diễn.", "For six months hasta ahora: present perfect continuous."), toeic: true },
      { mode: "choice", prompt: "The clients ___ in the lobby since nine o'clock.", options: ["have been waiting", "wait", "waited", "are waiting"], answer: 0, why: L("Since nine: have been + -ing.", "Since nine: have been + -ing.", "Since nine: have been + -ing."), toeic: true },
      { mode: "gap", prompt: "How long have you been ___ (learn) English?", accepted: ["learning"], why: L("Have been + -ing.", "Have been + -ing.", "Have been + -ing.") },
      { mode: "gap", prompt: "It has been ___ (rain) since this morning.", accepted: ["raining"], why: L("Has been + -ing.", "Has been + -ing.", "Has been + -ing.") },
      { mode: "order", answer: "How long have you been living here?", why: L("Question: have you been + -ing.", "Câu hỏi: have you been + -ing.", "Pregunta: have you been + -ing.") },
      { mode: "error", parts: ["I am working", "in this company", "since 2019."], wrong: 0, fix: "I have been working in this company since 2019.", why: L("Since 2019 needs the perfect continuous.", "Since 2019 cần thì hoàn thành tiếp diễn.", "Since 2019 pide el perfect continuous.") },
      { mode: "transform", prompt: "“I started painting the wall at two o'clock and I'm still painting.” → “I ___ the wall since two o'clock.”", accepted: ["have been painting"], why: L("Since + have been + -ing.", "Since + have been + -ing.", "Since + have been + -ing.") },
      { mode: "transform", prompt: "“It started raining three hours ago and it hasn't stopped.” → “It ___ for three hours.”", accepted: ["has been raining"], why: L("It started three hours ago and is still raining: **has been raining**.", "Mưa từ ba tiếng trước và vẫn đang mưa: dùng hiện tại hoàn thành tiếp diễn has been raining.", "Empezó hace tres horas y sigue lloviendo: presente perfecto continuo, has been raining.") },
      { mode: "transform", prompt: "“Her eyes are red. She cried a lot earlier.” → “Her eyes are red because she ___.”", accepted: ["has been crying"], why: L("A recent activity with a result now.", "Hoạt động vừa xong có kết quả hiện tại.", "Actividad reciente con resultado ahora.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.past-perfect", unit: 31, cefr: "B1", coreInventory: { level: "B1", wording: "Past perfect" },
    title: L("Past perfect", "Quá khứ hoàn thành", "Pasado perfecto (past perfect)"),
    rule: L(
      "Use had + past participle for an action that was completed before another past action or a past time. It shows which event happened first. The past simple describes the later event.",
      "Dùng had + quá khứ phân từ cho hành động **đã hoàn tất trước một hành động hoặc mốc thời gian khác** trong quá khứ. Thì này cho biết **việc nào xảy ra trước**. Việc xảy ra sau dùng **quá khứ đơn**.",
      "Usa had + participio para una acción terminada antes de otra acción o momento pasado. Muestra qué ocurrió primero. El hecho posterior va en pasado simple."),
    forms: ["When I arrived, the train had left.", "She had already eaten.", "Had you finished before he called?", "By five o'clock they had finished."],
    examples: [
      { en: "When we got to the cinema, the film had already started.", vi: "Khi chúng tôi đến rạp, phim đã bắt đầu rồi.", es: "Cuando llegamos al cine, la película ya había empezado." },
      { en: "I realised I had left my keys at home.", vi: "Tôi nhận ra mình đã để quên chìa khóa ở nhà.", es: "Me di cuenta de que había dejado las llaves en casa." },
      { en: "He hadn't met her before the party.", vi: "Anh ấy chưa gặp cô ấy trước bữa tiệc.", es: "No la había conocido antes de la fiesta." },
    ],
    errors: [
      { wrong: "When I arrived, the meeting already started.", right: "When I arrived, the meeting had already started.", note: L("The meeting began first: use the past perfect.", "Cuộc họp bắt đầu trước: dùng quá khứ hoàn thành.", "La reunión empezó antes: past perfect.") },
      { wrong: "After he has left, I called him.", right: "After he had left, I called him.", note: L("Both actions are past; the earlier one uses **had** + past participle.", "Cả hai việc đều đã qua; việc xảy ra trước dùng had.", "Ambas acciones son pasadas; la primera lleva had.") },
    ],
    drills: [
      { mode: "choice", prompt: "When we arrived, the film ___.", options: ["had already started", "already started", "has already started"], answer: 0, why: L("The film started first, then we arrived → past perfect: **had** + past participle. **Had** is the same for every subject.", "Phim bắt đầu trước, rồi chúng tôi mới đến → **quá khứ hoàn thành**: **had** + quá khứ phân từ. **Had** giống nhau với mọi chủ ngữ.", "La película empezó antes → past perfect: **had** + participio, igual con todos los sujetos.") },
      { mode: "choice", prompt: "By the time the inspector arrived, the staff ___ the office.", options: ["had cleaned", "clean", "have cleaned", "cleaning"], answer: 0, why: L("By the time + the earlier action: past perfect (**had cleaned**). **Had** is the same for every subject.", "By the time + việc xảy ra trước: **quá khứ hoàn thành** (**had cleaned**). **Had** giống nhau với mọi chủ ngữ.", "By the time + la acción anterior: past perfect (**had cleaned**), igual con todos los sujetos."), toeic: true },
      { mode: "choice", prompt: "The package ___ before we received the tracking number.", options: ["had arrived", "has arrived", "arrives", "arriving"], answer: 0, why: L("It came first: **had arrived** (had + past participle, the same for every subject).", "Nó đến trước: **had arrived** (had + quá khứ phân từ, giống nhau với mọi chủ ngữ).", "Llegó antes: **had arrived** (had + participio, igual con todos los sujetos)."), toeic: true },
      { mode: "gap", prompt: "She told me she ___ (not / see) the film before.", accepted: ["hadn't seen", "had not seen"], why: L("Before the time she told me → past perfect: **hadn't** + past participle (seen). **Had** is the same for every subject, not was/wasn't.", "Trước lúc cô ấy kể → **quá khứ hoàn thành**: **hadn't** + quá khứ phân từ (seen). **Had** giống nhau với mọi chủ ngữ, không dùng was/wasn't.", "Antes de ese momento → past perfect: **hadn't** + participio (seen). **Had** es igual con todos los sujetos.") },
      { mode: "gap", prompt: "I ___ never been to Paris before 2023.", accepted: ["had"], why: L("Before a past time (2023) → past perfect: **had** never been. **Had** is the same for every subject.", "Trước một mốc quá khứ (2023) nên dùng **quá khứ hoàn thành**: **had** never been. **Had** giống nhau với mọi chủ ngữ.", "Antes de un momento pasado (2023) → past perfect: **had** never been, igual con todos los sujetos.") },
      { mode: "order", answer: "He had already left when I called him.", why: L("Had already left, then I called.", "Had already left, sau đó tôi gọi.", "Had already left, luego llamé.") },
      { mode: "error", parts: ["After she", "has finished", "her homework,", "she went out."], wrong: 1, fix: "After she had finished her homework, she went out.", why: L("Both are past: the earlier one uses **had** + past participle.", "Cả hai đều đã qua: việc trước dùng had.", "Ambas son pasadas: la primera lleva had.") },
      { mode: "transform", prompt: "“I locked the door, then I left.” → “I left after I ___ the door.”", accepted: ["had locked"], why: L("Locking came first → past perfect: **had locked** (had + past participle, for every subject).", "Khoá cửa xảy ra trước → **quá khứ hoàn thành**: **had locked** (had + quá khứ phân từ, với mọi chủ ngữ).", "Cerrar fue antes → past perfect: **had locked** (had + participio, con todos los sujetos).") },
      { mode: "transform", prompt: "“The film started. Then we arrived.” → “When we arrived, the film ___.”", accepted: ["had started", "had already started"], why: L("It started before we arrived → **had started**. **Had** is the same for every subject.", "Phim bắt đầu trước khi chúng tôi đến → **had started**. **Had** giống nhau với mọi chủ ngữ.", "Empezó antes de que llegáramos → **had started**, igual con todos los sujetos.") },
      { mode: "transform", prompt: "“It was my first time on a plane.” → “I ___ never flown before.”", accepted: ["had"], why: L("Never before that time → past perfect: **had** never + past participle (flown). **Had** (the same for every subject), not was: flown is a past participle.", "Chưa từng trước lúc đó → **quá khứ hoàn thành**: **had** never + quá khứ phân từ (flown). Dùng **had** (giống nhau với mọi chủ ngữ), không dùng was: flown là quá khứ phân từ.", "Nunca antes de ese momento → past perfect: **had** never + participio (flown). **Had** (igual con todos los sujetos), no was.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.used-to-would", unit: 32, cefr: "B1", coreInventory: { level: "B1", wording: "Used to; Would expressing habit in the past" },
    title: L("Used to and would for past habits", "Used to và would cho thói quen trong quá khứ", "Used to y would para hábitos pasados"),
    rule: L(
      "Use used to + base verb for past habits and states that are no longer true. Use would + base verb only for repeated actions, not for states (not “I would be shy”). Negative: didn't use to. Question: Did you use to…?",
      "Dùng used to + động từ nguyên mẫu cho **thói quen và trạng thái trong quá khứ không còn đúng nữa**. Would + động từ nguyên mẫu **chỉ dùng cho hành động lặp lại**, **không dùng cho trạng thái** (không nói “I would be shy”). Phủ định: didn't use to. Câu hỏi: Did you use to…?",
      "Usa used to + verbo base para hábitos y estados pasados que ya no son ciertos. Would + verbo base solo sirve para acciones repetidas, no para estados (no “I would be shy”). Negativo: didn't use to. Pregunta: Did you use to…?"),
    forms: ["I used to live in Hue.", "We would play football every Sunday.", "She didn't use to like coffee.", "Did you use to walk to school?"],
    examples: [
      { en: "We used to visit our grandparents every summer.", vi: "Chúng tôi thường về thăm ông bà mỗi mùa hè.", es: "Solíamos visitar a nuestros abuelos cada verano." },
      { en: "Every evening my father would read us a story.", vi: "Mỗi tối bố tôi thường đọc truyện cho chúng tôi.", es: "Cada noche mi padre nos leía un cuento." },
      { en: "I didn't use to like fish.", vi: "Trước đây tôi không thích cá.", es: "Antes no me gustaba el pescado." },
    ],
    errors: [
      { wrong: "I used to going to school by bike.", right: "I used to go to school by bike.", note: L("**Used to** is followed by the base verb.", "Used to đi với động từ nguyên mẫu.", "Used to va con verbo base.") },
      { wrong: "I would be shy when I was a child.", right: "I used to be shy when I was a child.", note: L("**Would** cannot describe a state.", "Would không dùng cho trạng thái.", "Would no describe estados.") },
    ],
    drills: [
      { mode: "choice", prompt: "When I was a child, I ___ in a small village.", options: ["used to live", "am used to live", "use to living"], answer: 0, why: L("A past state: used to + base verb.", "Trạng thái trong quá khứ: used to + nguyên mẫu.", "Estado pasado: used to + verbo base.") },
      { mode: "choice", prompt: "Our company ___ its offices in the city center, but it moved last year.", options: ["used to have", "uses to have", "is used to having", "would be"], answer: 0, why: L("A past state that changed.", "Trạng thái trong quá khứ đã thay đổi.", "Estado pasado que cambió."), toeic: true },
      { mode: "choice", prompt: "Before the new system, employees ___ forms by hand every morning.", options: ["would fill out", "fill out in", "are filling", "have filled"], answer: 0, why: L("A repeated past action: would + base.", "Hành động lặp lại trong quá khứ: would + nguyên mẫu.", "Acción pasada repetida: would + base."), toeic: true },
      { mode: "gap", prompt: "I didn't ___ to like spicy food.", accepted: ["use"], why: L("After **didn't**, use **use to** (no -d).", "Sau didn't dùng use to (không có -d).", "Después de didn't va use to (sin -d).") },
      { mode: "gap", prompt: "___ you use to play the piano?", accepted: ["Did"], why: L("Question: Did you use to…?", "Câu hỏi: Did you use to…?", "Pregunta: Did you use to…?") },
      { mode: "order", answer: "We used to visit our grandparents every summer.", why: L("Used to + base verb.", "Used to + động từ nguyên mẫu.", "Used to + verbo base.") },
      { mode: "error", parts: ["When I was young,", "I would have", "a pet rabbit."], wrong: 1, fix: "When I was young, I used to have a pet rabbit.", why: L("**Have** meaning 'own' is a state, so use **used to**.", "Have (sở hữu) là trạng thái: used to.", "Have (poseer) es un estado: used to.") },
      { mode: "transform", prompt: "“I lived in Da Nang as a child, but I don't live there now.” → “I ___ in Da Nang as a child.”", accepted: ["used to live"], why: L("A past state: used to live.", "Trạng thái quá khứ: used to live.", "Estado pasado: used to live.") },
      { mode: "transform", prompt: "“Every Friday we went to the market.” → “We ___ go to the market every Friday.”", accepted: ["would", "used to"], why: L("A repeated action: would or used to.", "Hành động lặp lại: would hoặc used to.", "Acción repetida: would o used to.") },
      { mode: "transform", prompt: "“He doesn't smoke now, but he smoked before.” → “He ___ smoke.”", accepted: ["used to"], why: L("A past habit that stopped.", "Thói quen quá khứ đã chấm dứt.", "Hábito pasado que terminó.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.future-prediction-continuous", unit: 33, cefr: "B1", coreInventory: { level: "B1", wording: "Will and going to, for prediction; Future continuous" },
    title: L("Predictions and the future continuous", "Dự đoán và tương lai tiếp diễn", "Predicciones y futuro continuo"),
    rule: L(
      "Use will for predictions based on opinion (I think it will…). Use going to when there is evidence now (Look at those clouds!). Use will be + -ing for an action in progress at a future time: This time tomorrow I'll be flying to Seoul.",
      "Dùng will cho **dự đoán dựa trên ý kiến** (I think it will…). Dùng going to khi có **dấu hiệu ở hiện tại** (Look at those clouds!). Dùng will be + -ing cho hành động **đang diễn ra vào một thời điểm trong tương lai**: This time tomorrow I'll be flying to Seoul.",
      "Usa will para predicciones basadas en una opinión (I think it will…). Usa going to cuando hay pruebas ahora (¡Mira esas nubes!). Usa will be + -ing para una acción en curso en un momento futuro: This time tomorrow I'll be flying to Seoul."),
    forms: ["I think it will rain tomorrow.", "Look at those clouds! It's going to rain.", "This time tomorrow I'll be flying to Seoul.", "Will you be using the car tonight?"],
    examples: [
      { en: "I think prices will rise next year.", vi: "Tôi nghĩ giá sẽ tăng vào năm tới.", es: "Creo que los precios subirán el año que viene." },
      { en: "Be careful! You're going to fall.", vi: "Cẩn thận! Bạn sắp ngã rồi.", es: "¡Cuidado! Te vas a caer." },
      { en: "At nine tomorrow I'll be sitting in a meeting.", vi: "Chín giờ sáng mai tôi sẽ đang họp.", es: "Mañana a las nueve estaré en una reunión." },
    ],
    errors: [
      { wrong: "Look! The glass will fall!", right: "Look! The glass is going to fall!", note: L("Evidence you can see now: going to.", "Có dấu hiệu nhìn thấy ngay: going to.", "Hay una prueba visible ahora: going to.") },
      { wrong: "At eight tomorrow I will work.", right: "At eight tomorrow I will be working.", note: L("An action in progress at that time: will be + -ing.", "Hành động đang diễn ra vào lúc đó: will be + -ing.", "Acción en curso en ese momento: will be + -ing.") },
    ],
    drills: [
      { mode: "choice", prompt: "Look at the sky! It ___ rain.", options: ["is going to", "will to", "goes to"], answer: 0, why: L("Evidence now: going to.", "Có dấu hiệu hiện tại: going to.", "Prueba ahora: going to.") },
      { mode: "choice", prompt: "At 10 a.m. tomorrow, the CEO ___ a presentation to investors.", options: ["will be giving", "gave", "has given", "is given"], answer: 0, why: L("In progress at a future time.", "Đang diễn ra vào thời điểm tương lai.", "En curso en un momento futuro."), toeic: true },
      { mode: "choice", prompt: "Please don't call me at six. I ___ dinner with clients.", options: ["will be having", "had", "have had", "am had"], answer: 0, why: L("An action in progress at six.", "Hành động đang diễn ra lúc sáu giờ.", "Acción en curso a las seis."), toeic: true },
      { mode: "gap", prompt: "I think people ___ (travel) to Mars one day.", accepted: ["will travel"], why: L("A prediction from opinion: will.", "Dự đoán theo ý kiến: will.", "Predicción de opinión: will.") },
      { mode: "gap", prompt: "This time tomorrow, I ___ (lie) on a beach.", accepted: ["will be lying", "'ll be lying"], why: L("Will be + -ing.", "Will be + -ing.", "Will be + -ing.") },
      { mode: "order", answer: "I will be working at this time tomorrow.", why: L("Will be + -ing.", "Will be + -ing.", "Will be + -ing.") },
      { mode: "error", parts: ["Look at the traffic!", "We will", "be late."], wrong: 1, fix: "Look at the traffic! We are going to be late.", why: L("Present evidence: going to.", "Có dấu hiệu hiện tại: going to.", "Prueba presente: going to.") },
      { mode: "transform", prompt: "“The clouds are black, so I'm sure it will rain.” → “The clouds are black. It's ___ to rain.”", accepted: ["going"], why: L("Evidence now: going to.", "Có dấu hiệu hiện tại: going to.", "Prueba ahora: going to.") },
      { mode: "transform", prompt: "“Tomorrow at half past six my English class will be in progress.” → “At half past six tomorrow, I ___ my English class.”", accepted: ["will be having", "will be attending", "will be taking"], why: L("In progress at a future time.", "Đang diễn ra ở thời điểm tương lai.", "En curso en un momento futuro.") },
      { mode: "transform", prompt: "“Don't phone at eight, because I'll be in the middle of dinner.” → “Don't phone at eight. I ___ dinner.”", accepted: ["will be having", "'ll be having"], why: L("In progress at eight: will be having.", "Đang diễn ra lúc tám giờ: will be having.", "En curso a las ocho: will be having.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.second-third-conditionals", unit: 34, cefr: "B1", coreInventory: { level: "B1", wording: "Conditionals, 2nd and 3rd" },
    title: L("Second and third conditionals", "Câu điều kiện loại 2 và loại 3", "Condicionales segundo y tercero"),
    rule: L(
      "Second conditional: If + past simple, would + base verb, for an unreal or unlikely present or future situation. Third conditional: If + past perfect, would have + past participle, for an imaginary past. In formal English use were for every person: If I were you…",
      "Câu điều kiện loại 2: If + quá khứ đơn, would + động từ nguyên mẫu, cho **tình huống không có thật hoặc ít khả năng ở hiện tại hoặc tương lai**. Loại 3: If + quá khứ hoàn thành, would have + quá khứ phân từ, cho **quá khứ giả định**. Văn phong trang trọng dùng were cho **mọi ngôi**: If I were you…",
      "Segundo condicional: If + pasado simple, would + verbo base, para una situación irreal o improbable en presente o futuro. Tercero: If + past perfect, would have + participio, para un pasado imaginario. En inglés formal se usa were con todas las personas: If I were you…"),
    forms: ["If I won the lottery, I would buy a house.", "If I were you, I would apply.", "If we had left earlier, we wouldn't have missed the train.", "What would you do if …?"],
    examples: [
      { en: "If I had more time, I would learn French.", vi: "Nếu có thêm thời gian, tôi sẽ học tiếng Pháp.", es: "Si tuviera más tiempo, aprendería francés." },
      { en: "If she had studied, she would have passed.", vi: "Nếu cô ấy đã học, cô ấy đã đỗ.", es: "Si hubiera estudiado, habría aprobado." },
      { en: "What would you do if you lost your job?", vi: "Bạn sẽ làm gì nếu mất việc?", es: "¿Qué harías si perdieras tu trabajo?" },
    ],
    errors: [
      { wrong: "If I would have more time, I would learn French.", right: "If I had more time, I would learn French.", note: L("Don't use **would** in the if-clause.", "Không dùng would trong mệnh đề if.", "No uses would en la cláusula if.") },
      { wrong: "If she had studied, she would pass.", right: "If she had studied, she would have passed.", note: L("Third conditional: would have + participle.", "Loại 3: would have + quá khứ phân từ.", "Tercero: would have + participio.") },
    ],
    drills: [
      { mode: "choice", prompt: "If I ___ a million dollars, I would travel the world.", options: ["had", "have", "would have"], answer: 0, why: L("Second conditional (unreal now): if + past simple: **had**, the same for every subject.", "Loại 2 (không có thật ở hiện tại): if + **quá khứ đơn**: **had**, giống nhau với mọi chủ ngữ.", "Segundo (irreal ahora): if + pasado simple: **had**, igual con todos los sujetos.") },
      { mode: "choice", prompt: "If the supplier ___ on time, we would not have lost the contract.", options: ["had delivered", "delivered", "would deliver", "has delivered"], answer: 0, why: L("Third conditional (past): if + past perfect: **had delivered**. **Had** is the same for every subject.", "Loại 3 (quá khứ): if + **quá khứ hoàn thành**: **had delivered**. **Had** giống nhau với mọi chủ ngữ.", "Tercero (pasado): if + past perfect: **had delivered**, igual con todos los sujetos."), toeic: true },
      { mode: "choice", prompt: "We would hire more staff if our budget ___ larger.", options: ["were", "would be", "is being", "had been"], answer: 0, why: L("Second conditional: if + past simple. With be, formal English uses **were** for every subject (if it/she/I were).", "Loại 2: if + **quá khứ đơn**. Với to be, văn trang trọng dùng **were** cho mọi chủ ngữ (if it/she/I were).", "Segundo: if + pasado simple. Con be, el inglés formal usa **were** con todos los sujetos."), toeic: true },
      { mode: "gap", prompt: "If I ___ (be) you, I would talk to her.", accepted: ["were", "was"], why: L("Advice uses the fixed phrase **If I were you**: **were** for every subject in the second conditional (**was** is also heard in speech).", "Lời khuyên dùng cụm cố định **If I were you**: câu loại 2 dùng **were** cho mọi chủ ngữ (văn nói cũng gặp was).", "El consejo usa la frase fija If I were you: **were** con todos los sujetos (en el habla también se oye was).") },
      { mode: "gap", prompt: "If he had studied, he ___ (pass) the exam.", accepted: ["would have passed"], why: L("Would have + past participle.", "Would have + quá khứ phân từ.", "Would have + participio.") },
      { mode: "order", answer: "If we had left earlier, we would have caught the train.", why: L("Third conditional order.", "Trật tự câu điều kiện loại 3.", "Orden del tercer condicional.") },
      { mode: "error", parts: ["If I would", "have more money,", "I would buy a car."], wrong: 0, fix: "If I had more money, I would buy a car.", why: L("Don't use **would** after **if**.", "Không dùng would sau if.", "No uses would tras if.") },
      { mode: "transform", prompt: "“I don't have a car, so I take the bus.” → “If I ___ a car, I wouldn't take the bus.”", accepted: ["had"], why: L("Unreal present: past simple: **had** (the same for every subject).", "Hiện tại không có thật: **quá khứ đơn**: **had** (giống nhau với mọi chủ ngữ).", "Presente irreal: pasado simple: **had** (igual con todos los sujetos).") },
      { mode: "transform", prompt: "“He didn't study, so he failed.” → “If he had studied, he ___ failed.”", accepted: ["wouldn't have", "would not have"], why: L("Third conditional result.", "Kết quả của loại 3.", "Resultado del tercero.") },
      { mode: "transform", prompt: "“You should accept the offer. That is my advice.” → “If I ___ you, I would accept the offer.”", accepted: ["were", "was"], why: L("Advice: **If I were you**. In the second conditional **were** works for every subject, even I.", "Lời khuyên: **If I were you**. Trong câu loại 2, **were** dùng được với mọi chủ ngữ, kể cả I.", "Consejo: **If I were you**. En el segundo condicional, **were** vale para todos los sujetos, incluso I.") },
    ],
  }),
];
