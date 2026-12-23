import { grammarReviewB1B2, point, type GrammarPoint } from "./model";

// GRAMMAR-002: B2 points, part 2 (units 47–52). Original content; Core Inventory wording per harness/grammar-core-inventory-check.md.
// Units 49, 51 and 52 are editorial: the Core Inventory does not list them as separate items (they serve TOEIC Part 5/6 and IELTS writing).
// Reviewed by the project owner on 2026-12-04 (GRAMMAR-002-V3).
const L = (en: string, vi: string, es: string) => ({ en, vi, es });
const reviewed = (spec: Parameters<typeof point>[0]): GrammarPoint => point(spec, grammarReviewB1B2);

export const b2bPoints: GrammarPoint[] = [
  reviewed({
    id: "grammar.b2.modals-past-speculation", unit: 47, cefr: "B2", coreInventory: { level: "B2", wording: "Modals - can't have, needn't have; Modals of deduction and speculation" },
    title: L("Speculating about the past: must have, can't have, needn't have", "Suy đoán về quá khứ: must have, can't have, needn't have", "Especular sobre el pasado: must have, can't have, needn't have"),
    rule: L(
      "Use must have + past participle when you are sure something happened, can't have + participle when you are sure it did not, and may, might or could have + participle when it is possible. Needn't have + participle means you did something that was not necessary.",
      "Dùng must have + quá khứ phân từ khi **chắc chắn việc đó đã xảy ra**, can't have + phân từ khi **chắc chắn việc đó không xảy ra**, và may, might hoặc could have + phân từ khi **có khả năng**. Needn't have + phân từ nghĩa là bạn đã làm **một việc không cần thiết**.",
      "Usa must have + participio cuando estás seguro de que algo ocurrió, can't have + participio cuando estás seguro de que no, y may, might o could have + participio cuando es posible. Needn't have + participio significa que hiciste algo innecesario."),
    forms: ["She must have forgotten.", "He can't have seen us.", "They might have got lost.", "You needn't have come."],
    examples: [
      { en: "The streets are wet. It must have rained.", vi: "Đường ướt. Chắc hẳn trời đã mưa.", es: "Las calles están mojadas. Debe de haber llovido." },
      { en: "She can't have heard the news; she looked surprised.", vi: "Cô ấy không thể đã nghe tin; trông cô ấy ngạc nhiên.", es: "No puede haberse enterado; parecía sorprendida." },
      { en: "You needn't have brought a gift.", vi: "Bạn không cần phải mang quà đâu.", es: "No hacía falta que trajeras un regalo." },
    ],
    errors: [
      { wrong: "He must had forgotten.", right: "He must have forgotten.", note: L("Use have after the modal, not had.", "Sau modal dùng have, không dùng had.", "Tras el modal va have, no had.") },
      { wrong: "You needn't to have waited.", right: "You needn't have waited.", note: L("Don't use **to** after **needn't**.", "Không có to sau needn't.", "Sin to tras needn't.") },
    ],
    drills: [
      { mode: "choice", prompt: "The windows are open. Someone ___ in.", options: ["must have broken", "must have break", "can't have broke"], answer: 0, why: L("Sure from evidence: must have + participle.", "Chắc chắn từ bằng chứng: must have + phân từ.", "Seguro por las pruebas: must have + participio.") },
      { mode: "choice", prompt: "The package ___ yet; the tracking page still shows “in transit”.", options: ["can't have arrived", "must have arrived", "needn't have arrived", "would arrived"], answer: 0, why: L("Sure it did not happen: can't have.", "Chắc chắn chưa xảy ra: can't have.", "Seguro de que no ocurrió: can't have."), toeic: true },
      { mode: "choice", prompt: "We ___ so early; the meeting was postponed.", options: ["needn't have come", "can't have come", "must have come", "mustn't come"], answer: 0, why: L("An unnecessary action: needn't have.", "Hành động không cần thiết: needn't have.", "Acción innecesaria: needn't have."), toeic: true },
      { mode: "gap", prompt: "She isn't answering. She ___ have left her phone at home.", accepted: ["might", "may", "could", "must"], why: L("Speculation about the past.", "Suy đoán về quá khứ.", "Especulación sobre el pasado.") },
      { mode: "gap", prompt: "He ___ have seen us; he walked straight past.", accepted: ["can't", "cannot"], why: L("Sure he did not: can't have.", "Chắc chắn anh ấy không thấy: can't have.", "Seguro de que no: can't have.") },
      { mode: "order", answer: "You needn't have bought so much food.", why: L("Needn't have + participle.", "Needn't have + phân từ.", "Needn't have + participio.") },
      { mode: "error", parts: ["The lights are off", "in their house.", "They must had gone out."], wrong: 2, fix: "The lights are off in their house. They must have gone out.", why: L("Must have, not must had.", "Must have, không phải must had.", "Must have, no must had.") },
      { mode: "transform", prompt: "“I'm sure he forgot the meeting.” → “He ___ have forgotten the meeting.”", accepted: ["must"], why: L("Sure it happened: must have.", "Chắc chắn đã xảy ra: must have.", "Seguro de que ocurrió: must have.") },
      { mode: "transform", prompt: "“It was not necessary for you to wait for me.” → “You needn't ___ waited for me.”", accepted: ["have"], why: L("It was not necessary, but you did it: **needn't have waited**.", "Việc đó không cần thiết nhưng bạn đã làm: needn't have waited.", "No era necesario, pero lo hiciste: needn't have waited.") },
      { mode: "transform", prompt: "“It's impossible that they got my message.” → “They ___ have got my message.”", accepted: ["can't", "cannot"], why: L("Sure it did not: can't have.", "Chắc chắn không: can't have.", "Seguro de que no: can't have.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.reporting-verbs", unit: 48, cefr: "B2", coreInventory: { level: "B2", wording: "Reported speech (range of tenses; reporting verbs extend the B1 item)" },
    title: L("Reporting verbs", "Động từ tường thuật", "Verbos de estilo indirecto"),
    rule: L(
      "Many reporting verbs show what the speaker meant and take a fixed pattern: suggest + -ing (or that); advise, tell, warn, remind + person + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse + person + of + -ing.",
      "Nhiều động từ tường thuật cho biết **ý định của người nói** và đi với **cấu trúc cố định**: suggest + -ing (hoặc that); advise, tell, warn, remind + người + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse + người + of + -ing.",
      "Muchos verbos de estilo indirecto muestran la intención del hablante y siguen un patrón fijo: suggest + -ing (o that); advise, tell, warn, remind + persona + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse + persona + of + -ing."),
    forms: ["He suggested going to the cinema.", "She advised me to wait.", "They refused to pay.", "He admitted breaking the window.", "She apologised for being late."],
    examples: [
      { en: "She warned us not to touch the wire.", vi: "Cô ấy cảnh báo chúng tôi đừng chạm vào dây điện.", es: "Nos advirtió de que no tocáramos el cable." },
      { en: "He denied taking the money.", vi: "Anh ấy phủ nhận đã lấy tiền.", es: "Negó haber cogido el dinero." },
      { en: "They offered to help us move.", vi: "Họ đề nghị giúp chúng tôi chuyển nhà.", es: "Se ofrecieron a ayudarnos con la mudanza." },
    ],
    errors: [
      { wrong: "She suggested me to go.", right: "She suggested that I go.", note: L("Suggest does not take person + to.", "Suggest không đi với người + to.", "Suggest no lleva persona + to.") },
      { wrong: "He denied to take the money.", right: "He denied taking the money.", note: L("Deny + -ing.", "Deny + -ing.", "Deny + -ing.") },
    ],
    drills: [
      { mode: "choice", prompt: "“Why don't we eat out?” said Tom. → Tom suggested ___ out.", options: ["eating", "to eat", "eat"], answer: 0, why: L("Suggest + -ing.", "Suggest + -ing.", "Suggest + -ing.") },
      { mode: "choice", prompt: "The manager reminded the staff ___ the forms before Friday.", options: ["to submit", "submitting", "submit", "that submit"], answer: 0, why: L("Remind + person + to.", "Remind + người + to.", "Remind + persona + to."), toeic: true },
      { mode: "choice", prompt: "The supplier admitted ___ the delivery.", options: ["delaying", "to delay", "delay", "having delay"], answer: 0, why: L("Admit + -ing.", "Admit + -ing.", "Admit + -ing."), toeic: true },
      { mode: "gap", prompt: "“I'll definitely come,” she said. → She promised ___ come.", accepted: ["to"], why: L("Promise + to.", "Promise + to.", "Promise + to.") },
      { mode: "gap", prompt: "“Sorry I'm late,” he said. → He apologised ___ being late.", accepted: ["for"], why: L("Apologise for + -ing.", "Apologise for + -ing.", "Apologise for + -ing.") },
      { mode: "order", answer: "She advised me to take a taxi.", why: L("Advise + person + to.", "Advise + người + to.", "Advise + persona + to.") },
      { mode: "error", parts: ["He denied to take", "the money", "from the office."], wrong: 0, fix: "He denied taking the money from the office.", why: L("Deny + -ing.", "Deny + -ing.", "Deny + -ing.") },
      { mode: "transform", prompt: "“You should see a doctor,” she told me. → She advised me ___ a doctor.", accepted: ["to see"], why: L("Advise + person + to.", "Advise + người + to.", "Advise + persona + to.") },
      { mode: "transform", prompt: "“I didn't break the vase,” said Ben. → Ben denied ___ the vase.", accepted: ["breaking"], why: L("Deny + -ing.", "Deny + -ing.", "Deny + -ing.") },
      { mode: "transform", prompt: "“Don't touch the wire!” the teacher said. → The teacher warned us ___ touch the wire.", accepted: ["not to"], why: L("Warn + person + not to.", "Warn + người + not to.", "Warn + persona + not to.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.gerund-infinitive", unit: 49, cefr: "B2", coreInventory: { level: "B2", wording: "Editorial: extends the A2 items “Gerunds” and “Verb + ing/infinitive”; not a separate B2 item in the Core Inventory" },
    title: L("Gerund or infinitive", "Danh động từ hay động từ nguyên mẫu có to", "Gerundio o infinitivo"),
    rule: L(
      "Some verbs take -ing (enjoy, avoid, suggest, finish, mind, keep), some take to + verb (decide, hope, plan, want, refuse, manage), and some change meaning: stop doing (quit) / stop to do (pause in order to); remember to do / remember doing. After a preposition always use -ing.",
      "Một số động từ **đi với -ing** (enjoy, avoid, suggest, finish, mind, keep), một số đi với to + động từ (decide, hope, plan, want, refuse, manage), và một số **đổi nghĩa**: stop doing (bỏ làm) / stop to do (dừng lại để làm); remember to do / remember doing. **Sau giới từ luôn dùng -ing**.",
      "Algunos verbos llevan -ing (enjoy, avoid, suggest, finish, mind, keep), otros to + verbo (decide, hope, plan, want, refuse, manage), y algunos cambian de significado: stop doing (dejar de) / stop to do (pararse para); remember to do / remember doing. Tras una preposición se usa siempre -ing."),
    forms: ["I enjoy swimming.", "I decided to leave.", "I stopped smoking. (quit)", "I stopped to smoke. (paused in order to)", "She is good at drawing."],
    examples: [
      { en: "He avoided answering the question.", vi: "Anh ấy tránh trả lời câu hỏi.", es: "Evitó responder a la pregunta." },
      { en: "We hope to finish by Friday.", vi: "Chúng tôi hy vọng xong trước thứ Sáu.", es: "Esperamos terminar para el viernes." },
      { en: "I'm interested in learning Japanese.", vi: "Tôi quan tâm đến việc học tiếng Nhật.", es: "Me interesa aprender japonés." },
    ],
    errors: [
      { wrong: "I look forward to see you.", right: "I look forward to seeing you.", note: L("Here **to** is a preposition, so use **-ing**.", "Ở đây to là giới từ: dùng -ing.", "Aquí to es una preposición: usa -ing.") },
      { wrong: "He avoided to answer.", right: "He avoided answering.", note: L("Avoid + -ing.", "Avoid + -ing.", "Avoid + -ing.") },
    ],
    drills: [
      { mode: "choice", prompt: "She avoided ___ to the manager.", options: ["talking", "to talk", "talk"], answer: 0, why: L("Avoid + -ing.", "Avoid + -ing.", "Avoid + -ing.") },
      { mode: "choice", prompt: "We decided ___ the contract after a long discussion.", options: ["to sign", "signing", "sign", "signed"], answer: 0, why: L("Decide + to + verb.", "Decide + to + động từ.", "Decide + to + verbo."), toeic: true },
      { mode: "choice", prompt: "Thank you for ___ us about the delay.", options: ["informing", "to inform", "inform", "informed"], answer: 0, why: L("After a preposition: -ing.", "Sau giới từ: -ing.", "Tras preposición: -ing."), toeic: true },
      { mode: "gap", prompt: "I look forward to ___ (see) you next week.", accepted: ["seeing"], why: L("Look forward to + -ing.", "Look forward to + -ing.", "Look forward to + -ing.") },
      { mode: "gap", prompt: "He managed ___ fix the printer.", accepted: ["to"], why: L("Manage + to.", "Manage + to.", "Manage + to.") },
      { mode: "order", answer: "She is interested in learning Japanese.", why: L("Preposition + -ing.", "Giới từ + -ing.", "Preposición + -ing.") },
      { mode: "error", parts: ["When I asked him,", "he avoided to answer", "my question."], wrong: 1, fix: "When I asked him, he avoided answering my question.", why: L("Avoid + -ing.", "Avoid + -ing.", "Avoid + -ing.") },
      { mode: "transform", prompt: "“I stopped at the shop because I wanted to buy bread.” → “I stopped ___ bread.”", accepted: ["to buy"], why: L("Stopped in order to: to + verb.", "Dừng lại để làm: to + động từ.", "Pararse para: to + verbo.") },
      { mode: "transform", prompt: "“I don't smoke any more.” → “I've given up ___.”", accepted: ["smoking"], why: L("Give up + -ing.", "Give up + -ing.", "Give up + -ing.") },
      { mode: "transform", prompt: "“She said she would help us.” → “She promised ___ us.”", accepted: ["to help"], why: L("Promise + to.", "Promise + to.", "Promise + to.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.cohesion-linkers", unit: 50, cefr: "B2", coreInventory: { level: "B2", wording: "Connecting words expressing cause and effect, contrast etc." },
    title: L("Linking ideas: contrast, cause and result", "Nối ý: tương phản, nguyên nhân và kết quả", "Conectar ideas: contraste, causa y resultado"),
    rule: L(
      "Contrast: although/even though + clause, despite/in spite of + noun or -ing, however/nevertheless between sentences, whereas/while for two different things. Cause: because/since/as + clause, because of/due to + noun. Result: so, therefore, as a result, consequently. Put however and therefore after a full stop or semicolon and before a comma.",
      "Tương phản: although/even though + mệnh đề, despite/in spite of + danh từ hoặc -ing, however/nevertheless giữa hai câu, whereas/while cho **hai điều khác nhau**. Nguyên nhân: because/since/as + mệnh đề, because of/due to + danh từ. Kết quả: so, therefore, as a result, consequently. **Đặt however và therefore sau dấu chấm hoặc chấm phẩy và trước dấu phẩy**.",
      "Contraste: although/even though + oración, despite/in spite of + sustantivo o -ing, however/nevertheless entre frases, whereas/while para dos cosas distintas. Causa: because/since/as + oración, because of/due to + sustantivo. Resultado: so, therefore, as a result, consequently. Coloca however y therefore tras un punto o punto y coma y antes de una coma."),
    forms: ["Although it was raining, we went out.", "Despite the rain, we went out.", "It was raining; however, we went out.", "He was ill. As a result, he stayed at home."],
    examples: [
      { en: "Despite being tired, she finished the report.", vi: "Dù mệt, cô ấy vẫn hoàn thành báo cáo.", es: "A pesar de estar cansada, terminó el informe." },
      { en: "The flight was delayed because of fog.", vi: "Chuyến bay bị hoãn vì sương mù.", es: "El vuelo se retrasó por la niebla." },
      { en: "Sales rose. Consequently, the company hired more staff.", vi: "Doanh số tăng. Do đó công ty tuyển thêm nhân viên.", es: "Las ventas subieron. En consecuencia, la empresa contrató más personal." },
    ],
    errors: [
      { wrong: "Despite it was cold, we swam.", right: "Although it was cold, we swam.", note: L("Despite is followed by a noun or -ing, not a clause.", "Despite đi với danh từ hoặc -ing, không đi với mệnh đề.", "Despite va con sustantivo o -ing, no con oración.") },
      { wrong: "However he was tired, he worked.", right: "Although he was tired, he worked.", note: L("**However** links two sentences; use **although** inside one sentence.", "However nối hai câu; dùng although trong một câu.", "However une frases; usa although dentro de una.") },
    ],
    drills: [
      { mode: "choice", prompt: "___ it was cold, we went for a walk.", options: ["Although", "Despite", "However"], answer: 0, why: L("A clause follows: although.", "Theo sau là mệnh đề: although.", "Sigue una oración: although.") },
      { mode: "choice", prompt: "Sales fell sharply; ___, the company remained profitable.", options: ["nevertheless", "because", "whereas", "despite"], answer: 0, why: L("Contrast between sentences: nevertheless.", "Tương phản giữa hai câu: nevertheless.", "Contraste entre frases: nevertheless."), toeic: true },
      { mode: "choice", prompt: "The flight was cancelled ___ bad weather.", options: ["because of", "because", "although", "so"], answer: 0, why: L("A noun follows: because of.", "Theo sau là danh từ: because of.", "Sigue un sustantivo: because of."), toeic: true },
      { mode: "gap", prompt: "___ the heavy traffic, we arrived on time.", accepted: ["Despite", "In spite of"], why: L("A noun follows: despite.", "Theo sau là danh từ: despite.", "Sigue un sustantivo: despite.") },
      { mode: "gap", prompt: "She worked hard; ___, she passed the exam.", accepted: ["therefore", "as a result", "consequently"], why: L("A result: therefore.", "Kết quả: therefore.", "Un resultado: therefore.") },
      { mode: "order", answer: "Although he was tired, he finished the report.", why: L("Although + clause, clause.", "Although + mệnh đề, mệnh đề.", "Although + oración, oración.") },
      { mode: "error", parts: ["Despite it was raining,", "we played football", "in the park."], wrong: 0, fix: "Although it was raining, we played football in the park.", why: L("Clause: although.", "Mệnh đề: although.", "Oración: although.") },
      { mode: "transform", prompt: "“He was ill, but he went to work.” → “Despite ___ ill, he went to work.”", accepted: ["being"], why: L("Despite + -ing.", "Despite + -ing.", "Despite + -ing.") },
      { mode: "transform", prompt: "“The roads were icy, so many accidents happened.” → “The roads were icy. ___, many accidents happened.”", accepted: ["As a result", "Consequently", "Therefore"], why: L("A result: as a result.", "Kết quả: as a result.", "Un resultado: as a result.") },
      { mode: "transform", prompt: "“Tom is quiet, but his sister is very talkative.” → “Tom is quiet, ___ his sister is very talkative.”", accepted: ["whereas", "while"], why: L("Two different things: whereas.", "Hai điều khác nhau: whereas.", "Dos cosas distintas: whereas.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.participle-clauses", unit: 51, cefr: "B2", coreInventory: { level: "B2", wording: "Editorial: not listed in the Core Inventory (it appears in TOEIC and IELTS texts at B2)" },
    title: L("Participle clauses", "Mệnh đề phân từ", "Oraciones de participio"),
    rule: L(
      "A present participle (-ing) clause shortens an active clause of time, reason or result when both parts have the same subject (Walking home, I met Ana). A past participle clause is passive (Built in 1900, the hotel is famous). Having + participle shows an earlier action. Participles can also follow a noun: the man standing there.",
      "Mệnh đề phân từ hiện tại (-ing) **rút gọn mệnh đề chủ động** chỉ thời gian, lý do hoặc kết quả khi hai vế **cùng chủ ngữ** (Walking home, I met Ana). Mệnh đề phân từ quá khứ mang **nghĩa bị động** (Built in 1900, the hotel is famous). Having + phân từ chỉ **hành động xảy ra trước**. Phân từ cũng có thể **đứng sau danh từ**: the man standing there.",
      "Una cláusula de participio presente (-ing) abrevia una oración activa de tiempo, causa o resultado cuando ambas partes tienen el mismo sujeto (Walking home, I met Ana). Una de participio pasado es pasiva (Built in 1900, the hotel is famous). Having + participio indica una acción anterior. Los participios también pueden seguir a un sustantivo: the man standing there."),
    forms: ["Walking home, I met an old friend.", "Built in 1900, the hotel is famous.", "Having finished the work, she went home.", "The man standing there is my uncle."],
    examples: [
      { en: "Feeling tired, he went to bed early.", vi: "Thấy mệt, anh ấy đi ngủ sớm.", es: "Sintiéndose cansado, se acostó temprano." },
      { en: "The report written by Lan was excellent.", vi: "Bản báo cáo do Lan viết rất xuất sắc.", es: "El informe escrito por Lan era excelente." },
      { en: "Having missed the bus, we took a taxi.", vi: "Vì lỡ xe buýt, chúng tôi đi taxi.", es: "Como perdimos el autobús, cogimos un taxi." },
    ],
    errors: [
      { wrong: "Walking home, the rain started.", right: "Walking home, I got caught in the rain.", note: L("The subject of **walking** must be the subject of the main clause.", "Chủ ngữ của walking phải là chủ ngữ của mệnh đề chính.", "El sujeto de walking debe ser el de la oración principal.") },
      { wrong: "Built in 1900, they restored the hotel.", right: "Built in 1900, the hotel was restored.", note: L("The hotel was built, so the hotel must be the subject.", "Khách sạn là thứ được xây, nên khách sạn phải là chủ ngữ.", "El hotel fue construido, así que el hotel debe ser el sujeto.") },
    ],
    drills: [
      { mode: "choice", prompt: "___ the instructions, he started the machine.", options: ["Having read", "Reading to", "Having been read"], answer: 0, why: L("An earlier action by the same subject: having + participle.", "Hành động trước của cùng chủ ngữ: having + phân từ.", "Acción anterior del mismo sujeto: having + participio.") },
      { mode: "choice", prompt: "The documents ___ on the desk need to be signed today.", options: ["lying", "lie", "lain", "are lying"], answer: 0, why: L("A participle after a noun: lying.", "Phân từ sau danh từ: lying.", "Participio tras sustantivo: lying."), toeic: true },
      { mode: "choice", prompt: "___ in 1998, the company now employs over 500 people.", options: ["Founded", "Founding", "Having found", "To found"], answer: 0, why: L("A passive meaning: past participle.", "Nghĩa bị động: phân từ quá khứ.", "Sentido pasivo: participio pasado."), toeic: true },
      { mode: "gap", prompt: "___ (walk) along the beach, I found an old coin.", accepted: ["Walking"], why: L("Same subject: -ing.", "Cùng chủ ngữ: -ing.", "Mismo sujeto: -ing.") },
      { mode: "gap", prompt: "The woman ___ (sit) next to me is my aunt.", accepted: ["sitting"], why: L("A participle after a noun.", "Phân từ sau danh từ.", "Participio tras sustantivo.") },
      { mode: "order", answer: "Having finished his homework, he went out to play.", why: L("Having + participle, main clause.", "Having + phân từ, mệnh đề chính.", "Having + participio, oración principal.") },
      { mode: "error", parts: ["Walking home last night,", "the rain started", "without any warning."], wrong: 1, fix: "Walking home last night, I got caught in the rain without any warning.", why: L("The subject must be the walker.", "Chủ ngữ phải là người đi bộ.", "El sujeto debe ser quien camina.") },
      { mode: "transform", prompt: "“After she had finished work, she went home.” → “___ finished work, she went home.”", accepted: ["Having"], why: L("An earlier action: having + participle.", "Hành động trước: having + phân từ.", "Acción anterior: having + participio.") },
      { mode: "transform", prompt: "“The man who is standing there is my uncle.” → “The man ___ there is my uncle.”", accepted: ["standing"], why: L("Shorten the clause: standing.", "Rút gọn mệnh đề: standing.", "Abrevia la oración: standing.") },
      { mode: "transform", prompt: "“Because it was built in 1900, the hotel looks old.” → “___ in 1900, the hotel looks old.”", accepted: ["Built"], why: L("Passive meaning: built.", "Nghĩa bị động: built.", "Sentido pasivo: built.") },
    ],
  }),
  reviewed({
    id: "grammar.b2.nominalisation", unit: 52, cefr: "B2", coreInventory: { level: "B2", wording: "Editorial: not listed in the Core Inventory (a formal-writing skill for IELTS Task 1 and 2)" },
    title: L("Nominalisation for formal writing", "Danh từ hóa trong văn viết trang trọng", "Nominalización para la escritura formal"),
    rule: L(
      "Nominalisation turns verbs or adjectives into nouns to make writing more formal and compact: develop → development, decide → decision, important → importance. It lets you use verbs such as cause, lead to and result in: Prices rose sharply, which worried shoppers → The sharp rise in prices worried shoppers. Watch the prepositions: a rise in, a decision to, the growth of.",
      "Danh từ hóa **biến động từ hoặc tính từ thành danh từ** để câu văn **trang trọng và gọn hơn**: develop → development, decide → decision, important → importance. Nhờ đó có thể dùng các động từ như cause, lead to, result in: Prices rose sharply, which worried shoppers → The sharp rise in prices worried shoppers. **Chú ý giới từ**: a rise in, a decision to, the growth of.",
      "La nominalización convierte verbos o adjetivos en sustantivos para escribir de forma más formal y compacta: develop → development, decide → decision, important → importance. Permite usar verbos como cause, lead to y result in: Prices rose sharply, which worried shoppers → The sharp rise in prices worried shoppers. Atención a las preposiciones: a rise in, a decision to, the growth of."),
    forms: ["develop → development", "decide → decision", "important → importance", "The city grew quickly. → The rapid growth of the city …"],
    examples: [
      { en: "The rapid growth of cities has caused traffic problems.", vi: "Sự tăng trưởng nhanh của các thành phố đã gây ra vấn đề giao thông.", es: "El rápido crecimiento de las ciudades ha causado problemas de tráfico." },
      { en: "A decision to raise taxes led to protests.", vi: "Quyết định tăng thuế dẫn đến các cuộc biểu tình.", es: "La decisión de subir los impuestos provocó protestas." },
      { en: "There was a sharp increase in unemployment.", vi: "Đã có sự gia tăng mạnh về thất nghiệp.", es: "Hubo un fuerte aumento del desempleo." },
    ],
    errors: [
      { wrong: "The developing of technology changed our lives.", right: "The development of technology changed our lives.", note: L("Use the noun development, not the -ing form.", "Dùng danh từ development, không dùng dạng -ing.", "Usa el sustantivo development, no la forma -ing.") },
      { wrong: "There is a big different between them.", right: "There is a big difference between them.", note: L("After **big**, use the noun **difference**.", "Sau big dùng danh từ difference.", "Tras big usa el sustantivo difference.") },
    ],
    drills: [
      { mode: "choice", prompt: "The ___ of new technology has changed how we work.", options: ["development", "develop", "developing"], answer: 0, why: L("A noun comes after **the**.", "Danh từ sau the.", "Un sustantivo tras the.") },
      { mode: "choice", prompt: "The company's ___ to expand abroad surprised investors.", options: ["decision", "decide", "decisive", "deciding"], answer: 0, why: L("A noun: decision to + verb.", "Danh từ: decision to + động từ.", "Sustantivo: decision to + verbo."), toeic: true },
      { mode: "choice", prompt: "A sharp ___ in fuel prices has affected many businesses.", options: ["rise", "rose", "rises", "raise"], answer: 0, why: L("A noun: a rise in.", "Danh từ: a rise in.", "Sustantivo: a rise in."), toeic: true },
      { mode: "gap", prompt: "Many people are worried about the ___ (grow) of cities.", accepted: ["growth"], why: L("Noun form: growth.", "Dạng danh từ: growth.", "Forma de sustantivo: growth.") },
      { mode: "gap", prompt: "Her ___ (important) in the team is clear.", accepted: ["importance"], why: L("Noun form: importance.", "Dạng danh từ: importance.", "Forma de sustantivo: importance.") },
      { mode: "order", answer: "The rapid growth of cities has caused serious problems.", why: L("Noun phrase as the subject.", "Cụm danh từ làm chủ ngữ.", "Sintagma nominal como sujeto.") },
      { mode: "error", parts: ["The developing of technology", "has changed", "our daily lives."], wrong: 0, fix: "The development of technology has changed our daily lives.", why: L("Use the noun **development**.", "Dùng development.", "Usa development.") },
      { mode: "transform", prompt: "“Prices rose sharply, which worried shoppers.” → “The sharp ___ in prices worried shoppers.”", accepted: ["rise", "increase"], why: L("A noun: rise or increase.", "Danh từ: rise hoặc increase.", "Sustantivo: rise o increase.") },
      { mode: "transform", prompt: "“Many people lose their jobs, which is a serious problem.” → “Job ___ is a serious problem.”", accepted: ["losses", "loss"], why: L("A noun: job losses.", "Danh từ: job losses.", "Sustantivo: job losses.") },
      { mode: "transform", prompt: "“The government decided to build a road, and people protested.” → “The ___ to build a road led to protests.”", accepted: ["decision"], why: L("A noun: decision.", "Danh từ: decision.", "Sustantivo: decision.") },
    ],
  }),
];
