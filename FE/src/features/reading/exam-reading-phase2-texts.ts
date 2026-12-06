import type { BlankPoint, MultiQuestion, MultiSet, Part6Blank, Part6Set, Passage, Phase2Level, TextType } from "./exam-reading";

// READING-005: original B1–B2 texts in the style of TOEIC Reading Part 6 (four blanks, one of them a whole sentence to
// insert) and Part 7 double and triple passages. Not official test material.

// ---- Part 6 with sentence insertion ----------------------------------------------------------------------------------
type BlankRow = [point: BlankPoint, correct: string, d1: string, d2: string, d3: string, clue: string];
let blankCounter = 0;
function part6(id: string, level: Phase2Level, title: string, textType: TextType, heading: string[] | undefined, paragraphs: string[], rows: BlankRow[]): Part6Set {
  const blanks: Part6Blank[] = rows.map(([point, correct, d1, d2, d3, clue], index) => {
    const position = (blankCounter++ * 3 + 2) % 4; const options = [d1, d2, d3]; options.splice(position, 0, correct);
    return { id: `b${index + 1}`, point, options: options as Part6Blank["options"], correctIndex: position, clue };
  });
  return { id, kind: "part6", level, title, textType, ...(heading ? { heading } : {}), paragraphs, blanks };
}

export const b1b2Part6Sets: readonly Part6Set[] = [
  part6("exam-b1-part6-car-park", "B1", "Text completion: car park repairs", "email", ["To: All staff", "From: Facilities team", "Subject: Car park repairs"], [
    "Please note that the staff car park on Lime Street will be closed [1] 3 to 7 March while the surface is repaired. During this time, employees may park in the public car park [2] is next to the train station.",
    "The company will cover the cost of parking for those five days. [3] Simply hand them to the reception desk, and the amount will be added to your next salary payment.",
    "We are sorry for any inconvenience and thank you for [4] patience.",
  ], [
    ["preposition", "from", "since", "during", "between", "‘from … to …’ gives the first and last day"],
    ["relative-clause", "which", "who", "where", "whose", "‘which’ refers to the car park (a thing) and is the subject of ‘is’"],
    ["sentence", "Please keep your parking receipts.", "The repairs were finished last year.", "Public transport is often faster.", "The train station is being rebuilt.", "the next sentence says ‘hand them to the reception desk’: ‘them’ = the receipts"],
    ["pronoun", "your", "you", "yours", "yourself", "a possessive adjective goes before ‘patience’"],
  ]),
  part6("exam-b1-part6-fitness-booking", "B1", "Text completion: a new booking system", "notice", ["Northgate Fitness Centre", "New booking system"], [
    "From 1 May, members will need to book all group classes online. Bookings [1] up to seven days in advance through our website or app.",
    "[2] If you cannot attend a class you have booked, please cancel it at least two hours before it starts so that another member can take your place. Members who miss three classes without cancelling [3] from booking for two weeks.",
    "Staff at the front desk will be happy to help you [4] the app if you have any difficulties.",
  ], [
    ["passive", "can be made", "can make", "making", "have made", "bookings are made by members → passive after ‘can’"],
    ["sentence", "Classes are often full, especially in the evenings.", "Our café sells healthy snacks and drinks.", "The swimming pool will be closed in May.", "Members can bring a friend for free.", "full classes explain why you should cancel ‘so that another member can take your place’"],
    ["passive", "will be stopped", "will stop", "stopping", "have stopped", "members receive the action (the centre stops them) → future passive"],
    ["preposition", "with", "for", "at", "on", "‘help someone with something’"],
  ]),
  part6("exam-b1-part6-office-cleaning", "B1", "Text completion: an office cleaning service", "advertisement", ["Bright Clean Office Services"], [
    "Is your office looking tired? Bright Clean [1] businesses in the city for over fifteen years. Our trained staff work in the evenings, so your business is never disturbed.",
    "We use only eco-friendly products, [2] are safe for people and pets. [3] New customers who sign up before 30 June will receive their first month at half price.",
    "Call us today for a free quote. Our prices are [4] than those of most other cleaning companies in the area.",
  ], [
    ["tense", "has served", "serves", "is serving", "will serve", "‘for over fifteen years’ up to now → present perfect"],
    ["relative-clause", "which", "who", "what", "where", "‘which’ refers to the products after a comma"],
    ["sentence", "We also have a special offer this month.", "Our staff wear blue uniforms.", "Some cleaning products can be dangerous.", "The city has many old offices.", "the next sentence describes the offer (half price for new customers)"],
    ["comparison", "lower", "low", "lowest", "the lowest", "‘than’ → comparative"],
  ]),
  part6("exam-b1-part6-bike-sharing", "B1", "Text completion: a bike-sharing scheme", "article", ["City news"], [
    "The city council has launched a bike-sharing scheme [1] aims to reduce traffic in the city centre. Two hundred bikes are now available at thirty stations.",
    "Users pay a small fee by [2] a code on the council's app. [3] After that, each additional half hour costs one dollar.",
    "So far, the scheme has been more popular [4] expected, with over 5,000 rides in the first week.",
  ], [
    ["relative-clause", "that", "who", "where", "what", "‘that’ refers to the scheme (a thing)"],
    ["gerund-infinitive", "scanning", "scan", "to scan", "scanned", "‘by’ + -ing shows how"],
    ["sentence", "The first thirty minutes of every ride are free.", "Bikes are also popular in many other cities.", "The app was designed by a local company.", "Some users prefer to walk to work.", "‘After that, each additional half hour’ needs a first period of time just before it"],
    ["comparison", "than", "as", "then", "that", "‘more popular than’"],
  ]),
  part6("exam-b1-part6-holiday-requests", "B1", "Text completion: summer holiday requests", "memo", ["MEMO", "To: All employees", "From: Human Resources", "Re: Summer holiday requests"], [
    "Summer is our busiest season, so we need to plan staffing carefully. Please submit your holiday requests [1] 15 April.",
    "Requests will be approved in the order they are received. [2] If two people from the same team ask for the same dates, the earlier request will have priority.",
    "Managers [3] all requests by 30 April. If you have any questions, please contact Ana Duarte, [4] handles holiday planning.",
  ], [
    ["preposition", "by", "until", "since", "at", "‘by’ + a deadline = not later than"],
    ["sentence", "This means that early requests are more likely to be accepted.", "Many employees travel abroad in the summer.", "The office will be painted in August.", "Our summer sales were excellent last year.", "it explains ‘in the order they are received’ and leads to ‘the earlier request will have priority’"],
    ["tense", "will review", "reviewed", "have reviewed", "were reviewing", "‘by 30 April’ is in the future"],
    ["relative-clause", "who", "which", "whose", "where", "‘who’ refers to a person (Ana Duarte)"],
  ]),
  part6("exam-b1-part6-out-of-stock", "B1", "Text completion: an order update", "email", ["To: Mr. Tom Wallace", "From: Customer Service, Homeware Direct", "Subject: Your order #4471"], [
    "Dear Mr. Wallace, thank you for your recent order. Unfortunately, the blue lamp you ordered is [1] out of stock.",
    "[2] We expect new stock to arrive on 12 May. You can either wait for the lamp [3] choose a similar model in green, which we can send today.",
    "Please let us know which option you prefer. We look forward to [4] from you.",
  ], [
    ["word-form", "currently", "current", "currency", "currents", "an adverb describes ‘out of stock’"],
    ["sentence", "We are very sorry for this delay.", "Blue is our most popular colour.", "Lamps should be switched off at night.", "Your order was sent last week.", "after the bad news, an apology comes before the new date"],
    ["conjunction", "or", "nor", "but", "so", "‘either … or’"],
    ["gerund-infinitive", "hearing", "hear", "to hear", "heard", "‘look forward to’ + -ing"],
  ]),
  part6("exam-b2-part6-office-design", "B2", "Text completion: how offices are changing", "article", ["Business"], [
    "As more companies allow staff to work from home part of the week, many are [1] their offices. Instead of rows of desks, new offices offer meeting rooms, quiet areas and open spaces for teamwork.",
    "A survey of 400 employers found that 60 percent have reduced the size of their offices [2] 2020. [3] Some firms have used the money they saved to improve technology for staff at home.",
    "However, not everyone is happy with the change. [4] who prefer a fixed desk say that shared spaces can be noisy.",
  ], [
    ["vocabulary", "redesigning", "reminding", "replying", "resigning", "to ‘redesign’ an office = to plan it again in a new way"],
    ["preposition", "since", "for", "during", "until", "‘since’ + a point in time with the present perfect"],
    ["sentence", "Smaller offices also mean lower rent.", "The survey was carried out online.", "Meeting rooms can be booked in advance.", "Some employees work in two different cities.", "the next sentence mentions ‘the money they saved’, so the gap must explain a saving"],
    ["pronoun", "Those", "Them", "Their", "Theirs", "‘those who’ = the people who"],
  ]),
  part6("exam-b2-part6-supplier-contract", "B2", "Text completion: a supplier contract", "email", ["To: Priya Nair", "From: Daniel Okoro", "Subject: Supplier contract"], [
    "Hi Priya, I have reviewed the contract from Kestrel Packaging. Overall, the terms are reasonable, [1] there are two points we should discuss before signing.",
    "First, the contract would [2] us to buy a minimum of 10,000 boxes per month. [3] I suggest asking for a lower minimum during the first six months.",
    "Second, the price can change every quarter. It would be safer to fix the price for at least a year. Let me know when you are free [4] talk about this.",
  ], [
    ["conjunction", "but", "so", "or", "because", "a contrast between ‘reasonable’ and ‘points we should discuss’"],
    ["vocabulary", "require", "insist", "depend", "rely", "‘require someone to do something’"],
    ["sentence", "That is more than we used in any month last year.", "Kestrel has offices in three countries.", "Our boxes are made of recycled paper.", "We signed a similar contract in 2019.", "it explains why the minimum is a problem, which leads to asking for a lower one"],
    ["gerund-infinitive", "to", "for", "of", "with", "‘be free to’ + verb"],
  ]),
  part6("exam-b2-part6-window-works", "B2", "Text completion: window replacement", "notice", ["Harbour View Apartments", "Notice to residents"], [
    "Work on the replacement of all windows in Block B [1] on Monday 9 September and is expected to last three weeks.",
    "Contractors will need access to each apartment for approximately half a day. [2] Residents who cannot be at home may leave a key with the building manager, [3] will sign a form confirming when it was received and returned.",
    "We regret the noise and disruption this work may cause. The new windows will make the apartments warmer and [4] to heat.",
  ], [
    ["tense", "will begin", "began", "has begun", "had begun", "the work has not started yet → future"],
    ["sentence", "You will receive a letter with your exact date and time.", "The new windows are made in Germany.", "Block A was built in 1985.", "Please keep your windows closed in winter.", "residents need to know when the contractors come before deciding whether they can be at home"],
    ["relative-clause", "who", "which", "whose", "where", "‘who’ refers to the building manager (a person)"],
    ["comparison", "cheaper", "cheap", "cheapest", "more cheap", "‘warmer and …’ → another comparative"],
  ]),
  part6("exam-b2-part6-food-waste-app", "B2", "Text completion: a food-waste app", "article", ["Technology"], [
    "A start-up in Ho Chi Minh City has developed an app that connects restaurants with customers [1] want to buy unsold food at a discount.",
    "Every evening, restaurants list meals that would otherwise be thrown away. Customers reserve them through the app and collect them before closing time. [2]",
    "Since its launch last year, the app [3] more than 40,000 meals. The company now plans to expand [4] other cities in the region.",
  ], [
    ["relative-clause", "who", "which", "whose", "where", "‘who’ refers to customers (people)"],
    ["sentence", "In this way, restaurants earn some money and less food is wasted.", "The founders studied computer science together.", "Many restaurants close at ten o'clock.", "The app is available in three languages.", "‘In this way’ sums up the process just described"],
    ["tense", "has saved", "saves", "saved", "will save", "‘since its launch’ up to now → present perfect"],
    ["preposition", "to", "at", "on", "for", "‘expand to’ new places"],
  ]),
  part6("exam-b2-part6-conference-registration", "B2", "Text completion: conference registration", "webpage", ["Asia Retail Forum 2027", "Registration information"], [
    "Registration for the Asia Retail Forum is now open. Participants who register before 31 January will [1] a 20 percent discount.",
    "The fee includes entry to all sessions, lunch on both days and the conference dinner. [2] Please indicate any dietary requirements when you complete the online form.",
    "Cancellations made more than 30 days before the event [3] in full. After that date, [4] refund can be given, but you may transfer your place to a colleague.",
  ], [
    ["vocabulary", "receive", "succeed", "award", "offer", "participants ‘receive’ a discount; the organizers offer it"],
    ["sentence", "Vegetarian and halal meals are available on request.", "The forum was first held in 2015.", "Speakers will be announced in March.", "The hotel has a large swimming pool.", "it is about meals, linking ‘lunch … dinner’ before and ‘dietary requirements’ after"],
    ["passive", "will be refunded", "will refund", "refunding", "refunded", "cancellations receive the action → future passive"],
    ["vocabulary", "no", "none", "not", "nothing", "‘no’ + noun = not any"],
  ]),
  part6("exam-b2-part6-hotel-review", "B2", "Text completion: a hotel review", "review", ["Guest review: The Riverside Hotel", "Rating: 4 out of 5"], [
    "I stayed at the Riverside Hotel for three nights on a business trip. The location is excellent: the hotel is within walking distance [1] the convention centre.",
    "My room was clean and quiet, although the Wi-Fi was [2] slow that I could not join video calls. [3] When I mentioned the problem, the staff moved me to a room near the router the same day.",
    "Breakfast was good but rather expensive. Overall, I would recommend this hotel to anyone [4] needs to stay near the convention centre.",
  ], [
    ["preposition", "of", "from", "to", "at", "‘within walking distance of’"],
    ["conjunction", "so", "too", "very", "such", "‘so + adjective + that’ gives a result"],
    ["sentence", "Fortunately, the reception team was very helpful.", "The hotel restaurant serves local dishes.", "I usually travel with my own laptop.", "The convention centre was built last year.", "‘Fortunately’ turns from the problem to the solution described next"],
    ["relative-clause", "who", "which", "whose", "whom", "‘who’ refers to ‘anyone’ (a person) as the subject"],
  ]),
];

// ---- Part 7 double and triple passages --------------------------------------------------------------------------------
let questionCounter = 0;
type Ref = [passage: number, text: string];
/** Four-option question; the correct answer moves through A–D in a fixed pattern. Refs are 1-based text numbers. */
function mq(id: string, prompt: string, correct: string, d1: string, d2: string, d3: string, ...refs: Ref[]): MultiQuestion {
  const position = (questionCounter++ * 3 + 1) % 4; const options = [d1, d2, d3]; options.splice(position, 0, correct);
  return { id, prompt, options: options as MultiQuestion["options"], correctIndex: position, evidence: refs.map(([passage, text]) => ({ passage: passage - 1, text })) };
}
const text = (textType: TextType, heading: string[] | undefined, paragraphs: string[]): Passage => ({ textType, ...(heading ? { heading } : {}), paragraphs });
const multi = (id: string, level: Phase2Level, title: string, passages: Passage[], questions: MultiQuestion[]): MultiSet => ({ id, kind: "multi", level, title, passages, questions });

export const multiSets: readonly MultiSet[] = [
  multi("exam-b1-part7-cafe-job", "B1", "Double passage: a café job", [
    text("advertisement", ["Greenleaf Café — We're hiring!"], [
      "Greenleaf Café is looking for a part-time barista to work weekends. No experience is necessary, as full training will be provided. Applicants must be available on Saturdays and Sundays from 7 a.m. to 2 p.m.",
      "The position pays $15 per hour, and staff receive free meals during each shift. To apply, send a short letter and your CV to manager@greenleafcafe.com by 20 October.",
    ]),
    text("email", ["To: manager@greenleafcafe.com", "From: Lucas Moreau", "Date: 18 October", "Subject: Weekend barista position"], [
      "Dear Manager, I am writing to apply for the weekend barista position advertised on your website. I am a university student, and I worked in a bakery for six months last year, so I am used to serving customers.",
      "I am available every Saturday and Sunday, but on Sundays I can only start at 9 a.m. because of my bus schedule. I have attached my CV. Thank you for considering my application.",
    ]),
  ], [
    mq("training", "What is stated about the position?", "Training will be given.", "It is a full-time job.", "Experience is required.", "It is during the week.", [1, "full training will be provided"]),
    mq("benefit", "What do employees receive besides their pay?", "Free meals", "A bus pass", "Extra holidays", "A uniform", [1, "staff receive free meals during each shift"]),
    mq("bakery", "Why does Mr. Moreau mention a bakery?", "To show that he has served customers before", "To explain why he is leaving his job", "To recommend a product", "To give his address", [2, "I worked in a bakery for six months last year, so I am used to serving customers"]),
    mq("requirement", "Which requirement in the advertisement does Mr. Moreau fail to meet?", "The Sunday starting time", "The application deadline", "The Saturday hours", "Previous experience", [1, "from 7 a.m. to 2 p.m."], [2, "on Sundays I can only start at 9 a.m."]),
    mq("deadline", "What is true about Mr. Moreau's application?", "It was sent before the deadline.", "It was sent by post.", "It does not include a CV.", "It is for a full-time job.", [2, "Date: 18 October"], [1, "by 20 October"]),
  ]),
  multi("exam-b1-part7-ferry-trip", "B1", "Double passage: a ferry trip", [
    text("schedule", ["Harbor Ferries — Weekend timetable (from 1 June)"], [
      "Departures from City Pier to Pearl Island: 8:00, 10:30, 13:00, 15:30 and 18:00. The crossing takes 45 minutes.",
      "Return trips from Pearl Island leave at 9:00, 11:30, 14:00, 16:30 and 19:00. Bicycles may be taken on board for an extra $3. Tickets can be bought online or at the pier.",
    ]),
    text("email", ["To: Sofia Lindqvist", "From: Mark Chu", "Subject: Saturday trip"], [
      "Hi Sofia, I have booked tickets for our team trip to Pearl Island on Saturday. We will take the 10:30 ferry, so please meet at City Pier at 10:15.",
      "I booked the last return trip of the day, so we will have plenty of time for lunch and the walking tour. Jin wants to bring her bicycle, so I paid the extra fee for her. See you there! Mark",
    ]),
  ], [
    mq("crossing", "How long is the ferry crossing?", "45 minutes", "30 minutes", "One hour", "Two hours", [1, "The crossing takes 45 minutes."]),
    mq("purpose", "Why did Mr. Chu write the e-mail?", "To give details of a team trip", "To cancel a booking", "To complain about a ferry", "To ask about ticket prices", [2, "I have booked tickets for our team trip to Pearl Island on Saturday."]),
    mq("arrive", "At what time will the team arrive at Pearl Island?", "At 11:15", "At 10:15", "At 10:30", "At 11:30", [2, "We will take the 10:30 ferry"], [1, "The crossing takes 45 minutes."]),
    mq("return", "When will the team leave Pearl Island?", "At 19:00", "At 18:00", "At 16:30", "At 14:00", [2, "I booked the last return trip of the day"], [1, "Return trips from Pearl Island leave at 9:00, 11:30, 14:00, 16:30 and 19:00."]),
    mq("bicycle", "How much extra did Mr. Chu pay for Jin's bicycle?", "$3", "$15", "$5", "Nothing", [1, "Bicycles may be taken on board for an extra $3."], [2, "I paid the extra fee for her"]),
  ]),
  multi("exam-b1-part7-library-workshop", "B1", "Triple passage: library computer workshops", [
    text("notice", ["Westfield Public Library", "Free digital skills workshops"], [
      "This spring, the library is offering free workshops for adults who want to improve their computer skills. Each workshop lasts two hours and is limited to twelve people.",
      "Workshop A: Using e-mail safely (Tuesdays, 10 a.m.). Workshop B: Making simple spreadsheets (Wednesdays, 6 p.m.). Workshop C: Video calls with family and friends (Saturdays, 11 a.m.). Register at the front desk or on our website.",
    ]),
    text("form", ["Registration form"], [
      "Name: Helen Brooks. Workshop: B. Preferred date: 12 March. Do you need to borrow a laptop? Yes. Comments: I have never used a spreadsheet before, but I need to keep records for my small business.",
    ]),
    text("email", ["To: Helen Brooks", "From: Westfield Public Library", "Subject: Your workshop booking"], [
      "Dear Ms. Brooks, thank you for registering. Unfortunately, the workshop on 12 March is already full. We have reserved a place for you on 19 March at the same time instead.",
      "A laptop will be ready for you when you arrive. If the new date is not convenient, please call us on 555-0142.",
    ]),
  ], [
    mq("size", "What is indicated about the workshops?", "Each one is for a small group.", "They are only for library staff.", "They cost $12.", "They take place online.", [1, "is limited to twelve people"]),
    mq("reason", "Why does Ms. Brooks want to attend?", "To keep records for her business", "To talk with her family", "To find a new job", "To send e-mails safely", [2, "I need to keep records for my small business"]),
    mq("time", "At what time does Ms. Brooks's workshop start?", "6 p.m.", "10 a.m.", "11 a.m.", "2 p.m.", [2, "Workshop: B."], [1, "Workshop B: Making simple spreadsheets (Wednesdays, 6 p.m.)."]),
    mq("problem", "What problem does the library mention?", "The date she chose has no places left.", "No laptops are available.", "The workshop was cancelled.", "Her form was incomplete.", [3, "the workshop on 12 March is already full"]),
    mq("provide", "What will the library provide for Ms. Brooks?", "A laptop", "A free book", "A spreadsheet guide", "A parking space", [2, "Do you need to borrow a laptop? Yes."], [3, "A laptop will be ready for you when you arrive."]),
  ]),
  multi("exam-b1-part7-water-bottle", "B1", "Double passage: a product review and reply", [
    text("review", ["Customer review: AquaPure water bottle", "Rating: 3 out of 5"], [
      "I bought this bottle because it promises to keep drinks cold for 24 hours. It does keep water cold all day, and I like the light weight. However, after two weeks the lid started to leak, and water got into my bag.",
      "I contacted the shop where I bought it, but they told me to write to the company directly. I hope they can help. — Omar Haddad",
    ]),
    text("email", ["To: Omar Haddad", "From: AquaPure Customer Care", "Subject: Your review"], [
      "Dear Mr. Haddad, we were sorry to read about the problem with your bottle. All AquaPure bottles have a one-year guarantee, so we will send you a new lid free of charge.",
      "We have recently improved the design of our lids, and the new version should not leak. Please reply with your postal address, and it will be posted within three working days.",
    ]),
  ], [
    mq("like", "What does Mr. Haddad like about the bottle?", "It is light.", "It is cheap.", "It has a handle.", "It is easy to clean.", [1, "I like the light weight"]),
    mq("problem", "What problem did Mr. Haddad have?", "The lid leaked.", "The bottle broke.", "Drinks did not stay cold.", "The colour faded.", [1, "after two weeks the lid started to leak"]),
    mq("contact", "Why did Mr. Haddad contact the company?", "The shop told him to.", "The bottle was a gift.", "He wanted a different colour.", "He could not find the shop.", [1, "they told me to write to the company directly"]),
    mq("free", "Why will AquaPure send a new lid at no cost?", "The bottle is still under guarantee.", "Mr. Haddad paid extra.", "The shop asked the company to.", "Mr. Haddad wrote a positive review.", [2, "All AquaPure bottles have a one-year guarantee"], [1, "after two weeks the lid started to leak"]),
    mq("next", "What should Mr. Haddad do next?", "Send his postal address", "Return the bottle", "Visit the shop", "Pay for postage", [2, "Please reply with your postal address"]),
  ]),
  multi("exam-b1-part7-staff-picnic", "B1", "Triple passage: the staff picnic", [
    text("notice", ["Staff Summer Picnic"], [
      "Join us for our annual staff picnic on Saturday 14 June at Lakeside Park, from 12 p.m. to 5 p.m. Food and drinks will be provided, and family members are welcome.",
      "There will be games for children, a football match and live music. Please tell Rosa Lim in the events team how many guests you will bring by 6 June.",
    ]),
    text("email", ["To: Rosa Lim", "From: Kevin Tran", "Date: 4 June", "Subject: Picnic"], [
      "Hi Rosa, my wife and our two children would love to come to the picnic, so there will be four of us. My son is vegetarian; will there be any vegetarian food? Also, I play the guitar and would be happy to perform a few songs if you need more musicians. Kevin",
    ]),
    text("email", ["To: All staff", "From: Rosa Lim", "Date: 12 June", "Subject: Picnic update"], [
      "Because heavy rain is expected on Saturday, the picnic will now be held in the company canteen instead of Lakeside Park. The date and times have not changed.",
      "The football match has been cancelled, but the music and children's games will go ahead. Vegetarian dishes will be available for everyone who asked for them.",
    ]),
  ], [
    mq("who", "Who may attend the picnic?", "Employees and their families", "Only managers", "Only the events team", "Customers", [1, "family members are welcome"]),
    mq("reply", "What is suggested about Mr. Tran's e-mail?", "It was sent before the deadline.", "It was sent to all staff.", "It cancels his booking.", "It was sent after the picnic.", [2, "Date: 4 June"], [1, "by 6 June"]),
    mq("offer", "What does Mr. Tran offer to do?", "Play music", "Bring food", "Organize games", "Drive guests", [2, "I play the guitar and would be happy to perform a few songs"]),
    mq("place", "Why has the picnic location changed?", "Bad weather is expected.", "The park is closed.", "More guests are coming.", "The canteen is cheaper.", [3, "Because heavy rain is expected on Saturday"]),
    mq("cancelled", "Which planned activity will no longer take place?", "The football match", "The live music", "The children's games", "Lunch", [3, "The football match has been cancelled"]),
  ]),
  multi("exam-b2-part7-expense-policy", "B2", "Double passage: a new expense policy", [
    text("memo", ["MEMO", "To: All staff", "From: Finance Department", "Re: New travel expense policy"], [
      "From 1 September, all travel expenses must be submitted through the new online system, ExpenseHub, within 30 days of the trip. Paper forms will no longer be accepted.",
      "Hotel costs will be reimbursed up to $150 per night in most cities and up to $220 per night in London, New York and Tokyo. Receipts are required for any single expense over $25.",
      "Employees who have not yet attended an ExpenseHub training session should book one through the staff portal.",
    ]),
    text("email", ["To: Finance Department", "From: Grace Mensah", "Date: 3 September", "Subject: Question about my trip"], [
      "Hello, I returned from a sales conference in Tokyo on 28 August. My hotel cost $205 per night, and I have all my receipts except one for a taxi, which cost $18.",
      "Since my trip ended before the new policy started, should I use a paper form or ExpenseHub? I have not been able to attend a training session yet, so any advice would be appreciated.",
    ]),
  ], [
    mq("purpose", "What is the main purpose of the memo?", "To explain changes to how expenses are claimed", "To announce a sales conference", "To reduce the number of business trips", "To introduce new staff", [1, "all travel expenses must be submitted through the new online system, ExpenseHub"]),
    mq("hotel", "What is indicated about Ms. Mensah's hotel cost?", "It is within the limit for that city.", "It is above the limit for that city.", "It was paid by the conference.", "It has no receipt.", [2, "My hotel cost $205 per night"], [1, "up to $220 per night in London, New York and Tokyo"]),
    mq("taxi", "Why is the missing taxi receipt not a problem?", "The amount is under $25.", "Taxis are not reimbursed.", "She paid by card.", "The trip was in Tokyo.", [2, "one for a taxi, which cost $18"], [1, "Receipts are required for any single expense over $25."]),
    mq("unsure", "What is Ms. Mensah unsure about?", "Which system to use for her claim", "How much the conference cost", "Where to stay in Tokyo", "Who should receive her receipts", [2, "should I use a paper form or ExpenseHub?"]),
    mq("advice", "What will Ms. Mensah most likely be advised to do?", "Book a training session on the staff portal", "Travel again in September", "Ask the hotel for a refund", "Submit a paper form", [1, "should book one through the staff portal"], [2, "I have not been able to attend a training session yet"]),
  ]),
  multi("exam-b2-part7-coworking", "B2", "Triple passage: a co-working space", [
    text("webpage", ["The Workshop — Flexible office space"], [
      "The Workshop offers desks and private rooms in the heart of the business district. Members have 24-hour access, high-speed internet and free coffee.",
      "Membership options: Flexible desk — $180 per month (any free desk, Monday to Friday). Fixed desk — $260 per month (your own desk and a locker, seven days a week). Private office — from $650 per month (for teams of two to six people).",
      "All members may use the meeting rooms for up to four hours a month at no extra cost. Additional hours are charged at $20 per hour.",
    ]),
    text("email", ["To: info@theworkshop.com", "From: Daniela Costa", "Subject: Membership enquiry"], [
      "Hello, I am a freelance designer and I currently work from home, but I need a quiet place to meet clients. I usually work on weekends as well as weekdays, and I need somewhere to store my drawing equipment.",
      "I would also need a meeting room for about six hours each month. Could you tell me which membership would suit me and what the total monthly cost would be?",
    ]),
    text("email", ["To: Daniela Costa", "From: Tom Akers, The Workshop", "Subject: RE: Membership enquiry"], [
      "Dear Ms. Costa, thank you for your interest in The Workshop. Based on your needs, I would recommend our fixed desk membership. With the extra meeting room time you mentioned, your monthly total would be $300.",
      "I would be happy to show you around. We are offering a free one-week trial to new members who visit before the end of the month.",
    ]),
  ], [
    mq("included", "What is available to all members at no extra cost?", "Coffee", "A locker", "A private office", "Unlimited meeting room use", [1, "high-speed internet and free coffee"]),
    mq("why", "Why does Ms. Costa want a membership?", "She needs a place to meet clients.", "Her home is being repaired.", "She is starting a team.", "She wants faster internet.", [2, "I need a quiet place to meet clients"]),
    mq("fixed", "Why does Mr. Akers most likely recommend the fixed desk?", "It includes storage and weekend access.", "It is the cheapest option.", "It comes with a private office.", "It includes unlimited meeting rooms.", [2, "I usually work on weekends as well as weekdays, and I need somewhere to store my drawing equipment."], [1, "your own desk and a locker, seven days a week"]),
    mq("total", "How was the $300 total calculated?", "$260 plus two extra meeting room hours", "$180 plus six meeting room hours", "$260 plus a one-week trial", "$650 minus a discount", [1, "Additional hours are charged at $20 per hour."], [3, "your monthly total would be $300"]),
    mq("offer", "What does Mr. Akers offer?", "A free trial week", "A lower monthly price", "A free locker", "A meeting with other designers", [3, "We are offering a free one-week trial to new members who visit before the end of the month."]),
  ]),
  multi("exam-b2-part7-food-festival", "B2", "Double passage: a food festival", [
    text("article", ["Riverside Food Festival returns"], [
      "After a two-year break, the Riverside Food Festival will return on 22–24 August. Organizers expect more than 30,000 visitors over the three days, making it one of the largest events in the region.",
      "This year, the festival will move from the city square to Riverside Park, which has room for 120 food stalls compared with 80 in the square. Stall applications open on 1 May and close on 31 May, and priority will be given to local businesses.",
      "To reduce waste, all vendors will be required to use reusable or compostable plates and cutlery.",
    ]),
    text("email", ["To: Festival organizers", "From: Minh Pham, Pho Corner", "Date: 15 May", "Subject: Stall application"], [
      "Dear organizers, I run a small noodle restaurant two streets from Riverside Park, and I would like to apply for a stall at this year's festival. We had a stall at the last festival in the city square, and it was very popular.",
      "Could you tell me whether there is any financial help for small vendors to buy compostable plates? We currently use plastic ones.",
    ]),
  ], [
    mq("move", "Why will the festival be held in a new location?", "There is space for more stalls.", "The square is being rebuilt.", "Fewer visitors are expected.", "The park is closer to the river.", [1, "which has room for 120 food stalls compared with 80 in the square"]),
    mq("priority", "What is suggested about Pho Corner?", "It may be given priority.", "It has never had a festival stall.", "It is located in another city.", "It sells only drinks.", [2, "I run a small noodle restaurant two streets from Riverside Park"], [1, "priority will be given to local businesses"]),
    mq("timing", "What is true about Mr. Pham's application?", "It was sent while applications were open.", "It was sent after the deadline.", "It was sent before applications opened.", "It was sent by post.", [2, "Date: 15 May"], [1, "Stall applications open on 1 May and close on 31 May"]),
    mq("last", "When did Pho Corner last have a stall at the festival?", "Before the two-year break", "Last month", "Every year without a break", "Never", [2, "We had a stall at the last festival in the city square"], [1, "After a two-year break"]),
    mq("change", "What change will Pho Corner need to make?", "Stop using plastic plates", "Move its restaurant", "Hire more staff", "Open on weekends", [1, "all vendors will be required to use reusable or compostable plates and cutlery"], [2, "We currently use plastic ones."]),
  ]),
  multi("exam-b2-part7-print-invoice", "B2", "Triple passage: an invoice problem", [
    text("invoice", ["BrightPrint Ltd — Invoice No. 2291", "Customer: Lotus Travel Agency", "Date: 2 October"], [
      "500 colour brochures (A4) — $400. 200 posters (A3) — $260. Express delivery — $40. Total: $700. Payment is due within 14 days.",
    ]),
    text("email", ["To: accounts@brightprint.com", "From: Aiko Sato, Lotus Travel Agency", "Date: 4 October", "Subject: Invoice No. 2291"], [
      "Hello, we received our order yesterday, two days later than promised. We paid for express delivery because we needed the brochures for a travel fair on 2 October, so they arrived too late to be used there.",
      "In addition, we ordered 250 posters, not 200. Could you please correct the invoice and remove the delivery charge?",
    ]),
    text("email", ["To: Aiko Sato", "From: Ben Harlow, BrightPrint Ltd", "Date: 5 October", "Subject: RE: Invoice No. 2291"], [
      "Dear Ms. Sato, I apologize for the late delivery. Our courier had a problem with one of its vans. We have removed the express delivery charge from your invoice.",
      "You are right about the posters. The remaining 50 will be printed and delivered to you free of charge by 9 October, and you will only be charged for those you have received. A corrected invoice is attached.",
    ]),
  ], [
    mq("total", "What is the total amount on the original invoice?", "$700", "$660", "$400", "$740", [1, "Total: $700."]),
    mq("unhappy", "Why is Ms. Sato unhappy with the delivery?", "It arrived after an event.", "Some items were damaged.", "It was sent to the wrong office.", "The colours were wrong.", [2, "so they arrived too late to be used there"]),
    mq("mistake", "What mistake did BrightPrint make with the order?", "It sent too few posters.", "It printed the wrong brochures.", "It used the wrong paper size.", "It sent the order to a travel fair.", [2, "we ordered 250 posters, not 200"], [1, "200 posters (A3) — $260."]),
    mq("cause", "According to Mr. Harlow, what caused the delay?", "A problem with a delivery van", "A shortage of paper", "A mistake in the address", "A busy printing schedule", [3, "Our courier had a problem with one of its vans."]),
    mq("remaining", "What will happen to the remaining 50 posters?", "They will be delivered at no extra cost.", "They will be sent by express delivery for $40.", "They will be collected by Ms. Sato.", "They will be removed from the order.", [3, "The remaining 50 will be printed and delivered to you free of charge by 9 October"]),
  ]),
  multi("exam-b2-part7-mentoring", "B2", "Double passage: a mentoring programme", [
    text("notice", ["Kestrel Bank — Mentoring Programme 2027"], [
      "Kestrel Bank's mentoring programme pairs employees in their first two years with experienced managers. Mentors and mentees meet once a month for a year to discuss career goals, skills and challenges.",
      "This year, places are available in three departments: Risk, Marketing and Information Technology. Applicants should submit a one-page statement explaining what they hope to gain. The selection committee will announce the results on 15 February.",
    ]),
    text("email", ["To: Mentoring Committee", "From: Nadia Rahman", "Date: 20 January", "Subject: Application"], [
      "Dear Committee, I joined Kestrel Bank eighteen months ago as a data analyst in the Information Technology department. I would like to develop my presentation skills and learn more about how decisions are made at management level.",
      "My one-page statement is attached. I am also interested in moving to the Marketing department in the future, so if possible, I would welcome a mentor from that area.",
    ]),
  ], [
    mq("purpose", "What is the purpose of the programme?", "To support newer employees", "To hire new managers", "To train customers", "To reduce the number of departments", [1, "pairs employees in their first two years with experienced managers"]),
    mq("often", "How often do mentors and mentees meet?", "Once a month", "Once a week", "Twice a year", "Every day", [1, "meet once a month for a year"]),
    mq("eligible", "Why can Ms. Rahman apply for the programme?", "She has worked at the bank for less than two years.", "She is a manager.", "She works in the Risk department.", "She has written a long report.", [2, "I joined Kestrel Bank eighteen months ago"], [1, "pairs employees in their first two years with experienced managers"]),
    mq("attached", "What has Ms. Rahman included with her e-mail?", "A short written statement", "A letter from her manager", "Her presentation slides", "A list of mentors", [2, "My one-page statement is attached."], [1, "Applicants should submit a one-page statement explaining what they hope to gain."]),
    mq("request", "What does Ms. Rahman request?", "A mentor from the Marketing department", "A move to the Risk department", "An earlier results date", "A meeting every week", [2, "I would welcome a mentor from that area"]),
  ]),
];
