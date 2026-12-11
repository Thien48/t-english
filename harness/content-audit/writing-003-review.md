# WRITING-003 content review (V3)

Generated from `FE/src/features/writing/exam-writing-tasks.ts`. For the reviewer: check each prompt against the public ETS (TOEIC Writing questions 1–8) and IELTS Writing task descriptions, the CEFR level, the model answers (accuracy, level, length) and the checklist wording against the public IELTS Writing band descriptors (updated May 2023). Original material, not ETS or IELTS content. There is no score: the app shows a model, rule-based reminders and a self-check.

Record here: reviewer name, number of items checked, issues found.

## Pre-review and fixes (2026-12-11)

An AI pre-review (not the V3 reviewer) checked all 24 tasks, recounted every model and ran the rule-based checks; 5 must-fix, 9 should-fix and 7 minor issues were found and all fixed at the user's request. This list shows the fixed content; the regression tests are in `FE/tests/unit/exam-writing.test.ts` ("pre-review fixes").

- Must-fix: picture checks now accept "shelves" (shelf), "stood" (stand) and "rode" (ride); the be + word → -ing hint only fires for given words that are verbs, so "is beside", "are healthy", "are together", "are present" get no hint; w3-letter-visit point is "Suggest the best time to come" (was "Say when is …"); w3-essay-ielts-volunteer now takes a clear position ("I largely disagree").
- Should-fix: volunteer brief says "be required to"; phones paragraph reason 2 now supports the writer's position; recycling model reports only the stages shown; TOEIC Q8 briefs say "at least 300 words"; essays are labelled "Essay" with instructions and task check that fit discussion and problem–solution questions; chart points read "Report only facts from the chart/table (no opinions or reasons)"; English task points in the checklist carry lang="en"; the missing-word hint says "you can add -s, -ed or -ing"; spending model "The most striking contrast was in leisure".
- Minor: gym email "so that I can find", supplier email closes "Kind regards", picture-everyday models "A person … They" and "while the red bus is coming", remote essay "a clear line", "i.e." no longer flagged as a lower-case i, VI button "Làm bài".

## Validator output

- 24 tasks (8 Phase 1, 16 Phase 2), 0 issues

## w3-message-dinner · A2 · Phase 1 · message · course practice · 10 min

**Message: say no to a dinner invitation**

- VI: Viết tin nhắn ngắn cho bạn: cảm ơn, nói lý do không đến được và đề nghị một ngày khác.
- ES: Escribe un mensaje corto a un amigo: dale las gracias, di por qué no puedes ir y propón otro día.

> Your friend Sam has invited you to dinner at his flat on Saturday, but you cannot go.
> Write a message to Sam. Write 40–80 words.

Points to cover: Thank Sam for the invitation; Explain why you cannot come; Suggest another day to meet
Length: 40–80 words · formal: false · paragraphs: 1

Model (53 words):

> Hi Sam, thank you so much for the dinner invitation. I'm really sorry, but I can't come on Saturday because my sister is visiting us this weekend. Are you free next Friday evening instead? We could try the new pizza place near the station, and I'll pay this time. Let me know! Linh


## w3-message-late · A2 · Phase 1 · message · course practice · 10 min

**Message: you will be late for a meeting**

- VI: Viết tin nhắn ngắn cho đồng nghiệp: báo sẽ đến muộn, lý do và nhờ họ làm một việc.
- ES: Escribe un mensaje corto a un compañero: di que llegarás tarde, por qué y qué debe hacer.

> You have a team meeting at 9:30 this morning, but you are going to be late.
> Write a message to your colleague Maria. Write 40–80 words.

Points to cover: Say how late you will be; Give the reason; Ask Maria to do one thing for you
Length: 40–80 words · formal: false · paragraphs: 1

Model (55 words):

> Hi Maria, I'm sorry, but I'll be about twenty minutes late for the meeting this morning. There was an accident on the main road, so my bus is moving very slowly. Could you start without me and print the sales report for everyone? It's on my desk in the blue folder. Thanks a lot! Tom


## w3-picture-everyday · A2 · Phase 1 · picture · TOEIC Writing Q1–5 · 8 min

**Picture sentences: everyday scenes**

- VI: Viết một câu cho mỗi bức tranh. Dùng cả hai từ cho sẵn; có thể đổi dạng của từ.
- ES: Escribe una frase sobre cada imagen. Usa las dos palabras; puedes cambiar su forma.

- p1 (cafe-reading): A woman sits at a café table. There is an open book and a cup on the table. — words: **woman / book**
  - model: A woman is reading a book in a café.
  - model: The woman has a book and a cup of coffee on her table.
- p2 (bus-stop): Two people stand at a bus stop. A red bus is coming along the road. — words: **wait / bus**
  - model: Two people are waiting for the bus.
  - model: They wait at the stop while the red bus is coming.
- p3 (cooking): A man stands in a kitchen next to a cooker. A pot on the cooker is hot. — words: **man / kitchen**
  - model: A man is cooking dinner in the kitchen.
  - model: The man is standing in a small kitchen.
- p4 (rain-umbrella): A person walks in the street in the rain. They hold a big red umbrella. — words: **umbrella / rain**
  - model: A person is holding an umbrella in the rain.
  - model: They are walking in the rain with a red umbrella.
- p5 (watering-plants): A woman holds a watering can. There are four plants with flowers in pots. — words: **water / plant**
  - model: A woman is watering the plants.
  - model: She waters her plants every morning.

## w3-email-gym · A2 · Phase 1 · email · TOEIC Writing Q6–7 · 10 min

**Email: questions for a new gym**

- VI: Trả lời email của phòng tập. Hỏi hai câu và đưa ra một yêu cầu.
- ES: Responde al correo de un gimnasio. Haz dos preguntas y una petición.

Incoming email — From: Kim Park, City Fit Gym; To: New members; Subject: Welcome to City Fit
> Welcome to City Fit! Your membership starts next Monday.
> We have yoga, swimming and cycling classes every day. If you have any questions about our classes or the gym, please reply to this email.

> Read the email. Respond as if you are a new member of the gym.
> In your email, ask TWO questions and make ONE request.

Points to cover: Ask a first question about the classes or the gym; Ask a second question; Make one request
Length: 50+ words · formal: false · paragraphs: 3

Model (76 words):

> Dear Ms. Park,

> Thank you for your email. I'm very happy to join City Fit. I have two questions about the classes. First, what time do the yoga classes start in the evening? Second, do I need to bring my own towel to the swimming pool?

> Also, could you please send me a map of the gym? It is my first time there, so that I can find the changing rooms easily.

> Best regards,  
> An Nguyen


## w3-email-delivery · A2 · Phase 1 · email · TOEIC Writing Q6–7 · 10 min

**Email: a late delivery**

- VI: Trả lời email của cửa hàng về đơn hàng giao muộn. Cho một thông tin và hỏi hai câu.
- ES: Responde al correo de una tienda sobre un pedido retrasado. Da un dato y haz dos preguntas.

Incoming email — From: Customer Service, HomeStyle Online; To: Customer; Subject: Your order #4471
> We are sorry, but your order (one desk lamp and two cushions) will arrive three days late.
> Please reply if you have any questions.

> Read the email. Respond as if you are the customer.
> In your email, give ONE piece of information and ask TWO questions.

Points to cover: Give one piece of information (for example, when you are at home); Ask a first question; Ask a second question
Length: 50+ words · formal: false · paragraphs: 3

Model (68 words):

> Hello,

> Thank you for telling me about my order. I am at work every day until 6 p.m., but my neighbour in flat 12 can take the parcel for me. I have two questions. Will the lamp and the cushions arrive together, or in two boxes? Also, can I get free delivery because the order is late?

> I hope to hear from you soon.

> Kind regards,  
> Carlos Ruiz


## w3-letter-visit · A2 · Phase 1 · letter · IELTS Task 1 (general_training) · 20 min

**Letter: a friend is coming to visit**

- VI: Viết thư thân mật cho một người bạn sắp đến thăm thành phố của bạn (ít nhất 150 từ).
- ES: Escribe una carta informal a un amigo que va a visitar tu ciudad (150 palabras como mínimo).

> An English-speaking friend is going to visit your town next month.
> Write a letter to your friend. In your letter:
> Write at least 150 words. You do NOT need to write any addresses. Begin your letter as follows: Dear …,

Points to cover: Suggest the best time to come; Describe what you can do together; Tell your friend what to bring
Length: 150+ words · formal: false · paragraphs: 4

Model (159 words):

> Dear Emma,

> I was so happy to read that you are coming to visit me next month! The best time to come is the second week, because I finish my exams on the 8th and I will be free after that. The weather is usually warm then, but it can rain in the afternoon.

> There are lots of things we can do together. On the first day, I want to show you the old market, where you can try our famous noodle soup. We can also take a boat trip on the river and visit the beach, which is only an hour away by bus. In the evening, we can go to the night market and buy some presents for your family.

> Please bring comfortable shoes, because we will walk a lot, and a light jacket for the boat. You don't need to bring a towel; I have plenty.

> I can't wait to see you!  
> Lots of love,  
> Mai


## w3-paragraph-phones · A2 · Phase 1 · essay · course practice · 15 min

**Opinion paragraph: phones at school**

- VI: Viết một đoạn văn (80–120 từ): nêu ý kiến và hai lý do.
- ES: Escribe un párrafo (80–120 palabras): da tu opinión y dos razones.

> Should students be allowed to use mobile phones at school?
> Write one paragraph of 80–120 words. Give your opinion and two reasons, with an example.

Points to cover: Give your opinion in the first sentence; Give a first reason; Give a second reason with an example; End with a short conclusion
Length: 80–120 words · formal: false · paragraphs: 1

Model (100 words):

> In my opinion, students should not use mobile phones in class, but they can use them at break time. First, phones are a big distraction. When a message arrives, students stop listening to the teacher, and then they miss important information. Second, students learn more when they work with the people around them. For example, in my English class we leave our phones in our bags, so everyone talks and practises in pairs. However, phones can be useful for emergencies, so students can keep them in their bags. To sum up, phones are fine at school, but not during lessons.


## w3-paragraph-city · A2 · Phase 1 · essay · course practice · 15 min

**Opinion paragraph: city or countryside**

- VI: Viết một đoạn văn (80–120 từ): sống ở thành phố hay nông thôn thì tốt hơn?
- ES: Escribe un párrafo (80–120 palabras): ¿es mejor vivir en la ciudad o en el campo?

> Is it better to live in a city or in the countryside?
> Write one paragraph of 80–120 words. Give your opinion and two reasons, with an example.

Points to cover: Give your opinion in the first sentence; Give a first reason; Give a second reason with an example; End with a short conclusion
Length: 80–120 words · formal: false · paragraphs: 1

Model (101 words):

> I think it is better to live in a city, especially for young people. First, there are more jobs in cities, and the salaries are usually higher. My cousin moved to the capital last year, and now she earns twice as much as before. Second, life in a city is more convenient. You can find shops, hospitals and cinemas near your home, so you do not need a car. On the other hand, the countryside is quieter and the air is cleaner, so it may be better for older people. Overall, I would choose the city because it offers more opportunities.


## w3-picture-work · B1 · Phase 2 · picture · TOEIC Writing Q1–5 · 8 min

**Picture sentences: people at work and on the move**

- VI: Viết một câu cho mỗi bức tranh. Dùng cả hai từ; có thể đổi dạng và thứ tự của từ.
- ES: Escribe una frase sobre cada imagen. Usa las dos palabras; puedes cambiar su forma y su orden.

- p1 (office-laptop): In an office, a man sits at a desk and types on a laptop. A woman stands near a chart on the wall. — words: **while / laptop**
  - model: A man is typing on his laptop while his colleague stands nearby.
  - model: While the woman looks at the chart, the man works on a laptop.
- p2 (library-shelf): A man in a library stretches one arm up towards a tall bookshelf full of books. — words: **reach / shelf**
  - model: A man is reaching for a book on the top shelf.
  - model: He reaches up to put a red book back on the shelf.
- p3 (carrying-box): Two people walk towards each other, holding one large cardboard box between them. — words: **carry / together**
  - model: Two workers are carrying a heavy box together.
  - model: They carry the box together towards the door.
- p4 (train-platform): Three passengers stand on a station platform next to a blue train with yellow stripes. — words: **stand / platform**
  - model: Three passengers are standing on the platform beside the train.
  - model: Some travellers stand on the platform as the train waits.
- p5 (shop-cart): In a shop, a woman pushes a shopping trolley with a few items in it past shelves of products. — words: **push / cart**
  - model: A shopper is pushing a cart past the shelves.
  - model: She pushes her cart slowly along the shelves.

## w3-picture-describe · B2 · Phase 2 · picture · TOEIC Writing Q1–5 · 8 min

**Picture sentences: linking ideas**

- VI: Viết một câu cho mỗi bức tranh. Từ cho sẵn có cả từ nối, nên hãy nghĩ câu trước khi viết.
- ES: Escribe una frase sobre cada imagen. Hay palabras de enlace, así que piensa la frase antes de escribir.

- p1 (meeting-board): Three people sit at a long table. A fourth person stands by a whiteboard with notes on it and points at it. — words: **present / colleagues**
  - model: A speaker is presenting ideas on the whiteboard to three colleagues.
  - model: While one person presents the plan, three colleagues listen at the table.
- p2 (bike-park): A person rides a red bicycle along a path in a green park with trees. — words: **ride / through**
  - model: A cyclist is riding a red bike through the park.
  - model: Someone rides through the park on a sunny afternoon.
- p3 (bus-stop): A red bus is pulling up next to a bus stop where two people are standing. — words: **as / arrive**
  - model: Two people get ready to board as the bus arrives.
  - model: The bus is arriving as the passengers wait at the stop.
- p4 (cafe-reading): A woman reads at a café table. A white cup stands next to her open book. — words: **cup / beside**
  - model: A cup of coffee stands beside the open book.
  - model: She keeps her cup beside her while she reads.
- p5 (watering-plants): A gardener pours water from a blue can onto a row of flowering plants in pots. — words: **so that / healthy**
  - model: The gardener waters the flowers so that they stay healthy.
  - model: She gives the plants water every day so that they grow healthy and strong.

## w3-email-conference · B1 · Phase 2 · email · TOEIC Writing Q6–7 · 10 min

**Email: registering for a conference**

- VI: Trả lời ban tổ chức hội thảo. Đưa hai thông tin và một yêu cầu.
- ES: Responde a la organizadora de un congreso. Da dos datos y haz una petición.

Incoming email — From: Rachel Owens, Northern Retail Conference; To: Registered guests; Subject: Your registration
> Thank you for registering for the Northern Retail Conference on 14–15 May.
> To help us prepare, please tell us anything we should know about your visit.

> Read the email. Respond as if you are attending the conference.
> In your email, give TWO pieces of information and make ONE request.

Points to cover: Give a first piece of information; Give a second piece of information; Make one request
Length: 80+ words · formal: false · paragraphs: 4

Model (104 words):

> Dear Ms. Owens,

> Thank you for confirming my registration. I would like to give you two pieces of information about my visit. First, I will only attend on 14 May, because I have a client meeting on the second day. Second, I do not eat meat, so I would be grateful for a vegetarian lunch.

> I also have one request. Could you please send me the slides from the afternoon sessions on 15 May? My team is very interested in the talk on online sales, and I will not be able to see it in person.

> Best regards,  
> Hoang Tran  
> Sales Manager, Lotus Home


## w3-email-office-move · B1 · Phase 2 · email · TOEIC Writing Q6–7 · 10 min

**Email: the office is moving**

- VI: Trả lời email của quản lý về việc chuyển văn phòng. Hỏi hai câu và đưa ra một đề xuất.
- ES: Responde al correo de tu jefe sobre la mudanza de la oficina. Haz dos preguntas y una sugerencia.

Incoming email — From: David Lowe, Office Manager; To: All staff; Subject: Office move in June
> As you know, we are moving to the new building on Park Street at the end of June.
> If you have questions or ideas about the move, please send them to me by Friday.

> Read the email. Respond as if you are a member of staff.
> In your email, ask TWO questions and make ONE suggestion.

Points to cover: Ask a first question about the move; Ask a second question; Make one suggestion
Length: 80+ words · formal: false · paragraphs: 4

Model (103 words):

> Dear David,

> Thanks for the update about the move. I have two questions. First, will there be parking spaces for staff at the new building, or should we use public transport? Second, do we need to pack our own desks, or will the moving company do that for us?

> I would also like to make a suggestion. Since many of us have never been to Park Street, it might be helpful to organise a short tour of the new office before the move. That way, everyone will know where the meeting rooms and the kitchen are on the first day.

> Best wishes,  
> Sofia


## w3-email-supplier · B2 · Phase 2 · email · TOEIC Writing Q6–7 · 10 min

**Email: problems with an order from a supplier**

- VI: Trả lời email của nhà cung cấp. Mô tả hai vấn đề và đưa ra một yêu cầu.
- ES: Responde al correo de un proveedor. Describe dos problemas y haz una petición.

Incoming email — From: Greenline Catering Supplies; To: Restaurant managers; Subject: How was your last delivery?
> We want every delivery to be perfect.
> If anything was wrong with your order last week, please let us know so that we can put it right.

> Read the email. Respond as if you are the restaurant manager.
> In your email, describe TWO problems and make ONE request.

Points to cover: Describe a first problem; Describe a second problem; Make one request
Length: 80+ words · formal: true · paragraphs: 4

Model (102 words):

> Dear Greenline team,

> Thank you for asking about our last delivery. Unfortunately, there were two problems. Firstly, the order arrived at 2 p.m. instead of 9 a.m., which meant that we had to change our lunch menu at the last minute. Secondly, six of the twenty boxes of tomatoes were damaged, so we could not use them.

> I would therefore like to request a refund for the damaged boxes. In addition, I would be grateful if you could confirm that next week's delivery will arrive before 10 a.m., as our kitchen opens at eleven.

> Kind regards,  
> Laura Benítez  
> Manager, Casa Verde Restaurant


## w3-essay-toeic-remote · B1 · Phase 2 · essay · TOEIC Writing Q8–8 · 30 min

**Opinion essay: working from home or at the office**

- VI: Viết bài luận nêu ý kiến khoảng 300 từ: bạn thích làm việc ở nhà hay ở văn phòng?
- ES: Escribe un ensayo de opinión de unas 300 palabras: ¿prefieres trabajar desde casa o en la oficina?

> Some people prefer to work from home. Others prefer to work in an office with their colleagues. Which do you prefer? Give reasons or examples to support your opinion.
> Write at least 300 words.

Points to cover: State which you prefer in the introduction; Give a first reason with an example; Give a second reason with an example; Mention the other side; Restate your opinion in the conclusion
Length: 300+ words · formal: true · paragraphs: 5

Model (308 words):

> Since the pandemic, many companies have allowed employees to choose where they work. Although working from home has some clear benefits, I prefer to work in an office with my colleagues, for two main reasons.

> Firstly, I learn much more when I am close to experienced people. In my first job, I sat next to a senior accountant. Whenever I had a problem with a spreadsheet, I could simply turn my chair and ask her. She also explained how she solved difficult cases, and I would never have learned those tricks from an email or a short video call. For a person at the start of their career, this kind of daily support is extremely valuable.

> Secondly, an office helps me separate my job from my private life. When I worked from home for a few months, my laptop was always on the kitchen table, so I often answered messages late at night. As a result, I felt tired and found it hard to relax at the weekend. Now, when I leave the building in the evening, my working day is finished, and I can spend time with my family or go to the gym.

> On the other hand, I understand why some people prefer to stay at home. They save time and money on travel, and they can concentrate better without noise around them. For parents with young children, this flexibility can be very important, and I would not want to take it away from them.

> In conclusion, although working from home suits some people, I believe that an office is the better choice for me. It gives me the chance to learn from colleagues every day, and it keeps a clear line between work and rest. Perhaps the ideal solution is a mix of both, but if I had to choose, I would choose the office.


## w3-essay-toeic-training · B2 · Phase 2 · essay · TOEIC Writing Q8–8 · 30 min

**Opinion essay: should companies pay for training?**

- VI: Viết bài luận nêu ý kiến khoảng 300 từ: công ty có nên trả tiền cho nhân viên học kỹ năng mới?
- ES: Escribe un ensayo de opinión de unas 300 palabras: ¿deben las empresas pagar la formación de sus empleados?

> Do you agree or disagree with the following statement? Companies should pay for their employees to learn new skills, even if those skills are not needed for their current job. Give reasons or examples to support your opinion.
> Write at least 300 words.

Points to cover: Say whether you agree or disagree in the introduction; Give a first reason with an example; Give a second reason with an example; Answer a possible objection; Restate your opinion in the conclusion
Length: 300+ words · formal: true · paragraphs: 5

Model (307 words):

> Technology is changing the workplace faster than ever, and many firms now offer to pay for courses that go beyond an employee's present role. I strongly agree that companies should do this, because it benefits both the workers and the business itself.

> The first reason is that skills which seem unnecessary today often become essential tomorrow. A few years ago, a friend of mine who worked in customer service asked her manager to pay for a basic course in data analysis. At the time, nobody in her team used data, but when the company introduced a new reporting system, she was the only person who could explain it. She was promoted within a year, and the firm avoided the cost of hiring an outside expert.

> Moreover, paying for training is one of the most effective ways to keep good staff. People who feel that their employer is investing in their future are less likely to look for another job. Replacing an experienced worker is expensive, since the company has to advertise the position, interview candidates and then train the new person. Compared with these costs, a language class or an online certificate is a small price. Staff who keep learning also tend to be more confident and more willing to suggest new ideas, which helps the whole team.

> Some managers worry that employees will simply use their new qualifications to move to a competitor. This risk is real, but it can be reduced, for instance by asking staff to stay for a certain period after a course. In any case, a company that refuses to develop its people is far more likely to lose them.

> To sum up, I believe that funding wider learning is a wise long-term investment. It prepares the organisation for change, and it builds loyalty among the people who make the business succeed.


## w3-letter-sports-centre · B1 · Phase 2 · letter · IELTS Task 1 (general_training) · 20 min

**Letter: a complaint to a sports centre**

- VI: Viết thư khiếu nại trang trọng gửi quản lý trung tâm thể thao (ít nhất 150 từ).
- ES: Escribe una carta formal de queja al director de un centro deportivo (150 palabras como mínimo).

> You recently joined a sports centre, but you are not happy with it.
> Write a letter to the manager of the sports centre. In your letter:
> Write at least 150 words. You do NOT need to write any addresses. Begin your letter as follows: Dear Sir or Madam,

Points to cover: Explain when you joined and why; Describe the problems; Say what you would like the manager to do
Length: 150+ words · formal: true · paragraphs: 5

Model (157 words):

> Dear Sir or Madam,

> I am writing to complain about the service at your sports centre. I joined three months ago because your advertisement promised modern equipment and swimming classes every evening, which suited my working hours.

> Unfortunately, the reality has been very different. Firstly, two of the four running machines have been out of order since I became a member, so there is often a long queue to use them. In addition, the evening swimming classes were cancelled last month without any explanation, and the changing rooms are frequently dirty and short of hot water.

> I would therefore like you to repair the equipment as soon as possible and to tell members when the swimming classes will start again. If this is not possible, I believe I should receive a partial refund of my membership fee for the months in which these services were not available.

> I look forward to your reply.  
> Yours faithfully,  
> Minh Le


## w3-letter-neighbour · B1 · Phase 2 · letter · IELTS Task 1 (general_training) · 20 min

**Letter: asking a neighbour for help**

- VI: Viết thư bán trang trọng cho người hàng xóm chưa quen lắm, nhờ giúp khi bạn đi vắng.
- ES: Escribe una carta semiformal a un vecino al que no conoces bien para pedirle ayuda mientras estás fuera.

> You are going away for two weeks and need help with your home.
> Write a letter to a neighbour you do not know well. In your letter:
> Write at least 150 words. You do NOT need to write any addresses. Begin your letter as follows: Dear …,

Points to cover: Introduce yourself; Explain why you will be away; Say what help you need and offer something in return
Length: 150+ words · formal: false · paragraphs: 5

Model (180 words):

> Dear Mrs. Clarke,

> I hope you don't mind me writing to you. My name is Daniel, and I moved into number 14, the house with the green door, about two months ago. We have said hello a few times in the street, but we have not really had a chance to talk.

> I am writing because I have to travel to Spain for two weeks next month. My company is sending me to a training course in Madrid, and I will be away from the 3rd to the 17th.

> I was wondering if you could help me with two small things while I am away. Firstly, could you water the plants in my front garden twice a week? Secondly, would you mind collecting my post, so that the house does not look empty? I would leave a key with you, of course.

> In return, I would be very happy to look after your cat when you go on holiday this summer. Please knock on my door any time if you would like to talk about it.  
> Best wishes,  
> Daniel Fischer


## w3-letter-reference · B2 · Phase 2 · letter · IELTS Task 1 (general_training) · 20 min

**Letter: asking a former manager for a reference**

- VI: Viết thư trang trọng nhờ quản lý cũ viết thư giới thiệu xin việc (ít nhất 150 từ).
- ES: Escribe una carta formal a un antiguo jefe para pedirle una referencia laboral (150 palabras como mínimo).

> You are applying for a new job and need a reference from a manager you worked for some years ago.
> Write a letter to your former manager. In your letter:
> Write at least 150 words. You do NOT need to write any addresses. Begin your letter as follows: Dear …,

Points to cover: Remind the manager who you are; Describe the job you are applying for; Explain what you would like the reference to mention
Length: 150+ words · formal: true · paragraphs: 5

Model (165 words):

> Dear Mr. Harrison,

> I hope this letter finds you well. You may remember me as the assistant you supervised in the marketing department at Riverside Hotels from 2019 to 2022, where I was responsible for the company newsletter and the social media accounts.

> I am writing because I am applying for the position of Communications Coordinator at a large travel agency. The role involves planning advertising campaigns, writing press releases and managing a small team, so it would be a significant step forward in my career.

> I would be extremely grateful if you could act as one of my referees. In particular, it would be helpful if you could mention the summer campaign we organised in 2021, which increased online bookings considerably, as well as my ability to meet tight deadlines. The agency will contact you by email within the next two weeks.

> Thank you very much for considering my request. I learned a great deal while working for you.  
> Yours sincerely,  
> Thu Ha Pham


## w3-chart-transport · B1 · Phase 2 · chart · IELTS Task 1 (academic) · 20 min

**Bar chart: how students travel to university**

- VI: Mô tả biểu đồ cột so sánh cách sinh viên đến trường đại học năm 2014 và 2024 (ít nhất 150 từ).
- ES: Describe un gráfico de barras que compara cómo iban los estudiantes a una universidad en 2014 y 2024 (150 palabras como mínimo).

> The bar chart below shows how students travelled to one university in 2014 and 2024.
> Summarise the information by selecting and reporting the main features, and make comparisons where relevant.
> Write at least 150 words.

Chart (bar): Main way of travelling to the university (% of students)

| | 2014 | 2024 |
|---|---|---|
| Bus | 40% | 45% |
| Car | 35% | 15% |
| Bicycle | 10% | 25% |
| Walking | 15% | 15% |

Points to cover: Write an overview of the main trends; Report the biggest changes with figures; Compare the two years; Report only facts from the chart (no opinions or reasons)
Length: 150+ words · formal: true · paragraphs: 4

Model (159 words):

> The bar chart compares the main ways in which students travelled to one university in 2014 and in 2024.

> Overall, the bus was the most common choice in both years. The most noticeable changes were a sharp fall in the use of cars and a large increase in cycling, while the share of students who walked did not change.

> In 2014, 40% of students took the bus, and cars were almost as popular, at 35%. Only 10% cycled, and 15% walked. By 2024, the proportion of bus users had risen slightly to 45%, so it remained the leading way to travel.

> By contrast, the figure for cars dropped dramatically, from 35% to just 15%, which means that it fell by more than half. At the same time, cycling grew from 10% to 25%, so in 2024 a quarter of students rode a bicycle, and this method became more popular than driving. Walking stayed stable at 15% in both years.


## w3-chart-spending · B2 · Phase 2 · chart · IELTS Task 1 (academic) · 20 min

**Table: how families spend their money**

- VI: Mô tả bảng so sánh chi tiêu hộ gia đình ở ba quốc gia (ít nhất 150 từ).
- ES: Describe una tabla que compara el gasto de los hogares en tres países (150 palabras como mínimo).

> The table below shows the percentage of household spending on four categories in three countries in 2023.
> Summarise the information by selecting and reporting the main features, and make comparisons where relevant.
> Write at least 150 words.

Chart (table): Share of household spending, 2023 (%)

| Country | Housing | Food | Transport | Leisure |
|---|---|---|---|---|
| Country A | 35 | 15 | 12 | 18 |
| Country B | 22 | 30 | 15 | 8 |
| Country C | 28 | 20 | 20 | 12 |

Points to cover: Write an overview of the main differences; Group similar figures instead of listing every number; Compare the three countries; Report only facts from the table (no opinions or reasons)
Length: 150+ words · formal: true · paragraphs: 4

Model (171 words):

> The table illustrates what proportion of their budget households in three countries spent on housing, food, transport and leisure in 2023.

> Overall, housing was the largest expense in Countries A and C, whereas families in Country B spent the most on food. Leisure accounted for the smallest share in Countries B and C, but not in Country A.

> Housing took more than a third of spending in Country A, at 35%, compared with 28% in Country C and 22% in Country B. In contrast, food made up almost a third of the budget in Country B (30%), which was double the figure for Country A (15%). Country C was in between, at 20%.

> Transport costs were relatively similar, ranging from 12% in Country A to 20% in Country C. The most striking contrast was in leisure: households in Country A devoted 18% of their spending to it, over twice as much as those in Country B, where the figure was only 8%. Country C again fell between the two, at 12%.


## w3-chart-recycling · B2 · Phase 2 · chart · IELTS Task 1 (academic) · 20 min

**Process: how paper is recycled**

- VI: Mô tả sơ đồ quy trình tái chế giấy vụn (ít nhất 150 từ).
- ES: Describe un diagrama que muestra cómo se recicla el papel usado (150 palabras como mínimo).

> The diagram below shows the stages in recycling waste paper.
> Summarise the information by selecting and reporting the main features, and make comparisons where relevant.
> Write at least 150 words.

Chart (process): Recycling waste paper
1. Paper is collected from homes and offices
2. It is sorted by type and grade
3. Paper is mixed with water and chemicals to make pulp
4. The pulp is cleaned and ink is removed
5. Pulp is pressed and rolled into thin sheets
6. The sheets are dried and cut into rolls
7. New paper products are delivered to shops

Points to cover: Write an overview: how many stages, where it begins and ends; Describe every stage in order; Use sequence words and the passive; Only the stages shown in the diagram
Length: 150+ words · formal: true · paragraphs: 4

Model (152 words):

> The diagram illustrates the process by which waste paper is turned into new paper products.

> Overall, there are seven stages, beginning with the collection of used paper and ending with the delivery of new products to shops. The process can be divided into three parts: gathering the material, turning it into pulp and producing new sheets.

> First, waste paper is collected from homes and offices, and it is then sorted according to its type and grade. After that, the paper is mixed with water and chemicals so that it breaks down into a soft pulp. In the next stage, this pulp is cleaned, and any ink is removed.

> Once the pulp is clean, it is pressed and passed between rollers, which turn it into thin sheets. These sheets are then dried and cut into large rolls. Finally, the new paper products are delivered to shops, where they are ready to be sold.


## w3-essay-ielts-volunteer · B1 · Phase 2 · essay · IELTS Task 2 · 40 min

**Task 2 opinion: unpaid community work for young people**

- VI: Viết bài luận nêu ý kiến (ít nhất 250 từ): mọi người trẻ có nên làm công việc cộng đồng không lương?
- ES: Escribe un ensayo de opinión (250 palabras como mínimo): ¿deben todos los jóvenes hacer trabajo comunitario sin sueldo?

> Some people think that all young people should be required to do unpaid work in their local community, for example helping elderly people or cleaning parks.
> To what extent do you agree or disagree?
> Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.

Points to cover: Give a clear position in the introduction; Support it with two developed reasons; Use relevant examples; Keep the same position in the conclusion
Length: 250+ words · formal: true · paragraphs: 4

Model (258 words):

> In many countries, young people are encouraged to volunteer in their neighbourhood. Some people believe that this kind of unpaid work should be compulsory for everyone. Although community service has clear benefits, I largely disagree with this view, because I do not think it should be forced on all young people.

> On the one hand, helping others teaches young people skills that they cannot learn in a classroom. When teenagers spend time with elderly residents, for example, they learn to be patient and to communicate with people of a different generation. Volunteering also gives them practical experience, such as organising events or working in a team, which can help them later when they look for a job. In addition, local communities gain a great deal from this extra help, especially in areas where public services are limited.

> On the other hand, making this work compulsory could create problems. Many students already have a heavy timetable, and some have part-time jobs because their families need the money. If they must also do unpaid work, they may have less time to study or rest. Furthermore, people who are forced to help are often less motivated, so the quality of their work may be poor, and the people they are supposed to help may not benefit at all.

> In conclusion, I believe that community work is valuable for young people and should be strongly encouraged, for instance through school programmes and certificates. However, it should remain a choice rather than a requirement, so that those who take part do so willingly.


## w3-essay-ielts-museums · B2 · Phase 2 · essay · IELTS Task 2 · 40 min

**Task 2 discussion: should museums be free?**

- VI: Thảo luận hai quan điểm và nêu ý kiến của bạn (ít nhất 250 từ): bảo tàng có nên thu phí khách tham quan?
- ES: Comenta las dos opiniones y da la tuya (250 palabras como mínimo): ¿deben los museos cobrar entrada?

> Some people think that museums and art galleries should be free for everyone. Others believe that visitors should pay an entrance fee.
> Discuss both these views and give your own opinion.
> Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.

Points to cover: Present the first view with reasons; Present the second view with reasons; Give your own opinion clearly; Write a conclusion that matches your opinion
Length: 250+ words · formal: true · paragraphs: 4

Model (254 words):

> Whether museums and galleries should charge for entry is a question that many governments face. While some argue that free access is essential, others insist that visitors should contribute to the cost. In my view, the best approach is free entry for permanent collections, combined with charges for special exhibitions.

> Those who support free admission believe that culture belongs to everyone. If people have to pay, families on low incomes may never visit, and children will miss the chance to learn about history and art outside school. When several national museums in the United Kingdom stopped charging in 2001, visitor numbers rose sharply, which suggests that fees really do keep people away. Free museums can also attract tourists, who then spend money in nearby shops and restaurants.

> On the other hand, running a museum is expensive. Buildings must be maintained, valuable objects need protection, and staff have to be paid. Supporters of entrance fees argue that it is fairer for visitors to cover part of these costs than for all taxpayers to pay, including those who never visit. Without this income, museums may have to reduce their opening hours or cancel educational programmes. A modest fee may also encourage visitors to value the experience more and to stay longer.

> In conclusion, both views have merit. Nevertheless, I believe that a mixed system offers the greatest benefits, since it keeps the core collections open to all, while temporary exhibitions, which are often costly to organise, can be funded by those who choose to see them.


## w3-essay-ielts-traffic · B2 · Phase 2 · essay · IELTS Task 2 · 40 min

**Task 2 problem and solution: traffic congestion**

- VI: Giải thích nguyên nhân tắc nghẽn giao thông ở thành phố và đề xuất giải pháp (ít nhất 250 từ).
- ES: Explica las causas de los atascos en las ciudades y propone soluciones (250 palabras como mínimo).

> Traffic congestion is becoming a serious problem in many cities around the world.
> What are the main causes of this problem, and what measures could be taken to solve it?
> Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.

Points to cover: Explain at least two causes; Suggest at least two solutions that match the causes; Support the ideas with examples; Summarise in the conclusion
Length: 250+ words · formal: true · paragraphs: 4

Model (261 words):

> Traffic jams have become a daily reality in many large cities, wasting time and polluting the air. This essay will examine the main reasons for this situation and suggest some practical solutions.

> The most obvious cause is the rapid growth in the number of private vehicles. As incomes rise, more families can afford a car or a motorbike, and they see it as more comfortable and convenient than public transport. A second cause is poor urban planning. In many cities, offices are concentrated in the centre while most people live in the suburbs, so huge numbers of commuters travel in the same direction at the same time. In Ho Chi Minh City, for instance, the main roads into the centre are often blocked for hours every morning.

> Several measures could reduce this problem. Firstly, governments should invest in fast, reliable and affordable public transport, such as metro lines and dedicated bus lanes. When public transport is quicker than driving, people are willing to leave their cars at home, as the experience of Singapore shows. Secondly, authorities could introduce congestion charges, which make drivers pay to enter the city centre at busy times. In addition, encouraging companies to offer flexible working hours or remote work would spread journeys more evenly across the day and reduce the number of cars on the road during rush hour.

> In conclusion, congestion is mainly caused by the rising number of private vehicles and by poorly planned cities. A combination of better public transport, road charges and flexible working could make urban travel considerably faster and cleaner.

