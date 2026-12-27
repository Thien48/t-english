// AI-019: builds the texts for the A/B/C comparison. Mistakes are planted as {wrong=>right}; everything else is meant to be correct.
// Run from FE/: node scripts/comparison-texts.mjs   Writes src/server/ai/evals/orchestrator-texts.jsonl.
import { writeFileSync } from "node:fs";

const texts = [
  ["dev-1", "B1", `When my company told us that we could work from home three days a week, I was sure it would make my life easier. For the first month it did. I {save=>saved} almost two hours a day on the bus, I cooked proper lunches, and I finally got to know my neighbours. My manager, who had always worried about people being lazy, was surprised at how much we finished.

The problems started in winter. My flat is small, and the only table I have is {next the=>next to the} bed, so I never really left work. I answered messages at ten o'clock in the evening because the laptop was still open. One of my colleagues, who lives alone, told me that he sometimes did not speak to anyone but {herself=>himself} until Friday. I also noticed that information which used to travel across the office in seconds now needed a meeting. Each of these meetings was short, but there were six or seven of {it=>them} every day, and by the afternoon I was more tired than I had ever {being=>been} in the office.

In January I decided to change a few things. I bought a cheap folding desk and put it in the corner by the window, and I closed {them=>it} every evening at six. I asked my team if we could keep Wednesday free of calls, and to my surprise everybody agreed. On the days when I go in, I try to have lunch with somebody with whom I do not {work with=>work}, because {that is=>those are} the conversations I had missed most.

I still believe that working from home is a good idea, but it is not an automatic improvement. It gives you time, and then {they ask=>it asks} you what you want to do with it. If I had a bigger flat, I {will=>would} probably stay at home more often. For now, two days in the office are enough to remind me why I like the people I work with, and three days at home are enough to make me miss {him=>them}.`],
  ["dev-2", "B2", `The library in our district was supposed to close in March. The council had already found a buyer for the building, and the staff had been told to look for other posts. What saved it was not a petition, although there was one, but a rather dull spreadsheet that a retired accountant put together at {his=>her} kitchen table.

She had noticed that the council counted only the number of books {borrowing=>borrowed}, which had been falling for years. Nobody was counting the people who came in to use the computers, to get help with a form or simply to sit somewhere warm. So for six weeks a group of volunteers stood by the door and wrote down what every visitor had come for. The results, which the local paper published {them on=>on} its front page, were hard to ignore: fewer than a third of the visitors {has=>had} come to borrow a book, and yet the building was fuller than {they=>it} had been ten years earlier.

At the public meeting, the councillor responsible for the budget admitted that he had never seen figures like these. He asked the staff for advice, something that, according to the head librarian, had not happened in all her years there. By the end of the evening the sale had been postponed, and a month {after=>later} it was quietly cancelled.

I do not want to exaggerate what we achieved. The opening hours are still shorter than {it=>they} used to be, and the children's section relies on donations. The roof, on which the council has spent almost {nothing on=>nothing} since the nineties, still leaks whenever it rains from the west. But I learnt something from {those=>that} spreadsheet. People in power are rarely persuaded by how strongly we feel, but they {find difficult=>find it difficult} to argue with a number that they should have collected {itself=>themselves}. If the volunteers had not stood by that door in the cold, I am convinced that the building would now be a gym, and most of us would never have known what we had lost.`],
  ["dev-3", "B2", `Every summer, thousands of visitors come to our valley to walk the old shepherds' path, and every autumn a handful of us go out to repair what {he has=>they have} left behind. I have done this for eleven years now, long enough to have opinions about boots, dogs and the {economical=>economic} value of tourism to a village with one shop.

The path itself is not difficult. It climbs through beech woods, crosses two streams and {come=>comes} out on a ridge from which, on a clear day, you can {see the sea from=>see the sea}. The damage is done by people who, in order to avoid a puddle, {walks=>walk} around it, so that the path becomes a little wider each time. After a wet August, there can be as many as four tracks where there used to be one. The grass between them, once it has been trampled a few hundred times, does not grow back by itself, and the soil that it was holding in place ends up in the river.

Our work consists of digging drains, moving stones and, more often than you might think, talking. Most walkers are happy to stay on the path when somebody explains to {him=>them} why it matters. Last October I met a man who insisted on walking beside the drain that we {have=>had} finished an hour before. I told him that his boots alone would do {not=>no} harm, but that nine thousand pairs would. He laughed, and then {she=>he} spent the rest of the afternoon carrying stones with us.

I am often asked whether we should simply close the path for a few years. I understand the argument, but I doubt it would work. Neither the café nor the campsite is {likely survive=>likely to survive} two summers without walkers, and people would come anyway. What we need is not fewer visitors but visitors who know what they are walking {on it=>on}. That is why, since last spring, there has been a small sign at the car park with two photographs of the same bend, taken twenty years apart. It has no slogan. So far it has done more than any of my speeches.`],
  ["dev-4", "C1", `It is fashionable to complain that nobody writes letters any more, usually in an email. I have some sympathy with the complaint, but I suspect that what people miss is not the letter {themselves=>itself} so much as the delay. A letter could not be answered at once, and both the person who wrote it and the person who received it were given a few days in which nothing was expected of {him=>them}.

My grandmother and her sister wrote to each other every fortnight for forty-one years. When the letters came to me, in three shoeboxes, I expected to find secrets. On the contrary, most of them {concerns=>concern} the price of coal, the behaviour of a neighbour's goat and the weather, which on both sides of the border seems to {has=>have} been permanently disappointing. Only gradually {I noticed=>did I notice} how much was being said. A sentence such as "I have not been sleeping, but the beans are doing well" is never explained, and the reply, written nine days later, does not ask. It merely mentions, three paragraphs down, a train that arrives on Thursdays.

I do not think that {these=>this} kind of tact is impossible in a message sent by phone, but the medium does very little to encourage {them=>it}. When we can see that our words have been read, silence becomes an answer, and usually {unkind one=>an unkind one}. We are therefore obliged to reply before we have understood what we were told, let alone decided what we think about it. No sooner have we done so {then=>than} the next message arrives.

None of this makes me want to go back. My great-aunt's letter announcing that she was ill reached my grandmother after the funeral, and no amount of charm compensates {of=>for} that. What I would like to recover is something more modest: the assumption that a person who {have=>has} not yet replied may simply be thinking. I have tried to act on it since I read the letters, with mixed results. Two friends were offended. A third, after eight days, sent me the longest message that I have ever received from him, and {they=>it} began with the beans.`],
];

const rows = texts.map(([id, level, marked]) => {
  let text = "";
  let from = 0;
  const errors = [];
  for (const found of marked.matchAll(/\{([^{}]+?)=>([^{}]+?)\}/g)) {
    text += marked.slice(from, found.index);
    errors.push({ start: text.length, quote: found[1], corrected: found[2] });
    text += found[1];
    from = found.index + found[0].length;
  }
  text += marked.slice(from);
  const words = text.trim().split(/\s+/).length;
  if (/[{}]|=>/.test(text) || text.length > 3000 || words < 250 || words > 400) throw new Error(`${id}: ${words} words, ${text.length} characters`);
  return { id, split: id.startsWith("dev") ? "dev" : "holdout", level, words, text, errors };
});
writeFileSync(new URL("../src/server/ai/evals/orchestrator-texts.jsonl", import.meta.url), rows.map(row => JSON.stringify(row)).join("\n") + "\n");
for (const row of rows) console.log(row.id, row.level, `${row.words} words`, `${row.errors.length} mistakes`);
