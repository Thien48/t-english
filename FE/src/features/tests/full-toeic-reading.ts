import type { ToeicReadingForm } from "./full-toeic";

// COURSE-004-AC2: one original TOEIC-format Reading form (items 101–200). Original practice material in the style of the
// public format; people, companies and places are invented. Not official ETS material.
const p5 = (n: number, prompt: string, options: string[], answer: number, evidence: string) => ({ n, prompt, options, answer, evidence });
const insert = "Choose the sentence that best fits the blank.";

export const toeicReadingForm: ToeicReadingForm = {
  id: "toeic-full-r1",
  part5: [
    p5(101, "Ms. Park asked the team members to submit ------- expense reports by Friday.", ["they", "their", "them", "theirs"], 1, "A possessive adjective comes before a noun (their reports)."),
    p5(102, "The new software allows staff to track orders more ------- than before.", ["efficient", "efficiency", "efficiently", "efficiencies"], 2, "An adverb describes the verb track (track more efficiently)."),
    p5(103, "All visitors must sign in at the front desk ------- entering the laboratory.", ["before", "during", "until", "since"], 0, "Signing in happens first: before + -ing."),
    p5(104, "The quarterly sales figures ------- at next Monday's meeting.", ["presented", "will be presented", "were presenting", "have presented"], 1, "Future time (next Monday) and figures receive the action: future passive."),
    p5(105, "Because of high demand, the workshop has been moved to a ------- room than originally planned.", ["large", "largest", "largely", "larger"], 3, "\"than\" needs a comparative adjective."),
    p5(106, "Mr. Diaz has worked in the accounting department ------- 2019.", ["for", "since", "from", "at"], 1, "Present perfect with a starting point in time: since."),
    p5(107, "Customers can return any item within thirty days ------- they keep the receipt.", ["as long as", "even though", "unless", "whereas"], 0, "A condition: as long as = only if."),
    p5(108, "The hotel's conference facilities are ------- to guests free of charge.", ["capable", "possible", "eligible", "available"], 3, "available to someone = can be used by them."),
    p5(109, "Please contact the IT help desk if you have any ------- logging in to the system.", ["difficult", "difficulty", "difficultly", "more difficult"], 1, "After any, a noun is needed: have difficulty doing something."),
    p5(110, "The marketing team ------- the campaign results when the director arrived.", ["reviews", "has reviewed", "will review", "was reviewing"], 3, "An action in progress when another past action happened: past continuous."),
    p5(111, "Neither the manager ------- her assistant was available to answer questions.", ["or", "and", "nor", "but"], 2, "neither ... nor."),
    p5(112, "The company plans to expand ------- operations into South America next year.", ["it's", "itself", "it", "its"], 3, "A possessive before the noun operations: its (it's = it is)."),
    p5(113, "Applicants should have at least three years of ------- in customer service.", ["experience", "experienced", "experiencing", "experiences"], 0, "years of experience: uncountable noun."),
    p5(114, "The shipment was delayed ------- a problem at the port.", ["because", "although", "due to", "so that"], 2, "A noun phrase (a problem) follows: due to, not because."),
    p5(115, "Ms. Ito is responsible ------- training new sales representatives.", ["to", "on", "for", "with"], 2, "responsible for + -ing."),
    p5(116, "If the weather ------- good tomorrow, the company picnic will take place in Elm Park.", ["is", "will be", "was", "were"], 0, "First conditional: if + present simple, will + verb."),
    p5(117, "Mr. Grant's proposal was the ------- of all those submitted to the committee.", ["more detailed", "most detailed", "detail", "detailing"], 1, "the ... of all: superlative."),
    p5(118, "Employees ------- to work from home on Fridays must inform their supervisors in advance.", ["wish", "wishes", "wishing", "wished"], 2, "A reduced relative clause: employees who wish = employees wishing."),
    p5(119, "The factory has ------- reduced its energy use by installing solar panels.", ["significance", "significant", "signify", "significantly"], 3, "An adverb before the verb reduced."),
    p5(120, "Our customer service line is open twenty-four hours a day, seven days a week, ------- holidays.", ["including", "include", "included", "includes"], 0, "including + noun = and also."),
    p5(121, "The board of directors will ------- a decision on the merger by the end of the month.", ["do", "make", "give", "set"], 1, "Collocation: make a decision."),
    p5(122, "Ms. Novak had already left the office ------- the client called.", ["while", "as soon as", "until", "by the time"], 3, "Past perfect + by the time: the first action was finished before the second."),
    p5(123, "The new branch manager is known for her ------- approach to solving problems.", ["create", "creative", "creatively", "creation"], 1, "An adjective describes the noun approach."),
    p5(124, "Tickets for the concert can be purchased online ------- at the box office.", ["either", "nor", "both", "or"], 3, "Two alternatives joined: online or at the box office."),
    p5(125, "The survey results were ------- than the research team had expected.", ["good", "best", "better", "well"], 2, "\"than\" needs the comparative: better."),
    p5(126, "------- the heavy traffic, most staff arrived at the conference on time.", ["Despite", "Although", "Because", "Even if"], 0, "Contrast with a noun phrase: despite (although needs a clause)."),
    p5(127, "Please read the safety instructions ------- before operating the machine.", ["care", "careful", "carefully", "caring"], 2, "An adverb describes the verb read."),
    p5(128, "The new office chairs, ------- were ordered last month, finally arrived today.", ["who", "which", "what", "where"], 1, "A non-defining relative clause about things: which."),
    p5(129, "Only employees with a security pass are ------- to enter the server room.", ["allowed", "let", "possible", "permission"], 0, "be allowed to + verb."),
    p5(130, "Mr. Chowdhury will ------- the sales team while Ms. Bell is on leave.", ["overlook", "overcome", "oversee", "overdo"], 2, "oversee = manage (overlook = fail to notice)."),
  ],
  part6: [
    { title: "E-mail · To: All staff · From: Facilities · Subject: Third-floor kitchen", paragraphs: [
      "Please note that the third-floor kitchen will be closed from 4 to 15 March while it is -- (131) --. During this time, staff may use the kitchen on the second floor. -- (132) -- We apologize for any inconvenience.",
      "The new kitchen will have a larger seating area and two additional coffee machines. -- (133) --, it will include a quiet room where employees can take short breaks. If you have any questions, please -- (134) -- Ana Reyes in Facilities.",
    ], items: [
      { n: 131, prompt: "Blank (131)", options: ["renovate", "renovating", "being renovated", "to renovate"], answer: 2, evidence: "The kitchen receives the action, in progress: while it is being renovated." },
      { n: 132, prompt: `Blank (132) · ${insert}`, options: ["The second-floor kitchen will be open from 8 A.M. to 6 P.M.", "The new coffee machines were very expensive.", "Please submit your expense reports by Friday.", "The third floor will reopen next year."], answer: 0, evidence: "The sentence before tells staff to use the second-floor kitchen; its opening hours follow." },
      { n: 133, prompt: "Blank (133)", options: ["However", "In addition", "Instead", "Otherwise"], answer: 1, evidence: "Another new feature is added: in addition." },
      { n: 134, prompt: "Blank (134)", options: ["contacting", "contacted", "to contact", "contact"], answer: 3, evidence: "An imperative after please: please contact." },
    ] },
    { title: "Advertisement · Brightway Cleaning Services", paragraphs: [
      "Is your office looking tired? Brightway has been -- (135) -- businesses in Lakeside County for over fifteen years. Our trained teams work in the evenings, so your staff can work without -- (136) --.",
      "We use only environmentally friendly products. -- (137) -- Call us this month to receive a free estimate and 20 percent off your first cleaning. This offer is -- (138) -- to new customers.",
    ], items: [
      { n: 135, prompt: "Blank (135)", options: ["serve", "served", "serving", "service"], answer: 2, evidence: "Present perfect continuous: has been serving ... for over fifteen years." },
      { n: 136, prompt: "Blank (136)", options: ["interrupt", "interruption", "interrupted", "interruptive"], answer: 1, evidence: "A noun after the preposition without." },
      { n: 137, prompt: `Blank (137) · ${insert}`, options: ["They are safe for people, pets and plants.", "Our office is closed on weekends.", "Many staff work late in the evenings.", "The estimate was higher than expected."], answer: 0, evidence: "\"They\" refers to the environmentally friendly products in the sentence before." },
      { n: 138, prompt: "Blank (138)", options: ["limits", "limiting", "limited", "limitation"], answer: 2, evidence: "be limited to = only for." },
    ] },
    { title: "Memo · To: All employees · Re: Booking business travel", paragraphs: [
      "From 1 May, all business travel must be booked through our new online system, TripDesk. -- (139) --, employees booked their own flights and hotels and then claimed the costs. The new system will save time -- (140) -- it compares prices from many airlines automatically.",
      "Training sessions will be held in the main conference room next week. -- (141) -- Employees who cannot attend may watch a recording on the intranet. Please direct any questions -- (142) -- the finance office.",
    ], items: [
      { n: 139, prompt: "Blank (139)", options: ["Consequently", "Previously", "Similarly", "Eventually"], answer: 1, evidence: "The past way of booking is contrasted with the new system: previously." },
      { n: 140, prompt: "Blank (140)", options: ["because", "despite", "so that", "unless"], answer: 0, evidence: "The comparison of prices is the reason it saves time." },
      { n: 141, prompt: `Blank (141) · ${insert}`, options: ["The airline lost my luggage last year.", "Hotels are more expensive in summer.", "The finance office moved last month.", "Each session will last about forty-five minutes."], answer: 3, evidence: "It gives a detail about the training sessions just mentioned." },
      { n: 142, prompt: "Blank (142)", options: ["at", "to", "of", "from"], answer: 1, evidence: "direct questions to someone." },
    ] },
    { title: "Article · Greenfield Library Opens Digital Studio", paragraphs: [
      "GREENFIELD — The Greenfield Public Library has opened a digital studio on its ground floor. The studio -- (143) -- computers with design software, a sound booth and a 3D printer. Library members can book the studio for up to two hours a day. -- (144) --",
      "Head librarian Marta Silva said the studio was paid for by a grant from a local technology company. \"We want everyone to have -- (145) -- to tools that are usually too expensive,\" she said. Free introductory classes will be offered -- (146) -- Saturday morning in June.",
    ], items: [
      { n: 143, prompt: "Blank (143)", options: ["include", "includes", "including", "to include"], answer: 1, evidence: "The singular subject The studio needs a present verb: includes." },
      { n: 144, prompt: `Blank (144) · ${insert}`, options: ["The library was built in 1965.", "3D printers are becoming cheaper.", "Bookings can be made online or at the front desk.", "The grant was rejected last year."], answer: 2, evidence: "It continues the information about booking the studio." },
      { n: 145, prompt: "Blank (145)", options: ["access", "accessible", "accessed", "accessibly"], answer: 0, evidence: "have access to: a noun after have." },
      { n: 146, prompt: "Blank (146)", options: ["all", "whole", "many", "every"], answer: 3, evidence: "every + singular noun (every Saturday morning)." },
    ] },
  ],
  part7: [
    { title: "Text messages", documents: [[
      "Leah Brooks [9:12 A.M.]: Hi Omar, I'm at the train station, but my train to Bristol has been canceled. The next one leaves at 11:05.",
      "Omar Haddad [9:14 A.M.]: Oh no. The client meeting starts at 11:30.",
      "Leah Brooks [9:15 A.M.]: I know. Could you start without me? The slides are in the shared folder.",
      "Omar Haddad [9:16 A.M.]: Sure thing. I'll present the first part, and you can join for the budget section.",
      "Leah Brooks [9:17 A.M.]: Perfect. I'll call in from the train.",
    ]], items: [
      { n: 147, prompt: "Why did Ms. Brooks write to Mr. Haddad?", options: ["To report a travel problem", "To ask for directions", "To change a meeting room", "To request a budget"], answer: 0, evidence: "My train to Bristol has been canceled." },
      { n: 148, prompt: "At 9:16 A.M., what does Mr. Haddad most likely mean when he writes, \"Sure thing\"?", options: ["He has found the slides.", "He will buy a train ticket.", "He agrees to begin the meeting.", "He is sure the train will arrive."], answer: 2, evidence: "\"Could you start without me?\" — \"Sure thing. I'll present the first part.\"" },
    ] },
    { title: "Notice", documents: [[
      "NOTICE TO RESIDENTS — Parkview Apartments",
      "The water supply to Buildings A and B will be turned off on Tuesday, 14 October, from 9:00 A.M. to 1:00 P.M. while workers replace old pipes in the basement. Building C will not be affected.",
      "Residents are advised to store some water for drinking and cooking before 9:00 A.M. We expect the work to finish on time; if it does not, updates will be posted in each lobby. — Parkview Management Office",
    ]], items: [
      { n: 149, prompt: "Why will the water be turned off?", options: ["To clean the water tanks", "To replace pipes", "To test a new meter", "To repair a lobby"], answer: 1, evidence: "While workers replace old pipes in the basement." },
      { n: 150, prompt: "What is indicated about Building C?", options: ["It is being renovated.", "Its residents must move out.", "It has a new lobby.", "It will have water as usual."], answer: 3, evidence: "Building C will not be affected." },
    ] },
    { title: "Job advertisement", documents: [[
      "Wanted: Part-time Bookkeeper — Hilltop Bakery",
      "Hilltop Bakery, a family business with three shops in Westbury, is looking for a part-time bookkeeper to work 15 hours a week. Duties include paying suppliers, preparing monthly reports and processing staff wages.",
      "Applicants must have at least two years of bookkeeping experience and be familiar with spreadsheet software. Working hours are flexible, and some work can be done from home. To apply, send a CV and a short cover letter to jobs@hilltopbakery.com by 30 June.",
    ]], items: [
      { n: 151, prompt: "What is one of the duties of the job?", options: ["Baking bread", "Training shop staff", "Paying suppliers", "Opening a new shop"], answer: 2, evidence: "Duties include paying suppliers." },
      { n: 152, prompt: "What is mentioned about the position?", options: ["It requires a university degree.", "It is full-time.", "It starts on 30 June.", "Some of the work can be done remotely."], answer: 3, evidence: "Some work can be done from home." },
    ] },
    { title: "E-mail", documents: [[
      "From: Nadia Rossi · To: Peter Lang · Date: 3 May · Subject: Your order #4471",
      "Dear Mr. Lang,",
      "Thank you for your order of twenty office chairs. Unfortunately, the gray model you chose is temporarily out of stock and will not be available until 24 May. We can deliver the same chair in black next week at no extra cost. Alternatively, we can hold your order until the gray chairs arrive. Please reply to this e-mail to let us know which you prefer.",
      "Kind regards, Nadia Rossi, Customer Service, Seatwell Furniture",
    ]], items: [
      { n: 153, prompt: "Why was the e-mail sent?", options: ["To confirm a payment", "To explain a problem with an order", "To advertise new chairs", "To request a product review"], answer: 1, evidence: "The gray model you chose is temporarily out of stock." },
      { n: 154, prompt: "What does Ms. Rossi ask Mr. Lang to do?", options: ["Choose between two options", "Pay a delivery fee", "Return some chairs", "Visit the store"], answer: 0, evidence: "Black next week ... Alternatively, we can hold your order ... let us know which you prefer." },
    ] },
    { title: "Online chat", documents: [[
      "Kofi Mensah [2:03 P.M.]: Team, the venue for the June product launch just called. They've double-booked the main hall for 12 June.",
      "Hana Sato [2:05 P.M.]: Can they offer another date?",
      "Kofi Mensah [2:06 P.M.]: They suggested 19 June, or the smaller garden room on the 12th.",
      "Luis Ortega [2:07 P.M.]: The garden room only holds 80. We've already sent 150 invitations.",
      "Hana Sato [2:08 P.M.]: Then the 19th it is. I'll let the caterer know.",
      "Kofi Mensah [2:10 P.M.]: Thanks. Luis, can you draft a short message to the guests about the new date?",
      "Luis Ortega [2:11 P.M.]: I'll have it ready by four.",
    ]], items: [
      { n: 155, prompt: "What is the problem?", options: ["The caterer canceled.", "A hall was booked twice.", "Invitations were not sent.", "A client postponed the launch."], answer: 1, evidence: "They've double-booked the main hall for 12 June." },
      { n: 156, prompt: "At 2:08 P.M., what does Ms. Sato mean when she writes, \"Then the 19th it is\"?", options: ["She thinks the garden room is big enough.", "She is unavailable on the 12th.", "She wants to invite more guests.", "She agrees the event should move to a later date."], answer: 3, evidence: "The garden room only holds 80 and 150 people were invited, so the launch moves to 19 June." },
      { n: 157, prompt: "What will Mr. Ortega do by four o'clock?", options: ["Call the venue", "Contact the caterer", "Write a message to guests", "Send more invitations"], answer: 2, evidence: "Can you draft a short message to the guests? — I'll have it ready by four." },
    ] },
    { title: "Article", documents: [[
      "Local Company Wins Design Award",
      "HARTFORD — Nordlys Lighting, a small company based in Hartford, has won this year's National Design Award for its folding desk lamp. [1] The lamp, which can be packed flat into an envelope, was designed by founder Ingrid Holm after she moved apartments five times in three years. [2]",
      "Judges praised the lamp's simple shape and its low energy use. [3] Since the award was announced last week, online orders have tripled, and the company is hiring four new staff to keep up. [4]",
    ]], items: [
      { n: 158, prompt: "What is the article mainly about?", options: ["A new apartment building", "An award-winning product", "A lighting store opening", "Rising energy prices"], answer: 1, evidence: "Has won this year's National Design Award for its folding desk lamp." },
      { n: 159, prompt: "What is suggested about Ms. Holm?", options: ["She designed the lamp partly because she moved often.", "She was one of the judges.", "She works for a large company.", "She plans to sell the company."], answer: 0, evidence: "Designed by founder Ingrid Holm after she moved apartments five times in three years." },
      { n: 160, prompt: "In which of the positions marked [1], [2], [3] and [4] does the following sentence best belong? \"It is the first time a company with fewer than ten employees has received the prize.\"", options: ["[1]", "[2]", "[3]", "[4]"], answer: 0, evidence: "\"The prize\" refers to the award named in the sentence just before [1]." },
    ] },
    { title: "Letter", documents: [[
      "Dear Ms. Alvarez,",
      "On behalf of the Riverside Business Association, I would like to invite you to speak at our annual small-business forum on 8 September at the Riverside Hotel. Your talk last year on online marketing for family businesses was one of the most popular sessions, and many members have asked us to invite you again.",
      "This year's theme is \"Growing with your community.\" We would be grateful if you could give a thirty-minute talk followed by fifteen minutes of questions. We will, of course, cover your travel costs and provide a hotel room for the night. Please let me know by 15 July whether you are able to attend.",
      "Sincerely, George Whitfield, Events Coordinator",
    ]], items: [
      { n: 161, prompt: "What is the purpose of the letter?", options: ["To thank a new member", "To book a hotel room", "To invite someone to give a talk", "To announce a change of venue"], answer: 2, evidence: "I would like to invite you to speak at our annual small-business forum." },
      { n: 162, prompt: "What is indicated about Ms. Alvarez?", options: ["She spoke at the forum before.", "She owns the Riverside Hotel.", "She is the association's president.", "She organizes events."], answer: 0, evidence: "Your talk last year ... was one of the most popular sessions." },
      { n: 163, prompt: "What is NOT offered to Ms. Alvarez?", options: ["Payment of travel costs", "A hotel room", "A speaking fee", "Time to answer questions"], answer: 2, evidence: "Travel costs, a hotel room and fifteen minutes of questions are mentioned; a fee is not." },
    ] },
    { title: "Web page", documents: [[
      "Coastline Bike Share — How it works",
      "Getting around Port Ellis has never been easier. With more than 60 stations across the city, you are never far from a bike. [1] To start, download the Coastline app and create an account. You can choose a single ride for $2, a day pass for $8 or a monthly membership for $25. [2]",
      "Monthly members ride free for the first 45 minutes of every trip; after that, a charge of $1 per 15 minutes applies. [3] When you have finished, return the bike to any station and make sure the light on the dock turns green. [4] If a bike is damaged, report it in the app, and you will not be charged for that ride.",
    ]], items: [
      { n: 164, prompt: "What is the web page mainly about?", options: ["Repairing bicycles", "How to use a bike-sharing service", "Guided tours of Port Ellis", "A new bicycle shop"], answer: 1, evidence: "Coastline Bike Share — How it works." },
      { n: 165, prompt: "How much does a day pass cost?", options: ["$1", "$2", "$8", "$25"], answer: 2, evidence: "A day pass for $8." },
      { n: 166, prompt: "What should users do when they return a bike?", options: ["Pay at the station", "Lock it to a tree", "Report it in the app", "Check that a light turns green"], answer: 3, evidence: "Make sure the light on the dock turns green." },
      { n: 167, prompt: "In which of the positions marked [1], [2], [3] and [4] does the following sentence best belong? \"Payment is made by credit card through the app.\"", options: ["[1]", "[2]", "[3]", "[4]"], answer: 1, evidence: "It follows the list of prices you choose in the app." },
    ] },
    { title: "Article", documents: [[
      "Riverton Market Moves Indoors for Winter",
      "RIVERTON — Starting 1 November, the popular Riverton Saturday Market will move from Market Square into the old train station on Mill Road. The market, which has around 40 stalls selling local food and crafts, has always closed from November to March because of the cold. \"Our sellers told us they were losing too much income in winter,\" said market manager Doug Peters.",
      "The station, which has been empty since 2015, was recently repaired by the city. Opening hours will stay the same, 8 A.M. to 2 P.M., but the market will now also open on the first Sunday of every month. A free shuttle bus will run between Market Square and the station every twenty minutes.",
    ]], items: [
      { n: 168, prompt: "Why is the market moving indoors?", options: ["Market Square is being rebuilt.", "Sellers wanted to keep earning in winter.", "Customers complained about parking.", "The city sold Market Square."], answer: 1, evidence: "Our sellers told us they were losing too much income in winter." },
      { n: 169, prompt: "What is mentioned about the train station?", options: ["It is still used by trains.", "It is on Market Square.", "It was repaired by the city.", "It opened in 2015."], answer: 2, evidence: "Was recently repaired by the city." },
      { n: 170, prompt: "What change will be made to the market's schedule?", options: ["It will open earlier.", "It will close at 4 P.M.", "It will close in March.", "It will open on some Sundays."], answer: 3, evidence: "The market will now also open on the first Sunday of every month." },
      { n: 171, prompt: "How often will the shuttle bus run?", options: ["Every 10 minutes", "Every 20 minutes", "Every hour", "Only on Sundays"], answer: 1, evidence: "Every twenty minutes." },
    ] },
    { title: "E-mail", documents: [[
      "To: All volunteers · From: Rosa Klein · Date: 2 April · Subject: Charity run — final details",
      "Hello everyone,",
      "Thank you again for volunteering at the Spring Charity Run on Sunday, 9 April. More than 600 runners have registered, which is a record for the event. Please arrive at the Lakeside Park pavilion by 7:00 A.M. to collect your volunteer T-shirt and your assignment.",
      "Most of you will work at the water stations along the route, but we still need three people to help at the finish line handing out medals. If you would like to do this, reply to this e-mail by Thursday. Parking near the park will be limited because of road closures, so we recommend taking the number 12 bus, which stops at the main entrance. Lunch will be provided for all volunteers after the race.",
      "Best, Rosa",
    ]], items: [
      { n: 172, prompt: "What is the purpose of the e-mail?", options: ["To give information to volunteers", "To ask runners to register", "To announce a new route", "To cancel an event"], answer: 0, evidence: "Thank you again for volunteering ... final details." },
      { n: 173, prompt: "What is indicated about this year's event?", options: ["It will start at noon.", "It has more runners than ever before.", "It has moved to a new park.", "It is being held for the first time."], answer: 1, evidence: "More than 600 runners have registered, which is a record for the event." },
      { n: 174, prompt: "What are some volunteers asked to do by Thursday?", options: ["Buy a T-shirt", "Arrange parking", "Offer to hand out medals", "Prepare lunch"], answer: 2, evidence: "We still need three people ... handing out medals. If you would like to do this, reply ... by Thursday." },
      { n: 175, prompt: "Why does Ms. Klein recommend taking the bus?", options: ["Bus tickets are free.", "The park is far from the city.", "The road to the park is new.", "Parking will be hard to find."], answer: 3, evidence: "Parking near the park will be limited because of road closures." },
    ] },
    { title: "Job advertisement and e-mail", documents: [[
      "Assistant Event Planner — Crestview Hotel",
      "Crestview Hotel in Dunmore is seeking an assistant event planner to help organize weddings, conferences and private parties. The successful candidate will meet clients, prepare budgets and coordinate with our kitchen and decorating staff.",
      "Requirements: at least one year of experience in hospitality or event planning; excellent communication skills; ability to work some weekends. Knowledge of Spanish is an advantage. Salary: $38,000 per year plus benefits. Send applications to Mr. Tom Avery, Human Resources, by 20 August.",
    ], [
      "To: Tom Avery · From: Clara Benn · Date: 14 August · Subject: Assistant Event Planner position",
      "Dear Mr. Avery,",
      "I am writing to apply for the assistant event planner position advertised on your website. For the past eighteen months, I have worked at the reception desk of the Harbor View Hotel, where I also helped plan several company dinners. I grew up in Madrid and speak Spanish fluently.",
      "I am available to work weekends, and I could start in September, after completing a short course in budgeting that I am currently taking. I have attached my CV and two references.",
      "Yours sincerely, Clara Benn",
    ]], items: [
      { n: 176, prompt: "What is NOT mentioned as a duty of the job?", options: ["Meeting clients", "Preparing budgets", "Working with kitchen staff", "Training receptionists"], answer: 3, evidence: "Meet clients, prepare budgets and coordinate with our kitchen and decorating staff." },
      { n: 177, prompt: "What is suggested about Ms. Benn?", options: ["She has more than the required experience.", "She has worked at Crestview Hotel.", "She is a trained chef.", "She lives in Dunmore."], answer: 0, evidence: "At least one year (ad) — eighteen months at the Harbor View Hotel (e-mail)." },
      { n: 178, prompt: "Which of Ms. Benn's skills does the hotel consider an advantage?", options: ["Budget training", "Her Spanish", "Her weekend availability", "Her design skills"], answer: 1, evidence: "Knowledge of Spanish is an advantage (ad) — I speak Spanish fluently (e-mail)." },
      { n: 179, prompt: "Why can Ms. Benn not start before September?", options: ["She is moving to Madrid.", "She is on vacation.", "She is finishing a course.", "Her contract has not ended."], answer: 2, evidence: "After completing a short course in budgeting that I am currently taking." },
      { n: 180, prompt: "In the e-mail, the word \"attached\" in paragraph 2, line 2, is closest in meaning to", options: ["connected", "included", "fixed", "devoted"], answer: 1, evidence: "I have attached (= included) my CV and two references." },
    ] },
    { title: "Invoice and e-mail", documents: [[
      "Fresh Fields Catering — Invoice No. 2290",
      "Customer: Allbright Consulting, 15 Market Street · Event: Staff lunch, 6 March",
      "Sandwich platters (x4): $160 · Fruit platters (x2): $50 · Drinks (30 people at $3): $90 · Delivery: $20 · Total: $320",
      "Payment is due within 30 days. Customers who pay within 7 days receive a 5% discount.",
    ], [
      "To: billing@freshfields.com · From: Yusuf Kaya, Allbright Consulting · Date: 8 March · Subject: Invoice 2290",
      "Hello,",
      "Thank you for the lunch on 6 March; everyone enjoyed it. However, I noticed a problem with the invoice. We ordered drinks for 20 people, not 30, as you can see in my original order e-mail. Could you please send a corrected invoice? Once I receive it, I will pay immediately so that we still qualify for your early payment discount.",
      "Best regards, Yusuf Kaya",
    ]], items: [
      { n: 181, prompt: "What does the invoice indicate about Fresh Fields Catering?", options: ["It offers a discount for quick payment.", "It delivers for free.", "It serves only breakfast.", "It requires payment in advance."], answer: 0, evidence: "Customers who pay within 7 days receive a 5% discount." },
      { n: 182, prompt: "Why did Mr. Kaya write the e-mail?", options: ["To order more food", "To report a billing error", "To complain about the food", "To change the event date"], answer: 1, evidence: "We ordered drinks for 20 people, not 30." },
      { n: 183, prompt: "What should the total of the corrected invoice be?", options: ["$260", "$300", "$290", "$320"], answer: 2, evidence: "Drinks for 20 at $3 = $60 instead of $90: $320 − $30 = $290." },
      { n: 184, prompt: "What is suggested about Mr. Kaya?", options: ["He attended a conference on 6 March.", "He will stop ordering from Fresh Fields.", "He works for Fresh Fields Catering.", "He intends to pay within seven days."], answer: 3, evidence: "I will pay immediately so that we still qualify for your early payment discount (within 7 days)." },
      { n: 185, prompt: "In the e-mail, the word \"original\" in paragraph 2, line 2, is closest in meaning to", options: ["creative", "first", "unusual", "genuine"], answer: 1, evidence: "My original (= first) order e-mail." },
    ] },
    { title: "Web page, form and e-mail", documents: [[
      "Northern Retail Summit — 22–23 May, Lakeview Convention Center",
      "Day 1 (22 May): 9:00 Keynote, \"The Future of Shopping\" — Dana Pruitt · 11:00 Workshops · 2:00 Panel: Small shops online",
      "Day 2 (23 May): 9:00 Keynote, \"Customer Loyalty\" — Raj Mehta · 11:00 Workshops · 2:00 Closing networking lunch",
      "Registration: full summit $240; one day $140. Members of the Retail Guild receive 20% off.",
    ], [
      "Registration form",
      "Name: Elena Varga · Company: Varga Home Goods · Retail Guild member: Yes · Registration: One day (23 May) · Workshop: Social media for beginners",
    ], [
      "To: Elena Varga · From: Summit Office · Date: 10 May · Subject: Your registration",
      "Dear Ms. Varga,",
      "Thank you for registering. Unfortunately, the workshop \"Social media for beginners\" has been moved to the first day of the summit, because the presenter is not available on 23 May. You may choose a different workshop on your registration day, or change your registration to the full summit and pay the difference in price. Please let us know your decision by 15 May.",
    ]], items: [
      { n: 186, prompt: "Who will give a talk on the morning of the second day?", options: ["Dana Pruitt", "Raj Mehta", "Elena Varga", "A panel of shop owners"], answer: 1, evidence: "Day 2 (23 May): 9:00 Keynote, \"Customer Loyalty\" — Raj Mehta." },
      { n: 187, prompt: "How much did Ms. Varga most likely pay to register?", options: ["$112", "$140", "$192", "$240"], answer: 0, evidence: "One day $140 (web page) — Guild member: Yes (form) — 20% off: $112." },
      { n: 188, prompt: "Why was the e-mail sent?", options: ["To confirm a payment", "To cancel the summit", "To inform a participant of a schedule change", "To invite a presenter"], answer: 2, evidence: "The workshop ... has been moved to the first day of the summit." },
      { n: 189, prompt: "When will the workshop Ms. Varga chose take place?", options: ["10 May", "15 May", "23 May", "22 May"], answer: 3, evidence: "Moved to the first day of the summit — Day 1 is 22 May." },
      { n: 190, prompt: "What is Ms. Varga asked to do by 15 May?", options: ["Pay a late fee", "Tell the office her decision", "Contact the presenter", "Join the Retail Guild"], answer: 1, evidence: "Please let us know your decision by 15 May." },
    ] },
    { title: "Product page, review and response", documents: [[
      "Aqua Pure 300 Water Filter Jug — $34.99",
      "Removes chlorine and improves taste. Holds 3 liters. Filter cartridges last about two months (pack of 3: $18). Dishwasher-safe lid. Free shipping on orders over $40.",
    ], [
      "★★★☆☆ Good jug, but... — posted by M. Tran, 2 June",
      "The water tastes much better, and the jug fits in my fridge door. However, my first filter cartridge stopped working after only three weeks. I contacted customer service and was told this can happen in areas with very hard water. Also, I paid for shipping because I only ordered the jug.",
    ], [
      "Response from Aqua Pure, 4 June",
      "Dear M. Tran, thank you for your review. We are sorry your cartridge did not last as long as expected. As a thank-you for your feedback, we are sending you a free pack of cartridges. We also recommend our new Hard Water cartridge, which will be available from July.",
    ]], items: [
      { n: 191, prompt: "What is indicated about the jug?", options: ["It can hold three liters.", "It comes with three cartridges.", "It is made of glass.", "It is sold only in stores."], answer: 0, evidence: "Holds 3 liters." },
      { n: 192, prompt: "Why did M. Tran pay for shipping?", options: ["Express delivery was chosen.", "The order was under $40.", "The free-shipping offer had ended.", "The jug was sent abroad."], answer: 1, evidence: "I only ordered the jug ($34.99) — free shipping on orders over $40." },
      { n: 193, prompt: "What problem did M. Tran have?", options: ["The jug leaked.", "The lid broke in the dishwasher.", "A cartridge stopped working early.", "The water tasted worse."], answer: 2, evidence: "My first filter cartridge stopped working after only three weeks." },
      { n: 194, prompt: "What will Aqua Pure send M. Tran?", options: ["A new jug", "A refund", "A discount code", "Cartridges worth $18"], answer: 3, evidence: "A free pack of cartridges (response) — pack of 3: $18 (product page)." },
      { n: 195, prompt: "What is suggested about the area where M. Tran lives?", options: ["It is far from a store.", "It gets a lot of rain.", "It may have very hard water.", "It has no delivery service."], answer: 2, evidence: "Told this can happen in areas with very hard water; Aqua Pure recommends the Hard Water cartridge." },
    ] },
    { title: "Memo, schedule and e-mail", documents: [[
      "MEMO · To: All staff, Kestrel Insurance · From: Operations · Re: Office move",
      "Our Elm Street office will move to Pinecrest Tower on 1 August. Each department will move on a different day in the last week of July (see the attached schedule). On your department's moving day, please do not come to the office; work from home instead.",
      "Boxes and labels will be delivered to your desk one week before your moving day. Pack only personal items; IT staff will move all computers.",
    ], [
      "Moving schedule",
      "Monday 25 July: Claims · Tuesday 26 July: Sales · Wednesday 27 July: Finance · Thursday 28 July: Human Resources · Friday 29 July: IT",
    ], [
      "To: Operations · From: Maya Chen, Sales · Date: 15 July · Subject: Moving day",
      "Hello, I am leading a training session for six new sales staff on our department's moving day, and it would be difficult to run it online. Could Sales move on Friday with IT instead? Otherwise, I will need to book a room somewhere else for that day. Thanks, Maya",
    ]], items: [
      { n: 196, prompt: "What is the purpose of the memo?", options: ["To announce new staff", "To explain arrangements for an office move", "To request IT equipment", "To describe a new insurance product"], answer: 1, evidence: "Our Elm Street office will move to Pinecrest Tower on 1 August." },
      { n: 197, prompt: "What are employees asked to do on their moving day?", options: ["Pack their computers", "Arrive early", "Collect labels", "Work from home"], answer: 3, evidence: "Please do not come to the office; work from home instead." },
      { n: 198, prompt: "When is Ms. Chen's training session scheduled?", options: ["25 July", "26 July", "27 July", "29 July"], answer: 1, evidence: "On our department's moving day (e-mail) — Sales: Tuesday 26 July (schedule)." },
      { n: 199, prompt: "According to the original plan, when will the Sales department receive boxes?", options: ["19 July", "15 July", "25 July", "1 August"], answer: 0, evidence: "One week before your moving day (memo) — Sales moves on 26 July (schedule)." },
      { n: 200, prompt: "What does Ms. Chen suggest?", options: ["Canceling the training", "Holding the training online", "Moving her department on a different day", "Hiring more IT staff"], answer: 2, evidence: "Could Sales move on Friday with IT instead?" },
    ] },
  ],
};
