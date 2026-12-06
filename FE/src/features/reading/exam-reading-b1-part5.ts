import type { GrammarPoint, Part5Item, Part5Set } from "./exam-reading";

// READING-005: 150 original TOEIC Part 5 style sentence-completion items at B1, in workplace contexts: 15 per tested
// point, one per point in each set of ten. Row = sentence with one blank, the correct answer, three distractors and a
// short English clue that the explanation quotes. Not official test material.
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
  ["The new software has made our ordering process much more ____.", "efficient", "efficiently", "efficiency", "effect", "an adjective follows ‘more’ after ‘make something …’"],
  ["Ms. Patel ____ reviewed every page of the contract before signing it.", "carefully", "careful", "care", "caring", "an adverb describes the verb ‘reviewed’"],
  ["Customer ____ has improved since we extended our opening hours.", "satisfaction", "satisfied", "satisfy", "satisfying", "a noun is the subject of ‘has improved’"],
  ["The hotel offers a ____ breakfast to all guests who book online.", "complimentary", "compliment", "complimented", "complimenting", "an adjective goes before the noun ‘breakfast’"],
  ["The report was ____ written, so it was easy to follow.", "clearly", "clear", "clarity", "clarify", "an adverb describes the past participle ‘written’"],
  ["Please submit your ____ for the conference by Friday.", "registration", "register", "registered", "registering", "a noun follows ‘your’"],
  ["The factory has become more ____ since it installed new machines.", "productive", "production", "productively", "produce", "an adjective follows ‘become more’"],
  ["The two companies signed an ____ to share research costs.", "agreement", "agree", "agreeable", "agreed", "a noun follows ‘an’ and is the object of ‘signed’"],
  ["The manager spoke ____ about the team's results at the meeting.", "enthusiastically", "enthusiastic", "enthusiasm", "enthusiast", "an adverb describes the verb ‘spoke’"],
  ["Applicants should have ____ experience in customer service.", "considerable", "consider", "considerably", "consideration", "an adjective goes before the noun ‘experience’"],
  ["The ____ of our warehouse will create forty new jobs.", "expansion", "expand", "expansive", "expanded", "a noun follows ‘the’ and comes before ‘of’"],
  ["Prices at the new supermarket are ____ lower than at other stores.", "significantly", "significant", "significance", "signify", "an adverb describes the adjective ‘lower’"],
  ["Mr. Okafor is ____ for checking all invoices before payment.", "responsible", "responsibility", "responsibly", "respond", "an adjective follows ‘is’: ‘be responsible for’"],
  ["We apologize for any ____ caused by the road works.", "inconvenience", "inconvenient", "inconveniently", "convenient", "a noun follows ‘any’"],
  ["The museum is easily ____ by bus and train.", "accessible", "access", "accessibly", "accessibility", "an adjective follows ‘is easily’"],
]);

const tense = items("tense", 1, [
  ["By the time the client arrived, we ____ the presentation.", "had prepared", "have prepared", "prepare", "will prepare", "‘by the time’ + a past event → past perfect"],
  ["The company ____ three new stores since January.", "has opened", "opens", "will open", "is opening", "‘since January’ up to now → present perfect"],
  ["Next week, Ms. Lin ____ the sales team while Mr. Diaz is on holiday.", "will lead", "led", "has led", "had led", "‘next week’ → future"],
  ["While the technician ____ the printer, the power went off.", "was repairing", "repairs", "has repaired", "will repair", "an action in progress when another past action happened → past continuous"],
  ["Our sales ____ steadily over the past five years.", "have grown", "grow", "will grow", "are growing", "‘over the past five years’ up to now → present perfect"],
  ["If the shipment arrives today, we ____ the orders tomorrow morning.", "will send", "sent", "would have sent", "had sent", "‘if’ + present simple → will + verb"],
  ["The board ____ the budget at its last meeting.", "approved", "approves", "will approve", "has been approving", "‘at its last meeting’ is a finished past time → past simple"],
  ["Mr. Hassan usually ____ to work, but today he took the train.", "cycles", "cycled", "is cycling", "has cycled", "‘usually’ → present simple for a habit"],
  ["We ____ for a reply from the supplier since Monday.", "have been waiting", "are waiting", "waited", "will wait", "an action that started on Monday and is still going on → present perfect continuous"],
  ["The new manager ____ next Monday, so please prepare her desk.", "starts", "started", "has started", "had started", "a fixed future arrangement can use the present simple"],
  ["By next March, the team ____ on this project for two years.", "will have worked", "has worked", "worked", "works", "‘by next March’ + ‘for two years’ → future perfect"],
  ["When I called the office, Ms. Reyes ____ for the day.", "had already left", "already leaves", "will already leave", "has already left", "she left before the past moment of the call → past perfect"],
  ["Look at those dark clouds — it ____ rain soon.", "is going to", "went to", "has gone to", "goes to", "a prediction from what we can see now → be going to"],
  ["The price of fuel ____ sharply last month.", "rose", "rises", "has risen", "will rise", "‘last month’ → past simple"],
  ["I ____ the report as soon as I get the final figures.", "will send", "sent", "had sent", "was sending", "‘as soon as’ + present → future in the main clause"],
]);

const preposition = items("preposition", 2, [
  ["The meeting has been moved ____ Thursday afternoon.", "to", "at", "in", "by", "‘move something to’ a new time"],
  ["Please reply ____ this e-mail by Friday.", "to", "for", "at", "with", "‘reply to’ a message"],
  ["The store will be closed ____ the holiday period.", "during", "while", "between", "since", "‘during’ + a noun for a period of time (‘while’ needs a clause)"],
  ["Ms. Chen is in charge ____ the training programme.", "of", "for", "with", "to", "‘in charge of’"],
  ["Applications must be received ____ 5 p.m. on 30 June.", "by", "until", "since", "on", "‘by’ + a deadline = not later than"],
  ["The new office is located ____ the bank and the post office.", "between", "among", "through", "along", "‘between’ two places"],
  ["We are very satisfied ____ the quality of your work.", "with", "for", "at", "to", "‘satisfied with’"],
  ["The price includes delivery ____ no extra charge.", "at", "in", "on", "by", "‘at no extra charge’"],
  ["All staff should comply ____ the new safety rules.", "with", "to", "for", "by", "‘comply with’ rules"],
  ["Mr. Ito has worked here ____ more than ten years.", "for", "since", "during", "from", "‘for’ + a length of time"],
  ["The flight was delayed ____ bad weather.", "due to", "because", "despite", "although", "‘due to’ + a noun gives the cause (‘because’ needs a clause)"],
  ["Payment is due ____ receipt of the invoice.", "upon", "under", "over", "above", "‘upon receipt’ = when it is received"],
  ["The team succeeded ____ reducing costs by 15 percent.", "in", "on", "at", "for", "‘succeed in’ + -ing"],
  ["Our customer service line is open ____ Monday to Saturday.", "from", "between", "since", "at", "‘from … to …’"],
  ["Please send the signed documents ____ e-mail.", "by", "on", "with", "at", "‘by e-mail’ for a way of sending"],
]);

const conjunction = items("conjunction", 3, [
  ["____ the train was late, Ms. Gomez arrived at the meeting on time.", "Although", "Because", "Unless", "So", "two ideas in contrast → ‘although’"],
  ["Please keep your receipt ____ you need to return the item.", "in case", "unless", "although", "whereas", "‘in case’ = because it might happen"],
  ["The project will be finished on time ____ there are no further delays.", "as long as", "even though", "whereas", "so", "a condition → ‘as long as’"],
  ["____ sales rose in the spring, profits fell because of higher costs.", "While", "Because", "Since", "Unless", "‘while’ shows contrast between two facts"],
  ["The office will remain closed ____ the repairs are complete.", "until", "unless", "although", "whether", "‘until’ = up to the time when"],
  ["You can pay by credit card ____ by bank transfer.", "or", "nor", "but", "so", "two choices → ‘or’"],
  ["Mr. Lee will not approve the order ____ the price is reduced.", "unless", "whereas", "because", "so that", "‘not … unless’ = only if the price is reduced"],
  ["The hotel is popular with business travellers ____ it is close to the airport.", "because", "although", "unless", "whereas", "the second clause gives the reason"],
  ["Neither the manager ____ her assistant was available.", "nor", "or", "and", "but", "‘neither … nor’"],
  ["____ you have finished the survey, please return it to reception.", "Once", "Unless", "Although", "Whether", "‘once’ = as soon as / after"],
  ["Both the design team ____ the sales team attended the workshop.", "and", "or", "nor", "but", "‘both … and’"],
  ["The printer is old; ____, it still works well.", "however", "therefore", "because", "unless", "‘however’ introduces a contrast after a semicolon"],
  ["Prices have gone up. ____, many customers are buying less.", "As a result", "However", "Unless", "Although", "the second sentence is a result of the first"],
  ["Please check ____ the room is available before you book it.", "whether", "unless", "although", "because", "‘check whether’ = check if it is true"],
  ["____ the event was a success, we will hold it again next year.", "Since", "Although", "Unless", "Whereas", "‘since’ here gives the reason"],
]);

const pronoun = items("pronoun", 0, [
  ["Ms. Rossi prepared the report ____, without any help.", "herself", "her", "hers", "she", "a reflexive pronoun for ‘by herself’"],
  ["The company thanked all employees for ____ hard work.", "their", "them", "theirs", "themselves", "a possessive adjective goes before ‘hard work’"],
  ["If you have any questions, please contact Mr. Park or ____ assistant.", "his", "him", "he", "himself", "a possessive adjective goes before ‘assistant’"],
  ["The laptops on the desk are ours, but the projector is ____.", "theirs", "their", "them", "themselves", "a possessive pronoun stands alone at the end"],
  ["Our clients trust ____ because we always deliver on time.", "us", "our", "ours", "ourselves", "an object pronoun follows ‘trust’"],
  ["These new chairs are more comfortable than ____ we bought last year.", "those", "them", "they", "it", "‘those’ replaces a plural noun (‘the chairs’)"],
  ["Mr. Brown introduced ____ to the new team members.", "himself", "him", "his", "he", "subject and object are the same person → reflexive"],
  ["Please let ____ know if you cannot attend the meeting.", "us", "our", "ours", "we", "an object pronoun follows ‘let’"],
  ["The decision is ____ to make, not mine.", "yours", "your", "you", "yourself", "a possessive pronoun stands alone, like ‘mine’"],
  ["When the new machines arrived, the staff installed ____ the same day.", "them", "they", "their", "theirs", "an object pronoun follows ‘installed’"],
  ["Ms. Kim and I will present the results ____.", "ourselves", "us", "our", "we", "a reflexive pronoun for ‘Ms. Kim and I’"],
  ["The company updated ____ website to make online booking easier.", "its", "it's", "it", "itself", "the possessive of ‘it’ is ‘its’ (‘it's’ = it is)"],
  ["Several of ____ colleagues have already registered for the course.", "our", "us", "ours", "we", "a possessive adjective goes before ‘colleagues’"],
  ["Visitors must keep ____ belongings with them at all times.", "their", "them", "theirs", "they", "a possessive adjective goes before ‘belongings’"],
  ["The interns organized the farewell party by ____.", "themselves", "them", "their", "they", "‘by themselves’ = without help"],
]);

const vocabulary = items("vocabulary", 1, [
  ["Please ____ the attached form and return it to Human Resources.", "complete", "achieve", "perform", "succeed", "you ‘complete’ a form"],
  ["The hotel is fully booked, so we will need to ____ another venue.", "find", "look", "watch", "see", "‘find’ another place; ‘look’ needs ‘for’"],
  ["Our new product received very positive ____ from customers.", "feedback", "result", "effect", "notice", "customers give ‘feedback’ on a product"],
  ["The company plans to ____ its operations to Asia next year.", "expand", "rise", "grow up", "raise", "a business can ‘expand’ to new places"],
  ["Mr. Silva will ____ the meeting in the manager's absence.", "chair", "sit", "seat", "stand", "to ‘chair’ a meeting = to lead it"],
  ["Please ____ that all lights are switched off before you leave.", "ensure", "insure", "assure", "sure", "‘ensure that’ = make certain"],
  ["The store offers a full ____ if you are not satisfied.", "refund", "repay", "receipt", "reward", "a ‘refund’ = money given back"],
  ["Due to high ____, the concert has added a second show.", "demand", "request", "order", "require", "‘high demand’ = many people want it"],
  ["The new policy will take ____ on 1 April.", "effect", "affect", "power", "action", "‘take effect’ = start to apply"],
  ["Candidates must have at least two years of relevant ____.", "experience", "experiment", "expert", "expertly", "work ‘experience’"],
  ["Please make sure you ____ your seat at least one day in advance.", "reserve", "preserve", "deserve", "conserve", "to ‘reserve’ a seat = to book it"],
  ["The workshop is ____ to all staff, free of charge.", "open", "wide", "public", "clear", "‘open to’ all staff = anyone can join"],
  ["The factory had to ____ production because of a shortage of parts.", "suspend", "suspect", "suppose", "suggest", "to ‘suspend’ = to stop for a time"],
  ["Our team will ____ your order within two working days.", "process", "proceed", "progress", "produce", "to ‘process’ an order = to deal with it"],
  ["Mr. Akande has been ____ to head of the finance department.", "promoted", "proposed", "provided", "produced", "to be ‘promoted to’ a higher job"],
]);

const passive = items("passive", 2, [
  ["The new library ____ by the mayor next Saturday.", "will be opened", "will open", "opened", "is opening", "‘by the mayor’ shows the library receives the action → passive future"],
  ["All orders ____ within 24 hours of payment.", "are shipped", "ship", "shipping", "have shipped", "orders do not ship themselves → present passive"],
  ["The conference ____ in Singapore every two years.", "is held", "holds", "is holding", "has held", "a conference is organized by someone → present passive"],
  ["The broken window ____ yesterday afternoon.", "was repaired", "repaired", "has repaired", "was repairing", "‘yesterday’ + the window receives the action → past passive"],
  ["Visitors ____ to wear safety helmets on the building site.", "are required", "require", "requiring", "have required", "the rule requires visitors → ‘are required to’"],
  ["The results of the survey ____ in next month's newsletter.", "will be published", "will publish", "publish", "are publishing", "results are published by someone → future passive"],
  ["This bridge ____ in 1890.", "was built", "built", "has built", "is building", "a bridge is built by people; ‘in 1890’ → past passive"],
  ["Your application ____ by our team at the moment.", "is being reviewed", "is reviewing", "reviews", "has reviewed", "‘at the moment’ + ‘by our team’ → present continuous passive"],
  ["Smoking ____ anywhere inside the building.", "is not allowed", "does not allow", "not allowing", "has not allowed", "a rule about smoking → ‘is not allowed’"],
  ["Three new staff members ____ since the start of the year.", "have been hired", "have hired", "hire", "are hiring", "‘since’ + staff receive the action → present perfect passive"],
  ["The parcel should ____ to the reception desk.", "be delivered", "deliver", "delivering", "delivered", "modal + be + past participle"],
  ["The meeting ____ because the director was ill.", "was cancelled", "cancelled", "has cancelled", "was cancelling", "someone cancelled the meeting → past passive"],
  ["Most of our products ____ in Vietnam.", "are made", "make", "making", "have made", "products are made by people → present passive"],
  ["Before the event started, all the tickets ____.", "had been sold", "had sold", "sold", "were selling", "before a past moment + tickets receive the action → past perfect passive"],
  ["The old software ____ by a faster system next month.", "will be replaced", "will replace", "replaces", "replaced", "‘by a faster system’ + ‘next month’ → future passive"],
]);

const relative = items("relative-clause", 3, [
  ["The woman ____ is speaking now is our new director.", "who", "which", "whose", "where", "‘who’ for a person as the subject"],
  ["The printer ____ we bought last month has stopped working.", "which", "who", "whose", "where", "‘which’ for a thing"],
  ["We visited the factory ____ our products are made.", "where", "which", "who", "whose", "‘where’ for a place (in which)"],
  ["Mr. Kato, ____ car was damaged, will receive compensation.", "whose", "who", "which", "whom", "‘whose’ shows possession (his car)"],
  ["The hotel ____ we stayed at was close to the station.", "that", "where", "who", "whose", "‘stayed at’ already has its preposition, so use ‘that’ (not ‘where’)"],
  ["Applicants ____ forms are incomplete will be contacted.", "whose", "who", "which", "whom", "‘whose forms’ = their forms"],
  ["This is the report ____ the manager asked for.", "that", "who", "where", "whose", "‘that’ for a thing as the object"],
  ["The day ____ the store opened, hundreds of people came.", "when", "which", "where", "whose", "‘when’ after a time word (‘the day’)"],
  ["The new branch, ____ opened in May, already has 500 members.", "which", "who", "where", "whose", "‘which’ in a clause with commas about a thing"],
  ["The engineer to ____ you spoke yesterday has left the company.", "whom", "who", "which", "whose", "after a preposition use ‘whom’ for a person"],
  ["Customers ____ buy two items get a third one free.", "who", "which", "whose", "whom", "‘who’ for people as the subject"],
  ["The city ____ the head office is located has a new airport.", "where", "which", "who", "whose", "‘where’ for a place"],
  ["The documents ____ were sent by courier arrived this morning.", "that", "who", "whose", "where", "‘that’ for things as the subject"],
  ["Ms. Ruiz is the person ____ advice helped us most.", "whose", "who", "whom", "which", "‘whose advice’ = her advice"],
  ["We need a supplier ____ can deliver at short notice.", "that", "whose", "where", "what", "‘that’ refers back to ‘a supplier’ (‘what’ cannot follow a noun)"],
]);

const gerundInfinitive = items("gerund-infinitive", 0, [
  ["The company decided ____ a new branch in Da Nang.", "to open", "opening", "open", "opened", "‘decide’ + to + verb"],
  ["Would you mind ____ the window?", "closing", "to close", "close", "closed", "‘mind’ + -ing"],
  ["We look forward to ____ you at the conference.", "meeting", "meet", "met", "have met", "‘look forward to’ + -ing (‘to’ is a preposition)"],
  ["Ms. Hall agreed ____ the presentation on Friday.", "to give", "giving", "give", "given", "‘agree’ + to + verb"],
  ["Please avoid ____ the lift during the fire drill.", "using", "to use", "use", "used", "‘avoid’ + -ing"],
  ["The manager suggested ____ the meeting until next week.", "postponing", "to postpone", "postpone", "postponed", "‘suggest’ + -ing"],
  ["Mr. Grant is interested in ____ the marketing team.", "joining", "to join", "join", "joined", "a preposition (‘in’) + -ing"],
  ["We hope ____ the project by the end of June.", "to finish", "finishing", "finish", "finished", "‘hope’ + to + verb"],
  ["The staff are used to ____ late on Fridays.", "working", "work", "worked", "have worked", "‘be used to’ + -ing"],
  ["Customers can save money by ____ online.", "booking", "book", "to book", "booked", "‘by’ + -ing shows how"],
  ["The director refused ____ the contract without changes.", "to sign", "signing", "sign", "signed", "‘refuse’ + to + verb"],
  ["I remember ____ the e-mail, but the client says she never received it.", "sending", "to send", "send", "sent", "‘remember’ + -ing = remember something you did"],
  ["The team managed ____ the deadline despite the problems.", "to meet", "meeting", "meet", "met", "‘manage’ + to + verb"],
  ["Thank you for ____ our survey.", "completing", "complete", "to complete", "completed", "‘thank you for’ + -ing"],
  ["The company plans ____ twenty new staff next year.", "to hire", "hiring", "hire", "hired", "‘plan’ + to + verb"],
]);

const comparison = items("comparison", 1, [
  ["This year's sales were ____ than last year's.", "higher", "high", "highest", "the highest", "‘than’ → comparative"],
  ["It is the ____ hotel in the city centre.", "most expensive", "more expensive", "expensive", "expensivest", "‘the … in’ → superlative; long adjectives use ‘most’"],
  ["The new model is twice as ____ as the old one.", "fast", "faster", "fastest", "the fastest", "‘as … as’ takes the base adjective"],
  ["Our prices are ____ than those of our competitors.", "lower", "low", "lowest", "the lowest", "‘than’ → comparative"],
  ["The second training session was ____ useful than the first.", "less", "least", "fewer", "little", "‘less’ + adjective + ‘than’"],
  ["This is by far the ____ project we have ever completed.", "largest", "larger", "large", "most large", "‘the … we have ever’ → superlative"],
  ["The more you practise, the ____ you will become.", "more confident", "most confident", "confident", "confidently", "‘the more …, the more …’"],
  ["Ms. Tan works ____ than anyone else in the department.", "harder", "hard", "hardest", "more hardly", "‘than’ → comparative of the adverb ‘hard’"],
  ["The train is not as ____ as the plane, but it is cheaper.", "quick", "quicker", "quickest", "quickly", "‘as … as’ with ‘be’ takes the base adjective"],
  ["Fewer people came this year, so the event was ____ than usual.", "quieter", "quiet", "quietest", "most quiet", "‘than’ → comparative"],
  ["Of the three offers, the one from Lin Logistics is the ____.", "best", "better", "good", "well", "‘of the three … the’ → superlative"],
  ["The repair took ____ time than we expected.", "more", "most", "many", "much", "‘than’ → comparative ‘more’ + noun"],
  ["Our new office is ____ from the station than the old one.", "farther", "far", "farthest", "the farthest", "‘than’ → comparative of ‘far’"],
  ["This laptop is ____ lighter than the previous model.", "much", "more", "most", "many", "‘much’ makes a comparative stronger"],
  ["The report was ____ than I thought it would be.", "shorter", "short", "shortest", "most short", "‘than’ → comparative"],
]);

const byPoint = [wordForm, tense, preposition, conjunction, pronoun, vocabulary, passive, relative, gerundInfinitive, comparison];

/** 15 sets of 10: each set takes one item from every tested point. */
export const b1Part5Sets: readonly Part5Set[] = Array.from({ length: 15 }, (_, setIndex): Part5Set => ({
  id: `exam-b1-part5-${String(setIndex + 1).padStart(2, "0")}`, kind: "part5", level: "B1",
  title: `Part 5 sentences · B1 set ${setIndex + 1}`,
  items: byPoint.map(list => list[setIndex]).map((item, index) => ({ ...item, id: `q${index + 1}-${item.id}` })),
}));
