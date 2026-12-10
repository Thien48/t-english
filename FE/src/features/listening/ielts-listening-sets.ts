import type { FormField, WordLimit } from "./exam-listening-logic";
import { museumPlan, parkPlan, sportsPlan } from "./listening-plans";
import type { CompletionSet, CompletionStructure, IeltsListeningSet, IeltsSection, MatchOption, MatchSet, MultiItem, MultiSet, Phase2Level, Plan } from "./phase2-listening";
import type { Segment } from "./use-script-speech";

// LISTENING-010: twelve original B1–B2 sets in the style of IELTS Listening Sections 2–4: plan labelling, matching,
// multiple-answer choice and note, table and flow-chart completion. The scripts are read by the browser's synthesized
// voice, so every set has the same single accent; real IELTS recordings use several accents. Not official test material.
const KEYS = "ABCDEFGHIJ";
const options = (...texts: string[]): MatchOption[] => texts.map((text, index) => ({ key: KEYS[index], text }));
const W = (text: string): Segment => ({ speaker: "woman", text });
const M = (text: string): Segment => ({ speaker: "man", text });
const N = (text: string): Segment => ({ speaker: "narrator", text });

// ---- plan labelling and matching -------------------------------------------------------------------------------
type MRow = [prompt: string, answer: string, evidence: string];
function match(id: string, level: Phase2Level, section: IeltsSection, title: string, lines: Segment[], setup: { plan?: Plan; options: MatchOption[]; reuse?: boolean }, rows: MRow[]): MatchSet {
  return { id, level, section, title, audioSource: "browser-voice", kind: "match", lines, plan: setup.plan, options: setup.options, reuse: setup.reuse ?? false, items: rows.map(([prompt, answer, evidence], index) => ({ id: `m${index + 1}`, prompt, answer, evidence })) };
}
const letters = (plan: Plan) => plan.areas.map(area => ({ key: area.key, text: "" }));

// ---- multiple-answer choice -------------------------------------------------------------------------------------
type XRow = [prompt: string, options: string[], answers: string[], evidence: string[]];
function multi(id: string, level: Phase2Level, section: IeltsSection, title: string, lines: Segment[], rows: XRow[]): MultiSet {
  const items: MultiItem[] = rows.map(([prompt, texts, answers, evidence], index) => ({ id: `x${index + 1}`, prompt, options: options(...texts), answers, evidence }));
  return { id, level, section, title, audioSource: "browser-voice", kind: "multi", lines, items };
}

// ---- note, table and flow-chart completion ----------------------------------------------------------------------
const ONE: WordLimit = { words: 1, number: false }, NUM: WordLimit = { words: 0, number: true }, TWO_NUM: WordLimit = { words: 2, number: true };
type CRow = [accepted: string[], limit: WordLimit, evidence: string];
function completion(id: string, level: Phase2Level, section: IeltsSection, title: string, heading: string, lines: Segment[], structure: CompletionStructure, rows: CRow[]): CompletionSet {
  const fields: FormField[] = rows.map(([accepted, limit, evidence], index) => ({ id: `f${index + 1}`, label: `Gap ${index + 1}`, accepted, limit, evidence }));
  return { id, level, section, title, audioSource: "browser-voice", kind: "completion", heading, lines, structure, fields };
}

export const ieltsListeningSets: readonly IeltsListeningSet[] = [
  // ---- labelling a map or plan (Section 2) ------------------------------------------------------------------------
  match("ielts-l-park-map", "B1", 2, "Labelling a map: Lakeside Nature Park",
    [N("Welcome to Lakeside Nature Park. Let me show you around the map you have been given. We are standing at the entrance, at the bottom of the map."),
      N("Just inside the entrance is the car park. The visitor centre is on the left of the car park, and that is where you can pick up trail guides."),
      N("If you would like lunch, the café is on the right of the car park, opposite the visitor centre."),
      N("Now, going up the left side of the lake, you'll find the playground first. It is a short walk from the visitor centre, and it is popular with families."),
      N("Above the playground, in the north-west corner, there's a large picnic area with tables under the trees."),
      N("On the opposite side of the lake, on the east, the bird hide is a quiet wooden hut where you can watch the ducks."),
      N("And at the north-east end of the lake there's a lake viewpoint, which is the best place for photographs.")],
    { plan: parkPlan, options: letters(parkPlan) },
    [["Visitor centre", "A", "The visitor centre is on the left of the car park"], ["Café", "F", "the café is on the right of the car park"], ["Playground", "D", "going up the left side of the lake, you'll find the playground first"],
      ["Picnic area", "B", "Above the playground, in the north-west corner, there's a large picnic area"], ["Bird hide", "E", "On the opposite side of the lake, on the east, the bird hide"], ["Lake viewpoint", "C", "at the north-east end of the lake there's a lake viewpoint"]]),

  match("ielts-l-sports-centre", "B1", 2, "Labelling a plan: Riverside Sports Centre",
    [N("Welcome to Riverside Sports Centre. Let me explain where everything is. When you come in through the main entrance, you walk straight into reception."),
      N("The squash courts are on your left, just past reception, and you can book them at the desk."),
      N("Straight ahead, along the top of the building, there are two large rooms. The swimming pool is on the left, and the gym is on the right."),
      N("The changing rooms are just below the gym, and the café is next to them, in the far right corner. You can use the café even if you are not exercising."),
      N("Finally, if you are interested in dance classes, the dance studio is at the very bottom right, a long room below the café and the changing rooms.")],
    { plan: sportsPlan, options: letters(sportsPlan) },
    [["Squash courts", "D", "The squash courts are on your left"], ["Swimming pool", "B", "The swimming pool is on the left"], ["Gym", "C", "the gym is on the right"],
      ["Changing rooms", "E", "The changing rooms are just below the gym"], ["Café", "F", "the café is next to them, in the far right corner"], ["Dance studio", "G", "the dance studio is at the very bottom right"]]),

  match("ielts-l-museum-plan", "B2", 2, "Labelling a plan: City Science Museum",
    [N("Good morning, and welcome to the City Science Museum. The entrance hall is where you are standing now, at the bottom of the plan."),
      N("If you want to buy souvenirs, the gift shop is on the right, next to the entrance hall, and it closes thirty minutes before the museum does."),
      N("Straight ahead from the entrance hall, in the middle of the building, there's a small café that sells sandwiches and cakes."),
      N("To the right of the café is the lift, which takes visitors with wheelchairs or pushchairs up to the galleries. On the left of the café is the workshop, where children can build their own models on Saturdays."),
      N("The two big galleries are at the top. Younger children usually prefer the dinosaur gallery on the left, but the space room on the right has a planetarium show every hour.")],
    { plan: museumPlan, options: letters(museumPlan) },
    [["Gift shop", "D", "the gift shop is on the right, next to the entrance hall"], ["Café", "F", "Straight ahead from the entrance hall, in the middle of the building, there's a small café"], ["Lift", "G", "To the right of the café is the lift"],
      ["Workshop", "E", "On the left of the café is the workshop"], ["Dinosaur gallery", "B", "the dinosaur gallery on the left"], ["Space room", "C", "the space room on the right"]]),

  // ---- matching (Sections 2 and 3) ----------------------------------------------------------------------------------
  match("ielts-m-group-project", "B1", 3, "Matching: sharing out a group project",
    [W("So, Paul, we need to decide who does what for the recycling project."),
      M("Right, Jenny. I'm happy to start with the research. I've already found some good reports in the library."),
      W("Thanks. I'll take care of the survey, because I know how to use the online form."),
      M("OK. What about the interviews? We could do those together, since it's easier with two people."),
      W("Good idea. Then the poster design. I'm not very artistic."),
      M("Neither am I, but my sister studies graphic design. I'll ask her to do it for us."),
      W("Perfect. And the final presentation?"),
      M("Let's wait until our tutor tells us how long it should be. We can decide after that.")],
    { options: options("Jenny", "Paul", "Both students together", "Someone outside the group", "Not decided yet", "The tutor") },
    [["Research", "B", "I'm happy to start with the research"], ["Survey", "A", "I'll take care of the survey"], ["Interviews", "C", "We could do those together"],
      ["Poster design", "D", "my sister studies graphic design. I'll ask her to do it for us"], ["Final presentation", "E", "Let's wait until our tutor tells us how long it should be"]]),

  match("ielts-m-modules", "B2", 3, "Matching: choosing university modules",
    [W("Have you chosen your modules for next term yet, Omar?"),
      M("Nearly. I'm sure about marketing. The tutor, Dr. Chen, is brilliant, and her lectures are never boring. I have a part-time job, so I can't take anything with piles of homework."),
      W("I agree about Dr. Chen. I took statistics last term. It looked terrifying at first, but once you get used to the formulas it's fine."),
      M("Good to know. What about business law?"),
      W("My brother did that one. He says it was the best thing he did for his career, because every employer asks about contracts."),
      M("That makes sense. What are you thinking of choosing?"),
      W("I like the idea of presentation skills, but the classes start at eight in the morning, which is too early for me."),
      M("Ah. Then maybe try economics instead. It's in the afternoon, and the final test is quite easy: just multiple-choice."),
      W("Hmm, that sounds good. Thanks, Omar.")],
    { options: options("involves a lot of homework", "has an excellent teacher", "is useful for finding a job", "seems difficult at the start", "begins too early", "has an easy final test") },
    [["Marketing", "B", "The tutor, Dr. Chen, is brilliant"], ["Statistics", "D", "It looked terrifying at first"], ["Business law", "C", "the best thing he did for his career"],
      ["Presentation skills", "E", "the classes start at eight in the morning, which is too early for me"], ["Economics", "F", "the final test is quite easy: just multiple-choice"]]),

  match("ielts-m-festival", "B2", 2, "Matching: a summer festival",
    [N("Thank you for coming. I'd like to tell you about this year's summer festival in Harbourtown."),
      N("The street market runs all weekend and, as always, entry is free. If you come on Saturday, you can join the food tasting, but places are limited, so you'll need to buy tickets in advance from the website."),
      N("On Sunday morning there is a fun run through the old town. Please wear comfortable shoes, because part of the route is on cobbled streets."),
      N("On Saturday night there's an open-air cinema in the park. There are no food stalls there, so you may want to bring a picnic. There is also a photography competition, but entries closed last week."),
      N("Finally, the art exhibition in the town hall will have several artists present, who will happily talk to you about their work. The fireworks on Sunday night are not part of these events.")],
    { options: options("bring your own food", "buy tickets in advance", "enter free of charge", "wear comfortable shoes", "take part in a competition", "listen to live music", "meet the artists") },
    [["Street market", "C", "entry is free"], ["Food tasting", "B", "you'll need to buy tickets in advance from the website"], ["Fun run", "D", "Please wear comfortable shoes"],
      ["Open-air cinema", "A", "you may want to bring a picnic"], ["Art exhibition", "G", "several artists present, who will happily talk to you about their work"]]),

  // ---- multiple-answer choice (Sections 2–4) --------------------------------------------------------------------------
  multi("ielts-x-community-garden", "B1", 2, "Multiple answers: a community garden",
    [N("Welcome to the Greenfield Community Garden. I'd like to tell you what you can do here and how to join. First, the garden is open to everyone who lives in the area, and membership costs only ten dollars a year."),
      N("Members can borrow tools from the shed, and they can take home as many vegetables as they can carry. However, you can't use the garden for private parties, and dogs aren't allowed, because they dig up the plants."),
      N("On Saturdays at ten, there is a free workshop. Last month we learned how to make compost, and next month we'll learn about growing herbs. If you want to take part in the next one, you need to register with Anna at the gate."),
      N("Finally, we are looking for volunteers. We especially need people who can help with watering during the summer holidays, someone to look after our social media page, and a few people to repair the fence.")],
    [["Which TWO things can members do?", ["Hold private parties", "Borrow tools", "Bring their dogs", "Take vegetables home", "Sell vegetables"], ["B", "D"], ["Members can borrow tools from the shed", "they can take home as many vegetables as they can carry"]],
      ["Which TWO things does the speaker say about the workshops?", ["They are free", "They take place on Sundays", "They are for children only", "Registration is needed", "They are held in a classroom"], ["A", "D"], ["there is a free workshop", "you need to register with Anna at the gate"]],
      ["Which THREE kinds of help does the garden need?", ["Watering plants", "Cooking meals", "Looking after social media", "Selling tickets", "Repairing the fence", "Teaching children"], ["A", "C", "E"], ["help with watering during the summer holidays", "someone to look after our social media page", "a few people to repair the fence"]]]),

  multi("ielts-x-science-project", "B1", 3, "Multiple answers: planning a science project",
    [W("So, have we decided what to test for the science fair?"),
      M("I think so. We could test which type of soil helps plants grow fastest."),
      W("That sounds good, but it takes a long time. The fair is in three weeks. Would the seeds grow in time?"),
      M("Beans grow quickly, so we should be fine. We need three pots, some soil from the garden, some compost and a ruler to measure."),
      W("I can bring the ruler and the pots. Could you get the compost from your uncle's farm?"),
      M("Sure. And we should take photos each day, so we can show the changes on our poster."),
      W("Good idea. Shall we ask Mr. Kim if we can borrow his camera?"),
      M("Better not. He's away this week. I'll use my phone."),
      W("What about the results? I'd like to draw a graph, too."),
      M("Yes, a graph will make it clearer. But we should keep the poster simple, because the judges only have two minutes for each project.")],
    [["Which TWO items will the woman bring?", ["Pots", "A ruler", "Compost", "A camera", "Seeds"], ["A", "B"], ["I can bring the ruler and the pots", "I can bring the ruler"]],
      ["Which TWO things will the students show on their poster?", ["Photos of the plants", "A graph", "Drawings", "Soil samples", "A video"], ["A", "B"], ["we should take photos each day, so we can show the changes on our poster", "a graph will make it clearer"]],
      ["Which THREE things do the students decide?", ["Test different soil types", "Grow beans", "Borrow Mr. Kim's camera", "Present for ten minutes", "Keep the poster simple", "Ask a judge for advice"], ["A", "B", "E"], ["test which type of soil helps plants grow fastest", "Beans grow quickly", "we should keep the poster simple"]]]),

  multi("ielts-x-heat-islands", "B2", 4, "Multiple answers: urban heat islands",
    [N("Today I'll talk about urban heat islands: the fact that cities are often several degrees warmer than the countryside around them. There are three main causes."),
      N("First, materials like concrete and asphalt absorb heat during the day and release it slowly at night. Second, cities have fewer trees and less open water, so there is less natural cooling. Third, heat from air conditioning, vehicles and factories adds to the warming."),
      N("Some cities have tried various solutions. Painting roofs white can reflect sunlight, which has proved effective in New York. Planting trees along streets provides shade, but it takes years to see the full effect. A few cities have also built green roofs, though these are expensive to maintain."),
      N("What has not worked well is simply asking residents to use less air conditioning. Most people won't change their habits.")],
    [["Which TWO are given as causes of urban heat islands?", ["Materials that store heat", "Tall buildings that block the wind", "Heat from vehicles and factories", "A lack of rain", "Thick clouds over cities"], ["A", "C"], ["materials like concrete and asphalt absorb heat during the day and release it slowly at night", "heat from air conditioning, vehicles and factories adds to the warming"]],
      ["Which TWO solutions does the speaker describe as slow or costly?", ["Painting roofs white", "Planting trees", "Building green roofs", "Asking residents to use less air conditioning", "Banning cars"], ["B", "C"], ["it takes years to see the full effect", "these are expensive to maintain"]],
      ["Which THREE things does the speaker say about solutions?", ["White roofs worked in New York", "Trees give shade straight away", "Green roofs are cheap to maintain", "Many people will not change their habits", "Trees along streets provide shade", "Residents refuse to pay more taxes"], ["A", "D", "E"], ["which has proved effective in New York", "Most people won't change their habits", "Planting trees along streets provides shade"]]]),

  // ---- note, table and flow-chart completion (Sections 3–4) -------------------------------------------------------------
  completion("ielts-c-honey-bees", "B2", 4, "Note completion: a honey bee colony", "Complete the notes. Write ONE WORD for each answer, or a NUMBER where it is asked for.",
    [N("Today I'm going to talk about the life of a honey bee colony. A healthy colony can have up to sixty thousand bees in summer, and almost all of them are workers. Workers are all female."),
      N("The male bees are called drones, and there are only a few hundred of them. Their only job is to mate with a queen from another colony. Each colony has just one queen, and she can lay up to two thousand eggs a day."),
      N("When a worker is young, her first job is to clean the cells in the honeycomb, so that the queen can lay new eggs in them. After a few weeks she moves on to guarding the entrance of the hive, where she checks every bee that comes in."),
      N("Only in the last weeks of her life does she fly outside to collect nectar and pollen. Her life is short: about six weeks in summer.")],
    { layout: "notes", groups: [
      { title: "Members of the colony", rows: ["Workers are all {{f1}} bees", "Male bees are called {{f2}}", "The queen lays up to {{f3}} eggs a day"] },
      { title: "The jobs of a worker", rows: ["First job: cleaning the {{f4}}", "Later job: guarding the {{f5}}", "Last job: collecting {{f6}} and pollen"] },
    ] },
    [[["female"], ONE, "Workers are all female"], [["drones"], ONE, "The male bees are called drones"], [["2000", "2,000"], NUM, "she can lay up to two thousand eggs a day"],
      [["cells"], ONE, "her first job is to clean the cells in the honeycomb"], [["entrance"], ONE, "guarding the entrance of the hive"], [["nectar"], ONE, "to collect nectar and pollen"]]),

  completion("ielts-c-class-trip", "B1", 3, "Table completion: choosing a class trip", "Complete the table. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
    [W("Let's compare the four options for the class trip. First, the castle. I've checked the website, and the ticket costs fifteen pounds each."),
      M("That's a bit expensive. What can we do there?"),
      W("There's a guided tour, with actors dressed as soldiers. The zoo is cheaper, at twelve pounds, and the main attraction is the penguin feeding."),
      M("Our group likes animals, but the science museum is probably better value. It's only eight pounds, and there's a space show."),
      W("True. And the beach is free, of course. We could do a sandcastle competition there."),
      M("That would be fun, but the weather is unreliable. Let's choose the museum then.")],
    { layout: "table", headers: ["Place", "Cost per person", "Main activity"], rows: [["Castle", "£{{f1}}", "{{f2}}"], ["Zoo", "£12", "{{f3}}"], ["Science museum", "£{{f4}}", "Space show"], ["Beach", "Free", "{{f5}}"]] },
    [[["15"], TWO_NUM, "the ticket costs fifteen pounds each"], [["guided tour"], TWO_NUM, "There's a guided tour"], [["penguin feeding"], TWO_NUM, "the main attraction is the penguin feeding"],
      [["8"], TWO_NUM, "It's only eight pounds"], [["sandcastle competition"], TWO_NUM, "a sandcastle competition"]]),

  completion("ielts-c-glass-recycling", "B2", 4, "Flow-chart completion: recycling glass", "Complete the flow-chart. Write ONE WORD, or a NUMBER where it is asked for.",
    [N("I'd like to explain how glass bottles are recycled, step by step. First, households put used bottles into special banks, which are separated by colour: clear, green and brown. Then the glass is collected by lorries and taken to a recycling plant."),
      N("At the plant, the glass is first cleaned to remove labels and metal lids. Next, it is crushed into small pieces called cullet."),
      N("The cullet is then melted in a furnace at a very high temperature, about one thousand five hundred degrees. Finally, the liquid glass is poured into moulds to make new bottles."),
      N("The whole process uses less energy than making glass from raw materials, and it can be repeated again and again without a loss in quality.")],
    { layout: "flow", steps: ["Households put bottles into banks that are sorted by {{f1}}", "Lorries take the glass to a recycling {{f2}}", "Labels and metal {{f3}} are removed", "The glass is crushed into small pieces called {{f4}}", "The pieces are melted at about {{f5}} degrees", "The liquid glass is poured into {{f6}}"] },
    [[["colour", "color"], ONE, "banks, which are separated by colour"], [["plant"], ONE, "taken to a recycling plant"], [["lids"], ONE, "remove labels and metal lids"],
      [["cullet"], ONE, "small pieces called cullet"], [["1500", "1,500"], NUM, "about one thousand five hundred degrees"], [["moulds", "molds"], ONE, "poured into moulds"]]),
];
