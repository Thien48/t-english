# CONTENT-012 changes for review (V2)

2026-12-05. Static grammar content (`FE/src/features/grammar/points-*.ts`) and one line of the TOEIC path guide. No database, no import. Prompts, options, accepted answers and answer keys are unchanged; only explanations, learner-error notes, rules and titles changed.

**How forms are marked.** A form the text talks about is written between `**`, which the app already shows in bold colour in every language (the same renderer as the Vietnamese key phrases). So "We takes are." becomes "With **we**, use **are**." The TOEIC path guide shows plain text, so it uses quotation marks instead.

**Review status.** These drills keep their earlier approval (GRAMMAR-001-V3, GRAMMAR-002-V3) while you review this list, so the grammar lessons stay published. After your V2 approval the review notes will record CONTENT-012-V2. If you would rather see the changed drills as drafts until then, say so.

## Findings checked and kept as they are

- *a past time* ("Singular subject, past time: was.", the past simple and past perfect rules): correct English; LanguageTool suggests *pastime*.
- Answer option *am going to*: a correct verb phrase, not a sentence.
- Core Inventory wording (*Used to; Would expressing habit in the past*, *Verb + ing/infinitive*): quoted exactly from the source.
- *Hoi An* without diacritics in English sentences; *là* quoted in a note about Vietnamese.
- British spellings (*apologise*, *realised*, *criticise*, *Nominalisation*): the grammar content uses them consistently.
- Missing commas before *and* or after *In June*: optional in short sentences; kept light for learners.
- Core Inventory level differences: *a/an/the, plurals* is taught at A1 and *and, but, because, so* at A2. Both are documented editorial decisions in `harness/grammar-core-inventory-check.md` (rows 6 and 16), so the levels stay.
- Short arrow formulas such as *Bad → worse.* or *We → our.* stay the same in Vietnamese and Spanish; the audit now treats them as formulas.

## English explanations and notes (98)

Vietnamese and Spanish are unchanged in these rows.

| Point | Item (prompt or wrong sentence) | Before | After |
| --- | --- | --- | --- |
| a1.to-be | note: She is go to work. | Don't add is before another main verb. | Don't add **is** before another main verb. |
| a1.to-be | ___ you tired? | Questions with you start with Are. | Questions with **you** start with **Are**. |
| a1.to-be | We ___ not late. | We takes are. | With **we**, use **are**. |
| a1.to-be | I ___ from Vietnam. | I always takes am. | With **I**, always use **am**. |
| a1.to-be | Is your teacher from London? | Questions put is before the subject. | Questions put **is** before the subject. |
| a1.pronouns-possessives | What is your phone number? | Your goes before the noun phrase. | **Your** goes before the noun phrase. |
| a1.present-simple | They ___ like spicy food. | They takes don't. | With **they**, use **don't**. |
| a1.present-simple | Does he speak English? | Use Does with he. | Use **Does** with **he**. |
| a1.there-is-are | note: There is many people. | People is plural: there are. | **People** is plural, so use **there are**. |
| a1.there-is-are | There ___ some water in the bottle. | Water is uncountable: there is. | **Water** is uncountable, so use **there is**. |
| a1.there-is-are | There ___ any chairs in the meeting room. | Chairs is plural: there aren't. | **Chairs** is plural, so use **there aren't**. |
| a1.there-is-are | In the kitchen there is a big table. | Use there is to say something exists. | Use **there is** to say something exists. |
| a1.there-is-are | There are a lot of students here. | Students is plural: are. | **Students** is plural, so use **are**. |
| a1.can | note: He cans swim. | Can never takes -s. | Never add **-s** to **can**. |
| a1.can | note: I can to play the guitar. | No to after can. | Don't use **to** after **can**. |
| a1.can | Can she ride a bike? — Yes, she ___. | Short answer repeats can. | The short answer repeats **can**. |
| a1.can | They can't come today. | Can makes its own negative: can't. | **Can** makes its own negative: **can't**. |
| a1.articles-plurals | She is ___ engineer. | Engineer starts with a vowel sound: an. | **Engineer** starts with a vowel sound, so use **an**. |
| a1.articles-plurals | Can you close ___ door, please? | We both know which door: the. | We both know which door, so use **the**. |
| a1.articles-plurals | The children are in the garden. | Children is the plural of child. | **Children** is the plural of **child**. |
| a1.articles-plurals | My father is a doctor at a hospital. | A job needs a before it. | A job needs **a** before it. |
| a1.present-continuous | note: I am knowing the answer. | Know is a state verb: use the simple form. | **Know** is a state verb, so use the simple form. |
| a1.present-continuous | I ___ you are right. | Think = believe is a state: simple form. | When **think** means 'believe', it is a state: use the simple form. |
| a1.present-continuous | Ms Linh is not available; she ___ a client at the moment. | At the moment signals the present continuous. | **At the moment** signals the present continuous. |
| a1.present-continuous | Where ___ you going? | You takes are. | With **you**, use **are**. |
| a1.present-continuous | We are waiting for the bus. | Subject + are + verb-ing. | Subject + are + verb + -ing. |
| a1.present-continuous | They want a new car. | Want is a state verb. | **Want** is a state verb. |
| a1.adverbs-frequency | How ___ do you go to the gym? | How often asks about frequency. | **How often** asks about frequency. |
| a1.adverbs-frequency | They often go to the cinema. | Often goes before go. | **Often** goes before the main verb **go**. |
| a1.adverbs-frequency | My teacher is never angry. | Never goes after is. | **Never** goes after **is**. |
| a1.like-ing | note: I enjoy to read. | Enjoy always takes -ing. | **Enjoy** is always followed by the **-ing** form. |
| a1.past-be | note: They was happy. | They takes were. | With **they**, use **were**. |
| a1.past-be | I ___ at work on Monday. I was ill. | I takes wasn't. | With **I**, use **wasn't**. |
| a1.past-be | We ___ very hungry after the match. | We takes were. | With **we**, use **were**. |
| a1.past-be | Where ___ you last night? | You always takes were. | With **you**, always use **were**. |
| a1.past-be | The children were tired. | Children is plural: were. | **Children** is plural, so use **were**. |
| a2.countable-much-many | note: I need some informations. | Information is uncountable: no -s. | **Information** is uncountable, so it has no **-s**. |
| a2.countable-much-many | note: How many money do you have? | Money is uncountable: much. | **Money** is uncountable, so use **much**. |
| a2.countable-much-many | How ___ students are in your class? | Students is countable: many. | **Students** is countable, so use **many**. |
| a2.countable-much-many | We don't have ___ time before the train leaves. | Time here is uncountable: much. | **Time** here is uncountable, so use **much**. |
| a2.countable-much-many | I'd like ___ rice, please. (positive request) | Offers and requests use some. | Offers and requests use **some**. |
| a2.countable-much-many | There isn't much traffic on Sunday mornings. | Traffic is uncountable: much. | **Traffic** is uncountable, so use **much**. |
| a2.countable-much-many | She gave me some advice about my CV. | Advice is uncountable. | **Advice** is uncountable. |
| a2.countable-much-many | We didn't see any birds in the park. | Negatives take any. | Negatives take **any**. |
| a2.connectors | note: Although it was late but he worked. | Don't add but after although. | Don't add **but** after **although**. |
| a2.going-to | I've decided. I ___ learn to drive. | Decided plan: am going to. | A plan you have already made: **am going to**. |
| a2.going-to | We ___ going to have a party on Saturday. | We takes are. | With **we**, use **are**. |
| a2.going-to | My brother is going to buy a motorbike. | Add is before going to. | Add **is** before **going to**. |
| a2.superlatives | note: He is tallest student. | Superlatives need the. | Superlatives need **the**. |
| a2.superlatives | It's the worst film I've ever seen. | Add the before worst. | Add **the** before **worst**. |
| a2.possessive-s | The men's changing room is closed. | Men is irregular: men's. | **Men** is an irregular plural, so use **men's**. |
| a2.have-to-must | You must wear a helmet. | No to after must. | Don't use **to** after **must**. |
| a2.have-to-must | He has to finish the report today. | He takes has to. | With **he**, use **has to**. |
| a2.should | note: You should to practise. | No to after should. | Don't use **to** after **should**. |
| a2.should | note: She shoulds study more. | Should never takes -s. | Never add **-s** to **should**. |
| a2.will-going-to | note: I will to call you. | No to after will. | Don't use **to** after **will**. |
| a2.will-going-to | note: It's cold. I'm going to close the window. (decided just now) | A decision made now uses will. | A decision made now uses **will**. |
| a2.will-going-to | She will help us. | Will never takes -s. | Never add **-s** to **will**. |
| a2.past-continuous | What ___ you doing at 8 o'clock last night? | You takes were. | With **you**, use **were**. |
| a2.past-continuous | We were studying when you called. | We takes were. | With **we**, use **were**. |
| a2.present-perfect | We ___ to that restaurant last Friday. | Last Friday is finished: past simple. | **Last Friday** is finished time, so use the past simple. |
| a2.present-perfect | I bought this car in 2020. | In 2020 is finished: bought. | **In 2020** is finished time, so use **bought**. |
| a2.conditionals-0-1 | note: If you will need help, call me. | No will in the if-clause. | Don't use **will** in the if-clause. |
| a2.conditionals-0-1 | If you come early, we can talk. | No will after if. | Don't use **will** after **if**. |
| b1.present-perfect-vs-past-simple | note: She lives here since 2020. | Since links the past to now: present perfect. | **Since** links the past to now, so use the present perfect. |
| b1.present-perfect-vs-past-simple | Our manager ___ the factory last Tuesday and spoke to the workers. | Last Tuesday is finished time: past simple. | **Last Tuesday** is finished time, so use the past simple. |
| b1.present-perfect-vs-past-simple | I visited Paris last summer with my family. | Last summer needs the past simple. | **Last summer** needs the past simple. |
| b1.present-perfect-continuous | note: I have been knowing him for years. | Know is a state verb: use the simple form. | **Know** is a state verb, so use the simple form. |
| b1.past-perfect | note: After he has left, I called him. | Both actions are past; the first one takes had. | Both actions are past; the earlier one uses **had** + past participle. |
| b1.past-perfect | After she had finished her homework, she went out. | Both are past: the first takes had. | Both are past: the earlier one uses **had** + past participle. |
| b1.used-to-would | note: I used to going to school by bike. | Used to is followed by the base verb. | **Used to** is followed by the base verb. |
| b1.used-to-would | note: I would be shy when I was a child. | Would cannot describe a state. | **Would** cannot describe a state. |
| b1.used-to-would | When I was young, I used to have a pet rabbit. | Have (own) is a state: used to. | **Have** meaning 'own' is a state, so use **used to**. |
| b1.second-third-conditionals | note: If I would have more time, I would learn French. | No would in the if-clause. | Don't use **would** in the if-clause. |
| b1.second-third-conditionals | If I had more money, I would buy a car. | No would after if. | Don't use **would** after **if**. |
| b1.reported-speech | “I am tired,” he said. → He said he ___ tired. | Am moves back to was. | **Am** moves back to **was**. |
| b1.reported-speech | The assistant said that the report ___ ready by noon. | Will moves back to would. | **Will** moves back to **would**. |
| b1.reported-speech | “I will help you.” → She said she ___ help me. | Will moves back to would. | **Will** moves back to **would**. |
| b1.reported-speech | She asked me where I went on holiday. | No question order in reported speech. | Reported questions use statement order, not question order. |
| b1.modals-deduction | note: He must to be rich. | No to after a modal. | Don't use **to** after a modal verb. |
| b1.modals-past | You should have gone to the doctor. | Participle gone. | The participle is **gone**. |
| b1.obligation-modals | note: You don't must park here. | Must has no don't form: use mustn't for forbidden. | **Must** has no **don't** form: use **mustn't** for something that is forbidden. |
| b1.obligation-modals | note: I must to go now. | No to after must. | Don't use **to** after **must**. |
| b1.question-tags | You like coffee, don't you? | The tag needs you. | The tag needs **you**. |
| b2.mixed-conditionals | note: If I would be rich, I would have bought it. | No would in the if-clause. | Don't use **would** in the if-clause. |
| b2.mixed-conditionals | If I had won the lottery, I would be rich now. | Now needs would be. | **Now** needs **would be**. |
| b2.wish-if-only | note: I wish I have a car. | Wish about the present takes the past simple. | **Wish** about the present takes the past simple. |
| b2.passive-all-forms | note: The building is building now. | A passive continuous needs being + participle. | The passive continuous needs **being** + past participle. |
| b2.relative-clauses | note: My sister, that lives in Hue, is a nurse. | No that in a non-defining clause. | Don't use **that** in a non-defining clause. |
| b2.relative-clauses | My sister, who lives in Hue, is a nurse. | No that after a comma. | Don't use **that** after a comma. |
| b2.future-perfect | note: By 2030 I will have been know him for ten years. | Know is a state verb: will have known. | **Know** is a state verb, so use **will have known**. |
| b2.modals-past-speculation | note: You needn't to have waited. | No to after needn't. | Don't use **to** after **needn't**. |
| b2.gerund-infinitive | note: I look forward to see you. | Here to is a preposition: use -ing. | Here **to** is a preposition, so use **-ing**. |
| b2.cohesion-linkers | note: However he was tired, he worked. | However links sentences; use although inside one. | **However** links two sentences; use **although** inside one sentence. |
| b2.participle-clauses | note: Walking home, the rain started. | The subject of walking must be the subject of the main clause. | The subject of **walking** must be the subject of the main clause. |
| b2.nominalisation | note: There is a big different between them. | After big use the noun difference. | After **big**, use the noun **difference**. |
| b2.nominalisation | The ___ of new technology has changed how we work. | A noun after the. | A noun comes after **the**. |
| b2.nominalisation | The development of technology changed our lives. | Use development. | Use the noun **development**. |

## Explanations rewritten in all three languages (12)

Before, the Vietnamese and Spanish text only repeated the English answer.

| Point | Item | English | Vietnamese | Spanish |
| --- | --- | --- | --- | --- |
| a1.there-is-are | There ___ two windows in my room. | **Two windows** is plural, so use **are**. | Two windows là số nhiều nên dùng are. | Two windows es plural, así que va are. |
| b1.present-perfect-continuous | “It started raining three hours ago and it hasn't stopped.” → “It ___ for three hours.” | It started three hours ago and is still raining: **has been raining**. | Mưa từ ba tiếng trước và vẫn đang mưa: dùng hiện tại hoàn thành tiếp diễn has been raining. | Empezó hace tres horas y sigue lloviendo: presente perfecto continuo, has been raining. |
| b1.past-perfect | I ___ never been to Paris before 2023. | Before a past time (2023), use the past perfect: **had never been**. | Trước một mốc quá khứ (2023) nên dùng quá khứ hoàn thành: had never been. | Antes de un momento pasado (2023) va el pasado perfecto: had never been. |
| b1.used-to-would | I didn't ___ to like spicy food. | After **didn't**, use **use to** (no -d). | Sau didn't dùng use to (không có -d). | Después de didn't va use to (sin -d). |
| b1.second-third-conditionals | If I ___ (be) you, I would talk to her. | Advice uses the fixed phrase **If I were you** (**was** is also heard in speech). | Lời khuyên dùng cụm cố định If I were you (văn nói cũng gặp was). | El consejo usa la frase fija If I were you (en el habla también se oye was). |
| b2.passive-all-forms | The patient ___ (operate) on right now. | A passive action in progress now: **is being operated** (on). | Hành động bị động đang diễn ra lúc này: is being operated (on). | Una acción pasiva en curso ahora: is being operated (on). |
| b2.passive-all-forms | The bridge is being built at the moment. | The bridge does not build itself: use the passive continuous **is being built**. | Cây cầu không tự xây: dùng bị động tiếp diễn is being built. | El puente no se construye solo: va la pasiva continua, is being built. |
| b2.future-perfect | I'll call you at six. I ___ (finish) work by then. | Finished before a future time (six): **will have finished**. | Xong trước một mốc tương lai (sáu giờ): tương lai hoàn thành will have finished. | Terminado antes de un momento futuro (las seis): futuro perfecto, will have finished. |
| b2.future-perfect | They will have left before we arrive. | They leave before we arrive: **will have left**. | Họ rời đi trước khi chúng ta đến: tương lai hoàn thành will have left. | Se van antes de que lleguemos: futuro perfecto, will have left. |
| b2.future-perfect | By next Friday I will have finished the project. | **By** + a future time needs the future perfect: **will have finished**. | By + mốc tương lai cần tương lai hoàn thành: will have finished. | By + un momento futuro pide el futuro perfecto: will have finished. |
| b2.future-perfect | “The meeting will end at noon. After that you can call me.” → “By noon the meeting ___ ended.” | It ends before noon: **will have ended**. | Cuộc họp kết thúc trước mốc trưa: tương lai hoàn thành will have ended. | Termina antes del mediodía: futuro perfecto, will have ended. |
| b2.modals-past-speculation | “It was not necessary for you to wait for me.” → “You needn't ___ waited for me.” | It was not necessary, but you did it: **needn't have waited**. | Việc đó không cần thiết nhưng bạn đã làm: needn't have waited. | No era necesario, pero lo hiciste: needn't have waited. |

## Rules (11 strings)

- **a1.articles-plurals**
  - Before: Use a before a consonant sound and an before a vowel sound with one countable thing. Use the when the listener knows which one. Plurals usually add -s or -es; some are irregular (man → men, child → children).
  - After: Use **a** before a consonant sound and **an** before a vowel sound with one countable thing. Use **the** when the listener knows which one. Plurals usually add -s or -es; some are irregular (man → men, child → children).
- **a1.past-be**
  - Before: The past of be is was (I, he, she, it) and were (you, we, they). Negatives: wasn't, weren't. Questions: Was he…? Were you…?
  - After: The past of **be** is **was** (I, he, she, it) and **were** (you, we, they). Negatives: wasn't, weren't. Questions: Was he…? Were you…?
- **a2.countable-much-many**
  - Before: Countable nouns have plurals (apples); uncountable nouns don't (water, rice, money, information). Use many with plurals and much with uncountables, mostly in questions and negatives; a lot of works with both. Use some in positive sentences and any in negatives and questions.
  - After: Countable nouns have plurals (apples); uncountable nouns don't (water, rice, money, information). Use **many** with plurals and **much** with uncountable nouns, mostly in questions and negatives; **a lot of** works with both. Use **some** in positive sentences and **any** in negatives and questions.
- **a2.have-to-must**
  - Before: Have to (has to) + base verb means it is necessary. Don't have to means it is not necessary. Must is a strong rule or the speaker's own feeling; mustn't means it is not allowed.
  - After: **Have to** (**has to**) + base verb means it is necessary. **Don't have to** means it is not necessary. **Must** is a strong rule or the speaker's own feeling; **mustn't** means it is not allowed.
- **a2.past-continuous**
  - Before: Use was/were + verb-ing for an action in progress at a time in the past. With the past simple it shows a longer action interrupted by a short one: I was cooking when the phone rang.
  - After: Use was/were + verb + -ing for an action in progress at a time in the past. With the past simple it shows a longer action interrupted by a short one: I was cooking when the phone rang.
- **b1.reported-speech**
  - Before: In reported speech the verb usually moves one tense back (am → was, work → worked, will → would, have worked → had worked). Pronouns and time words change too (now → then, tomorrow → the next day). Reported questions use if/whether or a wh-word in statement order: She asked if I liked it.
  - After: In reported speech the verb usually moves one tense back (am → was, work → worked, will → would, have worked → had worked). Pronouns and time words change too (now → then, tomorrow → the next day). Reported questions use if/whether or a question word (who, what, where…) in statement order: She asked if I liked it.
- **b1.obligation-modals**
  - Before: Must expresses strong obligation, often from the speaker or a sign. Have to is an obligation from rules or circumstances. Mustn't means it is forbidden, but don't have to means it is not necessary. Ought to gives advice, like should. Need to shows something is necessary.
  - After: **Must** expresses strong obligation, often from the speaker or a sign. **Have to** is an obligation from rules or circumstances. **Mustn't** means it is forbidden, but **don't have to** means it is not necessary. **Ought to** gives advice, like **should**. **Need to** shows something is necessary.
- **b2.wish-if-only**
  - Before: Wish + past simple expresses regret about the present (I wish I had more time). Wish + past perfect expresses regret about the past (I wish I had studied). Wish + would shows you want someone or something to change (I wish it would stop raining). If only is a stronger form.
  - After: **Wish + past simple** expresses regret about the present (I wish I had more time). **Wish + past perfect** expresses regret about the past (I wish I had studied). **Wish + would** shows you want someone or something to change (I wish it would stop raining). **If only** is a stronger form.
- **b2.reporting-verbs**
  - Before: Many reporting verbs show what the speaker meant and take a fixed pattern: suggest + -ing (or that); advise, tell, warn, remind + person + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse sb of + -ing.
  - After: Many reporting verbs show what the speaker meant and take a fixed pattern: suggest + -ing (or that); advise, tell, warn, remind + person + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse + person + of + -ing.
- **b2.reporting-verbs**
  - Before: Nhiều động từ tường thuật cho biết **ý định của người nói** và đi với **cấu trúc cố định**: suggest + -ing (hoặc that); advise, tell, warn, remind + người + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse sb of + -ing.
  - After: Nhiều động từ tường thuật cho biết **ý định của người nói** và đi với **cấu trúc cố định**: suggest + -ing (hoặc that); advise, tell, warn, remind + người + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse + người + of + -ing.
- **b2.reporting-verbs**
  - Before: Muchos verbos de estilo indirecto muestran la intención del hablante y siguen un patrón fijo: suggest + -ing (o that); advise, tell, warn, remind + persona + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse sb of + -ing.
  - After: Muchos verbos de estilo indirecto muestran la intención del hablante y siguen un patrón fijo: suggest + -ing (o that); advise, tell, warn, remind + persona + to; promise, refuse, offer + to; admit, deny + -ing; apologise for + -ing; accuse + persona + of + -ing.

## Titles (4)

| Point | Before (VI / ES) | After (VI / ES) |
| --- | --- | --- |
| b1.present-perfect-continuous | Present perfect continuous | Presente perfecto continuo (present perfect continuous) |
| b1.modals-past | Should have, might have, could have / Should have, might have, could have | Tiếc nuối và khả năng trong quá khứ: should have, might have, could have / Lamentos y posibilidades en el pasado: should have, might have, could have |
| b1.obligation-modals | Must, have to, ought to, need to / Must, have to, ought to, need to | Bắt buộc và lời khuyên: must, have to, ought to, need to / Obligación y consejo: must, have to, ought to, need to |
| b1.question-tags | Question tags | Preguntas coletilla (question tags) |

## TOEIC path grammar guide (week 5, articles)

- Before: A/an for a singular countable noun mentioned first (an before a vowel sound); the when the listener knows which one.
- After: Use "a/an" for a singular countable noun mentioned first ("an" before a vowel sound) and "the" when the listener knows which one.
