# COURSE-004 V3 — full TOEIC Listening & Reading form (item review)

Reviewer: _pending (user or named qualified reviewer)_ · Items: 200 · Issues found: _pending_

Original practice form in the public ETS format; people, companies and places are invented. Not official ETS material.

| Part | Items | Source | Notes for the reviewer |
|---|---|---|---|
| 1 Photographs | 1–6 | `FE/src/features/tests/full-toeic-listening.ts` `part1` | Uses existing original illustrations (`photo-scenes.tsx`). Statements are heard, options show (A)–(D) as in the official test. |
| 2 Question–response | 7–31 | `part2` | Three heard responses; distractors use sound-alikes and wrong question words. |
| 3 Conversations | 32–70 | `part3` (13 sets) | Two implied-meaning items (39, 54); three graphic sets (62–70). |
| 4 Talks | 71–100 | `part4` (10 sets) | Two implied-meaning items (85, 93); two graphic sets (95–100). |
| 5 Incomplete sentences | 101–130 | `full-toeic-reading.ts` `part5` | Each item's `evidence` names the rule. |
| 6 Text completion | 131–146 | `part6` (4 texts) | One sentence-insertion item per text (132, 137, 141, 144). |
| 7 Reading | 147–200 | `part7` | 29 single-text items (147–175), two double sets (176–185), three triple sets (186–200). |

Each item stores its key (`answer`, 0 = A) and `evidence` (script or text quote, or the rule). Check per item: one defensible key, no second defensible option, B1 level of the stems and texts, natural business English.

Automated checks (`FE/tests/unit/full-toeic.test.ts`, passing 2026-12-09): part counts 6/25/39/30/30/16/54, numbering 1–200, valid keys and distinct options, Part 2 three options, answer letters spread 15–35 % per section, quoted Part 3/4 evidence present in the script, graphic items have a graphic, Part 6 blanks and Part 7 [1]–[4] markers present.

Known deviations from the paper test: audio is the browser's voice (two voices plus narrator, no accents); the transcript can be opened, as in the other app tests; no scaled score is given.

## Pre-review and fixes (2026-12-11)

An AI pre-review (not the V3 reviewer) read all 200 items with their scripts, texts and graphics, rechecked every key and calculation (183: $290; 187: $112; 199: 19 July) and the Part 6/7 references. 1 must-fix and 4 minor issues were found and fixed; `FE/tests/unit/full-toeic.test.ts` still passes.

- Must-fix: 180 and 185 counted paragraphs differently (185 counted "Hello," as paragraph 1, so "original" was said to be in paragraph 2 although it is in the only body paragraph). Both now count body paragraphs only (180: paragraph 2, 185: paragraph 1) and no longer give a line number, because line breaks change with the screen width in the app.
- Minor: number and date options in ascending order as in ETS forms (183, 189, 199; keys moved with them); 163 asked what is "NOT offered" but "time for questions" is a request, not an offer: now "What is NOT mentioned in the letter?" with the same key (a speaking fee).
- Checked and left as they are: Part 1 statements depend on the original illustrations (`photo-scenes.tsx`), so the reviewer should look at the six pictures in the app; Part 2 indirect answers (25, 29) are in the official style.

## Item list (generated 2026-12-11, after the pre-review fixes)

Key letter, then the evidence the item stores. Mark OK? or write the issue.

### Part 1 · Photographs

| # | Scene | Statements | Key | OK? |
|---|---|---|---|---|
| 1 | office-laptop | (A) A woman is pointing at a screen. (B) A man is hanging a picture on the wall. (C) They're packing a laptop into a bag. (D) Some chairs are being stacked. | A | |
| 2 | meeting-board | (A) People are leaving a room. (B) A table is being carried outside. (C) Some people are seated at a table. (D) A woman is cleaning a window. | C | |
| 3 | train-platform | (A) Passengers are boarding a plane. (B) A train is pulling into a station. (C) The platform is completely empty. (D) Some workers are repairing the tracks. | B | |
| 4 | carrying-box | (A) Two people are opening a box. (B) A box is being pushed down some stairs. (C) Some boxes have been stacked on a shelf. (D) Two people are carrying a box together. | D | |
| 5 | library-shelf | (A) A man is reading at a desk. (B) A man is reaching for a book on a shelf. (C) Some books are scattered on the floor. (D) A man is locking a door. | B | |
| 6 | watering-plants | (A) A woman is cutting some flowers. (B) A woman is planting a tree. (C) A woman is watering some plants. (D) Some plants are being sold at a market. | C | |

### Part 2 · Question–response

| # | Question | Responses | Key | OK? |
|---|---|---|---|---|
| 7 | Where is this afternoon's staff meeting being held? | (A) At three o'clock. (B) In Conference Room B. (C) Yes, I met him yesterday. | B | |
| 8 | When will the new printer be delivered? | (A) It should arrive on Thursday. (B) Black and white only. (C) To the second floor. | A | |
| 9 | Who's in charge of the marketing budget? | (A) About ten thousand dollars. (B) It's on the market now. (C) Ms. Okafor handles that. | C | |
| 10 | Would you like me to book a taxi for you? | (A) Thanks, but I'm walking. (B) A booking reference. (C) It was a long trip. | A | |
| 11 | Why was the flight to Denver delayed? | (A) From gate twelve. (B) There was a storm in the area. (C) It flies twice a day. | B | |
| 12 | Have you finished the quarterly report? | (A) I'm still waiting for the sales figures. (B) Every three months. (C) Yes, the porter carried it. | A | |
| 13 | How do I get to the parking garage? | (A) It's five dollars an hour. (B) My car is the blue one. (C) Take the elevator down to level B1. | C | |
| 14 | Isn't the store open on Sundays? | (A) Only from noon until five. (B) I bought a new one. (C) On Monday morning. | A | |
| 15 | Should we order lunch now or wait for Mr. Tanaka? | (A) Yes, it was delicious. (B) Let's wait—he'll be here in ten minutes. (C) The order number is fifty-two. | B | |
| 16 | Which supplier did you choose for the office furniture? | (A) Next to the window. (B) They also supply paper. (C) The one with the lowest delivery fee. | C | |
| 17 | Could you send me the slides from yesterday's presentation? | (A) Sure, I'll e-mail them this afternoon. (B) He presented very well. (C) On slide four. | A | |
| 18 | The client wants to move the meeting to Friday. | (A) We moved here last year. (B) Friday works for me. (C) A meeting room downstairs. | B | |
| 19 | How long has Ms. Ruiz worked at the company? | (A) She works on the fifth floor. (B) About six feet long. (C) Since the Tokyo office opened. | C | |
| 20 | Why don't we take the train to the trade fair? | (A) Good idea—it's faster than driving. (B) The fair was crowded. (C) Because I trained them. | A | |
| 21 | Who's going to train the new interns? | (A) Next Monday. (B) I think Raj volunteered. (C) By train. | B | |
| 22 | Did you remember to renew the software license? | (A) A new license plate. (B) Yes, I remember her. (C) The IT team takes care of that now. | C | |
| 23 | Where can I find the guest Wi-Fi password? | (A) It's printed on the back of your visitor badge. (B) A strong password. (C) Yes, I found it. | A | |
| 24 | What time does the warehouse close? | (A) Close to the station. (B) At six, but the loading dock closes at five. (C) Several boxes. | B | |
| 25 | You've already approved the travel request, haven't you? | (A) A trip to Lisbon. (B) She requested a window seat. (C) I'm reviewing it now. | C | |
| 26 | Would you rather meet in the morning or the afternoon? | (A) The afternoon is better for me. (B) Nice to meet you. (C) Yes, I would. | A | |
| 27 | The air conditioning in the lobby isn't working. | (A) It's a large lobby. (B) I'll call maintenance right away. (C) He's working late. | B | |
| 28 | When is the deadline for the grant application? | (A) An application form. (B) On the website. (C) It was extended to the end of the month. | C | |
| 29 | Who left these boxes in the hallway? | (A) They're for the new office in Building C. (B) Turn left at the hallway. (C) About twenty boxes. | A | |
| 30 | Can you recommend a good place to stay near the convention center? | (A) The convention lasts three days. (B) The Harbor Inn is just across the street. (C) Yes, I can stay late. | B | |
| 31 | Why is the reception desk empty? | (A) A receipt for the desk. (B) Fill it with paper. (C) Everyone's at the fire drill. | C | |

### Part 3 · Conversations · Ordering office supplies

Script: woman: Hi Marcus, I'm putting together this month's order for office supplies. Do you need anything for the design team? / man: Actually, yes. We're almost out of printer paper, and we could use a few more of the large sketch pads. / woman: OK. Just so you know, our usual supplier raised its prices, so I'm trying a new company this time. They offer free delivery on orders over two hundred dollars. / man: That sounds good. Could you also make sure the order arrives before Friday? We're presenting to a client that morning. / woman: I'll mention it when I place the order this afternoon.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 32 | What are the speakers mainly discussing? | (A) A client presentation (B) An office supply order (C) A new design project (D) A delivery problem | B | I'm putting together this month's order for office supplies. | |
| 33 | Why is the woman using a new company? | (A) Its products are higher quality. (B) It is closer to the office. (C) The usual supplier increased its prices. (D) A colleague recommended it. | C | Our usual supplier raised its prices, so I'm trying a new company this time. | |
| 34 | What does the man ask the woman to do? | (A) Cancel a previous order (B) Contact a client (C) Reschedule a meeting (D) Make sure an order arrives by a certain day | D | Could you also make sure the order arrives before Friday? | |

### Part 3 · Conversations · Booking a table

Script: man: Good evening, Bella Vista. How can I help you? / woman: Hi, I'd like to book a table for eight people this Saturday at seven. It's for my colleague's retirement dinner. / man: Let me check... I'm sorry, the main dining room is fully booked at seven. But our private room upstairs is available, and it seats up to twelve. / woman: Oh, a private room would actually be better. Is there an extra charge? / man: There's no charge for the room, but groups of eight or more have a set menu. I can e-mail it to you today. / woman: Perfect. I'll give you my e-mail address.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 35 | Why is the woman calling? | (A) To make a reservation (B) To order food for delivery (C) To complain about a meal (D) To apply for a job | A | I'd like to book a table for eight people this Saturday at seven. | |
| 36 | What does the man offer? | (A) A discount (B) A different date (C) A private room (D) A free dessert | C | Our private room upstairs is available, and it seats up to twelve. | |
| 37 | What will the man send the woman? | (A) A bill (B) A set menu (C) A map (D) A gift card | B | Groups of eight or more have a set menu. I can e-mail it to you today. | |

### Part 3 · Conversations · A projector problem

Script: woman: Kenji, the projector in Room 4 isn't connecting to my laptop again. My presentation starts in fifteen minutes. / man: Hmm, it worked fine this morning. Did you use the new adapter? / woman: I don't have one. Nobody told me we needed a new adapter. / man: The IT department sent an e-mail about it on Monday. Here, take mine—I won't need it until three. / woman: Thanks, you're a lifesaver. I'll bring it back right after the meeting.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 38 | What problem does the woman have? | (A) Her laptop battery is empty. (B) She cannot connect to a projector. (C) A room has been double-booked. (D) She lost her presentation file. | B | The projector in Room 4 isn't connecting to my laptop again. | |
| 39 | Why does the man say, "The IT department sent an e-mail about it on Monday"? | (A) To explain how the woman could have known about the change (B) To suggest that she call the IT department (C) To complain about the IT staff (D) To correct a date | A | W: Nobody told me we needed a new adapter. M: The IT department sent an e-mail about it on Monday. | |
| 40 | What will the woman do after the meeting? | (A) Send an e-mail (B) Buy a new laptop (C) Book Room 4 again (D) Return an adapter | D | Take mine... I'll bring it back right after the meeting. | |

### Part 3 · Conversations · A job interview

Script: man: Ms. Lindqvist, thanks for coming in. I've read your résumé—you managed a hotel front desk for five years? / woman: That's right. I trained new reception staff and handled the booking system. / man: That's exactly the experience we need. Our new branch opens in March, and the receptionist would also help with event bookings. / woman: I'd enjoy that. Would the position be full-time? / man: It would start part-time—about twenty hours a week—and become full-time after three months.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 41 | Where most likely is the conversation taking place? | (A) At a job interview (B) At a hotel check-in desk (C) At a training session (D) At an opening ceremony | A | Thanks for coming in. I've read your résumé... Would the position be full-time? | |
| 42 | What experience does the woman mention? | (A) Organizing conferences (B) Selling event tickets (C) Training receptionists (D) Designing booking software | C | I trained new reception staff and handled the booking system. | |
| 43 | What does the man say about the position? | (A) It requires travel. (B) It will become full-time later. (C) It starts next week. (D) It is based in a hotel. | B | It would start part-time... and become full-time after three months. | |

### Part 3 · Conversations · Exchanging a coffee maker

Script: woman: Hello, I bought this coffee maker here last week, but the lid doesn't close properly. / man: I'm sorry to hear that. Do you have your receipt? / woman: Yes, here it is. I'd like to exchange it for the same model if possible. / man: Unfortunately, we've sold out of that model. But the newer version is on the shelf behind you, and it's only ten dollars more. I'll take off the difference, since the problem was our fault. / woman: That's very kind. I'll take that one, then.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 44 | What is wrong with the coffee maker? | (A) It is the wrong color. (B) It makes too much noise. (C) It was delivered late. (D) Its lid does not close. | D | The lid doesn't close properly. | |
| 45 | Why can't the woman get the same model? | (A) It is out of stock. (B) It has been recalled. (C) Her receipt has expired. (D) It costs more now. | A | Unfortunately, we've sold out of that model. | |
| 46 | What does the man offer to do? | (A) Repair the item (B) Waive a price difference (C) Give a full refund (D) Deliver the item | B | It's only ten dollars more. I'll take off the difference. | |

### Part 3 · Conversations · Travelling to a conference

Script: man: Priya, have you booked your flight to the sales conference in Singapore? / woman: Not yet. The company travel site was down all morning. / man: It's working again now. But flights on the Tuesday are getting expensive. Why don't you fly out Monday night? The company will pay for the extra hotel night. / woman: That's a good idea. That way I'll also have time to visit our Singapore branch before the conference starts.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 47 | What event are the speakers discussing? | (A) A product launch (B) A sales conference (C) A training course (D) A branch opening | B | Have you booked your flight to the sales conference in Singapore? | |
| 48 | What problem does the woman mention? | (A) A website was not working. (B) A flight was canceled. (C) A hotel was full. (D) Her manager was unavailable. | A | The company travel site was down all morning. | |
| 49 | What does the woman plan to do in Singapore? | (A) Meet a new client (B) Give a presentation (C) Visit a branch office (D) Attend a dinner | C | I'll also have time to visit our Singapore branch before the conference starts. | |

### Part 3 · Conversations · No heating in Suite 402

Script: woman: Hi, this is Fatima from Suite 402. The heating in our office hasn't come on since this morning. / man: Thanks for letting us know. A few other tenants on your floor called about the same thing. Our technician is checking the boiler now. / woman: Do you know how long it'll take? We have clients visiting at two. / man: He thinks he'll have it fixed by noon. If not, I can bring some portable heaters up to your office.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 50 | Who most likely is the man? | (A) A building manager (B) A client (C) A hotel receptionist (D) A delivery driver | A | Other tenants on your floor called... Our technician is checking the boiler now. | |
| 51 | What does the man say about other tenants? | (A) They are moving out. (B) They have reported the same problem. (C) They have extra heaters. (D) They are having a meeting. | B | A few other tenants on your floor called about the same thing. | |
| 52 | What does the man offer to do if the repair is not finished? | (A) Lower the rent (B) Move a meeting (C) Call another technician (D) Provide portable heaters | D | If not, I can bring some portable heaters up to your office. | |

### Part 3 · Conversations · Packaging samples

Script: man: The packaging samples for the new tea range just came in. What do you think? / woman: The design looks great, but the ingredient list is printed really small. / man: Well, the boxes go to the printer on Thursday. / woman: Then let's ask the designer to enlarge the text today. I'll call her after lunch.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 53 | What product are the speakers discussing? | (A) Coffee mugs (B) Printers (C) Tea (D) Notebooks | C | The packaging samples for the new tea range just came in. | |
| 54 | What does the man mean when he says, "the boxes go to the printer on Thursday"? | (A) There is little time to make changes. (B) The printer is unreliable. (C) The boxes have already been printed. (D) He will be away on Thursday. | A | W: Then let's ask the designer to enlarge the text today. | |
| 55 | What will the woman do after lunch? | (A) Visit a printer (B) Call a designer (C) Order more samples (D) Write an ingredient list | B | Let's ask the designer to enlarge the text today. I'll call her after lunch. | |

### Part 3 · Conversations · Cancelling a gym membership

Script: woman: Hi, I'd like to cancel my gym membership. I'm moving to Vancouver next month. / man: I'm sorry to see you go. Actually, we have a location in Vancouver, on Granville Street. You could transfer your membership there instead. / woman: Oh, I didn't know that. Would my monthly fee stay the same? / man: Yes, and you'd keep your free personal training session too. I just need you to fill out this transfer form.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 56 | Why does the woman want to cancel her membership? | (A) The fee is too high. (B) She is relocating. (C) She has an injury. (D) The gym is too crowded. | B | I'm moving to Vancouver next month. | |
| 57 | What does the man suggest? | (A) Pausing the membership for a month (B) Trying a cheaper plan (C) Talking to a trainer (D) Transferring to another branch | D | We have a location in Vancouver... You could transfer your membership there instead. | |
| 58 | What does the man ask the woman to do? | (A) Pay a fee (B) Show an ID card (C) Complete a form (D) Book a session | C | I just need you to fill out this transfer form. | |

### Part 3 · Conversations · Customer survey results

Script: man: Sofia, the results of our customer survey are in. Most people said our delivery times are too long. / woman: I'm not surprised. We still use one warehouse for the whole country. / man: Right. Management is considering opening a second warehouse in the south. / woman: That would help. In the meantime, maybe we could offer customers a tracking service, so they at least know where their orders are.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 59 | What did customers complain about? | (A) High prices (B) Slow delivery (C) Unhelpful staff (D) Damaged goods | B | Most people said our delivery times are too long. | |
| 60 | What is management considering? | (A) Hiring more drivers (B) Changing suppliers (C) Raising prices (D) Opening another warehouse | D | Management is considering opening a second warehouse in the south. | |
| 61 | What does the woman suggest? | (A) Offering a tracking service (B) Conducting another survey (C) Reducing delivery fees (D) Closing a warehouse | A | Maybe we could offer customers a tracking service. | |

### Part 3 · Conversations · Moving a workshop

Script: woman: Tom, more people have signed up for the marketing workshop than we expected. It's forty now. / man: Room C only holds twenty-five. Is a bigger room free in the afternoon? / woman: Room B is big enough, and it's free once the event there finishes at noon. / man: Great, let's move the workshop there. I'll update the schedule, and then I'll let the presenter know.

Graphic: Riverside Conference Center — Thursday / Room A · 9:00–11:00 · Budget review / Room B · 10:00–12:00 · New staff orientation / Room C · 1:00–3:00 · Marketing workshop / Room D · 3:00–5:00 · Board meeting

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 62 | Why do the speakers need to change rooms? | (A) A room is being repaired. (B) More people registered than expected. (C) The presenter asked for a larger screen. (D) A meeting was moved. | B | More people have signed up for the marketing workshop than we expected. It's forty now. | |
| 63 | Look at the graphic. Which event will finish in the workshop's new room before the workshop starts? | (A) Budget review (B) Board meeting (C) New staff orientation (D) Marketing workshop | C | Room B is big enough... let's move the workshop there. (Room B: New staff orientation, 10:00–12:00) | |
| 64 | What will the man do first? | (A) Print some handouts (B) Order more chairs (C) Cancel an orientation (D) Update the schedule | D | I'll update the schedule, and then I'll let the presenter know. | |

### Part 3 · Conversations · Printing for an opening

Script: man: Hi, I need some printing for our café's grand opening next week. / woman: Sure. What would you like to print? / man: I was going to order posters, but our budget is tight. I'll take the cheapest option on your list instead—a hundred of them. / woman: No problem. If you send us the file by tomorrow, they'll be ready on Friday.

Graphic: QuickPrint — price per 100 copies / Flyers · $18 / Business cards · $25 / Posters · $45 / Brochures · $60

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 65 | What event is the man preparing for? | (A) A conference (B) A wedding (C) A grand opening (D) A sports competition | C | I need some printing for our café's grand opening next week. | |
| 66 | Look at the graphic. How much will the man most likely pay? | (A) $18 (B) $25 (C) $45 (D) $60 | A | I'll take the cheapest option on your list... a hundred of them. (Flyers, $18 per 100) | |
| 67 | What does the woman ask the man to do? | (A) Pay in advance (B) Send a file (C) Choose a paper color (D) Visit the shop again | B | If you send us the file by tomorrow, they'll be ready on Friday. | |

### Part 3 · Conversations · At reception

Script: woman: Excuse me, I have an interview at ten with someone in Human Resources, but the elevator's out of service. / man: Oh, sorry about that—it's being inspected this morning. The stairs are at the end of this hallway. / woman: Thanks. And is there somewhere I can leave my umbrella? / man: Sure, just leave it here at reception and pick it up on your way out.

Graphic: Harlow Building directory / Floor 1 · Reception and café / Floor 2 · Accounting / Floor 3 · Human Resources / Floor 4 · Legal department

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 68 | Why is the woman visiting the building? | (A) To deliver a package (B) To inspect an elevator (C) To meet a lawyer (D) To attend an interview | D | I have an interview at ten with someone in Human Resources. | |
| 69 | Look at the graphic. Which floor will the woman go to? | (A) Floor 1 (B) Floor 2 (C) Floor 3 (D) Floor 4 | C | An interview... with someone in Human Resources. (Floor 3: Human Resources) | |
| 70 | What does the man suggest? | (A) Leaving an umbrella at reception (B) Using the elevator later (C) Waiting in the café (D) Calling Human Resources | A | Just leave it here at reception and pick it up on your way out. | |

### Part 4 · Talks · A message from a dental office

Script: woman: Hello, this is Grace from Maple Street Dental, calling for Mr. Hughes. I'm calling about your appointment with Dr. Chen on Wednesday at four. Unfortunately, Dr. Chen will be at a conference that afternoon, so we'd like to move your appointment to Thursday at the same time. If that doesn't work for you, please call us back at 555-0142. Also, please remember to bring your new insurance card, since our records show that your old one has expired.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 71 | Where does the speaker work? | (A) At a dental office (B) At an insurance company (C) At a conference center (D) At a pharmacy | A | This is Grace from Maple Street Dental. | |
| 72 | Why is the appointment being changed? | (A) The office is being renovated. (B) The dentist will be away. (C) The listener asked to change it. (D) A machine is broken. | B | Dr. Chen will be at a conference that afternoon. | |
| 73 | What is the listener asked to bring? | (A) A payment (B) A medical record (C) A referral letter (D) An insurance card | D | Please remember to bring your new insurance card. | |

### Part 4 · Talks · An evening cruise

Script: man: Welcome aboard the Harbor Lights evening cruise. I'm Daniel, and I'll be your guide for the next ninety minutes. We'll sail past the old lighthouse, then under the Kingsbridge, where you'll get the best view of the city skyline. Snacks and drinks are available at the bar on the lower deck. One thing before we start: the upper deck can get windy after sunset, so you might want to keep a jacket with you. Enjoy the trip!

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 74 | How long will the cruise last? | (A) 30 minutes (B) 60 minutes (C) 90 minutes (D) Two hours | C | I'll be your guide for the next ninety minutes. | |
| 75 | According to the speaker, where will listeners get the best view? | (A) From the lighthouse (B) Under a bridge (C) On the lower deck (D) At the harbor entrance | B | Under the Kingsbridge, where you'll get the best view of the city skyline. | |
| 76 | What does the speaker suggest? | (A) Buying snacks early (B) Taking photos of the lighthouse (C) Staying on the lower deck (D) Keeping a jacket nearby | D | The upper deck can get windy after sunset, so you might want to keep a jacket with you. | |

### Part 4 · Talks · Recycling at the office

Script: woman: Before we finish, I have some news about our recycling program. Starting next Monday, every floor will have separate bins for paper, plastic and food waste. The cleaning company will collect them every evening. To help everyone get used to the new system, Lena from facilities will give a short demonstration in the kitchen on Monday at nine thirty. And please, no more coffee cups in the paper bin. They have a plastic lining, so they can't be recycled with paper.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 77 | What is the main topic of the talk? | (A) A new recycling system (B) A kitchen renovation (C) A new cleaning company (D) A change in office hours | A | I have some news about our recycling program... separate bins for paper, plastic and food waste. | |
| 78 | What will happen on Monday at nine thirty? | (A) A delivery (B) A demonstration (C) An inspection (D) A staff party | B | Lena from facilities will give a short demonstration in the kitchen on Monday at nine thirty. | |
| 79 | Why does the speaker mention coffee cups? | (A) New cups have been ordered. (B) The kitchen has run out of them. (C) They should not go in the paper bin. (D) They are sold in the café. | C | No more coffee cups in the paper bin. They have a plastic lining. | |

### Part 4 · Talks · Business news

Script: man: This is Business Hour on Radio 98. Local shoe maker Stride Footwear announced today that it will open a new factory in Eastfield next spring. The company says the factory will create around three hundred jobs. Stride's chief executive, Ana Moreno, said Eastfield was chosen because it is close to the new rail freight terminal, which will cut transport costs. Applications for positions will open on the company's website in January.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 80 | What does Stride Footwear make? | (A) Clothing (B) Bags (C) Shoes (D) Rail equipment | C | Local shoe maker Stride Footwear. | |
| 81 | According to Ms. Moreno, why was Eastfield chosen? | (A) Land is cheap there. (B) It is near a freight terminal. (C) The company was founded there. (D) Many skilled workers live there. | B | Eastfield was chosen because it is close to the new rail freight terminal. | |
| 82 | What will happen in January? | (A) The factory will open. (B) A new chief executive will start. (C) A terminal will be built. (D) Job applications will open. | D | Applications for positions will open on the company's website in January. | |

### Part 4 · Talks · First day at the bank

Script: woman: Good morning, everyone, and welcome to your first day at Norland Bank. This morning you'll get your ID badges and set up your computer accounts. After lunch, you'll each sit with an experienced teller at the front counter and watch how they work. Now, I know that's a lot for one day. But honestly, the best way to learn the system is to watch someone use it. If you have questions at any time, ask your team leader. That's what they're there for.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 83 | Who most likely are the listeners? | (A) New employees (B) Bank customers (C) Team leaders (D) Computer technicians | A | Welcome to your first day at Norland Bank. | |
| 84 | What will the listeners do after lunch? | (A) Take a test (B) Watch a teller at work (C) Set up computer accounts (D) Meet the bank manager | B | After lunch, you'll each sit with an experienced teller... and watch how they work. | |
| 85 | Why does the speaker say, "I know that's a lot for one day"? | (A) To apologize for a short lunch break (B) To ask for volunteers (C) To show she understands the schedule is busy (D) To announce a schedule change | C | I know that's a lot for one day. But honestly, the best way to learn the system is to watch someone use it. | |

### Part 4 · Talks · A store announcement

Script: man: Attention, shoppers. For the next hour only, all winter coats in our clothing department on the second floor are forty percent off. And if you sign up for our free rewards card at any checkout today, you'll get an extra ten percent off your entire purchase. Also, please note that the store will close early today, at six o'clock, for our annual inventory count. Thank you for shopping at Corbett's.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 86 | Where is the clothing department? | (A) On the first floor (B) On the second floor (C) On the third floor (D) Next to the checkouts | B | Our clothing department on the second floor. | |
| 87 | How can shoppers get an extra discount? | (A) By spending over $100 (B) By shopping before noon (C) By signing up for a rewards card (D) By buying two coats | C | If you sign up for our free rewards card... you'll get an extra ten percent off. | |
| 88 | Why will the store close early? | (A) For a public holiday (B) For renovations (C) For staff training (D) For an inventory count | D | The store will close early today... for our annual inventory count. | |

### Part 4 · Talks · A workshop on presenting data

Script: woman: Thanks for joining this afternoon's workshop on presenting data. Many of you told us in the survey that your audiences get lost in long tables of numbers. So today we'll practice turning a table into one clear chart with a single message. First, I'll show you three examples from real company reports. Then you'll work in pairs with the data sets we've put on your tables. At the end, each pair will present its chart to the group in two minutes.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 89 | What is the workshop about? | (A) Presenting data (B) Writing reports (C) Conducting surveys (D) Leading meetings | A | This afternoon's workshop on presenting data. | |
| 90 | What did listeners say in a survey? | (A) Workshops are too long. (B) Their audiences get confused by tables. (C) They need new software. (D) They prefer working alone. | B | Your audiences get lost in long tables of numbers. | |
| 91 | What will each pair do at the end? | (A) Fill out a survey (B) Read a report (C) Choose a data set (D) Give a short presentation | D | At the end, each pair will present its chart to the group in two minutes. | |

### Part 4 · Talks · A message from a supplier

Script: man: Hi, Ms. Adeyemi, this is Paolo from Greenleaf Produce. I'm calling about tomorrow's delivery to your restaurant. Our farm couldn't send us enough tomatoes this week because of the heavy rain, so we can deliver only half of your usual order tomorrow and the rest on Friday. I realize you have that big event on Thursday. So, if you need the full amount, we could add cherry tomatoes at no extra cost. Please let me know by five today.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 92 | What is the problem? | (A) A truck has broken down. (B) A delivery will be smaller than usual. (C) An invoice is wrong. (D) A restaurant is closed. | B | We can deliver only half of your usual order tomorrow. | |
| 93 | Why does the speaker say, "I realize you have that big event on Thursday"? | (A) To confirm an invitation (B) To suggest changing the date (C) To show he understands the listener needs the full amount (D) To ask about the number of guests | C | So, if you need the full amount, we could add cherry tomatoes at no extra cost. | |
| 94 | What does the speaker ask the listener to do? | (A) Pay an invoice (B) Pick up an order (C) Contact a different supplier (D) Reply by a certain time | D | Please let me know by five today. | |

### Part 4 · Talks · A park cleanup

Script: woman: This is a message for all volunteers for the Oakdale Park cleanup. As you know, we planned the cleanup for Saturday morning. But heavy rain is now expected that day, so we've decided to move it to the following day, which should be dry. We'll still meet at the main gate at nine. Gloves and bags will be provided, but please bring your own water bottle. We're not providing drinks this year, to cut down on plastic waste.

Graphic: Weekend forecast / Friday · Sunny · 24°C / Saturday · Heavy rain · 17°C / Sunday · Cloudy · 20°C / Monday · Sunny · 23°C

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 95 | What event is being described? | (A) A park cleanup (B) A sports competition (C) A garden tour (D) A charity concert | A | All volunteers for the Oakdale Park cleanup. | |
| 96 | Look at the graphic. On which day will the event take place? | (A) Friday (B) Saturday (C) Sunday (D) Monday | C | We planned the cleanup for Saturday... we've decided to move it to the following day. | |
| 97 | What are listeners asked to bring? | (A) Gloves (B) A water bottle (C) Garbage bags (D) Snacks | B | Gloves and bags will be provided, but please bring your own water bottle. | |

### Part 4 · Talks · A staff meeting

Script: man: OK, let's get started. Before we begin, there's one change to the agenda. Claire is stuck in traffic, so after the first item we'll skip her topic for now and go straight to the holiday schedule. Claire will present when she arrives. Also, I want to congratulate our sales team: this quarter we reached our target two weeks early. Hiro will share the details in a moment, but that's a great achievement.

Graphic: Staff meeting agenda / 1. Quarterly sales — Hiro Tanaka / 2. New website — Claire Dubois / 3. Holiday schedule — Sam Okoro / 4. Questions

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 98 | Why is Claire late? | (A) She is in another meeting. (B) Her train was canceled. (C) She is unwell. (D) She is stuck in traffic. | D | Claire is stuck in traffic. | |
| 99 | Look at the graphic. Which topic will be discussed later than planned? | (A) Quarterly sales (B) New website (C) Holiday schedule (D) Questions | B | We'll skip her topic for now... Claire will present when she arrives. (Claire Dubois: New website) | |
| 100 | What does the speaker say about the sales team? | (A) It reached its target early. (B) It hired new staff. (C) It will move offices. (D) It designed a new website. | A | This quarter we reached our target two weeks early. | |

### Part 5 · Incomplete sentences

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 101 | Ms. Park asked the team members to submit ------- expense reports by Friday. | (A) they (B) their (C) them (D) theirs | B | A possessive adjective comes before a noun (their reports). | |
| 102 | The new software allows staff to track orders more ------- than before. | (A) efficient (B) efficiency (C) efficiently (D) efficiencies | C | An adverb describes the verb track (track more efficiently). | |
| 103 | All visitors must sign in at the front desk ------- entering the laboratory. | (A) before (B) during (C) until (D) since | A | Signing in happens first: before + -ing. | |
| 104 | The quarterly sales figures ------- at next Monday's meeting. | (A) presented (B) will be presented (C) were presenting (D) have presented | B | Future time (next Monday) and figures receive the action: future passive. | |
| 105 | Because of high demand, the workshop has been moved to a ------- room than originally planned. | (A) large (B) largest (C) largely (D) larger | D | "than" needs a comparative adjective. | |
| 106 | Mr. Diaz has worked in the accounting department ------- 2019. | (A) for (B) since (C) from (D) at | B | Present perfect with a starting point in time: since. | |
| 107 | Customers can return any item within thirty days ------- they keep the receipt. | (A) as long as (B) even though (C) unless (D) whereas | A | A condition: as long as = only if. | |
| 108 | The hotel's conference facilities are ------- to guests free of charge. | (A) capable (B) possible (C) eligible (D) available | D | available to someone = can be used by them. | |
| 109 | Please contact the IT help desk if you have any ------- logging in to the system. | (A) difficult (B) difficulty (C) difficultly (D) more difficult | B | After any, a noun is needed: have difficulty doing something. | |
| 110 | The marketing team ------- the campaign results when the director arrived. | (A) reviews (B) has reviewed (C) will review (D) was reviewing | D | An action in progress when another past action happened: past continuous. | |
| 111 | Neither the manager ------- her assistant was available to answer questions. | (A) or (B) and (C) nor (D) but | C | neither ... nor. | |
| 112 | The company plans to expand ------- operations into South America next year. | (A) it's (B) itself (C) it (D) its | D | A possessive before the noun operations: its (it's = it is). | |
| 113 | Applicants should have at least three years of ------- in customer service. | (A) experience (B) experienced (C) experiencing (D) experiences | A | years of experience: uncountable noun. | |
| 114 | The shipment was delayed ------- a problem at the port. | (A) because (B) although (C) due to (D) so that | C | A noun phrase (a problem) follows: due to, not because. | |
| 115 | Ms. Ito is responsible ------- training new sales representatives. | (A) to (B) on (C) for (D) with | C | responsible for + -ing. | |
| 116 | If the weather ------- good tomorrow, the company picnic will take place in Elm Park. | (A) is (B) will be (C) was (D) were | A | First conditional: if + present simple, will + verb. | |
| 117 | Mr. Grant's proposal was the ------- of all those submitted to the committee. | (A) more detailed (B) most detailed (C) detail (D) detailing | B | the ... of all: superlative. | |
| 118 | Employees ------- to work from home on Fridays must inform their supervisors in advance. | (A) wish (B) wishes (C) wishing (D) wished | C | A reduced relative clause: employees who wish = employees wishing. | |
| 119 | The factory has ------- reduced its energy use by installing solar panels. | (A) significance (B) significant (C) signify (D) significantly | D | An adverb before the verb reduced. | |
| 120 | Our customer service line is open twenty-four hours a day, seven days a week, ------- holidays. | (A) including (B) include (C) included (D) includes | A | including + noun = and also. | |
| 121 | The board of directors will ------- a decision on the merger by the end of the month. | (A) do (B) make (C) give (D) set | B | Collocation: make a decision. | |
| 122 | Ms. Novak had already left the office ------- the client called. | (A) while (B) as soon as (C) until (D) by the time | D | Past perfect + by the time: the first action was finished before the second. | |
| 123 | The new branch manager is known for her ------- approach to solving problems. | (A) create (B) creative (C) creatively (D) creation | B | An adjective describes the noun approach. | |
| 124 | Tickets for the concert can be purchased online ------- at the box office. | (A) either (B) nor (C) both (D) or | D | Two alternatives joined: online or at the box office. | |
| 125 | The survey results were ------- than the research team had expected. | (A) good (B) best (C) better (D) well | C | "than" needs the comparative: better. | |
| 126 | ------- the heavy traffic, most staff arrived at the conference on time. | (A) Despite (B) Although (C) Because (D) Even if | A | Contrast with a noun phrase: despite (although needs a clause). | |
| 127 | Please read the safety instructions ------- before operating the machine. | (A) care (B) careful (C) carefully (D) caring | C | An adverb describes the verb read. | |
| 128 | The new office chairs, ------- were ordered last month, finally arrived today. | (A) who (B) which (C) what (D) where | B | A non-defining relative clause about things: which. | |
| 129 | Only employees with a security pass are ------- to enter the server room. | (A) allowed (B) let (C) possible (D) permission | A | be allowed to + verb. | |
| 130 | Mr. Chowdhury will ------- the sales team while Ms. Bell is on leave. | (A) overlook (B) overcome (C) oversee (D) overdo | C | oversee = manage (overlook = fail to notice). | |

### Part 6 · E-mail · To: All staff · From: Facilities · Subject: Third-floor kitchen

Text: Please note that the third-floor kitchen will be closed from 4 to 15 March while it is -- (131) --. During this time, staff may use the kitchen on the second floor. -- (132) -- We apologize for any inconvenience. ¶ The new kitchen will have a larger seating area and two additional coffee machines. -- (133) --, it will include a quiet room where employees can take short breaks. If you have any questions, please -- (134) -- Ana Reyes in Facilities.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 131 | Blank (131) | (A) renovate (B) renovating (C) being renovated (D) to renovate | C | The kitchen receives the action, in progress: while it is being renovated. | |
| 132 | Blank (132) · Choose the sentence that best fits the blank. | (A) The second-floor kitchen will be open from 8 A.M. to 6 P.M. (B) The new coffee machines were very expensive. (C) Please submit your expense reports by Friday. (D) The third floor will reopen next year. | A | The sentence before tells staff to use the second-floor kitchen; its opening hours follow. | |
| 133 | Blank (133) | (A) However (B) In addition (C) Instead (D) Otherwise | B | Another new feature is added: in addition. | |
| 134 | Blank (134) | (A) contacting (B) contacted (C) to contact (D) contact | D | An imperative after please: please contact. | |

### Part 6 · Advertisement · Brightway Cleaning Services

Text: Is your office looking tired? Brightway has been -- (135) -- businesses in Lakeside County for over fifteen years. Our trained teams work in the evenings, so your staff can work without -- (136) --. ¶ We use only environmentally friendly products. -- (137) -- Call us this month to receive a free estimate and 20 percent off your first cleaning. This offer is -- (138) -- to new customers.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 135 | Blank (135) | (A) serve (B) served (C) serving (D) service | C | Present perfect continuous: has been serving ... for over fifteen years. | |
| 136 | Blank (136) | (A) interrupt (B) interruption (C) interrupted (D) interruptive | B | A noun after the preposition without. | |
| 137 | Blank (137) · Choose the sentence that best fits the blank. | (A) They are safe for people, pets and plants. (B) Our office is closed on weekends. (C) Many staff work late in the evenings. (D) The estimate was higher than expected. | A | "They" refers to the environmentally friendly products in the sentence before. | |
| 138 | Blank (138) | (A) limits (B) limiting (C) limited (D) limitation | C | be limited to = only for. | |

### Part 6 · Memo · To: All employees · Re: Booking business travel

Text: From 1 May, all business travel must be booked through our new online system, TripDesk. -- (139) --, employees booked their own flights and hotels and then claimed the costs. The new system will save time -- (140) -- it compares prices from many airlines automatically. ¶ Training sessions will be held in the main conference room next week. -- (141) -- Employees who cannot attend may watch a recording on the intranet. Please direct any questions -- (142) -- the finance office.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 139 | Blank (139) | (A) Consequently (B) Previously (C) Similarly (D) Eventually | B | The past way of booking is contrasted with the new system: previously. | |
| 140 | Blank (140) | (A) because (B) despite (C) so that (D) unless | A | The comparison of prices is the reason it saves time. | |
| 141 | Blank (141) · Choose the sentence that best fits the blank. | (A) The airline lost my luggage last year. (B) Hotels are more expensive in summer. (C) The finance office moved last month. (D) Each session will last about forty-five minutes. | D | It gives a detail about the training sessions just mentioned. | |
| 142 | Blank (142) | (A) at (B) to (C) of (D) from | B | direct questions to someone. | |

### Part 6 · Article · Greenfield Library Opens Digital Studio

Text: GREENFIELD — The Greenfield Public Library has opened a digital studio on its ground floor. The studio -- (143) -- computers with design software, a sound booth and a 3D printer. Library members can book the studio for up to two hours a day. -- (144) -- ¶ Head librarian Marta Silva said the studio was paid for by a grant from a local technology company. "We want everyone to have -- (145) -- to tools that are usually too expensive," she said. Free introductory classes will be offered -- (146) -- Saturday morning in June.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 143 | Blank (143) | (A) include (B) includes (C) including (D) to include | B | The singular subject The studio needs a present verb: includes. | |
| 144 | Blank (144) · Choose the sentence that best fits the blank. | (A) The library was built in 1965. (B) 3D printers are becoming cheaper. (C) Bookings can be made online or at the front desk. (D) The grant was rejected last year. | C | It continues the information about booking the studio. | |
| 145 | Blank (145) | (A) access (B) accessible (C) accessed (D) accessibly | A | have access to: a noun after have. | |
| 146 | Blank (146) | (A) all (B) whole (C) many (D) every | D | every + singular noun (every Saturday morning). | |

### Part 7 · Text messages

Document 1: Leah Brooks [9:12 A.M.]: Hi Omar, I'm at the train station, but my train to Bristol has been canceled. The next one leaves at 11:05. ¶ Omar Haddad [9:14 A.M.]: Oh no. The client meeting starts at 11:30. ¶ Leah Brooks [9:15 A.M.]: I know. Could you start without me? The slides are in the shared folder. ¶ Omar Haddad [9:16 A.M.]: Sure thing. I'll present the first part, and you can join for the budget section. ¶ Leah Brooks [9:17 A.M.]: Perfect. I'll call in from the train.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 147 | Why did Ms. Brooks write to Mr. Haddad? | (A) To report a travel problem (B) To ask for directions (C) To change a meeting room (D) To request a budget | A | My train to Bristol has been canceled. | |
| 148 | At 9:16 A.M., what does Mr. Haddad most likely mean when he writes, "Sure thing"? | (A) He has found the slides. (B) He will buy a train ticket. (C) He agrees to begin the meeting. (D) He is sure the train will arrive. | C | "Could you start without me?" — "Sure thing. I'll present the first part." | |

### Part 7 · Notice

Document 1: NOTICE TO RESIDENTS — Parkview Apartments ¶ The water supply to Buildings A and B will be turned off on Tuesday, 14 October, from 9:00 A.M. to 1:00 P.M. while workers replace old pipes in the basement. Building C will not be affected. ¶ Residents are advised to store some water for drinking and cooking before 9:00 A.M. We expect the work to finish on time; if it does not, updates will be posted in each lobby. — Parkview Management Office

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 149 | Why will the water be turned off? | (A) To clean the water tanks (B) To replace pipes (C) To test a new meter (D) To repair a lobby | B | While workers replace old pipes in the basement. | |
| 150 | What is indicated about Building C? | (A) It is being renovated. (B) Its residents must move out. (C) It has a new lobby. (D) It will have water as usual. | D | Building C will not be affected. | |

### Part 7 · Job advertisement

Document 1: Wanted: Part-time Bookkeeper — Hilltop Bakery ¶ Hilltop Bakery, a family business with three shops in Westbury, is looking for a part-time bookkeeper to work 15 hours a week. Duties include paying suppliers, preparing monthly reports and processing staff wages. ¶ Applicants must have at least two years of bookkeeping experience and be familiar with spreadsheet software. Working hours are flexible, and some work can be done from home. To apply, send a CV and a short cover letter to jobs@hilltopbakery.com by 30 June.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 151 | What is one of the duties of the job? | (A) Baking bread (B) Training shop staff (C) Paying suppliers (D) Opening a new shop | C | Duties include paying suppliers. | |
| 152 | What is mentioned about the position? | (A) It requires a university degree. (B) It is full-time. (C) It starts on 30 June. (D) Some of the work can be done remotely. | D | Some work can be done from home. | |

### Part 7 · E-mail

Document 1: From: Nadia Rossi · To: Peter Lang · Date: 3 May · Subject: Your order #4471 ¶ Dear Mr. Lang, ¶ Thank you for your order of twenty office chairs. Unfortunately, the gray model you chose is temporarily out of stock and will not be available until 24 May. We can deliver the same chair in black next week at no extra cost. Alternatively, we can hold your order until the gray chairs arrive. Please reply to this e-mail to let us know which you prefer. ¶ Kind regards, Nadia Rossi, Customer Service, Seatwell Furniture

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 153 | Why was the e-mail sent? | (A) To confirm a payment (B) To explain a problem with an order (C) To advertise new chairs (D) To request a product review | B | The gray model you chose is temporarily out of stock. | |
| 154 | What does Ms. Rossi ask Mr. Lang to do? | (A) Choose between two options (B) Pay a delivery fee (C) Return some chairs (D) Visit the store | A | Black next week ... Alternatively, we can hold your order ... let us know which you prefer. | |

### Part 7 · Online chat

Document 1: Kofi Mensah [2:03 P.M.]: Team, the venue for the June product launch just called. They've double-booked the main hall for 12 June. ¶ Hana Sato [2:05 P.M.]: Can they offer another date? ¶ Kofi Mensah [2:06 P.M.]: They suggested 19 June, or the smaller garden room on the 12th. ¶ Luis Ortega [2:07 P.M.]: The garden room only holds 80. We've already sent 150 invitations. ¶ Hana Sato [2:08 P.M.]: Then the 19th it is. I'll let the caterer know. ¶ Kofi Mensah [2:10 P.M.]: Thanks. Luis, can you draft a short message to the guests about the new date? ¶ Luis Ortega [2:11 P.M.]: I'll have it ready by four.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 155 | What is the problem? | (A) The caterer canceled. (B) A hall was booked twice. (C) Invitations were not sent. (D) A client postponed the launch. | B | They've double-booked the main hall for 12 June. | |
| 156 | At 2:08 P.M., what does Ms. Sato mean when she writes, "Then the 19th it is"? | (A) She thinks the garden room is big enough. (B) She is unavailable on the 12th. (C) She wants to invite more guests. (D) She agrees the event should move to a later date. | D | The garden room only holds 80 and 150 people were invited, so the launch moves to 19 June. | |
| 157 | What will Mr. Ortega do by four o'clock? | (A) Call the venue (B) Contact the caterer (C) Write a message to guests (D) Send more invitations | C | Can you draft a short message to the guests? — I'll have it ready by four. | |

### Part 7 · Article

Document 1: Local Company Wins Design Award ¶ HARTFORD — Nordlys Lighting, a small company based in Hartford, has won this year's National Design Award for its folding desk lamp. [1] The lamp, which can be packed flat into an envelope, was designed by founder Ingrid Holm after she moved apartments five times in three years. [2] ¶ Judges praised the lamp's simple shape and its low energy use. [3] Since the award was announced last week, online orders have tripled, and the company is hiring four new staff to keep up. [4]

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 158 | What is the article mainly about? | (A) A new apartment building (B) An award-winning product (C) A lighting store opening (D) Rising energy prices | B | Has won this year's National Design Award for its folding desk lamp. | |
| 159 | What is suggested about Ms. Holm? | (A) She designed the lamp partly because she moved often. (B) She was one of the judges. (C) She works for a large company. (D) She plans to sell the company. | A | Designed by founder Ingrid Holm after she moved apartments five times in three years. | |
| 160 | In which of the positions marked [1], [2], [3] and [4] does the following sentence best belong? "It is the first time a company with fewer than ten employees has received the prize." | (A) [1] (B) [2] (C) [3] (D) [4] | A | "The prize" refers to the award named in the sentence just before [1]. | |

### Part 7 · Letter

Document 1: Dear Ms. Alvarez, ¶ On behalf of the Riverside Business Association, I would like to invite you to speak at our annual small-business forum on 8 September at the Riverside Hotel. Your talk last year on online marketing for family businesses was one of the most popular sessions, and many members have asked us to invite you again. ¶ This year's theme is "Growing with your community." We would be grateful if you could give a thirty-minute talk followed by fifteen minutes of questions. We will, of course, cover your travel costs and provide a hotel room for the night. Please let me know by 15 July whether you are able to attend. ¶ Sincerely, George Whitfield, Events Coordinator

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 161 | What is the purpose of the letter? | (A) To thank a new member (B) To book a hotel room (C) To invite someone to give a talk (D) To announce a change of venue | C | I would like to invite you to speak at our annual small-business forum. | |
| 162 | What is indicated about Ms. Alvarez? | (A) She spoke at the forum before. (B) She owns the Riverside Hotel. (C) She is the association's president. (D) She organizes events. | A | Your talk last year ... was one of the most popular sessions. | |
| 163 | What is NOT mentioned in the letter? | (A) Travel costs (B) A hotel room (C) A speaking fee (D) Time for questions | C | Travel costs, a hotel room and fifteen minutes of questions are mentioned; a fee is not. | |

### Part 7 · Web page

Document 1: Coastline Bike Share — How it works ¶ Getting around Port Ellis has never been easier. With more than 60 stations across the city, you are never far from a bike. [1] To start, download the Coastline app and create an account. You can choose a single ride for $2, a day pass for $8 or a monthly membership for $25. [2] ¶ Monthly members ride free for the first 45 minutes of every trip; after that, a charge of $1 per 15 minutes applies. [3] When you have finished, return the bike to any station and make sure the light on the dock turns green. [4] If a bike is damaged, report it in the app, and you will not be charged for that ride.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 164 | What is the web page mainly about? | (A) Repairing bicycles (B) How to use a bike-sharing service (C) Guided tours of Port Ellis (D) A new bicycle shop | B | Coastline Bike Share — How it works. | |
| 165 | How much does a day pass cost? | (A) $1 (B) $2 (C) $8 (D) $25 | C | A day pass for $8. | |
| 166 | What should users do when they return a bike? | (A) Pay at the station (B) Lock it to a tree (C) Report it in the app (D) Check that a light turns green | D | Make sure the light on the dock turns green. | |
| 167 | In which of the positions marked [1], [2], [3] and [4] does the following sentence best belong? "Payment is made by credit card through the app." | (A) [1] (B) [2] (C) [3] (D) [4] | B | It follows the list of prices you choose in the app. | |

### Part 7 · Article

Document 1: Riverton Market Moves Indoors for Winter ¶ RIVERTON — Starting 1 November, the popular Riverton Saturday Market will move from Market Square into the old train station on Mill Road. The market, which has around 40 stalls selling local food and crafts, has always closed from November to March because of the cold. "Our sellers told us they were losing too much income in winter," said market manager Doug Peters. ¶ The station, which has been empty since 2015, was recently repaired by the city. Opening hours will stay the same, 8 A.M. to 2 P.M., but the market will now also open on the first Sunday of every month. A free shuttle bus will run between Market Square and the station every twenty minutes.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 168 | Why is the market moving indoors? | (A) Market Square is being rebuilt. (B) Sellers wanted to keep earning in winter. (C) Customers complained about parking. (D) The city sold Market Square. | B | Our sellers told us they were losing too much income in winter. | |
| 169 | What is mentioned about the train station? | (A) It is still used by trains. (B) It is on Market Square. (C) It was repaired by the city. (D) It opened in 2015. | C | Was recently repaired by the city. | |
| 170 | What change will be made to the market's schedule? | (A) It will open earlier. (B) It will close at 4 P.M. (C) It will close in March. (D) It will open on some Sundays. | D | The market will now also open on the first Sunday of every month. | |
| 171 | How often will the shuttle bus run? | (A) Every 10 minutes (B) Every 20 minutes (C) Every hour (D) Only on Sundays | B | Every twenty minutes. | |

### Part 7 · E-mail

Document 1: To: All volunteers · From: Rosa Klein · Date: 2 April · Subject: Charity run — final details ¶ Hello everyone, ¶ Thank you again for volunteering at the Spring Charity Run on Sunday, 9 April. More than 600 runners have registered, which is a record for the event. Please arrive at the Lakeside Park pavilion by 7:00 A.M. to collect your volunteer T-shirt and your assignment. ¶ Most of you will work at the water stations along the route, but we still need three people to help at the finish line handing out medals. If you would like to do this, reply to this e-mail by Thursday. Parking near the park will be limited because of road closures, so we recommend taking the number 12 bus, which stops at the main entrance. Lunch will be provided for all volunteers after the race. ¶ Best, Rosa

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 172 | What is the purpose of the e-mail? | (A) To give information to volunteers (B) To ask runners to register (C) To announce a new route (D) To cancel an event | A | Thank you again for volunteering ... final details. | |
| 173 | What is indicated about this year's event? | (A) It will start at noon. (B) It has more runners than ever before. (C) It has moved to a new park. (D) It is being held for the first time. | B | More than 600 runners have registered, which is a record for the event. | |
| 174 | What are some volunteers asked to do by Thursday? | (A) Buy a T-shirt (B) Arrange parking (C) Offer to hand out medals (D) Prepare lunch | C | We still need three people ... handing out medals. If you would like to do this, reply ... by Thursday. | |
| 175 | Why does Ms. Klein recommend taking the bus? | (A) Bus tickets are free. (B) The park is far from the city. (C) The road to the park is new. (D) Parking will be hard to find. | D | Parking near the park will be limited because of road closures. | |

### Part 7 · Job advertisement and e-mail

Document 1: Assistant Event Planner — Crestview Hotel ¶ Crestview Hotel in Dunmore is seeking an assistant event planner to help organize weddings, conferences and private parties. The successful candidate will meet clients, prepare budgets and coordinate with our kitchen and decorating staff. ¶ Requirements: at least one year of experience in hospitality or event planning; excellent communication skills; ability to work some weekends. Knowledge of Spanish is an advantage. Salary: $38,000 per year plus benefits. Send applications to Mr. Tom Avery, Human Resources, by 20 August.
Document 2: To: Tom Avery · From: Clara Benn · Date: 14 August · Subject: Assistant Event Planner position ¶ Dear Mr. Avery, ¶ I am writing to apply for the assistant event planner position advertised on your website. For the past eighteen months, I have worked at the reception desk of the Harbor View Hotel, where I also helped plan several company dinners. I grew up in Madrid and speak Spanish fluently. ¶ I am available to work weekends, and I could start in September, after completing a short course in budgeting that I am currently taking. I have attached my CV and two references. ¶ Yours sincerely, Clara Benn

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 176 | What is NOT mentioned as a duty of the job? | (A) Meeting clients (B) Preparing budgets (C) Working with kitchen staff (D) Training receptionists | D | Meet clients, prepare budgets and coordinate with our kitchen and decorating staff. | |
| 177 | What is suggested about Ms. Benn? | (A) She has more than the required experience. (B) She has worked at Crestview Hotel. (C) She is a trained chef. (D) She lives in Dunmore. | A | At least one year (ad) — eighteen months at the Harbor View Hotel (e-mail). | |
| 178 | Which of Ms. Benn's skills does the hotel consider an advantage? | (A) Budget training (B) Her Spanish (C) Her weekend availability (D) Her design skills | B | Knowledge of Spanish is an advantage (ad) — I speak Spanish fluently (e-mail). | |
| 179 | Why can Ms. Benn not start before September? | (A) She is moving to Madrid. (B) She is on vacation. (C) She is finishing a course. (D) Her contract has not ended. | C | After completing a short course in budgeting that I am currently taking. | |
| 180 | In the e-mail, the word "attached" in paragraph 2 is closest in meaning to | (A) connected (B) included (C) fixed (D) devoted | B | I have attached (= included) my CV and two references. | |

### Part 7 · Invoice and e-mail

Document 1: Fresh Fields Catering — Invoice No. 2290 ¶ Customer: Allbright Consulting, 15 Market Street · Event: Staff lunch, 6 March ¶ Sandwich platters (x4): $160 · Fruit platters (x2): $50 · Drinks (30 people at $3): $90 · Delivery: $20 · Total: $320 ¶ Payment is due within 30 days. Customers who pay within 7 days receive a 5% discount.
Document 2: To: billing@freshfields.com · From: Yusuf Kaya, Allbright Consulting · Date: 8 March · Subject: Invoice 2290 ¶ Hello, ¶ Thank you for the lunch on 6 March; everyone enjoyed it. However, I noticed a problem with the invoice. We ordered drinks for 20 people, not 30, as you can see in my original order e-mail. Could you please send a corrected invoice? Once I receive it, I will pay immediately so that we still qualify for your early payment discount. ¶ Best regards, Yusuf Kaya

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 181 | What does the invoice indicate about Fresh Fields Catering? | (A) It offers a discount for quick payment. (B) It delivers for free. (C) It serves only breakfast. (D) It requires payment in advance. | A | Customers who pay within 7 days receive a 5% discount. | |
| 182 | Why did Mr. Kaya write the e-mail? | (A) To order more food (B) To report a billing error (C) To complain about the food (D) To change the event date | B | We ordered drinks for 20 people, not 30. | |
| 183 | What should the total of the corrected invoice be? | (A) $260 (B) $290 (C) $300 (D) $320 | B | Drinks for 20 at $3 = $60 instead of $90: $320 − $30 = $290. | |
| 184 | What is suggested about Mr. Kaya? | (A) He attended a conference on 6 March. (B) He will stop ordering from Fresh Fields. (C) He works for Fresh Fields Catering. (D) He intends to pay within seven days. | D | I will pay immediately so that we still qualify for your early payment discount (within 7 days). | |
| 185 | In the e-mail, the word "original" in paragraph 1 is closest in meaning to | (A) creative (B) first (C) unusual (D) genuine | B | My original (= first) order e-mail. | |

### Part 7 · Web page, form and e-mail

Document 1: Northern Retail Summit — 22–23 May, Lakeview Convention Center ¶ Day 1 (22 May): 9:00 Keynote, "The Future of Shopping" — Dana Pruitt · 11:00 Workshops · 2:00 Panel: Small shops online ¶ Day 2 (23 May): 9:00 Keynote, "Customer Loyalty" — Raj Mehta · 11:00 Workshops · 2:00 Closing networking lunch ¶ Registration: full summit $240; one day $140. Members of the Retail Guild receive 20% off.
Document 2: Registration form ¶ Name: Elena Varga · Company: Varga Home Goods · Retail Guild member: Yes · Registration: One day (23 May) · Workshop: Social media for beginners
Document 3: To: Elena Varga · From: Summit Office · Date: 10 May · Subject: Your registration ¶ Dear Ms. Varga, ¶ Thank you for registering. Unfortunately, the workshop "Social media for beginners" has been moved to the first day of the summit, because the presenter is not available on 23 May. You may choose a different workshop on your registration day, or change your registration to the full summit and pay the difference in price. Please let us know your decision by 15 May.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 186 | Who will give a talk on the morning of the second day? | (A) Dana Pruitt (B) Raj Mehta (C) Elena Varga (D) A panel of shop owners | B | Day 2 (23 May): 9:00 Keynote, "Customer Loyalty" — Raj Mehta. | |
| 187 | How much did Ms. Varga most likely pay to register? | (A) $112 (B) $140 (C) $192 (D) $240 | A | One day $140 (web page) — Guild member: Yes (form) — 20% off: $112. | |
| 188 | Why was the e-mail sent? | (A) To confirm a payment (B) To cancel the summit (C) To inform a participant of a schedule change (D) To invite a presenter | C | The workshop ... has been moved to the first day of the summit. | |
| 189 | When will the workshop Ms. Varga chose take place? | (A) 10 May (B) 15 May (C) 22 May (D) 23 May | C | Moved to the first day of the summit — Day 1 is 22 May. | |
| 190 | What is Ms. Varga asked to do by 15 May? | (A) Pay a late fee (B) Tell the office her decision (C) Contact the presenter (D) Join the Retail Guild | B | Please let us know your decision by 15 May. | |

### Part 7 · Product page, review and response

Document 1: Aqua Pure 300 Water Filter Jug — $34.99 ¶ Removes chlorine and improves taste. Holds 3 liters. Filter cartridges last about two months (pack of 3: $18). Dishwasher-safe lid. Free shipping on orders over $40.
Document 2: ★★★☆☆ Good jug, but... — posted by M. Tran, 2 June ¶ The water tastes much better, and the jug fits in my fridge door. However, my first filter cartridge stopped working after only three weeks. I contacted customer service and was told this can happen in areas with very hard water. Also, I paid for shipping because I only ordered the jug.
Document 3: Response from Aqua Pure, 4 June ¶ Dear M. Tran, thank you for your review. We are sorry your cartridge did not last as long as expected. As a thank-you for your feedback, we are sending you a free pack of cartridges. We also recommend our new Hard Water cartridge, which will be available from July.

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 191 | What is indicated about the jug? | (A) It can hold three liters. (B) It comes with three cartridges. (C) It is made of glass. (D) It is sold only in stores. | A | Holds 3 liters. | |
| 192 | Why did M. Tran pay for shipping? | (A) Express delivery was chosen. (B) The order was under $40. (C) The free-shipping offer had ended. (D) The jug was sent abroad. | B | I only ordered the jug ($34.99) — free shipping on orders over $40. | |
| 193 | What problem did M. Tran have? | (A) The jug leaked. (B) The lid broke in the dishwasher. (C) A cartridge stopped working early. (D) The water tasted worse. | C | My first filter cartridge stopped working after only three weeks. | |
| 194 | What will Aqua Pure send M. Tran? | (A) A new jug (B) A refund (C) A discount code (D) Cartridges worth $18 | D | A free pack of cartridges (response) — pack of 3: $18 (product page). | |
| 195 | What is suggested about the area where M. Tran lives? | (A) It is far from a store. (B) It gets a lot of rain. (C) It may have very hard water. (D) It has no delivery service. | C | Told this can happen in areas with very hard water; Aqua Pure recommends the Hard Water cartridge. | |

### Part 7 · Memo, schedule and e-mail

Document 1: MEMO · To: All staff, Kestrel Insurance · From: Operations · Re: Office move ¶ Our Elm Street office will move to Pinecrest Tower on 1 August. Each department will move on a different day in the last week of July (see the attached schedule). On your department's moving day, please do not come to the office; work from home instead. ¶ Boxes and labels will be delivered to your desk one week before your moving day. Pack only personal items; IT staff will move all computers.
Document 2: Moving schedule ¶ Monday 25 July: Claims · Tuesday 26 July: Sales · Wednesday 27 July: Finance · Thursday 28 July: Human Resources · Friday 29 July: IT
Document 3: To: Operations · From: Maya Chen, Sales · Date: 15 July · Subject: Moving day ¶ Hello, I am leading a training session for six new sales staff on our department's moving day, and it would be difficult to run it online. Could Sales move on Friday with IT instead? Otherwise, I will need to book a room somewhere else for that day. Thanks, Maya

| # | Question | Options | Key | Evidence | OK? |
|---|---|---|---|---|---|
| 196 | What is the purpose of the memo? | (A) To announce new staff (B) To explain arrangements for an office move (C) To request IT equipment (D) To describe a new insurance product | B | Our Elm Street office will move to Pinecrest Tower on 1 August. | |
| 197 | What are employees asked to do on their moving day? | (A) Pack their computers (B) Arrive early (C) Collect labels (D) Work from home | D | Please do not come to the office; work from home instead. | |
| 198 | When is Ms. Chen's training session scheduled? | (A) 25 July (B) 26 July (C) 27 July (D) 29 July | B | On our department's moving day (e-mail) — Sales: Tuesday 26 July (schedule). | |
| 199 | According to the original plan, when will the Sales department receive boxes? | (A) 15 July (B) 19 July (C) 25 July (D) 1 August | B | One week before your moving day (memo) — Sales moves on 26 July (schedule). | |
| 200 | What does Ms. Chen suggest? | (A) Canceling the training (B) Holding the training online (C) Moving her department on a different day (D) Hiring more IT staff | C | Could Sales move on Friday with IT instead? | |

## Review record

Reviewed 2026-12-11 by the project owner (the user): V2 and V3 approved as a whole (200 items).
