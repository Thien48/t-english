import { grammarReviewB1B2, point, type GrammarPoint } from "./model";

// GRAMMAR-002: B2 points, part 1 (units 41–46). Original content; Core Inventory wording per harness/grammar-core-inventory-check.md.
// Reviewed by the project owner on 2026-12-04 (GRAMMAR-002-V3).
const L = (en: string, vi: string, es: string) => ({ en, vi, es });
const reviewed = (spec: Parameters<typeof point>[0]): GrammarPoint => point(spec, grammarReviewB1B2);

export const b2aPoints: GrammarPoint[] = [
  reviewed({
    id: "grammar.b2.mixed-conditionals", unit: 41, cefr: "B2", coreInventory: { level: "B2", wording: "Mixed conditionals" },
    title: L("Mixed conditionals", "Câu điều kiện hỗn hợp", "Condicionales mixtos"),
    rule: L(
      "Mix the time of the if-clause and the result. Past condition, present result: If + past perfect, would + base verb (If I had studied law, I would be a lawyer now). Present condition, past result: If + past simple, would have + past participle (If I were braver, I would have said yes).",
      "Kết hợp **thời gian của mệnh đề if và kết quả**. **Điều kiện quá khứ, kết quả hiện tại**: If + quá khứ hoàn thành, would + nguyên mẫu (If I had studied law, I would be a lawyer now). **Điều kiện hiện tại, kết quả quá khứ**: If + quá khứ đơn, would have + quá khứ phân từ (If I were braver, I would have said yes).",
      "Combina el tiempo de la cláusula if y el resultado. Condición pasada, resultado presente: If + past perfect, would + verbo base (If I had studied law, I would be a lawyer now). Condición presente, resultado pasado: If + pasado simple, would have + participio (If I were braver, I would have said yes)."),
    forms: ["If I had studied law, I would be a lawyer now.", "If she hadn't missed the flight, she would be here.", "If I were braver, I would have said yes."],
    examples: [
      { en: "If we had left earlier, we wouldn't be stuck in traffic now.", vi: "Nếu chúng tôi đã đi sớm hơn, bây giờ đã không bị kẹt xe.", es: "Si hubiéramos salido antes, ahora no estaríamos atrapados en el tráfico." },
      { en: "If he were more careful, he wouldn't have broken it.", vi: "Nếu anh ấy cẩn thận hơn, anh ấy đã không làm vỡ nó.", es: "Si fuera más cuidadoso, no lo habría roto." },
      { en: "If I had taken that job, I would live in Seoul now.", vi: "Nếu tôi đã nhận công việc đó, bây giờ tôi sống ở Seoul.", es: "Si hubiera aceptado ese trabajo, ahora viviría en Seúl." },
    ],
    errors: [
      { wrong: "If I had won the lottery, I would have been rich now.", right: "If I had won the lottery, I would be rich now.", note: L("The result is about now: would + base verb.", "Kết quả ở hiện tại: would + nguyên mẫu.", "El resultado es de ahora: would + verbo base.") },
      { wrong: "If I would be rich, I would have bought it.", right: "If I were rich, I would have bought it.", note: L("Don't use **would** in the if-clause.", "Không dùng would trong mệnh đề if.", "No uses would en la cláusula if.") },
    ],
    drills: [
      { mode: "choice", prompt: "If I had saved more money, I ___ a car now.", options: ["would have", "would have had", "had"], answer: 0, why: L("Result now: would + base verb.", "Kết quả hiện tại: would + nguyên mẫu.", "Resultado ahora: would + verbo base.") },
      { mode: "choice", prompt: "If the company had invested in training last year, its staff ___ more productive today.", options: ["would be", "would have been", "will be", "were"], answer: 0, why: L("Past cause, present result.", "Nguyên nhân quá khứ, kết quả hiện tại.", "Causa pasada, resultado presente."), toeic: true },
      { mode: "choice", prompt: "If Mr. Park ___ on a business trip now, he would have attended yesterday's meeting.", options: ["weren't", "hadn't been", "wouldn't be", "isn't"], answer: 0, why: L("Condition now, result in the past: if + past simple. With be, use **were/weren't** for every subject (he weren't).", "Điều kiện hiện tại, kết quả quá khứ: if + **quá khứ đơn**. Với to be, dùng **were/weren't** cho mọi chủ ngữ (he weren't).", "Condición presente, resultado pasado: if + pasado simple. Con be, **were/weren't** con todos los sujetos."), toeic: true },
      { mode: "gap", prompt: "If she hadn't missed her flight, she ___ (be) here now.", accepted: ["would be"], why: L("Result now: would be.", "Kết quả hiện tại: would be.", "Resultado ahora: would be.") },
      { mode: "gap", prompt: "If I ___ (know) Italian, I would have taken the job in Rome.", accepted: ["knew"], why: L("A present state: past simple.", "Trạng thái hiện tại: quá khứ đơn.", "Estado presente: pasado simple.") },
      { mode: "order", answer: "If I had taken the job, I would be living in Hue now.", why: L("Past perfect, then would be + -ing.", "Quá khứ hoàn thành, rồi would be + -ing.", "Past perfect, luego would be + -ing.") },
      { mode: "error", parts: ["If I had", "won the lottery,", "I would have been rich now."], wrong: 2, fix: "If I had won the lottery, I would be rich now.", why: L("**Now** needs **would be**.", "Hiện tại cần would be.", "Ahora pide would be.") },
      { mode: "transform", prompt: "“I didn't study medicine, so I'm not a doctor now.” → “If I ___ medicine, I would be a doctor now.”", accepted: ["had studied"], why: L("Past condition: **had studied** (had + past participle, for every subject).", "Điều kiện quá khứ: **had studied** (had + quá khứ phân từ, với mọi chủ ngữ).", "Condición pasada: **had studied** (had + participio, con todos los sujetos).") },
      { mode: "transform", prompt: "“He isn't fit, so he didn't win the race.” → “If he were fit, he ___ the race.”", accepted: ["would have won"], why: L("Past result: would have won.", "Kết quả quá khứ: would have won.", "Resultado pasado: would have won.") },
      { mode: "transform", prompt: "“She was ill yesterday, so she isn't at work today.” → “If she hadn't been ill yesterday, she ___ at work today.”", accepted: ["would be"], why: L("Result today: would be.", "Kết quả hôm nay: would be.", "Resultado hoy: would be.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.wish-if-only", unit: 42, cefr: "B2", coreInventory: { level: "B2", wording: "Wish" },
    title: L("Wish and if only", "Wish và if only", "Wish e if only"),
    rule: L(
      "**Wish + past simple** expresses regret about the present (I wish I had more time). **Wish + past perfect** expresses regret about the past (I wish I had studied). **Wish + would** shows you want someone or something to change (I wish it would stop raining). **If only** is a stronger form.",
      "Wish + quá khứ đơn diễn tả **tiếc nuối về hiện tại** (I wish I had more time). Wish + quá khứ hoàn thành diễn tả **tiếc nuối về quá khứ** (I wish I had studied). Wish + would cho thấy bạn **muốn ai đó hoặc điều gì đó thay đổi** (I wish it would stop raining). If only là dạng **mạnh hơn**.",
      "Wish + pasado simple expresa lamento por el presente (I wish I had more time). Wish + past perfect expresa lamento por el pasado (I wish I had studied). Wish + would indica que quieres que algo o alguien cambie (I wish it would stop raining). If only es una forma más fuerte."),
    forms: ["I wish I had more time.", "I wish I had studied harder.", "I wish it would stop raining.", "If only I knew the answer!"],
    examples: [
      { en: "I wish I lived closer to the sea.", vi: "Ước gì tôi sống gần biển hơn.", es: "Ojalá viviera más cerca del mar." },
      { en: "She wishes she hadn't sold her car.", vi: "Cô ấy ước mình đã không bán xe.", es: "Ojalá no hubiera vendido el coche." },
      { en: "I wish you would listen to me.", vi: "Ước gì bạn chịu lắng nghe tôi.", es: "Ojalá me escucharas." },
    ],
    errors: [
      { wrong: "I wish I have a car.", right: "I wish I had a car.", note: L("**Wish** about the present takes the past simple.", "Wish về hiện tại dùng quá khứ đơn.", "Wish sobre el presente lleva pasado simple.") },
      { wrong: "I wish it will stop.", right: "I wish it would stop.", note: L("Use would, not will, after wish.", "Dùng would, không dùng will, sau wish.", "Usa would, no will, tras wish.") },
    ],
    drills: [
      { mode: "choice", prompt: "I'm short. I wish I ___ taller.", options: ["were", "am", "will be"], answer: 0, why: L("Wish about now → past simple. With be, use **were** for every subject (I/he/she wish … were); **was** after I/he/she is informal.", "Ước về hiện tại → **quá khứ đơn**. Với to be, dùng **were** cho mọi chủ ngữ (I/he/she … were); **was** sau I/he/she chỉ là văn nói.", "Deseo sobre el presente → pasado simple. Con be, usa **were** con todos los sujetos; **was** tras I/he/she es informal.") },
      { mode: "choice", prompt: "The manager wishes the project ___ finished last week.", options: ["had been", "was", "would be", "is"], answer: 0, why: L("Last week = a past regret → past perfect. The project was finished by someone, so it is passive: **had been** + past participle. **Had** is the same for every subject.", "Last week = **tiếc về quá khứ** → quá khứ hoàn thành. Dự án được (ai đó) hoàn thành nên dùng bị động: **had been** + quá khứ phân từ. **Had** giống nhau với mọi chủ ngữ.", "Last week = lamento pasado → past perfect. El proyecto fue terminado por alguien: pasiva **had been** + participio, igual con todos los sujetos."), toeic: true },
      { mode: "choice", prompt: "I wish the construction noise ___ soon; I can't concentrate.", options: ["would stop", "stops", "will stop", "stopping"], answer: 0, why: L("Wish + would for annoying things.", "Wish + would cho điều gây phiền.", "Wish + would para lo molesto."), toeic: true },
      { mode: "gap", prompt: "I wish I ___ (have) a bigger flat.", accepted: ["had"], why: L("Wish about now → past simple: **had**. It is the same for every subject (I/she/they wish … had).", "Ước về hiện tại → **quá khứ đơn**: **had**. Giống nhau với mọi chủ ngữ (I/she/they … had).", "Deseo sobre el presente → pasado simple: **had**, igual con todos los sujetos.") },
      { mode: "gap", prompt: "She wishes she ___ (not / say) that.", accepted: ["hadn't said", "had not said"], why: L("She already said it, so this is a regret about the past → past perfect: **hadn't** + past participle (said). **Had** is the same for every subject: I/you/he/she/we/they **hadn't said**. Not **wasn't said**: that is passive (“was not said by someone”).", "Cô ấy đã nói rồi nên đây là **tiếc về quá khứ** → quá khứ hoàn thành: **hadn't** + quá khứ phân từ (said). **Had** giống nhau với mọi chủ ngữ: I/you/he/she/we/they **hadn't said**. Không dùng **wasn't said**: đó là bị động (“không được ai nói ra”).", "Ya lo dijo: lamento pasado → past perfect: **hadn't** + participio (said). **Had** es igual con todos los sujetos. No **wasn't said**: eso es pasiva.") },
      { mode: "order", answer: "I wish I had studied harder at school.", why: L("Wish + past perfect.", "Wish + quá khứ hoàn thành.", "Wish + past perfect.") },
      { mode: "error", parts: ["I wish", "I have", "more free time."], wrong: 1, fix: "I wish I had more free time.", why: L("Present regret: had.", "Tiếc nuối hiện tại: had.", "Lamento presente: had.") },
      { mode: "transform", prompt: "“I'm sorry I don't speak French.” → “I wish I ___ French.”", accepted: ["spoke", "could speak"], why: L("Present regret: past simple.", "Tiếc nuối hiện tại: quá khứ đơn.", "Lamento presente: pasado simple.") },
      { mode: "transform", prompt: "“It's a pity I didn't go to the party.” → “I wish I ___ to the party.”", accepted: ["had gone"], why: L("Didn't go = past → past perfect: **had gone**. **Had** is the same for every subject.", "Didn't go = quá khứ → **quá khứ hoàn thành**: **had gone**. **Had** giống nhau với mọi chủ ngữ.", "Didn't go = pasado → past perfect: **had gone**, igual con todos los sujetos.") },
      { mode: "transform", prompt: "“It annoys me that he always arrives late.” → “I wish he ___ arrive on time.”", accepted: ["would"], why: L("Wish + would.", "Wish + would.", "Wish + would.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.passive-all-forms", unit: 43, cefr: "B2", coreInventory: { level: "B2", wording: "Passives (the Inventory lists all passive forms at C1; the common forms are taught here)" },
    title: L("Passives in every tense and with modals", "Bị động ở mọi thì và với động từ khuyết thiếu", "La pasiva en todos los tiempos y con modales"),
    rule: L(
      "The passive can use any tense: continuous (is being built), perfect (has been done), future (will be announced) and modal (must be signed). Always use the right form of be + past participle. Mention the agent with by only when it matters.",
      "Bị động có thể dùng ở **mọi thì**: tiếp diễn (is being built), hoàn thành (has been done), tương lai (will be announced) và với modal (must be signed). **Luôn dùng đúng dạng** be + quá khứ phân từ. Chỉ nêu tác nhân bằng by khi cần.",
      "La pasiva admite cualquier tiempo: continuo (is being built), perfecto (has been done), futuro (will be announced) y modal (must be signed). Usa siempre la forma correcta de be + participio. Menciona el agente con by solo si importa."),
    forms: ["The road is being repaired.", "The results have been announced.", "The form must be signed.", "The project will be completed by May."],
    examples: [
      { en: "The new station is being built near the river.", vi: "Nhà ga mới đang được xây gần sông.", es: "Se está construyendo la nueva estación junto al río." },
      { en: "All tickets have been sold.", vi: "Tất cả vé đã được bán hết.", es: "Todas las entradas se han vendido." },
      { en: "The report should be sent by Friday.", vi: "Báo cáo nên được gửi trước thứ Sáu.", es: "El informe debería enviarse antes del viernes." },
    ],
    errors: [
      { wrong: "The building is building now.", right: "The building is being built now.", note: L("The passive continuous needs **being** + past participle.", "Bị động tiếp diễn cần being + phân từ.", "La pasiva continua necesita being + participio.") },
      { wrong: "The letter has sent.", right: "The letter has been sent.", note: L("Present perfect passive: has been + participle.", "Bị động hiện tại hoàn thành: has been + phân từ.", "Pasiva de present perfect: has been + participio.") },
    ],
    drills: [
      { mode: "choice", prompt: "The new library ___ at the moment.", options: ["is being built", "is built", "has built"], answer: 0, why: L("In progress now: is being + participle.", "Đang diễn ra: is being + phân từ.", "En curso ahora: is being + participio.") },
      { mode: "choice", prompt: "All invoices must ___ by the end of the month.", options: ["be paid", "pay", "be paying", "been paid"], answer: 0, why: L("Modal passive: must be + participle.", "Bị động với modal: must be + phân từ.", "Pasiva modal: must be + participio."), toeic: true },
      { mode: "choice", prompt: "The survey results have ___ sent to all departments.", options: ["been", "being", "be", "was"], answer: 0, why: L("Present perfect passive: have been.", "Bị động hiện tại hoàn thành: have been.", "Pasiva de present perfect: have been."), toeic: true },
      { mode: "gap", prompt: "The patient ___ (operate) on right now.", accepted: ["is being operated"], why: L("A passive action in progress now: **is being operated** (on).", "Hành động bị động đang diễn ra lúc này: is being operated (on).", "Una acción pasiva en curso ahora: is being operated (on).") },
      { mode: "gap", prompt: "The project ___ (complete) by next June.", accepted: ["will be completed"], why: L("Future passive.", "Bị động tương lai.", "Pasiva futura.") },
      { mode: "order", answer: "The documents have been sent to the client.", why: L("Have been + participle.", "Have been + phân từ.", "Have been + participio.") },
      { mode: "error", parts: ["The bridge", "is building", "at the moment."], wrong: 1, fix: "The bridge is being built at the moment.", why: L("The bridge does not build itself: use the passive continuous **is being built**.", "Cây cầu không tự xây: dùng bị động tiếp diễn is being built.", "El puente no se construye solo: va la pasiva continua, is being built.") },
      { mode: "transform", prompt: "“They are repairing the road.” → “The road ___ repaired.”", accepted: ["is being"], why: L("Continuous passive.", "Bị động tiếp diễn.", "Pasiva continua.") },
      { mode: "transform", prompt: "“Someone has cleaned the office.” → “The office ___ cleaned.”", accepted: ["has been"], why: L("Perfect passive.", "Bị động hoàn thành.", "Pasiva perfecta.") },
      { mode: "transform", prompt: "“You must sign the form.” → “The form ___ signed.”", accepted: ["must be"], why: L("Modal passive.", "Bị động với modal.", "Pasiva modal.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.relative-clauses", unit: 44, cefr: "B2", coreInventory: { level: "B2", wording: "Relative clauses" },
    title: L("Defining and non-defining relative clauses", "Mệnh đề quan hệ xác định và không xác định", "Oraciones de relativo especificativas y explicativas"),
    rule: L(
      "Defining clauses identify the noun and have no commas: who/that for people, which/that for things, whose for possession, where for places. The pronoun can be left out when it is the object. Non-defining clauses add extra information between commas and use who or which, never that.",
      "**Mệnh đề xác định** giúp xác định danh từ và **không có dấu phẩy**: who/that cho người, which/that cho vật, whose chỉ sở hữu, where chỉ nơi chốn. Có thể bỏ đại từ khi nó là tân ngữ. **Mệnh đề không xác định** bổ sung thông tin **giữa hai dấu phẩy** và dùng who hoặc which, **không dùng that**.",
      "Las especificativas identifican el sustantivo y no llevan comas: who/that para personas, which/that para cosas, whose para posesión, where para lugares. El pronombre puede omitirse si es complemento. Las explicativas añaden información entre comas y usan who o which, nunca that."),
    forms: ["The woman who lives next door is a nurse.", "The book (that) I bought was expensive.", "My brother, who lives in Hue, is a doctor.", "The man whose car was stolen called the police."],
    examples: [
      { en: "The hotel where we stayed was clean.", vi: "Khách sạn nơi chúng tôi ở rất sạch.", es: "El hotel donde nos alojamos estaba limpio." },
      { en: "Anna, who works in finance, is moving to Hanoi.", vi: "Anna, người làm trong ngành tài chính, sắp chuyển đến Hà Nội.", es: "Anna, que trabaja en finanzas, se muda a Hanói." },
      { en: "This is the phone I told you about.", vi: "Đây là chiếc điện thoại tôi đã kể với bạn.", es: "Este es el teléfono del que te hablé." },
    ],
    errors: [
      { wrong: "The man which lives there is kind.", right: "The man who lives there is kind.", note: L("Use who (or that) for people.", "Dùng who (hoặc that) cho người.", "Usa who (o that) para personas.") },
      { wrong: "My sister, that lives in Hue, is a nurse.", right: "My sister, who lives in Hue, is a nurse.", note: L("Don't use **that** in a non-defining clause.", "Không dùng that trong mệnh đề không xác định.", "No uses that en una explicativa.") },
    ],
    drills: [
      { mode: "choice", prompt: "The woman ___ lives next door is a nurse.", options: ["who", "which", "whose"], answer: 0, why: L("People: who.", "Người: who.", "Personas: who.") },
      { mode: "choice", prompt: "The applicant ___ résumé impressed us most has been invited for an interview.", options: ["whose", "who", "which", "whom"], answer: 0, why: L("Possession: whose.", "Sở hữu: whose.", "Posesión: whose."), toeic: true },
      { mode: "choice", prompt: "Our main office, ___ is located in Da Nang, will be renovated next year.", options: ["which", "that", "who", "where it"], answer: 0, why: L("Non-defining, a thing: which.", "Không xác định, vật: which.", "Explicativa, cosa: which."), toeic: true },
      { mode: "gap", prompt: "This is the restaurant ___ we had dinner last night.", accepted: ["where", "in which"], why: L("A place: where.", "Nơi chốn: where.", "Un lugar: where.") },
      { mode: "gap", prompt: "The phone ___ I bought last week is already broken.", accepted: ["that", "which"], why: L("A thing: that or which.", "Vật: that hoặc which.", "Una cosa: that o which.") },
      { mode: "order", answer: "The man whose car was stolen called the police.", why: L("Whose + noun.", "Whose + danh từ.", "Whose + sustantivo.") },
      { mode: "error", parts: ["My sister,", "that lives in Hue,", "is a nurse."], wrong: 1, fix: "My sister, who lives in Hue, is a nurse.", why: L("Don't use **that** after a comma.", "Không dùng that sau dấu phẩy.", "No that tras coma.") },
      { mode: "transform", prompt: "“I met a man. He works for NASA.” → “I met a man ___ works for NASA.”", accepted: ["who", "that"], why: L("Join with who or that.", "Nối bằng who hoặc that.", "Une con who o that.") },
      { mode: "transform", prompt: "“That is the girl. Her bag was lost.” → “That is the girl ___ bag was lost.”", accepted: ["whose"], why: L("Possession: whose.", "Sở hữu: whose.", "Posesión: whose.") },
      { mode: "transform", prompt: "“Hanoi is my home town. It is very busy.” → “Hanoi, ___ is very busy, is my home town.”", accepted: ["which"], why: L("Extra information: which.", "Thông tin thêm: which.", "Información extra: which.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.future-perfect", unit: 45, cefr: "B2", coreInventory: { level: "B2", wording: "Future perfect; Future perfect continuous" },
    title: L("Future perfect and future perfect continuous", "Tương lai hoàn thành và tương lai hoàn thành tiếp diễn", "Futuro perfecto y futuro perfecto continuo"),
    rule: L(
      "Use will have + past participle for an action that will be finished before a future time (by June, by the time you arrive). Use will have been + -ing to stress how long an activity will have lasted by a future time.",
      "Dùng will have + quá khứ phân từ cho hành động sẽ **hoàn tất trước một thời điểm trong tương lai** (by June, by the time you arrive). Dùng will have been + -ing để nhấn mạnh hoạt động sẽ **kéo dài bao lâu** tính đến một thời điểm tương lai.",
      "Usa will have + participio para una acción que habrá terminado antes de un momento futuro (by June, by the time you arrive). Usa will have been + -ing para destacar cuánto habrá durado una actividad hasta un momento futuro."),
    forms: ["By June I will have finished the course.", "She won't have arrived by noon.", "Will you have left by then?", "In May we will have been living here for ten years."],
    examples: [
      { en: "By next year, they will have built the new road.", vi: "Đến năm sau, họ sẽ xây xong con đường mới.", es: "Para el año que viene habrán construido la nueva carretera." },
      { en: "I will have been working here for ten years in March.", vi: "Đến tháng Ba tôi sẽ làm ở đây được mười năm.", es: "En marzo llevaré diez años trabajando aquí." },
      { en: "Will you have finished by five?", vi: "Đến năm giờ bạn sẽ xong chứ?", es: "¿Habrás terminado a las cinco?" },
    ],
    errors: [
      { wrong: "By next year I will finish my degree.", right: "By next year I will have finished my degree.", note: L("By + future time: will have + participle.", "By + thời điểm tương lai: will have + phân từ.", "By + momento futuro: will have + participio.") },
      { wrong: "By 2030 I will have been know him for ten years.", right: "By 2030 I will have known him for ten years.", note: L("**Know** is a state verb, so use **will have known**.", "Know là động từ trạng thái: will have known.", "Know es un verbo de estado: will have known.") },
    ],
    drills: [
      { mode: "choice", prompt: "By this time next year, I ___ my degree.", options: ["will have finished", "will finish", "finish"], answer: 0, why: L("Finished before a future time.", "Hoàn tất trước thời điểm tương lai.", "Terminado antes de un momento futuro.") },
      { mode: "choice", prompt: "By the time the board meets, the team ___ the report.", options: ["will have completed", "completes", "has been completing", "will completing"], answer: 0, why: L("By the time: future perfect.", "By the time: tương lai hoàn thành.", "By the time: futuro perfecto."), toeic: true },
      { mode: "choice", prompt: "Next month, Ms. Tran ___ for this company for twenty years.", options: ["will have been working", "works", "has worked", "will work"], answer: 0, why: L("Duration up to a future time.", "Thời gian kéo dài đến một mốc tương lai.", "Duración hasta un momento futuro."), toeic: true },
      { mode: "gap", prompt: "I'll call you at six. I ___ (finish) work by then.", accepted: ["will have finished", "'ll have finished"], why: L("Finished before a future time (six): **will have finished**.", "Xong trước một mốc tương lai (sáu giờ): tương lai hoàn thành will have finished.", "Terminado antes de un momento futuro (las seis): futuro perfecto, will have finished.") },
      { mode: "gap", prompt: "In June we ___ (live) here for five years.", accepted: ["will have been living", "will have lived"], why: L("Duration: will have been living.", "Thời gian: will have been living.", "Duración: will have been living.") },
      { mode: "order", answer: "They will have left before we arrive.", why: L("They leave before we arrive: **will have left**.", "Họ rời đi trước khi chúng ta đến: tương lai hoàn thành will have left.", "Se van antes de que lleguemos: futuro perfecto, will have left.") },
      { mode: "error", parts: ["By next Friday", "I will finish", "the project."], wrong: 1, fix: "By next Friday I will have finished the project.", why: L("**By** + a future time needs the future perfect: **will have finished**.", "By + mốc tương lai cần tương lai hoàn thành: will have finished.", "By + un momento futuro pide el futuro perfecto: will have finished.") },
      { mode: "transform", prompt: "“I'll finish the report at five. You'll call at six.” → “By six o'clock, I ___ the report.”", accepted: ["will have finished"], why: L("Finished before six.", "Xong trước sáu giờ.", "Terminado antes de las seis.") },
      { mode: "transform", prompt: "“She started teaching in 2010. In 2030 it will be twenty years.” → “By 2030 she ___ for twenty years.”", accepted: ["will have been teaching", "will have taught"], why: L("Duration up to 2030.", "Thời gian kéo dài đến 2030.", "Duración hasta 2030.") },
      { mode: "transform", prompt: "“The meeting will end at noon. After that you can call me.” → “By noon the meeting ___ ended.”", accepted: ["will have"], why: L("It ends before noon: **will have ended**.", "Cuộc họp kết thúc trước mốc trưa: tương lai hoàn thành will have ended.", "Termina antes del mediodía: futuro perfecto, will have ended.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.narrative-tenses", unit: 46, cefr: "B2", coreInventory: { level: "B2", wording: "Narrative tenses; Past perfect continuous" },
    title: L("Narrative tenses", "Các thì dùng để kể chuyện", "Tiempos narrativos"),
    rule: L(
      "In a story use the past simple for the main events, the past continuous for the background or an action in progress, the past perfect for events before the story time, and the past perfect continuous for a longer earlier activity. Linkers such as when, while, as, after and by the time show the order.",
      "Khi kể chuyện dùng quá khứ đơn cho các **sự kiện chính**, quá khứ tiếp diễn cho **bối cảnh hoặc hành động đang diễn ra**, quá khứ hoàn thành cho **việc xảy ra trước**, và quá khứ hoàn thành tiếp diễn cho **hoạt động kéo dài trước đó**. Các từ nối như when, while, as, after, by the time cho biết thứ tự.",
      "En un relato usa el pasado simple para los hechos principales, el pasado continuo para el fondo o una acción en curso, el past perfect para lo anterior y el past perfect continuous para una actividad anterior más larga. Conectores como when, while, as, after y by the time muestran el orden."),
    forms: ["It was raining when I left.", "When I arrived, they had already gone.", "She was tired because she had been working all night."],
    examples: [
      { en: "While I was cooking, the phone rang.", vi: "Trong lúc tôi đang nấu ăn thì điện thoại reo.", es: "Mientras cocinaba, sonó el teléfono." },
      { en: "He had never flown before that trip.", vi: "Trước chuyến đi đó, anh ấy chưa từng đi máy bay.", es: "Nunca había volado antes de ese viaje." },
      { en: "They had been waiting for an hour when the bus came.", vi: "Họ đã đợi một tiếng thì xe buýt đến.", es: "Llevaban una hora esperando cuando llegó el autobús." },
    ],
    errors: [
      { wrong: "When I came home, my brother already cooked.", right: "When I came home, my brother had already cooked.", note: L("The cooking happened first: past perfect.", "Việc nấu ăn xảy ra trước: quá khứ hoàn thành.", "Cocinar ocurrió antes: past perfect.") },
      { wrong: "I walked home when the rain started.", right: "I was walking home when the rain started.", note: L("An action in progress: past continuous.", "Hành động đang diễn ra: quá khứ tiếp diễn.", "Acción en curso: pasado continuo.") },
    ],
    drills: [
      { mode: "choice", prompt: "I ___ along the river when I saw a strange bird.", options: ["was walking", "walked", "had walked"], answer: 0, why: L("An action in progress: past continuous.", "Hành động đang diễn ra: quá khứ tiếp diễn.", "Acción en curso: pasado continuo.") },
      { mode: "choice", prompt: "When the inspector arrived, the staff ___ for hours.", options: ["had been preparing", "prepared", "have prepared", "were prepare"], answer: 0, why: L("A longer earlier activity.", "Hoạt động kéo dài trước đó.", "Actividad anterior más larga."), toeic: true },
      { mode: "choice", prompt: "The manager ___ the room when the phone rang.", options: ["was leaving", "had left", "left", "has left"], answer: 0, why: L("In progress when the phone rang.", "Đang diễn ra khi điện thoại reo.", "En curso cuando sonó el teléfono."), toeic: true },
      { mode: "gap", prompt: "She was exhausted because she ___ (work) all night.", accepted: ["had been working"], why: L("Earlier longer activity.", "Hoạt động kéo dài trước đó.", "Actividad anterior larga.") },
      { mode: "gap", prompt: "While we ___ (have) dinner, the lights went out.", accepted: ["were having"], why: L("Background action: were having.", "Hành động nền: were having.", "Acción de fondo: were having.") },
      { mode: "order", answer: "He had been waiting for an hour when the bus finally arrived.", why: L("Had been waiting, then arrived.", "Had been waiting, rồi arrived.", "Had been waiting, luego arrived.") },
      { mode: "error", parts: ["When I got home,", "my brother", "already cooked dinner."], wrong: 2, fix: "When I got home, my brother had already cooked dinner.", why: L("Earlier event: had cooked.", "Việc xảy ra trước: had cooked.", "Hecho anterior: had cooked.") },
      { mode: "transform", prompt: "“I was reading. Then the phone rang.” → “I ___ when the phone rang.”", accepted: ["was reading"], why: L("In progress: was reading.", "Đang diễn ra: was reading.", "En curso: was reading.") },
      { mode: "transform", prompt: "“They waited for two hours. Then the train came.” → “They ___ for two hours when the train came.”", accepted: ["had been waiting"], why: L("Earlier duration.", "Thời gian kéo dài trước đó.", "Duración anterior.") },
      { mode: "transform", prompt: "“He packed first and then he left.” → “He left after he ___ his bag.”", accepted: ["had packed"], why: L("Earlier action: had packed.", "Việc trước: had packed.", "Acción anterior: had packed.") },
    ],
  }),
];
