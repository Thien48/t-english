import { grammarReviewB1B2, point, type GrammarPoint } from "./model";

// GRAMMAR-002: B1 points, part 2 (units 35–40). Original content; Core Inventory wording per harness/grammar-core-inventory-check.md.
// Reviewed by the project owner on 2026-12-04 (GRAMMAR-002-V3).
const L = (en: string, vi: string, es: string) => ({ en, vi, es });
const reviewed = (spec: Parameters<typeof point>[0]): GrammarPoint => point(spec, grammarReviewB1B2);

export const b1bPoints: GrammarPoint[] = [
  reviewed({
    id: "grammar.b1.simple-passive", unit: 35, cefr: "B1", coreInventory: { level: "B1", wording: "Simple passive" },
    title: L("The simple passive", "Câu bị động đơn", "La pasiva simple"),
    rule: L(
      "Use be + past participle when the person who does the action is unknown or unimportant, or when the thing that receives the action is the focus. Present: is/are + participle. Past: was/were + participle. Add by + agent only when it is useful.",
      "Dùng be + quá khứ phân từ khi **người thực hiện hành động không rõ hoặc không quan trọng**, hoặc khi **đối tượng chịu tác động là trọng tâm**. Hiện tại: is/are + phân từ. Quá khứ: was/were + phân từ. **Chỉ thêm by + tác nhân khi cần thiết**.",
      "Usa be + participio cuando no se sabe quién hace la acción o no importa, o cuando lo que recibe la acción es el foco. Presente: is/are + participio. Pasado: was/were + participio. Añade by + agente solo si es útil."),
    forms: ["The lock was broken.", "English is spoken here.", "These cars are made in Japan.", "The report was written by Anna."],
    examples: [
      { en: "The bridge was built in 1990.", vi: "Cây cầu được xây vào năm 1990.", es: "El puente se construyó en 1990." },
      { en: "Rice is grown in the south.", vi: "Lúa được trồng ở miền Nam.", es: "El arroz se cultiva en el sur." },
      { en: "My phone was stolen on the bus.", vi: "Điện thoại của tôi bị lấy cắp trên xe buýt.", es: "Me robaron el móvil en el autobús." },
    ],
    errors: [
      { wrong: "The window broke by the storm.", right: "The window was broken by the storm.", note: L("Passive needs be + past participle.", "Bị động cần be + quá khứ phân từ.", "La pasiva necesita be + participio.") },
      { wrong: "The cars are make in Germany.", right: "The cars are made in Germany.", note: L("After be, use the past participle.", "Sau be dùng quá khứ phân từ.", "Después de be, participio.") },
    ],
    drills: [
      { mode: "choice", prompt: "English ___ in many countries.", options: ["is spoken", "speaks", "is speaking"], answer: 0, why: L("The language receives the action.", "Ngôn ngữ là đối tượng chịu tác động.", "El idioma recibe la acción.") },
      { mode: "choice", prompt: "All packages ___ to customers within two days.", options: ["are delivered", "deliver", "delivering", "has delivered"], answer: 0, why: L("Packages are delivered (passive).", "Packages are delivered (bị động).", "Packages are delivered (pasiva)."), toeic: true },
      { mode: "choice", prompt: "The new policy ___ by the board last month.", options: ["was approved", "approved", "has approve", "is approving"], answer: 0, why: L("Past passive: was + participle.", "Bị động quá khứ: was + phân từ.", "Pasiva pasada: was + participio."), toeic: true },
      { mode: "gap", prompt: "These shoes ___ (make) in Vietnam.", accepted: ["are made"], why: L("Present passive: are made.", "Bị động hiện tại: are made.", "Pasiva presente: are made.") },
      { mode: "gap", prompt: "The thief ___ (arrest) yesterday.", accepted: ["was arrested"], why: L("Past passive: was arrested.", "Bị động quá khứ: was arrested.", "Pasiva pasada: was arrested.") },
      { mode: "order", answer: "The report was written by our manager.", why: L("Was written by + agent.", "Was written by + tác nhân.", "Was written by + agente.") },
      { mode: "error", parts: ["The window broke", "by the storm", "last night."], wrong: 0, fix: "The window was broken by the storm last night.", why: L("Passive: was broken.", "Bị động: was broken.", "Pasiva: was broken.") },
      { mode: "transform", prompt: "“Someone stole my bike last night.” → “My bike ___ last night.”", accepted: ["was stolen"], why: L("Past passive.", "Bị động quá khứ.", "Pasiva pasada.") },
      { mode: "transform", prompt: "“They make these cars in Germany.” → “These cars ___ in Germany.”", accepted: ["are made"], why: L("Present passive.", "Bị động hiện tại.", "Pasiva presente.") },
      { mode: "transform", prompt: "“A famous architect designed the bridge.” → “The bridge ___ by a famous architect.”", accepted: ["was designed"], why: L("Past passive with by.", "Bị động quá khứ với by.", "Pasiva pasada con by.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.reported-speech", unit: 36, cefr: "B1", coreInventory: { level: "B1", wording: "Reported speech (range of tenses)" },
    title: L("Reported speech: statements and questions", "Câu tường thuật: câu kể và câu hỏi", "Estilo indirecto: afirmaciones y preguntas"),
    rule: L(
      "In reported speech the verb usually moves one tense back (am → was, work → worked, will → would, have worked → had worked). Pronouns and time words change too (now → then, tomorrow → the next day). Reported questions use if/whether or a question word (who, what, where…) in statement order: She asked if I liked it.",
      "Trong câu tường thuật, động từ thường **lùi một thì** (am → was, work → worked, will → would, have worked → had worked). **Đại từ và từ chỉ thời gian cũng đổi** (now → then, tomorrow → the next day). Câu hỏi tường thuật dùng if/whether hoặc từ để hỏi với **trật tự câu kể**: She asked if I liked it.",
      "En el estilo indirecto el verbo suele retroceder un tiempo (am → was, work → worked, will → would, have worked → had worked). Cambian también los pronombres y las palabras de tiempo (now → then, tomorrow → the next day). Las preguntas indirectas usan if/whether o una palabra interrogativa con orden de afirmación: She asked if I liked it."),
    forms: ["“I like tea.” → She said she liked tea.", "“I will call.” → He said he would call.", "“Are you ready?” → She asked if I was ready.", "“Where do you live?” → He asked where I lived."],
    examples: [
      { en: "He said he was tired.", vi: "Anh ấy nói anh ấy mệt.", es: "Dijo que estaba cansado." },
      { en: "She asked me where I worked.", vi: "Cô ấy hỏi tôi làm việc ở đâu.", es: "Me preguntó dónde trabajaba." },
      { en: "They said they would arrive at six.", vi: "Họ nói họ sẽ đến lúc sáu giờ.", es: "Dijeron que llegarían a las seis." },
    ],
    errors: [
      { wrong: "She asked me where do I live.", right: "She asked me where I lived.", note: L("Reported questions use statement word order.", "Câu hỏi tường thuật dùng trật tự câu kể.", "La pregunta indirecta usa orden de afirmación.") },
      { wrong: "He said me he was tired.", right: "He told me he was tired.", note: L("Say + (that); tell + person.", "Say + (that); tell + người nghe.", "Say + (that); tell + persona.") },
    ],
    drills: [
      { mode: "choice", prompt: "“I am tired,” he said. → He said he ___ tired.", options: ["was", "were", "had"], answer: 0, why: L("**Am** moves back to **was**.", "Am lùi thành was.", "Am retrocede a was.") },
      { mode: "choice", prompt: "The assistant said that the report ___ ready by noon.", options: ["would be", "will been", "is being", "has be"], answer: 0, why: L("**Will** moves back to **would**.", "Will lùi thành would.", "Will retrocede a would."), toeic: true },
      { mode: "choice", prompt: "She asked me ___ I had finished the invoice.", options: ["if", "that", "what", "do"], answer: 0, why: L("A yes/no question: if or whether.", "Câu hỏi Yes/No: if hoặc whether.", "Pregunta sí/no: if o whether."), toeic: true },
      { mode: "gap", prompt: "“Where do you live?” → He asked me where I ___ (live).", accepted: ["lived"], why: L("Present simple moves to past simple.", "Hiện tại đơn lùi thành quá khứ đơn.", "Presente simple pasa a pasado simple.") },
      { mode: "gap", prompt: "“I will help you.” → She said she ___ help me.", accepted: ["would"], why: L("**Will** moves back to **would**.", "Will lùi thành would.", "Will retrocede a would.") },
      { mode: "order", answer: "She asked me if I liked the film.", why: L("Statement order after if.", "Trật tự câu kể sau if.", "Orden de afirmación tras if.") },
      { mode: "error", parts: ["When we met,", "she asked me", "where did I go on holiday."], wrong: 2, fix: "When we met, she asked me where I went on holiday.", why: L("Reported questions use statement order, not question order.", "Không dùng trật tự câu hỏi khi tường thuật.", "Sin orden de pregunta en estilo indirecto.") },
      { mode: "transform", prompt: "“I am working late,” she said. → She said she ___ working late.", accepted: ["was"], why: L("Am → was.", "Am → was.", "Am → was.") },
      { mode: "transform", prompt: "“Do you speak French?” he asked me. → He asked me ___ I spoke French.", accepted: ["if", "whether"], why: L("Yes/no question: if or whether.", "Câu hỏi Yes/No: if hoặc whether.", "Pregunta sí/no: if o whether.") },
      { mode: "transform", prompt: "“I'll send the file tomorrow,” said Tom. → Tom said he ___ send the file the next day.", accepted: ["would"], why: L("Will → would; tomorrow → the next day.", "Will → would; tomorrow → the next day.", "Will → would; tomorrow → the next day.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.modals-deduction", unit: 37, cefr: "B1", coreInventory: { level: "B1", wording: "Modals - must/can't deduction; Modals - might, may, will, probably" },
    title: L("Deduction: must, can't, might", "Suy đoán: must, can't, might", "Deducción: must, can't, might"),
    rule: L(
      "Use must when you are sure something is true, can't when you are sure it is not true, and might, may or could when it is possible. Base the guess on evidence. Use the base verb after the modal.",
      "Dùng must khi **chắc chắn điều gì đó đúng**, can't khi **chắc chắn điều đó không đúng**, và might, may hoặc could **khi có khả năng**. **Suy đoán dựa trên bằng chứng**. Sau modal dùng động từ nguyên mẫu.",
      "Usa must cuando estás seguro de que algo es verdad, can't cuando estás seguro de que no lo es, y might, may o could cuando es posible. La suposición se basa en pruebas. Después del modal va el verbo base."),
    forms: ["He must be tired.", "She can't be at home.", "It might rain.", "They could be lost."],
    examples: [
      { en: "You have been working all day. You must be hungry.", vi: "Bạn làm việc cả ngày. Chắc hẳn bạn đói rồi.", es: "Has trabajado todo el día. Debes de tener hambre." },
      { en: "That can't be his car. His is red.", vi: "Đó không thể là xe của anh ấy. Xe anh ấy màu đỏ.", es: "Ese no puede ser su coche. El suyo es rojo." },
      { en: "She might be in the library.", vi: "Có thể cô ấy đang ở thư viện.", es: "Puede que esté en la biblioteca." },
    ],
    errors: [
      { wrong: "He must to be rich.", right: "He must be rich.", note: L("Don't use **to** after a modal verb.", "Không có to sau modal.", "Sin to después de un modal.") },
      { wrong: "She mustn't be at home. Her car isn't there.", right: "She can't be at home. Her car isn't there.", note: L("For a negative deduction use can't, not mustn't.", "Suy đoán phủ định dùng can't, không dùng mustn't.", "Para la deducción negativa usa can't, no mustn't.") },
    ],
    drills: [
      { mode: "choice", prompt: "He has worked for fourteen hours. He ___ be exhausted.", options: ["must", "can't", "mustn't"], answer: 0, why: L("Strong evidence it is true: must.", "Bằng chứng mạnh là đúng: must.", "Pruebas fuertes de que es verdad: must.") },
      { mode: "choice", prompt: "The lights are off, so the office ___ be closed.", options: ["must", "can't", "would", "mustn't"], answer: 0, why: L("Sure from the evidence: must.", "Chắc chắn từ bằng chứng: must.", "Seguro por las pruebas: must."), toeic: true },
      { mode: "choice", prompt: "Ms. Lee ___ be the new director; she has only worked here for a month.", options: ["can't", "must", "has to", "mustn't"], answer: 0, why: L("Sure it is not true: can't.", "Chắc chắn không đúng: can't.", "Seguro de que no es verdad: can't."), toeic: true },
      { mode: "gap", prompt: "They ___ be at home. Their car isn't there.", accepted: ["can't", "cannot"], why: L("Sure they are not: can't.", "Chắc chắn họ không có ở nhà: can't.", "Seguro de que no están: can't.") },
      { mode: "gap", prompt: "I'm not sure, but he ___ be in his office.", accepted: ["might", "may", "could"], why: L("A possibility: might, may or could.", "Khả năng: might, may hoặc could.", "Posibilidad: might, may o could.") },
      { mode: "order", answer: "She can't be at home because the lights are off.", why: L("Can't + base verb.", "Can't + động từ nguyên mẫu.", "Can't + verbo base.") },
      { mode: "error", parts: ["He has a new car", "and a big house,", "so he mustn't be poor."], wrong: 2, fix: "He has a new car and a big house, so he can't be poor.", why: L("Negative deduction: can't.", "Suy đoán phủ định: can't.", "Deducción negativa: can't.") },
      { mode: "transform", prompt: "“I'm sure that is Tom's voice.” → “That ___ be Tom's voice.”", accepted: ["must"], why: L("Sure it is true: must.", "Chắc chắn đúng: must.", "Seguro de que es verdad: must.") },
      { mode: "transform", prompt: "“It is impossible that she is angry. She is smiling.” → “She ___ be angry. She is smiling.”", accepted: ["can't", "cannot"], why: L("Sure it is not true: can't.", "Chắc chắn không đúng: can't.", "Seguro de que no es verdad: can't.") },
      { mode: "transform", prompt: "“Perhaps they are stuck in traffic.” → “They ___ be stuck in traffic.”", accepted: ["might", "may", "could"], why: L("Possible: might, may or could.", "Có khả năng: might, may hoặc could.", "Posible: might, may o could.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.modals-past", unit: 38, cefr: "B1", coreInventory: { level: "B1", wording: "Modals - should have/might have/etc" },
    title: L("Should have, might have, could have", "Tiếc nuối và khả năng trong quá khứ: should have, might have, could have", "Lamentos y posibilidades en el pasado: should have, might have, could have"),
    rule: L(
      "Use should have + past participle to criticise or regret something in the past (You should have called me). Use might have or could have + past participle for a past possibility (He might have missed the bus). The negative shouldn't have means the action was a mistake.",
      "Dùng should have + quá khứ phân từ để **chê trách hoặc tiếc nuối** việc trong quá khứ (You should have called me). Dùng might have hoặc could have + quá khứ phân từ cho **khả năng trong quá khứ** (He might have missed the bus). Phủ định shouldn't have nghĩa là **việc làm đó là sai lầm**.",
      "Usa should have + participio para criticar o lamentar algo pasado (You should have called me). Usa might have o could have + participio para una posibilidad pasada (He might have missed the bus). La forma negativa shouldn't have indica que la acción fue un error."),
    forms: ["You should have called me.", "I shouldn't have eaten so much.", "He might have missed the bus.", "We could have won."],
    examples: [
      { en: "You should have told me earlier.", vi: "Lẽ ra bạn nên nói với tôi sớm hơn.", es: "Deberías habérmelo dicho antes." },
      { en: "I shouldn't have shouted.", vi: "Lẽ ra tôi không nên quát.", es: "No debería haber gritado." },
      { en: "She might have forgotten the meeting.", vi: "Có thể cô ấy đã quên cuộc họp.", es: "Quizá se olvidó de la reunión." },
    ],
    errors: [
      { wrong: "You should called me.", right: "You should have called me.", note: L("Should + have + past participle.", "Should + have + quá khứ phân từ.", "Should + have + participio.") },
      { wrong: "I should have went to the doctor.", right: "I should have gone to the doctor.", note: L("Use the participle gone, not went.", "Dùng phân từ gone, không dùng went.", "Usa el participio gone, no went.") },
    ],
    drills: [
      { mode: "choice", prompt: "It's your fault. You ___ the instructions.", options: ["should have read", "should read", "should had read"], answer: 0, why: L("Criticism about the past: should have + participle.", "Chê trách quá khứ: should have + phân từ.", "Crítica del pasado: should have + participio.") },
      { mode: "choice", prompt: "The shipment is late. The supplier ___ us earlier.", options: ["should have informed", "should inform", "should informed", "must informed"], answer: 0, why: L("Should have + informed.", "Should have + informed.", "Should have + informed."), toeic: true },
      { mode: "choice", prompt: "He isn't here. He ___ the wrong train.", options: ["might have taken", "might took", "might has taken", "may taking"], answer: 0, why: L("Past possibility: might have + participle.", "Khả năng quá khứ: might have + phân từ.", "Posibilidad pasada: might have + participio."), toeic: true },
      { mode: "gap", prompt: "I'm sorry. I shouldn't have ___ (speak) so loudly.", accepted: ["spoken"], why: L("Participle of speak: spoken.", "Phân từ của speak: spoken.", "Participio de speak: spoken.") },
      { mode: "gap", prompt: "We could have ___ (win) the game, but we made too many mistakes.", accepted: ["won"], why: L("Participle of win: won.", "Phân từ của win: won.", "Participio de win: won.") },
      { mode: "order", answer: "You should have told me the truth.", why: L("Should have + participle.", "Should have + phân từ.", "Should have + participio.") },
      { mode: "error", parts: ["You should have went", "to the doctor", "when it started."], wrong: 0, fix: "You should have gone to the doctor when it started.", why: L("The participle is **gone**.", "Phân từ gone.", "Participio gone.") },
      { mode: "transform", prompt: "“It was a mistake not to book a hotel.” → “We ___ have booked a hotel.”", accepted: ["should"], why: L("A regret about the past: should have.", "Tiếc nuối quá khứ: should have.", "Lamento pasado: should have.") },
      { mode: "transform", prompt: "“Perhaps she lost her phone.” → “She ___ have lost her phone.”", accepted: ["might", "may", "could"], why: L("Past possibility.", "Khả năng quá khứ.", "Posibilidad pasada.") },
      { mode: "transform", prompt: "“I ate too much and now I feel ill. That was a mistake.” → “I shouldn't have ___ so much.”", accepted: ["eaten"], why: L("Participle of eat: eaten.", "Phân từ của eat: eaten.", "Participio de eat: eaten.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.obligation-modals", unit: 39, cefr: "B1", coreInventory: { level: "B1", wording: "Modals: must/have to; ought to; need to" },
    title: L("Must, have to, ought to, need to", "Bắt buộc và lời khuyên: must, have to, ought to, need to", "Obligación y consejo: must, have to, ought to, need to"),
    rule: L(
      "**Must** expresses strong obligation, often from the speaker or a sign. **Have to** is an obligation from rules or circumstances. **Mustn't** means it is forbidden, but **don't have to** means it is not necessary. **Ought to** gives advice, like **should**. **Need to** shows something is necessary.",
      "Must diễn tả **bắt buộc mạnh**, thường từ người nói hoặc biển báo. Have to là bắt buộc **do quy định hoặc hoàn cảnh**. Mustn't nghĩa là **bị cấm**, còn don't have to nghĩa là **không cần thiết**. Ought to đưa **lời khuyên**, giống should. Need to cho thấy điều gì đó là cần thiết.",
      "Must expresa obligación fuerte, a menudo del hablante o de una señal. Have to es una obligación por normas o circunstancias. Mustn't significa que está prohibido, pero don't have to significa que no es necesario. Ought to da un consejo, como should. Need to indica que algo es necesario."),
    forms: ["You must wear a seat belt.", "I have to work tomorrow.", "You don't have to come.", "You mustn't smoke here.", "You ought to see a doctor."],
    examples: [
      { en: "Visitors must sign in at the desk.", vi: "Khách phải đăng ký ở quầy lễ tân.", es: "Los visitantes deben registrarse en recepción." },
      { en: "You don't have to pay; it's free.", vi: "Bạn không cần trả tiền; miễn phí.", es: "No tienes que pagar; es gratis." },
      { en: "You ought to rest more.", vi: "Bạn nên nghỉ ngơi nhiều hơn.", es: "Deberías descansar más." },
    ],
    errors: [
      { wrong: "You don't must park here.", right: "You mustn't park here.", note: L("**Must** has no **don't** form: use **mustn't** for something that is forbidden.", "Must không có dạng don't: dùng mustn't cho điều bị cấm.", "Must no admite don't: usa mustn't para lo prohibido.") },
      { wrong: "I must to go now.", right: "I must go now.", note: L("Don't use **to** after **must**.", "Không có to sau must.", "Sin to después de must.") },
    ],
    drills: [
      { mode: "choice", prompt: "You ___ park here. It's forbidden.", options: ["mustn't", "don't have to", "needn't to"], answer: 0, why: L("Forbidden: mustn't.", "Bị cấm: mustn't.", "Prohibido: mustn't.") },
      { mode: "choice", prompt: "Employees ___ wear a badge in the building; it is company policy.", options: ["have to", "are having", "has to", "must to"], answer: 0, why: L("A rule: have to.", "Quy định: have to.", "Una norma: have to."), toeic: true },
      { mode: "choice", prompt: "You ___ bring your laptop to the meeting. We have spare computers.", options: ["don't have to", "mustn't", "ought", "aren't"], answer: 0, why: L("Not necessary: don't have to.", "Không cần thiết: don't have to.", "No es necesario: don't have to."), toeic: true },
      { mode: "gap", prompt: "I'm tired. I ___ to go to bed early.", accepted: ["ought", "need", "have"], why: L("Advice or need: ought to, need to, have to.", "Lời khuyên hoặc cần thiết: ought to, need to, have to.", "Consejo o necesidad: ought to, need to, have to.") },
      { mode: "gap", prompt: "Visitors ___ not use flash photography. (it is forbidden)", accepted: ["must", "may", "can"], why: L("A prohibition: must not.", "Điều cấm: must not.", "Una prohibición: must not.") },
      { mode: "order", answer: "You don't have to pay to enter the museum.", why: L("Don't have to = not necessary.", "Don't have to = không cần thiết.", "Don't have to = no es necesario.") },
      { mode: "error", parts: ["This is a hospital,", "so of course", "you don't must smoke here."], wrong: 2, fix: "This is a hospital, so of course you mustn't smoke here.", why: L("Mustn't, not don't must.", "Mustn't, không phải don't must.", "Mustn't, no don't must.") },
      { mode: "transform", prompt: "“It is not necessary for you to come early.” → “You ___ come early.”", accepted: ["don't have to", "do not have to", "needn't", "don't need to"], why: L("Not necessary.", "Không cần thiết.", "No es necesario.") },
      { mode: "transform", prompt: "“It is forbidden to take photos.” → “You ___ take photos.”", accepted: ["mustn't", "must not", "can't"], why: L("Forbidden: mustn't.", "Bị cấm: mustn't.", "Prohibido: mustn't.") },
      { mode: "transform", prompt: "“It's a good idea for you to see a doctor.” → “You ought ___ see a doctor.”", accepted: ["to"], why: L("Ought to + base verb.", "Ought to + động từ nguyên mẫu.", "Ought to + verbo base.") },
    ],
  }),
  reviewed({
    id: "grammar.b1.question-tags", unit: 40, cefr: "B1", coreInventory: { level: "B1", wording: "Complex question tags" },
    title: L("Question tags", "Câu hỏi đuôi", "Preguntas coletilla (question tags)"),
    rule: L(
      "A tag repeats the auxiliary of the statement with the opposite sign: positive statement → negative tag, negative statement → positive tag. Use do/does/did when the statement has no auxiliary. Special cases: I am → aren't I?; Let's → shall we?; commands → will you? A falling voice checks; a rising voice asks.",
      "Phần đuôi lặp lại trợ động từ của câu chính với **dạng ngược lại**: câu khẳng định → **đuôi phủ định**, câu phủ định → **đuôi khẳng định**. Dùng do/does/did khi câu không có trợ động từ. Trường hợp đặc biệt: I am → aren't I?; Let's → shall we?; câu mệnh lệnh → will you? **Giọng xuống là xác nhận**; **giọng lên là hỏi thật**.",
      "La coletilla repite el auxiliar de la frase con el signo contrario: afirmativa → coletilla negativa, negativa → coletilla afirmativa. Usa do/does/did si la frase no tiene auxiliar. Casos especiales: I am → aren't I?; Let's → shall we?; órdenes → will you? La voz descendente confirma; la ascendente pregunta."),
    forms: ["He hasn't come yet, has he?", "You built it yourself, didn't you?", "I'm late, aren't I?", "Let's go, shall we?", "Open the door, will you?"],
    examples: [
      { en: "You work in a bank, don't you?", vi: "Bạn làm ở ngân hàng, phải không?", es: "Trabajas en un banco, ¿verdad?" },
      { en: "She isn't coming, is she?", vi: "Cô ấy không đến, đúng không?", es: "No viene, ¿verdad?" },
      { en: "Let's start now, shall we?", vi: "Chúng ta bắt đầu bây giờ nhé?", es: "Empecemos ya, ¿vale?" },
    ],
    errors: [
      { wrong: "You like tea, don't it?", right: "You like tea, don't you?", note: L("The tag uses the subject pronoun: you.", "Phần đuôi dùng đại từ chủ ngữ: you.", "La coletilla usa el pronombre sujeto: you.") },
      { wrong: "She is a teacher, isn't it?", right: "She is a teacher, isn't she?", note: L("Repeat the subject, not it.", "Lặp lại chủ ngữ, không dùng it.", "Repite el sujeto, no it.") },
    ],
    drills: [
      { mode: "choice", prompt: "She has finished her work, ___?", options: ["hasn't she", "doesn't she", "isn't she"], answer: 0, why: L("Has → hasn't she.", "Has → hasn't she.", "Has → hasn't she.") },
      { mode: "choice", prompt: "The meeting wasn't cancelled, ___?", options: ["was it", "wasn't it", "did it", "isn't it"], answer: 0, why: L("Negative statement: positive tag.", "Câu phủ định: đuôi khẳng định.", "Frase negativa: coletilla afirmativa."), toeic: true },
      { mode: "choice", prompt: "You can send the file today, ___?", options: ["can't you", "don't you", "won't it", "can you"], answer: 0, why: L("Positive statement: negative tag.", "Câu khẳng định: đuôi phủ định.", "Frase afirmativa: coletilla negativa."), toeic: true },
      { mode: "gap", prompt: "He built the house himself, ___ he?", accepted: ["didn't"], why: L("Past simple: didn't he.", "Quá khứ đơn: didn't he.", "Pasado simple: didn't he.") },
      { mode: "gap", prompt: "I'm late, ___ I?", accepted: ["aren't"], why: L("I am → aren't I.", "I am → aren't I.", "I am → aren't I.") },
      { mode: "order", answer: "They haven't arrived yet, have they?", why: L("Negative statement, positive tag.", "Câu phủ định, đuôi khẳng định.", "Frase negativa, coletilla afirmativa.") },
      { mode: "error", parts: ["You like coffee", "with milk,", "don't it?"], wrong: 2, fix: "You like coffee with milk, don't you?", why: L("The tag needs **you**.", "Phần đuôi cần you.", "La coletilla necesita you.") },
      { mode: "transform", prompt: "“I think you know the answer.” → “You know the answer, ___ you?”", accepted: ["don't"], why: L("Do-verb: don't you.", "Động từ thường: don't you.", "Verbo con do: don't you.") },
      { mode: "transform", prompt: "“Let's go to the cinema.” → “Let's go to the cinema, ___ we?”", accepted: ["shall"], why: L("Let's → shall we.", "Let's → shall we.", "Let's → shall we.") },
      { mode: "transform", prompt: "“Please open the window.” → “Open the window, ___ you?”", accepted: ["will", "would", "can", "could"], why: L("Command: will you.", "Mệnh lệnh: will you.", "Orden: will you.") },
    ],
  }),
];
