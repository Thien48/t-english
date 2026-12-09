import type { ToeicListeningForm } from "./full-toeic";

// COURSE-004-AC2: one original TOEIC-format Listening form (100 items). Original practice material in the style of the
// public format; it is not official ETS material. Every answer is said in the script.
const W = (text: string) => ({ speaker: "woman" as const, text });
const M = (text: string) => ({ speaker: "man" as const, text });

export const toeicListeningForm: ToeicListeningForm = {
  id: "toeic-full-l1",
  part1: [
    { n: 1, scene: "office-laptop", statements: ["A woman is pointing at a screen.", "A man is hanging a picture on the wall.", "They're packing a laptop into a bag.", "Some chairs are being stacked."], answer: 0 },
    { n: 2, scene: "meeting-board", statements: ["People are leaving a room.", "A table is being carried outside.", "Some people are seated at a table.", "A woman is cleaning a window."], answer: 2 },
    { n: 3, scene: "train-platform", statements: ["Passengers are boarding a plane.", "A train is pulling into a station.", "The platform is completely empty.", "Some workers are repairing the tracks."], answer: 1 },
    { n: 4, scene: "carrying-box", statements: ["Two people are opening a box.", "A box is being pushed down some stairs.", "Some boxes have been stacked on a shelf.", "Two people are carrying a box together."], answer: 3 },
    { n: 5, scene: "library-shelf", statements: ["A man is reading at a desk.", "A man is reaching for a book on a shelf.", "Some books are scattered on the floor.", "A man is locking a door."], answer: 1 },
    { n: 6, scene: "watering-plants", statements: ["A woman is cutting some flowers.", "A woman is planting a tree.", "A woman is watering some plants.", "Some plants are being sold at a market."], answer: 2 },
  ],
  part2: [
    { n: 7, question: "Where is this afternoon's staff meeting being held?", responses: ["At three o'clock.", "In Conference Room B.", "Yes, I met him yesterday."], answer: 1 },
    { n: 8, question: "When will the new printer be delivered?", responses: ["It should arrive on Thursday.", "Black and white only.", "To the second floor."], answer: 0 },
    { n: 9, question: "Who's in charge of the marketing budget?", responses: ["About ten thousand dollars.", "It's on the market now.", "Ms. Okafor handles that."], answer: 2 },
    { n: 10, question: "Would you like me to book a taxi for you?", responses: ["Thanks, but I'm walking.", "A booking reference.", "It was a long trip."], answer: 0 },
    { n: 11, question: "Why was the flight to Denver delayed?", responses: ["From gate twelve.", "There was a storm in the area.", "It flies twice a day."], answer: 1 },
    { n: 12, question: "Have you finished the quarterly report?", responses: ["I'm still waiting for the sales figures.", "Every three months.", "Yes, the porter carried it."], answer: 0 },
    { n: 13, question: "How do I get to the parking garage?", responses: ["It's five dollars an hour.", "My car is the blue one.", "Take the elevator down to level B1."], answer: 2 },
    { n: 14, question: "Isn't the store open on Sundays?", responses: ["Only from noon until five.", "I bought a new one.", "On Monday morning."], answer: 0 },
    { n: 15, question: "Should we order lunch now or wait for Mr. Tanaka?", responses: ["Yes, it was delicious.", "Let's wait—he'll be here in ten minutes.", "The order number is fifty-two."], answer: 1 },
    { n: 16, question: "Which supplier did you choose for the office furniture?", responses: ["Next to the window.", "They also supply paper.", "The one with the lowest delivery fee."], answer: 2 },
    { n: 17, question: "Could you send me the slides from yesterday's presentation?", responses: ["Sure, I'll e-mail them this afternoon.", "He presented very well.", "On slide four."], answer: 0 },
    { n: 18, question: "The client wants to move the meeting to Friday.", responses: ["We moved here last year.", "Friday works for me.", "A meeting room downstairs."], answer: 1 },
    { n: 19, question: "How long has Ms. Ruiz worked at the company?", responses: ["She works on the fifth floor.", "About six feet long.", "Since the Tokyo office opened."], answer: 2 },
    { n: 20, question: "Why don't we take the train to the trade fair?", responses: ["Good idea—it's faster than driving.", "The fair was crowded.", "Because I trained them."], answer: 0 },
    { n: 21, question: "Who's going to train the new interns?", responses: ["Next Monday.", "I think Raj volunteered.", "By train."], answer: 1 },
    { n: 22, question: "Did you remember to renew the software license?", responses: ["A new license plate.", "Yes, I remember her.", "The IT team takes care of that now."], answer: 2 },
    { n: 23, question: "Where can I find the guest Wi-Fi password?", responses: ["It's printed on the back of your visitor badge.", "A strong password.", "Yes, I found it."], answer: 0 },
    { n: 24, question: "What time does the warehouse close?", responses: ["Close to the station.", "At six, but the loading dock closes at five.", "Several boxes."], answer: 1 },
    { n: 25, question: "You've already approved the travel request, haven't you?", responses: ["A trip to Lisbon.", "She requested a window seat.", "I'm reviewing it now."], answer: 2 },
    { n: 26, question: "Would you rather meet in the morning or the afternoon?", responses: ["The afternoon is better for me.", "Nice to meet you.", "Yes, I would."], answer: 0 },
    { n: 27, question: "The air conditioning in the lobby isn't working.", responses: ["It's a large lobby.", "I'll call maintenance right away.", "He's working late."], answer: 1 },
    { n: 28, question: "When is the deadline for the grant application?", responses: ["An application form.", "On the website.", "It was extended to the end of the month."], answer: 2 },
    { n: 29, question: "Who left these boxes in the hallway?", responses: ["They're for the new office in Building C.", "Turn left at the hallway.", "About twenty boxes."], answer: 0 },
    { n: 30, question: "Can you recommend a good place to stay near the convention center?", responses: ["The convention lasts three days.", "The Harbor Inn is just across the street.", "Yes, I can stay late."], answer: 1 },
    { n: 31, question: "Why is the reception desk empty?", responses: ["A receipt for the desk.", "Fill it with paper.", "Everyone's at the fire drill."], answer: 2 },
  ],
  part3: [
    { title: "Ordering office supplies", lines: [
      W("Hi Marcus, I'm putting together this month's order for office supplies. Do you need anything for the design team?"),
      M("Actually, yes. We're almost out of printer paper, and we could use a few more of the large sketch pads."),
      W("OK. Just so you know, our usual supplier raised its prices, so I'm trying a new company this time. They offer free delivery on orders over two hundred dollars."),
      M("That sounds good. Could you also make sure the order arrives before Friday? We're presenting to a client that morning."),
      W("I'll mention it when I place the order this afternoon."),
    ], items: [
      { n: 32, prompt: "What are the speakers mainly discussing?", options: ["A client presentation", "An office supply order", "A new design project", "A delivery problem"], answer: 1, evidence: "I'm putting together this month's order for office supplies." },
      { n: 33, prompt: "Why is the woman using a new company?", options: ["Its products are higher quality.", "It is closer to the office.", "The usual supplier increased its prices.", "A colleague recommended it."], answer: 2, evidence: "Our usual supplier raised its prices, so I'm trying a new company this time." },
      { n: 34, prompt: "What does the man ask the woman to do?", options: ["Cancel a previous order", "Contact a client", "Reschedule a meeting", "Make sure an order arrives by a certain day"], answer: 3, evidence: "Could you also make sure the order arrives before Friday?" },
    ] },
    { title: "Booking a table", lines: [
      M("Good evening, Bella Vista. How can I help you?"),
      W("Hi, I'd like to book a table for eight people this Saturday at seven. It's for my colleague's retirement dinner."),
      M("Let me check... I'm sorry, the main dining room is fully booked at seven. But our private room upstairs is available, and it seats up to twelve."),
      W("Oh, a private room would actually be better. Is there an extra charge?"),
      M("There's no charge for the room, but groups of eight or more have a set menu. I can e-mail it to you today."),
      W("Perfect. I'll give you my e-mail address."),
    ], items: [
      { n: 35, prompt: "Why is the woman calling?", options: ["To make a reservation", "To order food for delivery", "To complain about a meal", "To apply for a job"], answer: 0, evidence: "I'd like to book a table for eight people this Saturday at seven." },
      { n: 36, prompt: "What does the man offer?", options: ["A discount", "A different date", "A private room", "A free dessert"], answer: 2, evidence: "Our private room upstairs is available, and it seats up to twelve." },
      { n: 37, prompt: "What will the man send the woman?", options: ["A bill", "A set menu", "A map", "A gift card"], answer: 1, evidence: "Groups of eight or more have a set menu. I can e-mail it to you today." },
    ] },
    { title: "A projector problem", lines: [
      W("Kenji, the projector in Room 4 isn't connecting to my laptop again. My presentation starts in fifteen minutes."),
      M("Hmm, it worked fine this morning. Did you use the new adapter?"),
      W("I don't have one. Nobody told me we needed a new adapter."),
      M("The IT department sent an e-mail about it on Monday. Here, take mine—I won't need it until three."),
      W("Thanks, you're a lifesaver. I'll bring it back right after the meeting."),
    ], items: [
      { n: 38, prompt: "What problem does the woman have?", options: ["Her laptop battery is empty.", "She cannot connect to a projector.", "A room has been double-booked.", "She lost her presentation file."], answer: 1, evidence: "The projector in Room 4 isn't connecting to my laptop again." },
      { n: 39, prompt: "Why does the man say, \"The IT department sent an e-mail about it on Monday\"?", options: ["To explain how the woman could have known about the change", "To suggest that she call the IT department", "To complain about the IT staff", "To correct a date"], answer: 0, evidence: "W: Nobody told me we needed a new adapter. M: The IT department sent an e-mail about it on Monday." },
      { n: 40, prompt: "What will the woman do after the meeting?", options: ["Send an e-mail", "Buy a new laptop", "Book Room 4 again", "Return an adapter"], answer: 3, evidence: "Take mine... I'll bring it back right after the meeting." },
    ] },
    { title: "A job interview", lines: [
      M("Ms. Lindqvist, thanks for coming in. I've read your résumé—you managed a hotel front desk for five years?"),
      W("That's right. I trained new reception staff and handled the booking system."),
      M("That's exactly the experience we need. Our new branch opens in March, and the receptionist would also help with event bookings."),
      W("I'd enjoy that. Would the position be full-time?"),
      M("It would start part-time—about twenty hours a week—and become full-time after three months."),
    ], items: [
      { n: 41, prompt: "Where most likely is the conversation taking place?", options: ["At a job interview", "At a hotel check-in desk", "At a training session", "At an opening ceremony"], answer: 0, evidence: "Thanks for coming in. I've read your résumé... Would the position be full-time?" },
      { n: 42, prompt: "What experience does the woman mention?", options: ["Organizing conferences", "Selling event tickets", "Training receptionists", "Designing booking software"], answer: 2, evidence: "I trained new reception staff and handled the booking system." },
      { n: 43, prompt: "What does the man say about the position?", options: ["It requires travel.", "It will become full-time later.", "It starts next week.", "It is based in a hotel."], answer: 1, evidence: "It would start part-time... and become full-time after three months." },
    ] },
    { title: "Exchanging a coffee maker", lines: [
      W("Hello, I bought this coffee maker here last week, but the lid doesn't close properly."),
      M("I'm sorry to hear that. Do you have your receipt?"),
      W("Yes, here it is. I'd like to exchange it for the same model if possible."),
      M("Unfortunately, we've sold out of that model. But the newer version is on the shelf behind you, and it's only ten dollars more. I'll take off the difference, since the problem was our fault."),
      W("That's very kind. I'll take that one, then."),
    ], items: [
      { n: 44, prompt: "What is wrong with the coffee maker?", options: ["It is the wrong color.", "It makes too much noise.", "It was delivered late.", "Its lid does not close."], answer: 3, evidence: "The lid doesn't close properly." },
      { n: 45, prompt: "Why can't the woman get the same model?", options: ["It is out of stock.", "It has been recalled.", "Her receipt has expired.", "It costs more now."], answer: 0, evidence: "Unfortunately, we've sold out of that model." },
      { n: 46, prompt: "What does the man offer to do?", options: ["Repair the item", "Waive a price difference", "Give a full refund", "Deliver the item"], answer: 1, evidence: "It's only ten dollars more. I'll take off the difference." },
    ] },
    { title: "Travelling to a conference", lines: [
      M("Priya, have you booked your flight to the sales conference in Singapore?"),
      W("Not yet. The company travel site was down all morning."),
      M("It's working again now. But flights on the Tuesday are getting expensive. Why don't you fly out Monday night? The company will pay for the extra hotel night."),
      W("That's a good idea. That way I'll also have time to visit our Singapore branch before the conference starts."),
    ], items: [
      { n: 47, prompt: "What event are the speakers discussing?", options: ["A product launch", "A sales conference", "A training course", "A branch opening"], answer: 1, evidence: "Have you booked your flight to the sales conference in Singapore?" },
      { n: 48, prompt: "What problem does the woman mention?", options: ["A website was not working.", "A flight was canceled.", "A hotel was full.", "Her manager was unavailable."], answer: 0, evidence: "The company travel site was down all morning." },
      { n: 49, prompt: "What does the woman plan to do in Singapore?", options: ["Meet a new client", "Give a presentation", "Visit a branch office", "Attend a dinner"], answer: 2, evidence: "I'll also have time to visit our Singapore branch before the conference starts." },
    ] },
    { title: "No heating in Suite 402", lines: [
      W("Hi, this is Fatima from Suite 402. The heating in our office hasn't come on since this morning."),
      M("Thanks for letting us know. A few other tenants on your floor called about the same thing. Our technician is checking the boiler now."),
      W("Do you know how long it'll take? We have clients visiting at two."),
      M("He thinks he'll have it fixed by noon. If not, I can bring some portable heaters up to your office."),
    ], items: [
      { n: 50, prompt: "Who most likely is the man?", options: ["A building manager", "A client", "A hotel receptionist", "A delivery driver"], answer: 0, evidence: "Other tenants on your floor called... Our technician is checking the boiler now." },
      { n: 51, prompt: "What does the man say about other tenants?", options: ["They are moving out.", "They have reported the same problem.", "They have extra heaters.", "They are having a meeting."], answer: 1, evidence: "A few other tenants on your floor called about the same thing." },
      { n: 52, prompt: "What does the man offer to do if the repair is not finished?", options: ["Lower the rent", "Move a meeting", "Call another technician", "Provide portable heaters"], answer: 3, evidence: "If not, I can bring some portable heaters up to your office." },
    ] },
    { title: "Packaging samples", lines: [
      M("The packaging samples for the new tea range just came in. What do you think?"),
      W("The design looks great, but the ingredient list is printed really small."),
      M("Well, the boxes go to the printer on Thursday."),
      W("Then let's ask the designer to enlarge the text today. I'll call her after lunch."),
    ], items: [
      { n: 53, prompt: "What product are the speakers discussing?", options: ["Coffee mugs", "Printers", "Tea", "Notebooks"], answer: 2, evidence: "The packaging samples for the new tea range just came in." },
      { n: 54, prompt: "What does the man mean when he says, \"the boxes go to the printer on Thursday\"?", options: ["There is little time to make changes.", "The printer is unreliable.", "The boxes have already been printed.", "He will be away on Thursday."], answer: 0, evidence: "W: Then let's ask the designer to enlarge the text today." },
      { n: 55, prompt: "What will the woman do after lunch?", options: ["Visit a printer", "Call a designer", "Order more samples", "Write an ingredient list"], answer: 1, evidence: "Let's ask the designer to enlarge the text today. I'll call her after lunch." },
    ] },
    { title: "Cancelling a gym membership", lines: [
      W("Hi, I'd like to cancel my gym membership. I'm moving to Vancouver next month."),
      M("I'm sorry to see you go. Actually, we have a location in Vancouver, on Granville Street. You could transfer your membership there instead."),
      W("Oh, I didn't know that. Would my monthly fee stay the same?"),
      M("Yes, and you'd keep your free personal training session too. I just need you to fill out this transfer form."),
    ], items: [
      { n: 56, prompt: "Why does the woman want to cancel her membership?", options: ["The fee is too high.", "She is relocating.", "She has an injury.", "The gym is too crowded."], answer: 1, evidence: "I'm moving to Vancouver next month." },
      { n: 57, prompt: "What does the man suggest?", options: ["Pausing the membership for a month", "Trying a cheaper plan", "Talking to a trainer", "Transferring to another branch"], answer: 3, evidence: "We have a location in Vancouver... You could transfer your membership there instead." },
      { n: 58, prompt: "What does the man ask the woman to do?", options: ["Pay a fee", "Show an ID card", "Complete a form", "Book a session"], answer: 2, evidence: "I just need you to fill out this transfer form." },
    ] },
    { title: "Customer survey results", lines: [
      M("Sofia, the results of our customer survey are in. Most people said our delivery times are too long."),
      W("I'm not surprised. We still use one warehouse for the whole country."),
      M("Right. Management is considering opening a second warehouse in the south."),
      W("That would help. In the meantime, maybe we could offer customers a tracking service, so they at least know where their orders are."),
    ], items: [
      { n: 59, prompt: "What did customers complain about?", options: ["High prices", "Slow delivery", "Unhelpful staff", "Damaged goods"], answer: 1, evidence: "Most people said our delivery times are too long." },
      { n: 60, prompt: "What is management considering?", options: ["Hiring more drivers", "Changing suppliers", "Raising prices", "Opening another warehouse"], answer: 3, evidence: "Management is considering opening a second warehouse in the south." },
      { n: 61, prompt: "What does the woman suggest?", options: ["Offering a tracking service", "Conducting another survey", "Reducing delivery fees", "Closing a warehouse"], answer: 0, evidence: "Maybe we could offer customers a tracking service." },
    ] },
    { title: "Moving a workshop", graphic: ["Riverside Conference Center — Thursday", "Room A · 9:00–11:00 · Budget review", "Room B · 10:00–12:00 · New staff orientation", "Room C · 1:00–3:00 · Marketing workshop", "Room D · 3:00–5:00 · Board meeting"], lines: [
      W("Tom, more people have signed up for the marketing workshop than we expected. It's forty now."),
      M("Room C only holds twenty-five. Is a bigger room free in the afternoon?"),
      W("Room B is big enough, and it's free once the event there finishes at noon."),
      M("Great, let's move the workshop there. I'll update the schedule, and then I'll let the presenter know."),
    ], items: [
      { n: 62, prompt: "Why do the speakers need to change rooms?", options: ["A room is being repaired.", "More people registered than expected.", "The presenter asked for a larger screen.", "A meeting was moved."], answer: 1, evidence: "More people have signed up for the marketing workshop than we expected. It's forty now." },
      { n: 63, prompt: "Look at the graphic. Which event will finish in the workshop's new room before the workshop starts?", options: ["Budget review", "Board meeting", "New staff orientation", "Marketing workshop"], answer: 2, evidence: "Room B is big enough... let's move the workshop there. (Room B: New staff orientation, 10:00–12:00)" },
      { n: 64, prompt: "What will the man do first?", options: ["Print some handouts", "Order more chairs", "Cancel an orientation", "Update the schedule"], answer: 3, evidence: "I'll update the schedule, and then I'll let the presenter know." },
    ] },
    { title: "Printing for an opening", graphic: ["QuickPrint — price per 100 copies", "Flyers · $18", "Business cards · $25", "Posters · $45", "Brochures · $60"], lines: [
      M("Hi, I need some printing for our café's grand opening next week."),
      W("Sure. What would you like to print?"),
      M("I was going to order posters, but our budget is tight. I'll take the cheapest option on your list instead—a hundred of them."),
      W("No problem. If you send us the file by tomorrow, they'll be ready on Friday."),
    ], items: [
      { n: 65, prompt: "What event is the man preparing for?", options: ["A conference", "A wedding", "A grand opening", "A sports competition"], answer: 2, evidence: "I need some printing for our café's grand opening next week." },
      { n: 66, prompt: "Look at the graphic. How much will the man most likely pay?", options: ["$18", "$25", "$45", "$60"], answer: 0, evidence: "I'll take the cheapest option on your list... a hundred of them. (Flyers, $18 per 100)" },
      { n: 67, prompt: "What does the woman ask the man to do?", options: ["Pay in advance", "Send a file", "Choose a paper color", "Visit the shop again"], answer: 1, evidence: "If you send us the file by tomorrow, they'll be ready on Friday." },
    ] },
    { title: "At reception", graphic: ["Harlow Building directory", "Floor 1 · Reception and café", "Floor 2 · Accounting", "Floor 3 · Human Resources", "Floor 4 · Legal department"], lines: [
      W("Excuse me, I have an interview at ten with someone in Human Resources, but the elevator's out of service."),
      M("Oh, sorry about that—it's being inspected this morning. The stairs are at the end of this hallway."),
      W("Thanks. And is there somewhere I can leave my umbrella?"),
      M("Sure, just leave it here at reception and pick it up on your way out."),
    ], items: [
      { n: 68, prompt: "Why is the woman visiting the building?", options: ["To deliver a package", "To inspect an elevator", "To meet a lawyer", "To attend an interview"], answer: 3, evidence: "I have an interview at ten with someone in Human Resources." },
      { n: 69, prompt: "Look at the graphic. Which floor will the woman go to?", options: ["Floor 1", "Floor 2", "Floor 3", "Floor 4"], answer: 2, evidence: "An interview... with someone in Human Resources. (Floor 3: Human Resources)" },
      { n: 70, prompt: "What does the man suggest?", options: ["Leaving an umbrella at reception", "Using the elevator later", "Waiting in the café", "Calling Human Resources"], answer: 0, evidence: "Just leave it here at reception and pick it up on your way out." },
    ] },
  ],
  part4: [
    { title: "A message from a dental office", lines: [W("Hello, this is Grace from Maple Street Dental, calling for Mr. Hughes. I'm calling about your appointment with Dr. Chen on Wednesday at four. Unfortunately, Dr. Chen will be at a conference that afternoon, so we'd like to move your appointment to Thursday at the same time. If that doesn't work for you, please call us back at 555-0142. Also, please remember to bring your new insurance card, since our records show that your old one has expired.")], items: [
      { n: 71, prompt: "Where does the speaker work?", options: ["At a dental office", "At an insurance company", "At a conference center", "At a pharmacy"], answer: 0, evidence: "This is Grace from Maple Street Dental." },
      { n: 72, prompt: "Why is the appointment being changed?", options: ["The office is being renovated.", "The dentist will be away.", "The listener asked to change it.", "A machine is broken."], answer: 1, evidence: "Dr. Chen will be at a conference that afternoon." },
      { n: 73, prompt: "What is the listener asked to bring?", options: ["A payment", "A medical record", "A referral letter", "An insurance card"], answer: 3, evidence: "Please remember to bring your new insurance card." },
    ] },
    { title: "An evening cruise", lines: [M("Welcome aboard the Harbor Lights evening cruise. I'm Daniel, and I'll be your guide for the next ninety minutes. We'll sail past the old lighthouse, then under the Kingsbridge, where you'll get the best view of the city skyline. Snacks and drinks are available at the bar on the lower deck. One thing before we start: the upper deck can get windy after sunset, so you might want to keep a jacket with you. Enjoy the trip!")], items: [
      { n: 74, prompt: "How long will the cruise last?", options: ["30 minutes", "60 minutes", "90 minutes", "Two hours"], answer: 2, evidence: "I'll be your guide for the next ninety minutes." },
      { n: 75, prompt: "According to the speaker, where will listeners get the best view?", options: ["From the lighthouse", "Under a bridge", "On the lower deck", "At the harbor entrance"], answer: 1, evidence: "Under the Kingsbridge, where you'll get the best view of the city skyline." },
      { n: 76, prompt: "What does the speaker suggest?", options: ["Buying snacks early", "Taking photos of the lighthouse", "Staying on the lower deck", "Keeping a jacket nearby"], answer: 3, evidence: "The upper deck can get windy after sunset, so you might want to keep a jacket with you." },
    ] },
    { title: "Recycling at the office", lines: [W("Before we finish, I have some news about our recycling program. Starting next Monday, every floor will have separate bins for paper, plastic and food waste. The cleaning company will collect them every evening. To help everyone get used to the new system, Lena from facilities will give a short demonstration in the kitchen on Monday at nine thirty. And please, no more coffee cups in the paper bin. They have a plastic lining, so they can't be recycled with paper.")], items: [
      { n: 77, prompt: "What is the main topic of the talk?", options: ["A new recycling system", "A kitchen renovation", "A new cleaning company", "A change in office hours"], answer: 0, evidence: "I have some news about our recycling program... separate bins for paper, plastic and food waste." },
      { n: 78, prompt: "What will happen on Monday at nine thirty?", options: ["A delivery", "A demonstration", "An inspection", "A staff party"], answer: 1, evidence: "Lena from facilities will give a short demonstration in the kitchen on Monday at nine thirty." },
      { n: 79, prompt: "Why does the speaker mention coffee cups?", options: ["New cups have been ordered.", "The kitchen has run out of them.", "They should not go in the paper bin.", "They are sold in the café."], answer: 2, evidence: "No more coffee cups in the paper bin. They have a plastic lining." },
    ] },
    { title: "Business news", lines: [M("This is Business Hour on Radio 98. Local shoe maker Stride Footwear announced today that it will open a new factory in Eastfield next spring. The company says the factory will create around three hundred jobs. Stride's chief executive, Ana Moreno, said Eastfield was chosen because it is close to the new rail freight terminal, which will cut transport costs. Applications for positions will open on the company's website in January.")], items: [
      { n: 80, prompt: "What does Stride Footwear make?", options: ["Clothing", "Bags", "Shoes", "Rail equipment"], answer: 2, evidence: "Local shoe maker Stride Footwear." },
      { n: 81, prompt: "According to Ms. Moreno, why was Eastfield chosen?", options: ["Land is cheap there.", "It is near a freight terminal.", "The company was founded there.", "Many skilled workers live there."], answer: 1, evidence: "Eastfield was chosen because it is close to the new rail freight terminal." },
      { n: 82, prompt: "What will happen in January?", options: ["The factory will open.", "A new chief executive will start.", "A terminal will be built.", "Job applications will open."], answer: 3, evidence: "Applications for positions will open on the company's website in January." },
    ] },
    { title: "First day at the bank", lines: [W("Good morning, everyone, and welcome to your first day at Norland Bank. This morning you'll get your ID badges and set up your computer accounts. After lunch, you'll each sit with an experienced teller at the front counter and watch how they work. Now, I know that's a lot for one day. But honestly, the best way to learn the system is to watch someone use it. If you have questions at any time, ask your team leader. That's what they're there for.")], items: [
      { n: 83, prompt: "Who most likely are the listeners?", options: ["New employees", "Bank customers", "Team leaders", "Computer technicians"], answer: 0, evidence: "Welcome to your first day at Norland Bank." },
      { n: 84, prompt: "What will the listeners do after lunch?", options: ["Take a test", "Watch a teller at work", "Set up computer accounts", "Meet the bank manager"], answer: 1, evidence: "After lunch, you'll each sit with an experienced teller... and watch how they work." },
      { n: 85, prompt: "Why does the speaker say, \"I know that's a lot for one day\"?", options: ["To apologize for a short lunch break", "To ask for volunteers", "To show she understands the schedule is busy", "To announce a schedule change"], answer: 2, evidence: "I know that's a lot for one day. But honestly, the best way to learn the system is to watch someone use it." },
    ] },
    { title: "A store announcement", lines: [M("Attention, shoppers. For the next hour only, all winter coats in our clothing department on the second floor are forty percent off. And if you sign up for our free rewards card at any checkout today, you'll get an extra ten percent off your entire purchase. Also, please note that the store will close early today, at six o'clock, for our annual inventory count. Thank you for shopping at Corbett's.")], items: [
      { n: 86, prompt: "Where is the clothing department?", options: ["On the first floor", "On the second floor", "On the third floor", "Next to the checkouts"], answer: 1, evidence: "Our clothing department on the second floor." },
      { n: 87, prompt: "How can shoppers get an extra discount?", options: ["By spending over $100", "By shopping before noon", "By signing up for a rewards card", "By buying two coats"], answer: 2, evidence: "If you sign up for our free rewards card... you'll get an extra ten percent off." },
      { n: 88, prompt: "Why will the store close early?", options: ["For a public holiday", "For renovations", "For staff training", "For an inventory count"], answer: 3, evidence: "The store will close early today... for our annual inventory count." },
    ] },
    { title: "A workshop on presenting data", lines: [W("Thanks for joining this afternoon's workshop on presenting data. Many of you told us in the survey that your audiences get lost in long tables of numbers. So today we'll practice turning a table into one clear chart with a single message. First, I'll show you three examples from real company reports. Then you'll work in pairs with the data sets we've put on your tables. At the end, each pair will present its chart to the group in two minutes.")], items: [
      { n: 89, prompt: "What is the workshop about?", options: ["Presenting data", "Writing reports", "Conducting surveys", "Leading meetings"], answer: 0, evidence: "This afternoon's workshop on presenting data." },
      { n: 90, prompt: "What did listeners say in a survey?", options: ["Workshops are too long.", "Their audiences get confused by tables.", "They need new software.", "They prefer working alone."], answer: 1, evidence: "Your audiences get lost in long tables of numbers." },
      { n: 91, prompt: "What will each pair do at the end?", options: ["Fill out a survey", "Read a report", "Choose a data set", "Give a short presentation"], answer: 3, evidence: "At the end, each pair will present its chart to the group in two minutes." },
    ] },
    { title: "A message from a supplier", lines: [M("Hi, Ms. Adeyemi, this is Paolo from Greenleaf Produce. I'm calling about tomorrow's delivery to your restaurant. Our farm couldn't send us enough tomatoes this week because of the heavy rain, so we can deliver only half of your usual order tomorrow and the rest on Friday. I realize you have that big event on Thursday. So, if you need the full amount, we could add cherry tomatoes at no extra cost. Please let me know by five today.")], items: [
      { n: 92, prompt: "What is the problem?", options: ["A truck has broken down.", "A delivery will be smaller than usual.", "An invoice is wrong.", "A restaurant is closed."], answer: 1, evidence: "We can deliver only half of your usual order tomorrow." },
      { n: 93, prompt: "Why does the speaker say, \"I realize you have that big event on Thursday\"?", options: ["To confirm an invitation", "To suggest changing the date", "To show he understands the listener needs the full amount", "To ask about the number of guests"], answer: 2, evidence: "So, if you need the full amount, we could add cherry tomatoes at no extra cost." },
      { n: 94, prompt: "What does the speaker ask the listener to do?", options: ["Pay an invoice", "Pick up an order", "Contact a different supplier", "Reply by a certain time"], answer: 3, evidence: "Please let me know by five today." },
    ] },
    { title: "A park cleanup", graphic: ["Weekend forecast", "Friday · Sunny · 24°C", "Saturday · Heavy rain · 17°C", "Sunday · Cloudy · 20°C", "Monday · Sunny · 23°C"], lines: [W("This is a message for all volunteers for the Oakdale Park cleanup. As you know, we planned the cleanup for Saturday morning. But heavy rain is now expected that day, so we've decided to move it to the following day, which should be dry. We'll still meet at the main gate at nine. Gloves and bags will be provided, but please bring your own water bottle. We're not providing drinks this year, to cut down on plastic waste.")], items: [
      { n: 95, prompt: "What event is being described?", options: ["A park cleanup", "A sports competition", "A garden tour", "A charity concert"], answer: 0, evidence: "All volunteers for the Oakdale Park cleanup." },
      { n: 96, prompt: "Look at the graphic. On which day will the event take place?", options: ["Friday", "Saturday", "Sunday", "Monday"], answer: 2, evidence: "We planned the cleanup for Saturday... we've decided to move it to the following day." },
      { n: 97, prompt: "What are listeners asked to bring?", options: ["Gloves", "A water bottle", "Garbage bags", "Snacks"], answer: 1, evidence: "Gloves and bags will be provided, but please bring your own water bottle." },
    ] },
    { title: "A staff meeting", graphic: ["Staff meeting agenda", "1. Quarterly sales — Hiro Tanaka", "2. New website — Claire Dubois", "3. Holiday schedule — Sam Okoro", "4. Questions"], lines: [M("OK, let's get started. Before we begin, there's one change to the agenda. Claire is stuck in traffic, so after the first item we'll skip her topic for now and go straight to the holiday schedule. Claire will present when she arrives. Also, I want to congratulate our sales team: this quarter we reached our target two weeks early. Hiro will share the details in a moment, but that's a great achievement.")], items: [
      { n: 98, prompt: "Why is Claire late?", options: ["She is in another meeting.", "Her train was canceled.", "She is unwell.", "She is stuck in traffic."], answer: 3, evidence: "Claire is stuck in traffic." },
      { n: 99, prompt: "Look at the graphic. Which topic will be discussed later than planned?", options: ["Quarterly sales", "New website", "Holiday schedule", "Questions"], answer: 1, evidence: "We'll skip her topic for now... Claire will present when she arrives. (Claire Dubois: New website)" },
      { n: 100, prompt: "What does the speaker say about the sales team?", options: ["It reached its target early.", "It hired new staff.", "It will move offices.", "It designed a new website."], answer: 0, evidence: "This quarter we reached our target two weeks early." },
    ] },
  ],
};
