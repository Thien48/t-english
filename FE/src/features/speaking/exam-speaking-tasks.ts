import type { SpeakingLevel, SpeakingTask, SpeakingTaskType } from "./exam-speaking";

// SPEAKING-003: 12 original A2 tasks (Phase 1) and 24 original B1–B2 tasks (Phase 2). Model answers are original and meant as
// one possible answer, not the only one. Not official test material and not affiliated with ETS or IELTS.
// Server, tests and the offline import only: this module holds all the content, so client components must not import it.
type Extra = Partial<Pick<SpeakingTask, "text" | "scene" | "info" | "cue">>;
const task = (kind: SpeakingTaskType, level: SpeakingLevel, id: string, title: string, extra: Extra, questions: string[], modelAnswers: string[], phrases: string[]): SpeakingTask =>
  ({ id, kind, level, phase: level === "A2" ? 1 : 2, title, ...extra, questions, modelAnswers, phrases });

const readTips = (...key: string[]) => ["Pause briefly at each comma and full stop", `Stress the key words: ${key.join(", ")}`, "Let your voice go up on lists and down at the end of a sentence", "Read at a steady pace; do not rush the numbers"];

export const phase1Tasks: readonly SpeakingTask[] = [
  task("read-aloud", "A2", "speak-read-a2-gym", "Read aloud: a gym notice", {
    text: "Welcome to Lakeside Gym. We are open every day from six in the morning until ten at night. New members can try a free class this week. Please bring a towel and a bottle of water, and remember that lockers cost one dollar. Ask at the front desk if you need help.",
  }, [], ["Welcome to Lakeside Gym. We are open every day from six in the morning until ten at night. New members can try a free class this week. Please bring a towel and a bottle of water, and remember that lockers cost one dollar. Ask at the front desk if you need help."], readTips("open", "free class", "towel", "lockers")),
  task("read-aloud", "A2", "speak-read-a2-bus", "Read aloud: a bus announcement", {
    text: "Attention, passengers. The next bus to the city center leaves from stop number four at half past three. Because of road work, it will take about ten minutes longer than usual. Tickets can be bought from the driver, and children under five travel free. Thank you for your patience.",
  }, [], ["Attention, passengers. The next bus to the city center leaves from stop number four at half past three. Because of road work, it will take about ten minutes longer than usual. Tickets can be bought from the driver, and children under five travel free. Thank you for your patience."], readTips("stop number four", "half past three", "ten minutes", "free")),
  task("describe-picture", "A2", "speak-picture-a2-shop", "Describe a picture: in a shop", { scene: "shop-cart" }, [],
    ["A woman is pushing a shopping cart in a shop. She is wearing an orange top. Behind her there are shelves with many colorful boxes. In the cart there are two things. I think she is buying food for her family."],
    ["In this picture I can see …", "She is wearing …", "Behind her there are …", "On the left / on the right …", "I think she is …"]),
  task("describe-picture", "A2", "speak-picture-a2-office", "Describe a picture: in an office", { scene: "office-laptop" }, [],
    ["Two people are in an office. A man in a blue shirt is sitting at a desk and typing on a laptop. A woman in a red top is standing next to him, and she is pointing at the screen. On the wall there is a chart. They look busy."],
    ["There are two people …", "He is sitting / She is standing …", "Next to him there is …", "On the wall …", "They look busy / happy"]),
  task("respond-questions", "A2", "speak-questions-a2-cinema", "Respond to questions: films", {}, [
    "How often do you go to the cinema?", "Who do you usually go with?", "What kind of films do you like, and why?",
  ], [
    "I go about once a month, usually at the weekend.",
    "I usually go with my sister. We like the same films.",
    "I like funny films because they help me relax after a busy week. Sometimes I also watch action films, but I don't like horror.",
  ], ["I usually …", "About once a week / a month", "I like … because …", "My favourite is …", "It helps me to …"]),
  task("respond-questions", "A2", "speak-questions-a2-travel", "Respond to questions: getting around", {}, [
    "How do you usually travel to work or school?", "What is good about this way of travelling?", "Would you like to change how you travel? Why or why not?",
  ], [
    "I usually take the bus because my school is far from home.",
    "It is cheap, and I can read or listen to music on the way.",
    "Yes, I would like to cycle. It is good exercise, and I would not have to wait for the bus. But I need a safe road first.",
  ], ["I usually take / walk / cycle …", "It is cheap / fast / comfortable", "The best thing is …", "I would like to … because …", "But I need …"]),
  task("respond-info", "A2", "speak-info-a2-club", "Respond using information: a language club", {
    info: { title: "Spring Language Club — Saturday programme", lines: ["9:00  Welcome and tea", "10:00  Speaking practice (Room 2)", "11:30  Lunch break", "12:30  Film in English (Main Hall)", "Entry: $5 · free for members"] },
  }, [
    "What time does the speaking practice start, and where is it?", "Is the film free for everyone?", "I can't come in the morning. What can I do in the afternoon, and how much does it cost?",
  ], [
    "Speaking practice starts at ten o'clock in Room 2.",
    "No, it is not. Entry costs five dollars, but members don't pay.",
    "In the afternoon you can watch a film in English in the Main Hall at half past twelve. Entry is five dollars, or free if you are a member.",
  ], ["According to the programme …", "It starts at … in …", "It costs … / It is free for …", "You can … at …", "Members don't pay"]),
  task("opinion", "A2", "speak-opinion-a2-films", "Express an opinion: learning with films", {}, [
    "Some people learn English best by watching films. Others prefer classes. Which do you prefer? Give reasons.",
  ], [
    "I prefer classes because a teacher can explain new words and correct my mistakes. When I watch a film, the actors speak very fast, and I don't understand everything. Also, in class I can ask questions. However, I think films are useful too. I watch one film a week to practise listening, and it is fun. So, my choice is classes, with some films at home.",
  ], ["I prefer … because …", "In my opinion …", "For example …", "Also / However …", "So my choice is …"]),
  task("ielts-part1", "A2", "speak-ielts1-a2-home", "IELTS Part 1: home", {}, [
    "Where do you live?", "Do you like your home?", "What is your favourite room?", "Would you like to move one day?",
  ], [
    "I live in a flat in the city center, with my parents and my brother.",
    "Yes, I do. It is small, but it is quiet and there is a lot of light.",
    "My favourite room is the kitchen. We eat there together, and I like cooking with my mother.",
    "Maybe. I would like a house with a garden one day, but not now. I like being near my school.",
  ], ["I live in …", "It is small but …", "My favourite … is …", "I would like to …", "One day I might …"]),
  task("ielts-part1", "A2", "speak-ielts1-a2-food", "IELTS Part 1: food", {}, [
    "What food do you eat most often?", "Do you like cooking?", "What did you eat yesterday?", "Is there any food you don't like?",
  ], [
    "I eat rice and vegetables almost every day. It is cheap and healthy.",
    "Yes, a little. I can cook simple dishes like soup and noodles.",
    "Yesterday I had eggs for breakfast, a chicken sandwich for lunch and fish with rice for dinner.",
    "Yes, I don't like very spicy food. It makes my mouth hot, and I can't taste anything else.",
  ], ["Almost every day", "It is cheap / healthy / tasty", "I can cook simple dishes", "Yesterday I had …", "I don't really like …"]),
  task("ielts-part2", "A2", "speak-ielts2-a2-friend", "IELTS Part 2: a friend", { cue: { topic: "Describe a friend you like.", points: ["who the person is", "how you met", "what you do together", "and say why you like this person"] } }, [],
    ["I'd like to talk about my friend Linh. We met six years ago at primary school, when she sat next to me in class. Now we study at different schools, but we still meet every weekend. We usually go to a café, talk about our week and sometimes study English together. On holidays we go to the beach. I like Linh because she is kind and funny. When I am sad, she listens to me and tells a joke. She is also very honest, so I can trust her. I hope we will stay friends for a long time."],
    ["I'd like to talk about …", "We met … years ago", "We usually …", "I like … because …", "She is kind / funny / honest", "I hope we will …"]),
  task("ielts-part2", "A2", "speak-ielts2-a2-place", "IELTS Part 2: a place you like", { cue: { topic: "Describe a place you like to visit.", points: ["where it is", "how often you go there", "what you do there", "and say why you like it"] } }, [],
    ["I'd like to describe the park near my home. It is about ten minutes from my house, next to a small river. I go there two or three times a week, usually in the evening. I walk with my dog, and sometimes I sit and read a book. At the weekend there is a market, and I buy fruit there. I like this park because it is green and quiet. After a long day at school, it helps me to relax. Also, the air is fresh, and I often meet my neighbours there."],
    ["It is about … minutes from …", "I go there … times a week", "I walk / sit / read …", "At the weekend there is …", "It helps me to relax", "It is green / quiet / busy"]),
];

export const phase2Tasks: readonly SpeakingTask[] = [
  task("read-aloud", "B1", "speak-read-b1-office", "Read aloud: an office notice", {
    text: "Good morning, everyone. This is a reminder that the quarterly meeting will be held in the conference room on Thursday at two o'clock. Please send your reports to Ms. Alvarez by Wednesday afternoon, and remember to bring your own laptop. Refreshments will be provided, but parking near the building is limited, so we suggest taking public transportation.",
  }, [], ["Good morning, everyone. This is a reminder that the quarterly meeting will be held in the conference room on Thursday at two o'clock. Please send your reports to Ms. Alvarez by Wednesday afternoon, and remember to bring your own laptop. Refreshments will be provided, but parking near the building is limited, so we suggest taking public transportation."], readTips("quarterly meeting", "Thursday", "reports", "limited")),
  task("read-aloud", "B1", "speak-read-b1-radio", "Read aloud: a radio advertisement", {
    text: "Are you tired of slow internet? Switch to FastLink today and enjoy speeds up to ten times faster than before. For a limited time, new customers receive three months of service at half price, plus a free router. Visit our website or call the number on your screen. FastLink: connecting you to everything that matters.",
  }, [], ["Are you tired of slow internet? Switch to FastLink today and enjoy speeds up to ten times faster than before. For a limited time, new customers receive three months of service at half price, plus a free router. Visit our website or call the number on your screen. FastLink: connecting you to everything that matters."], readTips("tired", "ten times faster", "half price", "free router")),
  task("read-aloud", "B2", "speak-read-b2-museum", "Read aloud: a museum announcement", {
    text: "Ladies and gentlemen, the museum will close in thirty minutes. Visitors who wish to purchase souvenirs are kindly asked to proceed to the gift shop on the ground floor. Please note that the special exhibition, which features rare manuscripts from the fifteenth century, will remain open until the end of the month. We look forward to welcoming you again.",
  }, [], ["Ladies and gentlemen, the museum will close in thirty minutes. Visitors who wish to purchase souvenirs are kindly asked to proceed to the gift shop on the ground floor. Please note that the special exhibition, which features rare manuscripts from the fifteenth century, will remain open until the end of the month. We look forward to welcoming you again."], readTips("thirty minutes", "gift shop", "special exhibition", "fifteenth century")),
  task("describe-picture", "B1", "speak-picture-b1-meeting", "Describe a picture: a meeting", { scene: "meeting-board" }, [],
    ["This picture shows a meeting in an office. Three people are sitting around a table, and a fourth person is standing next to a whiteboard, probably explaining a plan. On the board there are some notes and lines. Everyone seems to be listening carefully, so I think it is an important discussion."],
    ["This picture shows …", "In the foreground / background …", "Probably / It looks as if …", "Everyone seems to be …", "I think it is …"]),
  task("describe-picture", "B1", "speak-picture-b1-station", "Describe a picture: a train station", { scene: "train-platform" }, [],
    ["The picture was taken at a train station. A blue train is arriving at the platform, and three people are waiting on the left. Behind the yellow line there is some space, so I think they are standing safely. They look patient, and perhaps they are going to work."],
    ["The picture was taken at …", "On the left / on the right …", "Behind … there is …", "They look patient / tired", "Perhaps they are going to …"]),
  task("describe-picture", "B2", "speak-picture-b2-boxes", "Describe a picture: moving boxes", { scene: "carrying-box" }, [],
    ["Two people are carrying a large cardboard box through a room. They are walking in the same direction and holding the box together, which suggests that it is quite heavy. There is a door behind them, so they might be moving house or delivering something. Teamwork is the main idea."],
    ["In the center of the picture …", "which suggests that …", "They might be …", "There is a door behind them", "Teamwork is the main idea"]),
  task("respond-questions", "B1", "speak-questions-b1-shopping", "Respond to questions: online shopping", {}, [
    "How often do you shop online?", "What kinds of things do you buy on the internet?", "Do you think online shopping is better than shopping in a store? Why?",
  ], [
    "I shop online about twice a month, mostly when I need something quickly.",
    "I mainly buy books, clothes and small electronic items, because the choice is much wider than in my town.",
    "Overall, yes. It saves time, and I can compare prices easily. However, for clothes I prefer a store, because I can try things on and avoid returning them.",
  ], ["About twice a month", "I mainly buy …", "The choice is wider", "It saves time", "On the other hand / However …"]),
  task("respond-questions", "B1", "speak-questions-b1-health", "Respond to questions: staying healthy", {}, [
    "How do you stay healthy?", "How much sleep do you usually get?", "What advice would you give to someone who wants to be more active?",
  ], [
    "I walk to work every day and try to eat vegetables with most meals.",
    "I usually sleep about seven hours, although I sleep less before exams.",
    "I would suggest starting with something small, such as a thirty-minute walk after dinner. It is easy to do every day, and later you can add a sport you enjoy.",
  ], ["I try to …", "I usually get about …", "I would suggest …", "Start with something small", "such as …"]),
  task("respond-questions", "B2", "speak-questions-b2-reading", "Respond to questions: reading habits", {}, [
    "How much time do you spend reading each week?", "Do you prefer printed books or digital ones?", "Do you think people read less today than in the past? Why?",
  ], [
    "Around five hours a week, mostly on the train and before bed.",
    "I'm fond of printed books because I concentrate better, but I use my phone when I travel since it is lighter.",
    "In my view, people read different things rather than less. Many of us read articles and messages all day, but fewer people finish long books, because notifications keep distracting us.",
  ], ["Around … hours a week", "I'm fond of …", "In my view …", "rather than …", "because … keep distracting us"]),
  task("respond-info", "B1", "speak-info-b1-conference", "Respond using information: a conference", {
    info: { title: "Westside Business Conference — Friday 14 June", lines: ["8:30  Registration (main lobby)", "9:15  Opening talk: Digital Marketing Today", "10:45  Workshop A: Customer Service (Room 3) / Workshop B: Budgeting (Room 4)", "12:30  Lunch (provided)", "Tickets: $60 · students $30"] },
  }, [
    "Where do I register, and when?", "Can you tell me what the opening talk is about?", "I'm a student and I'm only interested in budgeting. When should I arrive, and how much will I pay?",
  ], [
    "You register in the main lobby at half past eight.",
    "It is called Digital Marketing Today, and it starts at a quarter past nine.",
    "You should arrive for the workshop at a quarter to eleven, in Room 4. As a student, you will pay thirty dollars, and lunch is provided at half past twelve.",
  ], ["According to the schedule …", "It is called …", "As a student you will pay …", "You should arrive at …", "Lunch is provided"]),
  task("respond-info", "B1", "speak-info-b1-hotel", "Respond using information: hotel offers", {
    info: { title: "Harbour View Hotel — Weekend offers", lines: ["Standard room: $95 per night", "Sea-view room: $120 per night (breakfast included)", "Free parking for guests", "Check-in from 2:00 p.m. · check-out by 11:00 a.m.", "Spa open 9 a.m.–8 p.m. · $15 for hotel guests"] },
  }, [
    "How much is a room with a view of the sea?", "Do I have to pay for parking?", "I'm arriving at noon and want to use the spa. What do you recommend, and what will it cost?",
  ], [
    "A sea-view room costs one hundred and twenty dollars a night, and breakfast is included.",
    "No, parking is free for guests.",
    "Check-in is from two o'clock, so you could leave your bags and visit the spa first. It is open from nine to eight, and it costs fifteen dollars for hotel guests.",
  ], ["A room costs … a night", "… is included", "is free for guests", "I'd recommend …", "so you could …"]),
  task("respond-info", "B2", "speak-info-b2-course", "Respond using information: a training course", {
    info: { title: "City College — Evening courses (autumn)", lines: ["Business English: Mon & Wed, 6:30–8:00 p.m., 10 weeks, $240", "Public Speaking: Tue, 7:00–9:00 p.m., 8 weeks, $180", "Spreadsheets for Beginners: Thu, 6:00–8:00 p.m., 6 weeks, $150", "Early registration before 1 September: 15% discount", "Cancellations: full refund up to 7 days before the start"] },
  }, [
    "Which course lasts the longest, and how much is it?", "If I register on 20 August, what will I pay for Public Speaking?", "I work until seven on Tuesdays and Wednesdays. Which course could I take, and what happens if I change my mind?",
  ], [
    "Business English lasts ten weeks and costs two hundred and forty dollars.",
    "You would get a fifteen percent discount, so Public Speaking would cost about one hundred and fifty-three dollars.",
    "Spreadsheets for Beginners would suit you, since it runs on Thursdays from six, which is outside your working days. If you change your mind, you receive a full refund up to seven days before it starts.",
  ], ["lasts … weeks", "You would get a … discount", "would suit you, since …", "outside your working hours", "a full refund up to …"]),
  task("opinion", "B1", "speak-opinion-b1-remote", "Express an opinion: working from home", {}, [
    "Some people think working from home is better than working in an office. Do you agree or disagree? Give reasons and examples.",
  ], [
    "I partly agree. Working from home saves a lot of time because you don't travel, and you can organise your day more freely. For example, my cousin used to spend two hours a day on the train, and now he uses that time to exercise. On the other hand, at home it is easy to feel lonely, and it is harder to ask a colleague a quick question. For that reason, I think the best solution is a mix: two days at home and three in the office.",
  ], ["I partly agree because …", "For example …", "On the other hand …", "For that reason …", "I think the best solution is …"]),
  task("opinion", "B2", "speak-opinion-b2-transport", "Express an opinion: free public transport", {}, [
    "Some cities make public transport free. Do you think this is a good idea? Explain your opinion with reasons and examples.",
  ], [
    "In my opinion, free public transport is a good idea for most cities. First, it reduces traffic, because more people would leave their cars at home, and the air would be cleaner. Second, it helps people with low incomes, who could travel to work and school without worrying about the cost. For instance, a city I visited did this, and its buses were full all day. Admittedly, someone has to pay, so taxes might rise. Even so, I believe the benefits are greater than the costs.",
  ], ["In my opinion …", "First … Second …", "For instance …", "Admittedly …", "Even so, I believe …"]),
  task("opinion", "B2", "speak-opinion-b2-screens", "Express an opinion: children and screens", {}, [
    "Many parents limit the time their children spend on phones and tablets. Do you agree with this? Support your opinion with reasons and examples.",
  ], [
    "I agree with limits, as long as they are reasonable. Children who spend hours on screens often sleep less and move less, which can affect their health and concentration. A good example is a family I know that allows one hour on school days, and the children now read more. Having said that, screens are not all bad. Children can learn languages or watch educational videos. Therefore, parents should set clear rules and choose the content together with their children.",
  ], ["I agree with … as long as …", "which can affect …", "A good example is …", "Having said that …", "Therefore, parents should …"]),
  task("ielts-part1", "B1", "speak-ielts1-b1-work-study", "IELTS Part 1: work and study", {}, [
    "Do you work or are you a student?", "What do you like most about your job or studies?", "Is there anything you would like to change about it?", "What are your plans for the future?",
  ], [
    "I'm a university student, studying business, and I also work part-time in a bookshop.",
    "What I enjoy most is the variety. At university I learn new ideas, and at the shop I meet different people every day.",
    "Yes, I would like more free time. At the moment my timetable is quite tight, so it's hard to see my friends.",
    "After graduating I hope to work for an international company, preferably abroad, so that I can use my English every day.",
  ], ["What I enjoy most is …", "At the moment …", "quite tight / demanding", "I hope to …", "so that I can …"]),
  task("ielts-part1", "B1", "speak-ielts1-b1-technology", "IELTS Part 1: technology", {}, [
    "How often do you use a computer or phone?", "What do you mostly use your phone for?", "Do you think you spend too much time on it?", "Which piece of technology could you not live without?",
  ], [
    "Every day, for several hours. I use my laptop for study and my phone for almost everything else.",
    "Mainly for messages, maps and music. I also use it to learn vocabulary with an app.",
    "Probably, yes. I check it far too often, even when nothing important has happened, so I'm trying to switch off notifications.",
    "My phone, I think, because it is my map, camera, dictionary and alarm clock all in one.",
  ], ["Every day, for several hours", "Mainly for …", "Probably, yes", "I'm trying to …", "all in one"]),
  task("ielts-part2", "B1", "speak-ielts2-b1-skill", "IELTS Part 2: a skill you learned", { cue: { topic: "Describe a skill you learned that you are proud of.", points: ["what the skill is", "when and how you learned it", "what was difficult about it", "and explain why you are proud of it"] } }, [],
    ["I'd like to talk about learning to swim, which I did when I was eighteen. Most of my friends could swim as children, so I felt embarrassed. I joined a class at the local pool, two evenings a week, and a patient teacher showed me how to breathe and float. The hardest part was putting my face in the water, because I was afraid, and for weeks I made little progress. Then one day I swam a whole length without stopping. I'm proud of it because I overcame a real fear, and it taught me that I can learn anything if I practise regularly. Nowadays I swim every Sunday, and I even enjoy it."],
    ["I'd like to talk about …", "The hardest part was …", "I made little progress", "Then one day …", "I'm proud of it because …", "it taught me that …"]),
  task("ielts-part2", "B2", "speak-ielts2-b2-journey", "IELTS Part 2: a memorable journey", { cue: { topic: "Describe a journey you remember well.", points: ["where you went and with whom", "how you travelled", "what happened during the journey", "and explain why you remember it so well"] } }, [],
    ["I'd like to describe a train journey I took across the north of the country with my brother two summers ago. We wanted to see the mountains, so we booked seats by the window and set off at dawn. For the first hour everything was calm, but then the train stopped in the middle of nowhere because of a landslide on the track. We waited for almost three hours, and during that time we got to know the other passengers. A farmer shared his lunch with us, and an elderly woman taught us a card game. Eventually we reached our destination, very late, yet strangely happy. I remember the journey so vividly because the delay, which should have ruined the day, turned into the best part of the trip. It reminded me that unexpected moments often create the strongest memories."],
    ["I'd like to describe …", "set off at dawn", "in the middle of nowhere", "Eventually we reached …", "I remember it so vividly because …", "It reminded me that …"]),
  task("ielts-part2", "B2", "speak-ielts2-b2-film", "IELTS Part 2: a film that stayed with you", { cue: { topic: "Describe a film that made a strong impression on you.", points: ["what the film was about", "when and where you watched it", "what you liked or disliked about it", "and explain why it made such an impression"] } }, [],
    ["The film I'd like to talk about is a documentary about a man who spent a year alone on a remote island. I watched it at a small cinema last winter with a colleague, and we both stayed in our seats until the credits ended. The story is simple, but the photography is breathtaking, and the music perfectly matches the mood. What I liked most was that it shows loneliness honestly, without turning it into a drama. If I had to criticise something, it would be the ending, which felt slightly rushed. The film made such an impression on me because it made me think about how much time I spend on my phone and how little I spend in silence. Since then, I've tried to take a long walk without any devices every weekend."],
    ["The film I'd like to talk about is …", "What I liked most was …", "If I had to criticise something …", "made such an impression on me because …", "made me think about …", "Since then, I've …"]),
  task("ielts-part2", "B2", "speak-ielts2-b2-help", "IELTS Part 2: a time you helped someone", { cue: { topic: "Describe a time when you helped someone.", points: ["who you helped and when", "what the problem was", "how you helped", "and explain how you felt afterwards"] } }, [],
    ["I'd like to tell you about the time I helped a neighbour, Mrs. Tran, who is in her eighties. Last winter she slipped on the ice outside her building, and I happened to be walking past. She was not badly hurt, but she could not stand up, so I called an ambulance and stayed with her until it arrived. Afterwards I visited her in hospital and later did her shopping for two weeks while she recovered. I felt relieved that she was safe, and surprisingly proud, because I had stayed calm in an emergency, which is not usually my strength. Since then we have become close, and she often invites me for tea. It taught me that small acts of kindness can create friendships you would never expect."],
    ["I'd like to tell you about the time …", "I happened to be …", "stayed with her until …", "I felt relieved that …", "which is not usually my strength", "small acts of kindness"]),
  task("ielts-part3", "B2", "speak-ielts3-b2-learning", "IELTS Part 3: learning new skills", {}, [
    "Why do some people find it easier to learn new skills than others?", "Do you think schools should teach more practical skills?", "How has technology changed the way people learn?", "Is it ever too late to learn something new?",
  ], [
    "I think it depends on motivation and confidence. People who believe they can improve tend to practise more, whereas others give up after their first mistakes.",
    "Yes, to some extent. Schools focus on theory, but skills like managing money or cooking are useful in everyday life, so a balance would be ideal.",
    "Dramatically. Learners can now watch a lesson on any subject at any time, and apps give instant feedback. The downside is that it is easy to get distracted.",
    "Not at all. Older people may learn more slowly, but they often have more patience and clearer goals, so many of them succeed.",
  ], ["I think it depends on …", "tend to …, whereas …", "to some extent", "The downside is that …", "Not at all"]),
  task("ielts-part3", "B2", "speak-ielts3-b2-technology", "IELTS Part 3: technology and society", {}, [
    "What are the main advantages of mobile phones in modern life?", "Do you think technology makes people more or less sociable?", "How might technology change the workplace in the future?", "Should governments control what children can see online?",
  ], [
    "They keep us connected and give us instant access to information, maps and services, which saves a great deal of time.",
    "It is a mixed picture. It helps us stay in touch with distant friends, but face-to-face conversation suffers when everyone looks at a screen.",
    "I expect routine tasks to be automated, so people will do more creative and interpersonal work. At the same time, workers will need to keep updating their skills.",
    "To some degree, yes. Clear rules protect young people from harmful content, though parents and schools also have a role in teaching children to use the internet wisely.",
  ], ["which saves a great deal of time", "It is a mixed picture", "At the same time …", "To some degree, yes", "have a role in …"]),
  task("ielts-part3", "B2", "speak-ielts3-b2-travel", "IELTS Part 3: travel and tourism", {}, [
    "Why do so many people like travelling to other countries?", "What are the negative effects of tourism on popular places?", "Do you think travelling is a good way to learn about other cultures?", "How do you think holidays will change in the future?",
  ], [
    "People are curious, and travel offers a break from routine. It also lets them try new food, see famous places and meet people with different lives.",
    "Too many visitors can damage nature and push up prices for local residents. Crowds also spoil the atmosphere that attracted people in the first place.",
    "Definitely, though it depends on how you travel. Staying in a resort shows you very little, whereas living with a local family teaches you a great deal.",
    "I expect more people to choose shorter, greener trips, such as travelling by train, and virtual experiences may become a cheaper alternative for some.",
  ], ["offers a break from routine", "push up prices", "in the first place", "it depends on how …", "I expect more people to …"]),
];

export const speakingTasks: readonly SpeakingTask[] = [...phase1Tasks, ...phase2Tasks];
