import type { FullGroup, FullReadingForm, FullVariant } from "./full-ielts";

// TEST-002: original full-length IELTS-format Reading forms, one per variant (3 sections, 40 items each, 60 minutes).
// Original practice material in the style of the public task formats; it is not official IELTS material.
const tfng = ["TRUE", "FALSE", "NOT GIVEN"];
const ynng = ["YES", "NO", "NOT GIVEN"];
const T = 0, F = 1, NG = 2;
const oneWord = { words: 1, number: false } as const;
const twoWordsNumber = { words: 2, number: true } as const;

const tfngInstruction: FullGroup["instruction"] = {
  en: "Do the statements agree with the information in the text? Choose TRUE, FALSE or NOT GIVEN.",
  vi: "Các nhận định có khớp với thông tin trong bài không? Chọn TRUE (đúng), FALSE (sai) hoặc NOT GIVEN (không có thông tin).",
  es: "¿Las afirmaciones coinciden con la información del texto? Elige TRUE (verdadero), FALSE (falso) o NOT GIVEN (no se dice).",
};
const ynngInstruction: FullGroup["instruction"] = {
  en: "Do the statements agree with the views of the writer? Choose YES, NO or NOT GIVEN.",
  vi: "Các nhận định có khớp với quan điểm của tác giả không? Chọn YES (có), NO (không) hoặc NOT GIVEN (không nêu).",
  es: "¿Las afirmaciones coinciden con las opiniones del autor? Elige YES (sí), NO (no) o NOT GIVEN (no se dice).",
};
const oneWordInstruction: FullGroup["instruction"] = { en: "Complete the sentences. Write ONE WORD ONLY from the text for each answer.", vi: "Hoàn thành câu. Chỉ viết MỘT TỪ lấy từ bài đọc cho mỗi câu trả lời.", es: "Completa las frases. Escribe SOLO UNA PALABRA del texto en cada respuesta." };
const choiceInstruction: FullGroup["instruction"] = { en: "Choose the correct letter, A, B, C or D.", vi: "Chọn đáp án đúng A, B, C hoặc D.", es: "Elige la letra correcta, A, B, C o D." };
const headingsInstruction: FullGroup["instruction"] = { en: "Choose the correct heading for each paragraph from the list. There are more headings than paragraphs.", vi: "Chọn tiêu đề đúng cho mỗi đoạn từ danh sách. Số tiêu đề nhiều hơn số đoạn.", es: "Elige el título correcto para cada párrafo de la lista. Hay más títulos que párrafos." };

const academic: FullReadingForm = {
  id: "ielts-full-ra",
  variant: "academic",
  sections: [
    {
      id: "p1",
      title: "Farming on the roof",
      paragraphs: [
        "In many large cities, the flat roofs of offices, schools and supermarkets are among the most underused spaces. Over the last two decades, a growing number of these roofs have been turned into farms that produce vegetables, herbs and even honey. Supporters argue that rooftop farming can bring fresh food closer to the people who eat it, while critics question whether it can ever produce enough to make a real difference.",
        "The idea is not entirely new. In the nineteenth century, some city dwellers kept chickens and grew vegetables on flat roofs, mainly to save money. What has changed is the scale. The first large commercial rooftop farms opened in North America around 2010, and within ten years similar projects had appeared in many cities in Europe and Asia.",
        "Building a farm on a roof is not simply a matter of adding soil. Soil becomes much heavier when it is wet, so engineers must first check that the building can carry the extra weight. For this reason, many rooftop farmers use a light growing material made from recycled materials, and the layer is often no more than thirty centimetres deep. Some farms avoid soil altogether and grow plants in water that contains nutrients, a method known as hydroponics.",
        "Rooftop farms also offer benefits to the buildings beneath them. A layer of plants acts as insulation, keeping the rooms below cooler in summer and reducing the need for air conditioning. The plants also absorb part of the rain that falls on the roof, which reduces the pressure on city drains during heavy storms. In a city where flooding is a regular problem, this alone may justify the cost.",
        "However, the economics remain difficult. Rooftop space is often rented, and the costs of transporting materials, water and workers to the top of a building are high. As a result, most successful rooftop farms grow crops that sell for a high price and lose quality quickly, such as salad leaves and herbs, rather than staple foods like potatoes or wheat. Many also earn extra income by running workshops, hosting school visits or renting the space for events.",
        "Researchers who have studied rooftop farming generally agree that it will not feed a whole city. A study of one European capital estimated that, even if every suitable roof were used, rooftop farms could supply only a small share of the vegetables its residents eat. Yet the same researchers point out that the value of these farms is not measured only in kilograms. They give city residents a chance to see how food is grown, and many volunteers say that working on a roof farm has changed the way they shop and cook.",
      ],
      groups: [
        {
          instruction: tfngInstruction, shared: tfng,
          items: [
            { id: "q1", kind: "choice", prompt: "People grew food on city roofs in the nineteenth century.", answer: T, evidence: "In the nineteenth century, some city dwellers kept chickens and grew vegetables on flat roofs" },
            { id: "q2", kind: "choice", prompt: "In the nineteenth century, food was grown on roofs mainly to be sold.", answer: F, evidence: "mainly to save money." },
            { id: "q3", kind: "choice", prompt: "The first large commercial rooftop farms opened in Europe.", answer: F, evidence: "The first large commercial rooftop farms opened in North America around 2010" },
            { id: "q4", kind: "choice", prompt: "Wet soil is heavier than dry soil.", answer: T, evidence: "Soil becomes much heavier when it is wet" },
            { id: "q5", kind: "choice", prompt: "Hydroponic farms produce more vegetables than farms that use soil.", answer: NG, evidence: "Some farms avoid soil altogether and grow plants in water that contains nutrients, a method known as hydroponics." },
            { id: "q6", kind: "choice", prompt: "Rooftop farms can reduce the amount of rainwater that reaches city drains.", answer: T, evidence: "The plants also absorb part of the rain that falls on the roof, which reduces the pressure on city drains during heavy storms." },
            { id: "q7", kind: "choice", prompt: "Most successful rooftop farms grow potatoes and wheat.", answer: F, evidence: "rather than staple foods like potatoes or wheat." },
          ],
        },
        {
          instruction: oneWordInstruction,
          items: [
            { id: "q8", kind: "gap", prompt: "Many rooftop farmers use a light growing material made from ____ materials.", accepted: ["recycled"], limit: oneWord, evidence: "a light growing material made from recycled materials" },
            { id: "q9", kind: "gap", prompt: "A layer of plants on a roof works as ____ for the building.", accepted: ["insulation"], limit: oneWord, evidence: "A layer of plants acts as insulation" },
            { id: "q10", kind: "gap", prompt: "The plants keep the rooms below cooler in ____.", accepted: ["summer"], limit: oneWord, evidence: "keeping the rooms below cooler in summer" },
            { id: "q11", kind: "gap", prompt: "Successful farms grow expensive crops such as salad leaves and ____.", accepted: ["herbs"], limit: oneWord, evidence: "such as salad leaves and herbs" },
            { id: "q12", kind: "gap", prompt: "Farms also earn money from workshops, school visits and renting the space for ____.", accepted: ["events"], limit: oneWord, evidence: "renting the space for events." },
            { id: "q13", kind: "gap", prompt: "Volunteers say roof farming has changed how they shop and ____.", accepted: ["cook"], limit: oneWord, evidence: "has changed the way they shop and cook." },
          ],
        },
      ],
    },
    {
      id: "p2",
      title: "How migrating birds find their way",
      paragraphs: [
        "A  Every year, billions of birds travel thousands of kilometres between the places where they breed and the places where they spend the winter. Some, such as the Arctic tern, fly from one end of the planet to the other. For centuries, people wondered how such small animals could find their way so accurately, often returning to the same tree or nest year after year.",
        "B  The first scientific clues came from experiments with birds kept in cages. In the 1950s, a German researcher noticed that caged songbirds became restless at night during the migration season and tended to face in the direction they would normally fly. When the birds could see the night sky, they faced the correct direction; when the sky was covered, they became confused. This suggested that some birds use the stars to navigate.",
        "C  Later studies in planetariums, where scientists could move the artificial stars, supported the idea. Interestingly, young birds do not seem to be born knowing the star patterns. Instead, they learn during their first months of life which part of the sky turns least during the night, and they use this point to find north.",
        "D  Stars, however, cannot explain everything, because birds also migrate on cloudy nights. Experiments in which the magnetic field around a cage was changed showed that many species can sense the Earth's magnetic field. Exactly how they do this is still debated. One theory is that special molecules in the bird's eye react to the magnetic field, which may mean that birds can, in some way, see it.",
        "E  Smell may also play a part. Seabirds such as shearwaters, which travel over open ocean with few landmarks, appear to use smells carried by the wind to build a kind of map. When researchers temporarily blocked the sense of smell of some shearwaters, those birds were still able to fly, but they had much more difficulty finding their way home across the sea.",
        "F  Most scientists now believe that birds do not rely on a single method. Instead, they combine information from the sun, the stars, the magnetic field, smells and familiar landmarks, and they may switch from one source to another depending on the weather and the stage of the journey. This also explains why modern problems such as bright city lights at night can confuse migrating birds, causing them to fly off course or crash into buildings.",
      ],
      groups: [
        {
          instruction: headingsInstruction,
          shared: ["i Several systems working together", "ii An old puzzle", "iii Why some birds no longer migrate", "iv Learning rather than instinct", "v Evidence from the night sky", "vi The cost of a long journey", "vii A sense that humans lack", "viii Finding the way over water"],
          items: [
            { id: "q14", kind: "choice", prompt: "Paragraph A", answer: 1, evidence: "For centuries, people wondered how such small animals could find their way so accurately" },
            { id: "q15", kind: "choice", prompt: "Paragraph B", answer: 4, evidence: "This suggested that some birds use the stars to navigate." },
            { id: "q16", kind: "choice", prompt: "Paragraph C", answer: 3, evidence: "young birds do not seem to be born knowing the star patterns. Instead, they learn during their first months of life" },
            { id: "q17", kind: "choice", prompt: "Paragraph D", answer: 6, evidence: "many species can sense the Earth's magnetic field" },
            { id: "q18", kind: "choice", prompt: "Paragraph E", answer: 7, evidence: "Seabirds such as shearwaters, which travel over open ocean with few landmarks, appear to use smells carried by the wind to build a kind of map." },
            { id: "q19", kind: "choice", prompt: "Paragraph F", answer: 0, evidence: "Most scientists now believe that birds do not rely on a single method." },
          ],
        },
        {
          instruction: choiceInstruction,
          items: [
            { id: "q20", kind: "choice", prompt: "What happened to the caged songbirds when they could not see the sky?", options: ["A They went to sleep.", "B They became confused.", "C They faced north.", "D They stopped eating."], answer: 1, evidence: "when the sky was covered, they became confused." },
            { id: "q21", kind: "choice", prompt: "How do young birds learn to find north?", options: ["A by following older birds", "B by sensing the magnetic field", "C by watching the moon", "D by noticing the part of the sky that moves least"], answer: 3, evidence: "which part of the sky turns least during the night, and they use this point to find north." },
            { id: "q22", kind: "choice", prompt: "What does the writer say about how birds sense the magnetic field?", options: ["A It is fully understood.", "B Scientists still disagree about it.", "C It depends on their hearing.", "D It works only in daylight."], answer: 1, evidence: "Exactly how they do this is still debated." },
            { id: "q23", kind: "choice", prompt: "What happened to the shearwaters that could not smell?", options: ["A They could not fly.", "B They found their way home more quickly.", "C They had more difficulty finding their way home.", "D They followed other birds home."], answer: 2, evidence: "they had much more difficulty finding their way home across the sea." },
          ],
        },
        {
          instruction: oneWordInstruction,
          items: [
            { id: "q24", kind: "gap", prompt: "Birds combine several sources of information and may change from one to another depending on the ____ and the stage of the journey.", accepted: ["weather"], limit: oneWord, evidence: "depending on the weather and the stage of the journey." },
            { id: "q25", kind: "gap", prompt: "Bright city ____ at night can confuse migrating birds.", accepted: ["lights"], limit: oneWord, evidence: "bright city lights at night can confuse migrating birds" },
            { id: "q26", kind: "gap", prompt: "Confused birds may fly off course or crash into ____.", accepted: ["buildings"], limit: oneWord, evidence: "causing them to fly off course or crash into buildings." },
          ],
        },
      ],
    },
    {
      id: "p3",
      title: "Is handwriting still worth teaching?",
      paragraphs: [
        "When a school district in my country announced that it would stop teaching joined-up handwriting, the reaction was surprisingly emotional. Some parents described the decision as the end of a cultural tradition; others welcomed it as a sensible response to a world in which most writing is done on screens. Both sides, in my view, missed the more interesting question, which is not whether handwriting is old-fashioned, but what, if anything, it does for the way children learn.",
        "There is now a reasonable body of research on this question. Several studies have found that young children who practise forming letters by hand recognise those letters more easily than children who learn them by typing. The explanation usually offered is that drawing a letter requires the child to pay attention to its shape, line by line, whereas pressing a key does not. I find this convincing, although it is worth remembering that most of these studies involved small groups of children over short periods.",
        "The evidence for older students is more mixed. A widely reported experiment compared university students who took lecture notes on paper with those who used laptops. The paper group remembered the ideas of the lecture better, apparently because they could not write fast enough to copy every word and therefore had to summarise. Later attempts to repeat the experiment, however, produced weaker results. It seems to me that the lesson here is about the way notes are taken rather than the tool. A student who summarises on a laptop may do just as well as one who summarises on paper.",
        "Critics of handwriting lessons make a fair point when they say that school time is limited. Every hour spent on joined-up writing is an hour not spent on something else, such as reading or basic coding. Yet I am not persuaded that the choice is as simple as that. Handwriting lessons in the early years are short, and they also develop the fine control of the fingers that children need for many other tasks, from drawing to tying shoelaces.",
        "What, then, should schools do? My own view is that clear, readable printing should continue to be taught to young children, but that the time spent on elegant joined-up writing could reasonably be reduced. Older students should be taught to type efficiently, because that is how they will write most of the time, but they should also be encouraged to plan and take notes by hand when it helps them to think. Above all, decisions like this should be based on evidence rather than on nostalgia, and the evidence we have suggests that the hand and the brain are more closely connected than we once believed.",
      ],
      groups: [
        {
          instruction: ynngInstruction, shared: ynng,
          items: [
            { id: "q27", kind: "choice", prompt: "People reacted to the school district's decision more strongly than might be expected.", answer: T, evidence: "the reaction was surprisingly emotional." },
            { id: "q28", kind: "choice", prompt: "Supporters and opponents of the decision both discussed how handwriting affects children's learning.", answer: F, evidence: "Both sides, in my view, missed the more interesting question" },
            { id: "q29", kind: "choice", prompt: "The usual explanation of why handwriting helps young children recognise letters is convincing.", answer: T, evidence: "I find this convincing" },
            { id: "q30", kind: "choice", prompt: "The studies of young children were carried out in several different countries.", answer: NG, evidence: "most of these studies involved small groups of children over short periods." },
            { id: "q31", kind: "choice", prompt: "The tool used for taking notes matters more than the way the notes are taken.", answer: F, evidence: "the lesson here is about the way notes are taken rather than the tool." },
            { id: "q32", kind: "choice", prompt: "Handwriting lessons for young children take up a large part of the school day.", answer: F, evidence: "Handwriting lessons in the early years are short" },
          ],
        },
        {
          instruction: choiceInstruction,
          items: [
            { id: "q33", kind: "choice", prompt: "According to the writer, the students who took notes on paper remembered more because they", options: ["A had to summarise what they heard.", "B wrote down more words.", "C attended shorter lectures.", "D read their notes again later."], answer: 0, evidence: "they could not write fast enough to copy every word and therefore had to summarise." },
            { id: "q34", kind: "choice", prompt: "What does the writer say about later attempts to repeat the experiment?", options: ["A They produced weaker results.", "B They produced the same results.", "C They used younger students.", "D They were never published."], answer: 0, evidence: "Later attempts to repeat the experiment, however, produced weaker results." },
            { id: "q35", kind: "choice", prompt: "According to the writer, handwriting lessons also help children to", options: ["A read faster.", "B learn basic coding.", "C concentrate for longer.", "D control their fingers."], answer: 3, evidence: "they also develop the fine control of the fingers that children need for many other tasks" },
            { id: "q36", kind: "choice", prompt: "What does the writer recommend?", options: ["A stopping handwriting lessons completely", "B teaching only joined-up writing", "C teaching printing to young children and typing to older students", "D letting parents decide what is taught"], answer: 2, evidence: "clear, readable printing should continue to be taught to young children, but that the time spent on elegant joined-up writing could reasonably be reduced. Older students should be taught to type efficiently" },
          ],
        },
        {
          instruction: { en: "Complete each sentence with the correct ending, A–F.", vi: "Hoàn thành mỗi câu bằng phần kết đúng, A–F.", es: "Completa cada frase con el final correcto, A–F." },
          shared: ["A recognise letters more easily.", "B should be based on evidence rather than nostalgia.", "C may do just as well as those who summarise on paper.", "D should be taught before printing.", "E could reasonably be reduced.", "F are usually better at coding."],
          items: [
            { id: "q37", kind: "choice", prompt: "Young children who practise forming letters by hand", answer: 0, evidence: "young children who practise forming letters by hand recognise those letters more easily" },
            { id: "q38", kind: "choice", prompt: "Students who summarise on a laptop", answer: 2, evidence: "A student who summarises on a laptop may do just as well as one who summarises on paper." },
            { id: "q39", kind: "choice", prompt: "The time spent on elegant joined-up writing", answer: 4, evidence: "the time spent on elegant joined-up writing could reasonably be reduced." },
            { id: "q40", kind: "choice", prompt: "Decisions about teaching handwriting", answer: 1, evidence: "decisions like this should be based on evidence rather than on nostalgia" },
          ],
        },
      ],
    },
  ],
};

const generalTraining: FullReadingForm = {
  id: "ielts-full-rg",
  variant: "general_training",
  sections: [
    {
      id: "p1",
      title: "Bike repair shops in Kingsford · Hillside Leisure Pool: changes from 1 September",
      paragraphs: [
        "A  Spoke & Chain. Family-run since 1998. We repair all types of bikes, including electric bikes, and most repairs are done while you wait. Open Monday to Saturday, 8 a.m. to 6 p.m. Free safety check with every repair.",
        "B  Pedal Doctor. A mobile repair service: we come to your home or workplace anywhere in Kingsford. Book online at least 24 hours ahead. Evening appointments available. Please note that we do not repair electric bikes.",
        "C  The Bike Shed. New and second-hand bikes for sale. Repairs usually take two to three days. Students get 15% off all repairs with a valid student card. Closed on Mondays.",
        "D  Green Wheels Workshop. A community workshop where you learn to fix your own bike. Tools and advice provided. Membership costs £20 a year. Tuesday and Thursday evenings only. Children are welcome with an adult.",
        "Hillside Leisure Pool. From 1 September, the pool will open at 6.30 a.m. on weekdays, half an hour earlier than now, to give people more time to swim before work. Weekend opening times will not change.",
        "Lane swimming sessions will take place every weekday morning until 9 a.m. Please choose the lane that matches your speed: slow, medium or fast.",
        "Family swim sessions are moving from Sunday morning to Saturday afternoon, 2 to 4 p.m. Children under eight must be accompanied in the water by an adult.",
        "The café will close for building work during September and will reopen in October with a larger seating area.",
        "Monthly passes can now be bought online as well as at reception. Pass holders may bring one guest free of charge once a month.",
        "Lockers now take a one-pound coin, which is returned when you open the locker.",
      ],
      groups: [
        {
          instruction: { en: "Look at the four bike repair adverts, A–D. Which shop is described in each statement? Choose A, B, C or D. You may use a letter more than once.", vi: "Đọc bốn quảng cáo sửa xe A–D. Nhận định nào nói về cửa hàng nào? Chọn A, B, C hoặc D. Một chữ cái có thể dùng nhiều lần.", es: "Lee los cuatro anuncios de talleres, A–D. ¿Qué taller describe cada afirmación? Elige A, B, C o D. Puedes usar una letra más de una vez." },
          shared: ["A Spoke & Chain", "B Pedal Doctor", "C The Bike Shed", "D Green Wheels Workshop"],
          items: [
            { id: "q1", kind: "choice", prompt: "It will come to the customer.", answer: 1, evidence: "we come to your home or workplace anywhere in Kingsford." },
            { id: "q2", kind: "choice", prompt: "It offers a discount to students.", answer: 2, evidence: "Students get 15% off all repairs with a valid student card." },
            { id: "q3", kind: "choice", prompt: "It teaches people to repair their own bikes.", answer: 3, evidence: "A community workshop where you learn to fix your own bike." },
            { id: "q4", kind: "choice", prompt: "It sells used bicycles.", answer: 2, evidence: "New and second-hand bikes for sale." },
            { id: "q5", kind: "choice", prompt: "It checks the bike for free when it repairs it.", answer: 0, evidence: "Free safety check with every repair." },
            { id: "q6", kind: "choice", prompt: "It cannot repair electric bikes.", answer: 1, evidence: "we do not repair electric bikes." },
            { id: "q7", kind: "choice", prompt: "Customers can usually wait while the bike is repaired.", answer: 0, evidence: "most repairs are done while you wait." },
          ],
        },
        {
          instruction: { en: "Read the notice from Hillside Leisure Pool. Do the statements agree with the information? Choose TRUE, FALSE or NOT GIVEN.", vi: "Đọc thông báo của Hillside Leisure Pool. Các nhận định có khớp với thông tin không? Chọn TRUE (đúng), FALSE (sai) hoặc NOT GIVEN (không có thông tin).", es: "Lee el aviso de Hillside Leisure Pool. ¿Las afirmaciones coinciden con la información? Elige TRUE (verdadero), FALSE (falso) o NOT GIVEN (no se dice)." },
          shared: tfng,
          items: [
            { id: "q8", kind: "choice", prompt: "From 1 September, the pool will open earlier on weekdays than it does now.", answer: T, evidence: "half an hour earlier than now" },
            { id: "q9", kind: "choice", prompt: "The pool will also open earlier at weekends.", answer: F, evidence: "Weekend opening times will not change." },
            { id: "q10", kind: "choice", prompt: "Family swim sessions will be held on Sunday mornings.", answer: F, evidence: "Family swim sessions are moving from Sunday morning to Saturday afternoon" },
            { id: "q11", kind: "choice", prompt: "Lane swimming sessions must be booked in advance.", answer: NG, evidence: "Lane swimming sessions will take place every weekday morning until 9 a.m." },
            { id: "q12", kind: "choice", prompt: "The café will be closed during September.", answer: T, evidence: "The café will close for building work during September" },
            { id: "q13", kind: "choice", prompt: "Monthly passes are cheaper when they are bought online.", answer: NG, evidence: "Monthly passes can now be bought online as well as at reception." },
            { id: "q14", kind: "choice", prompt: "Swimmers get their coin back after using a locker.", answer: T, evidence: "a one-pound coin, which is returned when you open the locker." },
          ],
        },
      ],
    },
    {
      id: "p2",
      title: "Larkfield Logistics staff guide: Annual leave · Fire safety at work",
      paragraphs: [
        "Annual leave. All full-time staff are entitled to 25 days of annual leave a year, plus public holidays. Part-time staff receive leave in proportion to the hours they work.",
        "Leave requests must be made through the staff portal, not by email. Your line manager will normally reply within five working days. For leave of more than two weeks, please submit your request at least two months in advance.",
        "During the busy period from mid-November to the end of December, no more than two people from each team may be on leave at the same time. Requests for this period are approved in the order in which they are received.",
        "Up to five unused days may be carried over into the following year, but they must be used by the end of March. Any other unused leave will be lost.",
        "If you are ill during your annual leave, contact your manager on the first day of illness and provide a doctor's note. The days you were ill can then be treated as sick leave instead.",
        "Fire safety at work. When the fire alarm sounds, stop work immediately and leave the building by the nearest exit. Do not use the lifts. Do not stop to collect personal belongings such as bags or coats.",
        "Each floor has two fire wardens, who wear yellow jackets during an emergency. Follow their instructions and help any visitors who are with you.",
        "The assembly point is in the car park opposite the main entrance. Once there, report to your team leader so that everyone can be counted. Do not go back into the building until the fire service says it is safe.",
        "The alarm is tested every Monday at 10 a.m. If it sounds at any other time, treat it as a real emergency.",
        "New staff will receive fire safety training during their first week. Everyone else must complete a short online course once a year.",
      ],
      groups: [
        {
          instruction: { en: "Complete the sentences about annual leave. Write NO MORE THAN TWO WORDS AND/OR A NUMBER from the text for each answer.", vi: "Hoàn thành câu về nghỉ phép. Viết KHÔNG QUÁ HAI TỪ VÀ/HOẶC MỘT SỐ lấy từ bài đọc cho mỗi câu trả lời.", es: "Completa las frases sobre las vacaciones. Escribe NO MÁS DE DOS PALABRAS Y/O UN NÚMERO del texto en cada respuesta." },
          items: [
            { id: "q15", kind: "gap", prompt: "Leave must be requested through the ____.", accepted: ["staff portal"], limit: twoWordsNumber, evidence: "Leave requests must be made through the staff portal" },
            { id: "q16", kind: "gap", prompt: "A line manager normally answers within five ____.", accepted: ["working days"], limit: twoWordsNumber, evidence: "within five working days." },
            { id: "q17", kind: "gap", prompt: "Requests for more than two weeks must be made at least two ____ in advance.", accepted: ["months"], limit: twoWordsNumber, evidence: "at least two months in advance." },
            { id: "q18", kind: "gap", prompt: "In the busy period, only ____ people from each team may be on leave at once.", accepted: ["two", "2"], limit: twoWordsNumber, evidence: "no more than two people from each team may be on leave at the same time." },
            { id: "q19", kind: "gap", prompt: "Requests for the busy period are approved in the order they are ____.", accepted: ["received"], limit: twoWordsNumber, evidence: "approved in the order in which they are received." },
            { id: "q20", kind: "gap", prompt: "Days carried over must be used by the end of ____.", accepted: ["March"], limit: twoWordsNumber, evidence: "they must be used by the end of March." },
            { id: "q21", kind: "gap", prompt: "Staff who are ill during their leave must provide a ____.", accepted: ["doctor's note", "doctors note"], limit: twoWordsNumber, evidence: "provide a doctor's note." },
          ],
        },
        {
          instruction: { en: "Complete the notes about fire safety. Write NO MORE THAN TWO WORDS AND/OR A NUMBER from the text for each answer.", vi: "Hoàn thành ghi chú về an toàn cháy nổ. Viết KHÔNG QUÁ HAI TỪ VÀ/HOẶC MỘT SỐ lấy từ bài đọc cho mỗi câu trả lời.", es: "Completa las notas sobre seguridad contra incendios. Escribe NO MÁS DE DOS PALABRAS Y/O UN NÚMERO del texto en cada respuesta." },
          items: [
            { id: "q22", kind: "gap", prompt: "Leave by the nearest exit and do not use the ____.", accepted: ["lifts"], limit: twoWordsNumber, evidence: "Do not use the lifts." },
            { id: "q23", kind: "gap", prompt: "Fire wardens wear yellow ____.", accepted: ["jackets"], limit: twoWordsNumber, evidence: "who wear yellow jackets during an emergency." },
            { id: "q24", kind: "gap", prompt: "Assembly point: the ____ opposite the main entrance.", accepted: ["car park"], limit: twoWordsNumber, evidence: "The assembly point is in the car park opposite the main entrance." },
            { id: "q25", kind: "gap", prompt: "At the assembly point, report to your ____.", accepted: ["team leader"], limit: twoWordsNumber, evidence: "report to your team leader" },
            { id: "q26", kind: "gap", prompt: "Alarm test: every Monday at ____ a.m.", accepted: ["10", "ten"], limit: twoWordsNumber, evidence: "The alarm is tested every Monday at 10 a.m." },
            { id: "q27", kind: "gap", prompt: "Existing staff complete an online course once a ____.", accepted: ["year"], limit: twoWordsNumber, evidence: "complete a short online course once a year." },
          ],
        },
      ],
    },
    {
      id: "p3",
      title: "The rise and return of the public library",
      paragraphs: [
        "A  When the first free public libraries opened in Britain in the 1850s, many people doubted that they would be used. Books were expensive, and reading for pleasure was seen by some as a waste of time for working people. Yet the new libraries were soon crowded, particularly in the evenings, when factory workers came to read newspapers that they could not afford to buy.",
        "B  For the next century, libraries grew steadily. Wealthy donors paid for new buildings in towns and cities, and libraries began to offer more than books: reading rooms for children, lectures, and later records and films. For many families, the local library was the only place where they could find information on almost any subject without paying.",
        "C  From the 1990s, however, libraries faced serious difficulties. The internet made much of the information they held available at home, and in many areas local governments cut library budgets. Opening hours were reduced, and hundreds of small branches closed. Some commentators predicted that libraries would disappear within a generation.",
        "D  That prediction has not come true, partly because libraries have changed what they do. Many now offer free internet access and help with using computers, which is important for people who need to apply for jobs or government services online. Others have added makerspaces, where members can use 3D printers, sewing machines or recording equipment.",
        "E  Libraries have also become important social spaces. At a time when many people live alone, they provide a warm, safe place where no one is expected to buy anything. Staff report that some visitors come mainly for conversation, and many libraries now run clubs for knitting, games or language practice.",
        "F  The future of libraries will probably depend on whether they can show their value to the people who fund them. Some library services now measure not only how many books they lend, but also how many people they help to find work or learn new skills. These figures are harder to collect, but they may be more persuasive when budgets are being decided.",
      ],
      groups: [
        {
          instruction: headingsInstruction,
          shared: ["i Proving their worth", "ii The most popular books", "iii An unexpected success", "iv Somewhere to meet people", "v A period of decline", "vi Libraries in other countries", "vii New services for a digital age", "viii A century of growth"],
          items: [
            { id: "q28", kind: "choice", prompt: "Paragraph A", answer: 2, evidence: "Yet the new libraries were soon crowded" },
            { id: "q29", kind: "choice", prompt: "Paragraph B", answer: 7, evidence: "For the next century, libraries grew steadily." },
            { id: "q30", kind: "choice", prompt: "Paragraph C", answer: 4, evidence: "Opening hours were reduced, and hundreds of small branches closed." },
            { id: "q31", kind: "choice", prompt: "Paragraph D", answer: 6, evidence: "Many now offer free internet access and help with using computers" },
            { id: "q32", kind: "choice", prompt: "Paragraph E", answer: 3, evidence: "Libraries have also become important social spaces." },
            { id: "q33", kind: "choice", prompt: "Paragraph F", answer: 0, evidence: "whether they can show their value to the people who fund them." },
          ],
        },
        {
          instruction: choiceInstruction,
          items: [
            { id: "q34", kind: "choice", prompt: "Why did factory workers visit the first libraries in the evenings?", options: ["A to borrow expensive books", "B to read newspapers they could not afford", "C to attend lectures", "D to meet their friends"], answer: 1, evidence: "factory workers came to read newspapers that they could not afford to buy." },
            { id: "q35", kind: "choice", prompt: "What happened to libraries from the 1990s?", options: ["A Many lost part of their funding.", "B More small branches opened.", "C They stopped lending books.", "D They started charging for entry."], answer: 0, evidence: "in many areas local governments cut library budgets." },
            { id: "q36", kind: "choice", prompt: "Why is free internet access in libraries important?", options: ["A People use it mainly for entertainment.", "B It costs less than buying books.", "C Some people need it to apply for jobs online.", "D Children need it for homework."], answer: 2, evidence: "which is important for people who need to apply for jobs or government services online." },
            { id: "q37", kind: "choice", prompt: "What do some library services now measure?", options: ["A how many clubs they run", "B the cost of each book they buy", "C how long each visitor stays", "D how many people they help to find work or learn skills"], answer: 3, evidence: "how many people they help to find work or learn new skills." },
          ],
        },
        {
          instruction: oneWordInstruction,
          items: [
            { id: "q38", kind: "gap", prompt: "Libraries are social spaces where visitors are not expected to ____ anything.", accepted: ["buy"], limit: oneWord, evidence: "no one is expected to buy anything." },
            { id: "q39", kind: "gap", prompt: "Some visitors come to the library mainly for ____.", accepted: ["conversation"], limit: oneWord, evidence: "some visitors come mainly for conversation" },
            { id: "q40", kind: "gap", prompt: "Many libraries run clubs for knitting, games or ____ practice.", accepted: ["language"], limit: oneWord, evidence: "many libraries now run clubs for knitting, games or language practice." },
          ],
        },
      ],
    },
  ],
};

export const fullReadingForms: Record<FullVariant, FullReadingForm> = { academic, general_training: generalTraining };
