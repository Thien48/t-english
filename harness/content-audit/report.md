# English content audit (CONTENT-008)

Generated 2026-12-05 by `node scripts/content-audit.mjs` from FE/. 6696 content units. Machine findings: each needs human confirmation before a rewrite uses it.

## References

- **languageTool:** LanguageTool 6.6 (local server, en-GB; spelling confirmed with en-US)
- **ipa:** WikiPron eng_latn_uk/us_broad (CC BY-SA, from Wiktionary), CMUdict
- **vocabulary:** CEFR-J Wordlist 1.5 (Tono Laboratory, TUFS) + Octanove C1/C2 1.0 (CC BY-SA 4.0); NGSL/NAWL/TSL bands as fallback
- **exams:** https://www.ets.org/content/dam/ets-org/pdfs/toeic/toeic-listening-reading-test-examinee-handbook.pdf, https://www.ets.org/content/dam/ets-org/pdfs/toeic/toeic-speaking-writing-examinee-handbook.pdf, https://ielts.org/take-a-test/test-types/ielts-academic-test (and its listening/reading/writing/speaking format pages)

## Findings by area and check

| Area | Check | Items checked | High | Medium | Low |
| --- | --- | ---: | ---: | ---: | ---: |
| exam-formats | exam-format | 35 | 0 | 0 | 0 |
| grammar | grammar | 1371 | 0 | 0 | 21 |
| grammar | grammar-level | 50 | 0 | 0 | 2 |
| grammar | text-level | 50 | 0 | 0 | 6 |
| grammar | translation | 798 | 0 | 0 | 0 |
| ipa-prosody | grammar | 84 | 0 | 0 | 2 |
| ipa-prosody | spelling | – | 0 | 1 | 0 |
| ipa-prosody | translation | 24 | 0 | 0 | 0 |
| ipa-quiz | ipa | 244 | 0 | 0 | 2 |
| lesson-listening | grammar | 843 | 0 | 0 | 14 |
| lesson-listening | ipa | 24 | 0 | 0 | 1 |
| lesson-listening | text-level | 42 | 0 | 0 | 7 |
| lesson-listening | translation | 163 | 0 | 0 | 0 |
| lesson-reading | grammar | 1024 | 0 | 0 | 10 |
| lesson-reading | ipa | 38 | 0 | 0 | 8 |
| lesson-reading | text-level | 46 | 0 | 1 | 12 |
| lesson-reading | translation | 206 | 0 | 0 | 0 |
| lesson-speaking | grammar | 413 | 0 | 0 | 14 |
| lesson-speaking | text-level | 39 | 0 | 0 | 2 |
| lesson-speaking | translation | 9 | 0 | 0 | 0 |
| lesson-writing | grammar | 54 | 0 | 0 | 3 |
| lesson-writing | text-level | 4 | 0 | 0 | 0 |
| lesson-writing | translation | 8 | 0 | 0 | 0 |
| toeic-guide | grammar | 143 | 0 | 0 | 3 |
| toeic-guide | translation | 178 | 0 | 0 | 0 |
| unit-words | grammar | 1568 | 0 | 0 | 15 |
| unit-words | ipa | 1218 | 0 | 0 | 55 |
| unit-words | translation | 2436 | 0 | 0 | 0 |
| unit-words | word-level | 718 | 0 | 0 | 0 |
| word-sets | grammar | 9849 | 0 | 0 | 132 |
| word-sets | ipa | 5015 | 0 | 0 | 283 |
| word-sets | translation | 8823 | 0 | 0 | 0 |
| word-sets | word-level | 4639 | 0 | 0 | 12 |

IPA verdicts (occurrences): match 5661, loose 230, unlisted 158, variant 228, us-only 191, mismatch 71, reviewed 71. "loose" = same sounds except length/happY/CURE-vowel conventions; "variant" = also unstressed ɪ/ə or an optional schwa; both count as a match.
Localized objects with Vietnamese / Spanish text: lesson-reading 206/206 of 206; lesson-listening 163/163 of 163; lesson-speaking 9/9 of 9; lesson-writing 8/8 of 8; grammar 798/798 of 798; ipa-prosody 24/24 of 24; toeic-guide 178/178 of 178; word-sets 3807/0 of 3807; unit-words 1218/1218 of 1218.
Word level vs CEFR-J (CEFR-J level minus label, words): -1: 2, -2: 5, -3: 4, -4: 1, -5: 2, 0: 4922, unlisted: 421.

## Samples (first 12 per area and check, highest severity first)

### grammar · grammar (21)

- [low] `grammar.a1.there-is-are` drills.5.item.explanation.en: `noun` Possible agreement error. Did you mean “nouns”? (explanation text: likely quoted forms; consider quoting them) → nouns — “There are + plural noun + place.”
- [low] `grammar.a2.comparatives` errors.0.right: `me` In formal / written English, it is recommended that you use a subject pronoun. → I | he | she — “She is taller than me.”
- [low] `grammar.a2.present-perfect` forms.3: `never` The adverb ‘'ve’ is usually not used at the end of a sentence if refers to a subject pronoun that comes before it. — “I've never… · She hasn't…”
- [low] `grammar.a2.should` drills.4.item.body.prompt: `apologise` Would you like to use the Oxford spelling “apologize”? The spelling ‘apologise’ is also correct. → apologize — “I think you should apologise to her.”
- [low] `grammar.b1.modals-past` rule.en: `criticise` Would you like to use the Oxford spelling “criticize”? The spelling ‘criticise’ is also correct. → criticize — “Use should have + past participle to criticise or regret something in the past (You should have called me). Use might have or could have + p”
- [low] `grammar.b1.past-perfect` examples.1.en: `realised` Would you like to use the Oxford spelling “realized”? The spelling ‘realised’ is also correct. → realized — “I realised I had left my keys at home.”
- [low] `grammar.b1.present-perfect-continuous` drills.7.item.body.prompt: ` and` Use a comma before ‘and’ if it connects two independent clauses (unless they are closely connected and short). → , and — ““I started painting the wall at two o'clock and I'm still painting.” → “I have been painting the wall since two o'clock.””
- [low] `grammar.b1.present-perfect-continuous` drills.8.item.body.prompt: ` and` Use a comma before ‘and’ if it connects two independent clauses (unless they are closely connected and short). → , and — ““It started raining three hours ago and it hasn't stopped.” → “It has been raining for three hours.””
- [low] `grammar.b1.present-perfect-continuous` rule.en: ` and` Use a comma before ‘and’ if it connects two independent clauses (unless they are closely connected and short). → , and — “Use have/has been + -ing for an action that began in the past and is still happening, or has just stopped and you can see the result. It str”
- [low] `grammar.b1.present-perfect-vs-past-simple` drills.3.item.explanation.en: `.` If this is a question, use a question mark. → ? — “Have you + past participle.”
- [low] `grammar.b1.present-perfect-vs-past-simple` drills.7.item.body.prompt: ` and` Use a comma before ‘and’ if it connects two independent clauses (unless they are closely connected and short). → , and — ““I started learning English in 2019 and I still learn it.” → “I have been learning English since 2019.””
- [low] `grammar.b2.future-perfect` drills.4.item.body.prompt: `June` A comma is probably missing here. → June, — “In June we will have been living (live) here for five years.”

### grammar · grammar-level (2)

- [low] `grammar.a1.articles-plurals` cefr: point A1, Core Inventory A2 — “Articles – with countable and uncountable nouns”
- [low] `grammar.a2.connectors` cefr: point A2, Core Inventory A1 — “Connecting words, and, but, because (so: not listed at A1/A2)”

### grammar · text-level (6)

- [low] `grammar.a1.adverbs-frequency`: 93.7% of listed tokens at or below A1 (96 tokens) → adverbs (B1) | frequency (B1) | sometimes (B1) | rarely (B1) | gym (B1)
- [low] `grammar.a1.imperatives`: 92.8% of listed tokens at or below A1 (69 tokens) → passport (B1) | reception (B1) | complete (A2) | return (A2) | traffic (A2)
- [low] `grammar.a1.past-be`: 93.8% of listed tokens at or below A1 (64 tokens) → simple (A2) | last (A2) | ill (A2)
- [low] `grammar.a1.prepositions-place`: 92.8% of listed tokens at or below A1 (84 tokens) → prepositions (B1) | pharmacy (B1) | next (A2) | opposite (A2) | third (A2)
- [low] `grammar.a1.present-continuous`: 94.9% of listed tokens at or below A1 (62 tokens) → client (B2) | available (B1) | ms (A2)
- [low] `grammar.a1.pronouns-possessives`: 94.7% of listed tokens at or below A1 (78 tokens) → pronouns (B1) | simple (A2) | adjectives (A2) | empty (A2)

### ipa-prosody · grammar (2)

- [low] `noun-verb-pairs` items.2.speak: `Thank you for` You have already used this expression in nearby sentences. Consider replacing it to add variety to your writing. → I appreciate | We appreciate | I am grateful for — “Thank you for the present.”
- [low] `noun-verb-pairs` items.2.text: `Thank you for` You have already used this expression in nearby sentences. Consider replacing it to add variety to your writing. → I appreciate | We appreciate | I am grateful for — “Thank you for the present.”

### ipa-prosody · spelling (1)

- [medium] `three-syllable-words` rule.en: `im` Possible spelling mistake found. → I'm | IM | in — “Many three-syllable words stress the first syllable. Unstressed prefixes such as im- and com- move the stress to the second.”

### ipa-quiz · ipa (2)

- [low] `game` transcription: `/geɪm/` no UK reference; US reference shown → /ɡeɪm/ — “game”
- [low] `nose` transcription: `/nəʊz/` not in WikiPron UK/US (in CMUdict) — “nose”

### lesson-listening · grammar (14)

- [low] `listening:starter-dict-phone` set.items.1.say: `four four` Possible typo: you repeated a word. → four — “My student number is four four nine two.”
- [low] `listening:starter-form-lost-property` set.fields.5.evidence: `seven seven` Possible typo: you repeated a word. → seven — “oh seven seven, eight two nine, one one four”
- [low] `listening:starter-form-lost-property` set.fields.5.evidence: `one one` Possible typo: you repeated a word. → one — “oh seven seven, eight two nine, one one four”
- [low] `listening:starter-form-lost-property` set.lines.9.text: `seven seven` Possible typo: you repeated a word. → seven — “Yes, it's oh seven seven, eight two nine, one one four.”
- [low] `listening:starter-form-lost-property` set.lines.9.text: `one one` Possible typo: you repeated a word. → one — “Yes, it's oh seven seven, eight two nine, one one four.”
- [low, locked: recorded audio] `listening:wind-sun` gaps.1.sentence: `last` A comma is probably missing here. → last, — “At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.”
- [low, locked: recorded audio] `listening:wind-sun` lesson.audio.cues.1.text: `last` A comma is probably missing here. → last, — “At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.”
- [low, locked: recorded audio] `listening:wind-sun` lesson.audio.transcript.1.text: `last` A comma is probably missing here. → last, — “At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.”
- [low, locked: recorded audio] `listening:wind-sun` lesson.audio.transcript.2.text: `gathering up` This phrase is redundant. Consider using “gathering”. → gathering — “The North Wind had the first try; and, gathering up all his force for the attack,”
- [low, locked: recorded audio] `listening:wind-sun` lesson.audio.transcript.6.text: `first` A comma is probably missing here. → first, — “At first he beamed gently upon the traveller, who soon unclasped his cloak and walked on with it hanging loosely about his shoulders:”
- [low, locked: recorded audio] `listening:wind-sun` lesson.questions.1.evidence: `last` A comma is probably missing here. → last, — “At last they agreed to try their powers upon a traveller, to see which could soonest strip him of his cloak.”
- [low, locked: recorded audio] `listening:wind-sun` lesson.script: `last` A comma is probably missing here. → last, — “A dispute arose between the North Wind and the Sun, each claiming that he was stronger than the other. At last they agreed to try their powe”

### lesson-listening · ipa (1)

- [low, locked: recorded audio] `listening:horse-groom` lesson.vocabulary.1.ipa: `/ˈkəʊ.mɪŋ/` not in WikiPron UK/US (in CMUdict) — “combing”

### lesson-listening · text-level (7)

- [low, locked: recorded audio] `listening:fox-grapes`: 92.0% of listed tokens at or below A2 (441 tokens) → dignity (B2) | fox (B2) | bunches (B1) | hanging (B1) | vain (B1) | remarking (B1) | ripe (B1) | sour (B1)
- [low, locked: recorded audio] `listening:horse-groom`: 93.3% of listed tokens at or below A2 (448 tokens) → portion (B2) | profit (B2) | clipping (B1) | charge (B1) | allowance (B1) | race (B1)
- [low] `listening:starter-dict-numbers`: 93.1% of listed tokens at or below A1 (30 tokens) → costs (A2) | hundred (A2)
- [low] `listening:starter-form-course`: 90.9% of listed tokens at or below A1 (92 tokens) → pounds (B1) | prefer (A2) | during (A2) | fee (A2) | hundred (A2)
- [low] `listening:starter-p4-train`: 93.8% of listed tokens at or below A2 (84 tokens) → platform (B1) | departure (B1)
- [low] `listening:starter-photo-6`: 94.0% of listed tokens at or below A2 (50 tokens) → runway (B1) | harbour (B1) | platform (B1)
- [low, locked: recorded audio] `listening:wind-sun`: 94.1% of listed tokens at or below B1 (598 tokens) → cloak (C1) | dispute (B2) | furiously (B2) | beamed (B2) | gently (B2) | persuasion (B2)

### lesson-reading · grammar (10)

- [low] `reading:exam-notice-pizza` set.paragraphs.0: `weekdays` A comma is probably missing here. → weekdays, — “Mario's Pizza is open from noon to midnight on weekends. On weekdays we close at ten. We bring your pizza to your home for free if your orde”
- [low] `reading:exam-notice-pizza` set.questions.1.evidence: `weekdays` A comma is probably missing here. → weekdays, — “On weekdays we close at ten.”
- [low] `reading:exam-part7-new-library` set.questions.1.evidence: `Sundays` A comma is probably missing here. → Sundays, — “on Sundays it closes at four o'clock”
- [low] `reading:exam-tfng-swimming` set.paragraphs.0: ` and` Use a comma before ‘and’ if it connects two independent clauses (unless they are closely connected and short). → , and — “Sara is thirty years old and she is learning to swim. She goes to the pool on Tuesday evenings with her friend Nina. Their teacher, Mr. Evan”
- [low] `reading:garden-experiment` lesson.paragraphs.0: `organised` Would you like to use the Oxford spelling “organized”? The spelling ‘organised’ is also correct. → organized — “A group of residents wanted to turn an empty car park into a community garden. Their first proposal divided the space into individual plots.”
- [low] `reading:garden-experiment` lesson.paragraphs.2: `organisers` Would you like to use the Oxford spelling “organizers”? The spelling ‘organisers’ is also correct. → organizers — “The project took longer than expected because the group had to agree on watering duties. Yet the organisers felt that the extra discussions ”
- [low] `reading:garden-experiment` lesson.questions.0.explanation.en: ` so` Use a comma before ‘so’ if it connects two independent clauses (unless they are closely connected and short). → , so — “They asked people how they would use the space so the design could meet their needs.”
- [low] `reading:garden-experiment` lesson.questions.0.prompt: `organise` Would you like to use the Oxford spelling “organize”? The spelling ‘organise’ is also correct. → organize — “Why did the group organise a meeting before buying materials?”
- [low] `reading:lost-art-of-doing-nothing` lesson.paragraphs.7: `comfortable with making` Consider using “comfortable making”. → comfortable making — “V. The algorithms we create for ourselves. This also changes the way we think about technology. I do not believe people today have lost thei”
- [low] `reading:repair-cafe` lesson.questions.0.explanation.en: `first` A comma is probably missing here. → first, — “At first she planned to buy another lamp.”

### lesson-reading · ipa (8)

- [low] `reading:ielts-confidence-arrogance` authoredWords.arrogance.ipa: `/ˈærəɡəns/` no UK reference; US reference shown → /ɛɹəɡəns/ — “arrogance”
- [low] `reading:ielts-confidence-arrogance` authoredWords.scrutinized.ipa: `/ˈskruːtɪnaɪzd/` not in WikiPron UK/US (in CMUdict) — “scrutinized”
- [low] `reading:ielts-education-inequality` authoredWords.underprivileged.ipa: `/ˌʌndəˈprɪvəlɪdʒd/` not in WikiPron UK/US (in CMUdict) — “underprivileged”
- [low] `reading:phone-free-hour` authoredWords.postponing.ipa: `/pəʊstˈpəʊnɪŋ/` not in WikiPron UK/US (in CMUdict) — “postponing”
- [low] `reading:toeic-bike-rental` authoredWords.rentals.ipa: `/ˈrentəlz/` not in WikiPron UK/US (in CMUdict) — “rentals”
- [low] `reading:toeic-cafe-waste` authoredWords.reusable.ipa: `/ˌriːˈjuːzəbəl/` not in WikiPron UK/US (in CMUdict) — “reusable”
- [low] `reading:toeic-library-notice` authoredWords.renewed.ipa: `/rɪˈnjuːd/` not in WikiPron UK/US (in CMUdict) — “renewed”
- [low] `reading:toeic-office-move` authoredWords.movers.ipa: `/ˈmuːvəz/` not in WikiPron UK/US (in CMUdict) — “movers”

### lesson-reading · text-level (13)

- [medium] `reading:exam-tfng-recycling`: 89.7% of listed tokens at or below A2 (107 tokens) → bins (B1) | bin (B1) | rubbish (B1)
- [low] `reading:exam-notice-pizza`: 92.1% of listed tokens at or below A1 (102 tokens) → noon (A2) | midnight (A2) | weekdays (A2)
- [low] `reading:exam-notice-pool`: 92.3% of listed tokens at or below A1 (75 tokens) → swimmers (B1) | adult (A2) | cost (A2)
- [low] `reading:exam-notice-yoga`: 91.7% of listed tokens at or below A1 (57 tokens) → yoga (B1) | gym (B1) | provides (A2)
- [low] `reading:exam-part6-cafe-welcome`: 92.9% of listed tokens at or below A1 (28 tokens) → fresh (A2) | customers (A2)
- [low] `reading:exam-part7-english-class`: 92.0% of listed tokens at or below A2 (78 tokens) → register (B1) | discount (B1)
- [low] `reading:exam-part7-lost-wallet`: 90.7% of listed tokens at or below A1 (108 tokens) → reward (B1) | lost (A2) | wallet (A2) | lose (A2)
- [low] `reading:exam-part7-park-rules`: 91.9% of listed tokens at or below A1 (114 tokens) → loud (B1) | lead (A2) | lake (A2) | gate (A2)
- [low] `reading:exam-part7-text-messages`: 94.8% of listed tokens at or below A1 (84 tokens) → dentist (A2) | shall (A2)
- [low] `reading:exam-tfng-school-garden`: 94.9% of listed tokens at or below A2 (98 tokens) → herbs (B2) | pupils (B1) | greenhouse (B1)
- [low] `reading:garden-experiment`: 94.8% of listed tokens at or below B1 (254 tokens) → consultation (C1) | community (B2) | plots (B2) | donated (B2) | project (B2) | organisers (B2) | consulting (B2) | justify (B2)
- [low] `reading:library-bag`: 92.9% of listed tokens at or below A1 (184 tokens) → librarian (B1) | librarian's (B1) | surface (B1) | low (A2) | instead (A2) | few (A2) | returns (A2) | lost (A2)

### lesson-speaking · grammar (14)

- [low] `speaking:speak-ielts1-b1-work-study` task.modelAnswers.1: `university` A comma is probably missing here. → university, — “What I enjoy most is the variety. At university I learn new ideas, and at the shop I meet different people every day.”
- [low] `speaking:speak-ielts2-a2-friend` task.modelAnswers.0: `holidays` A comma is probably missing here. → holidays, — “I'd like to talk about my friend Linh. We met six years ago at primary school, when she sat next to me in class. Now we study at different s”
- [low] `speaking:speak-ielts2-b1-skill` task.modelAnswers.0: `Nowadays` Consider adding a comma after this introductory expression. → Nowadays, — “I'd like to talk about learning to swim, which I did when I was eighteen. Most of my friends could swim as children, so I felt embarrassed. ”
- [low] `speaking:speak-ielts2-b2-film` task.modelAnswers.0: `criticise` Would you like to use the Oxford spelling “criticize”? The spelling ‘criticise’ is also correct. → criticize — “The film I'd like to talk about is a documentary about a man who spent a year alone on a remote island. I watched it at a small cinema last ”
- [low] `speaking:speak-ielts2-b2-film` task.phrases.2: `criticise` Would you like to use the Oxford spelling “criticize”? The spelling ‘criticise’ is also correct. → criticize — “If I had to criticise something …”
- [low] `speaking:speak-ielts2-b2-help` task.modelAnswers.0: `then` A comma is probably missing here. → then, — “I'd like to tell you about the time I helped a neighbour, Mrs. Tran, who is in her eighties. Last winter she slipped on the ice outside her ”
- [low] `speaking:speak-info-b1-conference` task.questions.2: ` and` Use a comma before ‘and’ if it connects two independent clauses (unless they are closely connected and short). → , and — “I'm a student and I'm only interested in budgeting. When should I arrive, and how much will I pay?”
- [low] `speaking:speak-opinion-a2-films` task.phrases.3: `Also` A comma may be missing after the conjunctive/linking adverb ‘Also’. → Also, — “Also / However …”
- [low] `speaking:speak-opinion-b1-remote` task.modelAnswers.0: `organise` Would you like to use the Oxford spelling “organize”? The spelling ‘organise’ is also correct. → organize — “I partly agree. Working from home saves a lot of time because you don't travel, and you can organise your day more freely. For example, my c”
- [low] `speaking:speak-read-a2-bus` task.phrases.1: `key words` Did you mean “keywords”? → keywords — “Stress the key words: stop number four, half past three, ten minutes, free”
- [low] `speaking:speak-read-a2-gym` task.phrases.1: `key words` Did you mean “keywords”? → keywords — “Stress the key words: open, free class, towel, lockers”
- [low] `speaking:speak-read-b1-office` task.phrases.1: `key words` Did you mean “keywords”? → keywords — “Stress the key words: quarterly meeting, Thursday, reports, limited”

### lesson-speaking · text-level (2)

- [low] `speaking:daily-routine`: 90.2% of listed tokens at or below A1 (61 tokens) → typical (B1) | weekday (A2) | weekdays (A2) | prepare (A2) | during (A2) | while (A2)
- [low] `speaking:speak-read-a2-bus`: 94.4% of listed tokens at or below A2 (144 tokens) → patience (B1) | pause (B1) | briefly (B1) | comma (B1) | stress (B1) | steady (B1) | pace (B1)

### lesson-writing · grammar (3)

- [low] `writing:first-sentences` lesson.tasks.2.accepted.1: `Viet Nam` This word is normally spelled as one. → Vietnam — “I am from Viet Nam.”
- [low] `writing:first-sentences` lesson.tasks.2.accepted.3: `Viet Nam` This word is normally spelled as one. → Vietnam — “I come from Viet Nam.”
- [low] `writing:my-day` lesson.tasks.0.accepted.1: `seven` A comma is probably missing here. → seven, — “At seven I get up.”

### toeic-guide · grammar (3)

- [low] `grammarByWeek` 4.rule.en: `an` Use “a” instead of ‘an’ if the following word doesn’t start with a vowel sound, e.g. ‘a sentence’, ‘a university’. → a — “Use "a/an" for a singular countable noun mentioned first ("an" before a vowel sound) and "the" when the listener knows which one.”
- [low] `grammarByWeek` 4.rule.en: `an` Use “a” instead of ‘an’ if the following word doesn’t start with a vowel sound, e.g. ‘a sentence’, ‘a university’. → a — “Use "a/an" for a singular countable noun mentioned first ("an" before a vowel sound) and "the" when the listener knows which one.”
- [low] `strategyTips` part3.tips.0.en: `key words` Did you mean “keywords”? → keywords — “Read the three questions ahead while the directions play; underline key words.”

### unit-words · grammar (15)

- [low] `ielts/33/equal` en: `same in shape` This wording could be more concise. → same — “same in shape, size, or number”
- [low] `ielts/35/tourism` en: `vacations` ‘vacations’ is a common American expression. Consider using expressions more common to British English. → holidays — “traveling to new places (e.g., abroad, for vacations)”
- [low] `ielts/38/expand` en: `larger in size` This wording could be more concise. → larger — “to become bigger or larger in size and amount”
- [low] `ielts/38/integrate` en: `combine together` ‘combine together’ is redundant. Use “combine” → combine — “to combine together; make into one thing”
- [low] `toeic/32/warehouse` en: `a large number of` To reduce wordiness, try specifying a number or using “many” or “numerous” instead. → many | numerous — “a building where a large number of things are stored while they are waiting to be sold”
- [low] `toeic/34/airfare` en: `airplane` ‘airplane’ is a common American expression. Consider using expressions more common to British English. → aeroplane — “the amount of money charged for traveling by airplane”
- [low] `toeic/34/cargo` en: `airplane` ‘airplane’ is a common American expression. Consider using expressions more common to British English. → aeroplane — “the things carried in the hold of an airplane or on a truck”
- [low] `toeic/35/rental` en: `an apartment` The word ‘apartment’ is common for American English. Did you mean “a flat”? → a flat — “the act of paying for the use of something (as an apartment or house or car)”
- [low] `toeic/38/elevator` collocation: `elevator` ‘elevator’ is a common American expression. Consider using expressions more common to British English. → lift — “take the elevator”
- [low] `units/10/many` en: `a large number of` To reduce wordiness, try specifying a number or using “many” or “numerous” instead. → many | numerous — “used to refer to a large number of things”
- [low] `units/18/huge` en: `very very` Consider adding a comma between these intensifiers. → very, very | very — “very very large”
- [low] `units/18/small` en: `little in size` This wording could be more concise. → little — “little in size; not big”

### unit-words · ipa (55)

- [low] `ielts/30/climate` ipa: `ˈklaɪmɪt` no UK reference; US reference shown → /klaɪmət/ | /klaɪmɪt/ — “climate”
- [low] `ielts/31/substance` ipa: `ˈsʌbstəns` no UK reference; US reference shown → /sʌbstəns/ — “substance”
- [low] `ielts/32/depression` ipa: `dɪˈpreʃən` no UK reference; US reference shown → /dɪpɹɛʃən/ — “depression”
- [low] `ielts/33/legislation` ipa: `ˌledʒɪˈsleɪʃən` no UK reference; US reference shown → /lɛd͡ʒəsleɪʃən/ | /lɛd͡ʒɪsleɪʃən/ — “legislation”
- [low] `ielts/34/retail` ipa: `ˈriːˌteɪl` no UK reference; US reference shown → /ɹiteɪl/ — “retail”
- [low] `ielts/35/remote` ipa: `rɪˈməʊt` not in WikiPron UK/US (in CMUdict) — “remote”
- [low] `ielts/37/panic` ipa: `ˈpænɪk` no UK reference; US reference shown → /peə̯nɪk/ | /pænɪk/ | /pɛə̯nɪk/ — “panic”
- [low] `toeic/29/password` ipa: `ˈpɑːˌswɜːd` no UK reference; US reference shown → /pæswɜɹd/ — “password”
- [low] `toeic/30/accountant` ipa: `əˈkaʊntənt` no UK reference; US reference shown → /əkaʊntənt/ — “accountant”
- [low] `toeic/30/applicant` ipa: `ˈæplɪkənt` no UK reference; US reference shown → /æpləkɪnt/ — “applicant”
- [low] `toeic/30/attendee` ipa: `əˌtenˈdiː` not in WikiPron UK/US (in CMUdict) — “attendee”
- [low] `toeic/30/coordinator` ipa: `kəʊˈɔːdɪˌneɪtə` not in WikiPron UK/US (in CMUdict) — “coordinator”

### word-sets · grammar (132)

- [low] `a1/a1-body-health-1/sleep` definition: `night time` This word is normally spelled as one. → nighttime — “to rest your body in bed, as at night time”
- [low] `a1/a1-body-health-2/tall` definition: `greater in height` This wording could be more concise. → greater — “greater in height than average”
- [low] `a1/a1-body-health-2/thin` definition: `wide in size` This wording could be more concise. → wide — “not thick; not wide in size”
- [low] `a1/a1-body-health-3/snake` definition: `with with` Possible typo: you repeated a word. → with — “an animal with with a long thin body and no arms or legs”
- [low] `a1/a1-communication-1/speak` example.en: `mom` ‘mom’ is a common American expression. Consider using expressions more common to British English. → mum — “My mom doesn't speak English very well.”
- [low] `a1/a1-describing-1/small` definition: `little in size` This wording could be more concise. → little — “little in size; not big”
- [low] `a1/a1-describing-1/well` example.en: `mom` ‘mom’ is a common American expression. Consider using expressions more common to British English. → mum — “My mom doesn't speak English very well.”
- [low] `a1/a1-describing-4/bell` example.en: `take` In British English, the usual verb to go with ‘bath’ is “have”. → have — “She was just about to take a bath when the bell rang.”
- [low] `a1/a1-home-food-4/bath` example.en: `take` In British English, the usual verb to go with ‘bath’ is “have”. → have — “She was just about to take a bath when the bell rang.”
- [low] `a1/a1-linking-1/also` definition: `addition` A comma may be missing after the conjunctive/linking adverb ‘addition’. → addition, — “in addition; too; in a similar way”
- [low] `a1/a1-linking-1/also` definition: `in a similar way` Consider replacing this phrase with the adverb “similarly” to avoid wordiness. → similarly — “in addition; too; in a similar way”
- [low] `a1/a1-linking-1/when` definition: `word` It seems that a comma is missing after this introductory phrase. → word, — “word you use to ask about the time or day”

### word-sets · ipa (283)

- [low] `a1/a1-body-health-2/angry` ipa: `ˈæŋgri` no UK reference; US reference shown → /eɪ̯ŋɡɹi/ | /ɛ̃ŋɡɹi/ — “angry”
- [low] `a1/a1-body-health-3/nose` ipa: `nəʊz` not in WikiPron UK/US (in CMUdict) — “nose”
- [low] `a1/a1-describing-4/blank` ipa: `blæŋk` no UK reference; US reference shown → /bleɪ̯ŋk/ | /blɛ̃ŋk/ — “blank”
- [low] `a1/a1-feelings-thinking-1/believe` ipa: `bɪˈliːv` no UK reference; US reference shown → /bəliːv/ | /bɪliːv/ — “believe”
- [low] `a1/a1-feelings-thinking-2/imagine` ipa: `ɪˈmædʒɪn` not in WikiPron UK/US (in CMUdict) — “imagine”
- [low] `a1/a1-home-food-1/animal` ipa: `ˈænɪməl` no UK reference; US reference shown → /ænəməl/ — “animal”
- [low] `a1/a1-home-food-1/card` ipa: `kɑːd` no UK reference; US reference shown → /kaɹd/ | /kaːd/ | /kɐːd/ — “card”
- [low] `a1/a1-home-food-5/cow` ipa: `kaʊ` no UK reference; US reference shown → /kaʊ/ — “cow”
- [low] `a1/a1-linking-1/but` ipa: `bʌt` no UK reference; US reference shown → /bɐ̞t/ | /bɜt/ | /bʊt/ — “but”
- [low] `a1/a1-linking-1/than` ipa: `ðæn` no UK reference; US reference shown → /ðæn/ | /ðən/ | /ðɛn/ — “than”
- [low] `a1/a1-linking-1/when` ipa: `wen` not in WikiPron UK/US (in CMUdict) — “when”
- [low] `a1/a1-people-3/neighbor` ipa: `ˈneɪbə` no UK reference; US reference shown → /neɪbɚ/ — “neighbor”

### word-sets · word-level (12)

- [low] `c1/c1-body-health-1/marker` cefr: labelled C1, CEFR-J A2 — “marker”
- [low] `c1/c1-describing-1/namely` cefr: labelled C1, CEFR-J A1 — “namely”
- [low] `c1/c1-describing-2/locally` cefr: labelled C1, CEFR-J A2 — “locally”
- [low] `c1/c1-describing-2/purely` cefr: labelled C1, CEFR-J B1 — “purely”
- [low] `c1/c1-school-learning-3/partially` cefr: labelled C1, CEFR-J B1 — “partially”
- [low] `c2/c2-body-health-2/bodily` cefr: labelled C2, CEFR-J A1 — “bodily”
- [low] `c2/c2-describing-1/fundamentally` cefr: labelled C2, CEFR-J B2 — “fundamentally”
- [low] `c2/c2-describing-1/individually` cefr: labelled C2, CEFR-J B1 — “individually”
- [low] `c2/c2-describing-1/interestingly` cefr: labelled C2, CEFR-J A1 — “interestingly”
- [low] `c2/c2-school-learning-1/primer` cefr: labelled C2, CEFR-J B2 — “primer”
- [low] `c2/c2-society-1/historically` cefr: labelled C2, CEFR-J B1 — “historically”
- [low] `c2/c2-society-2/economically` cefr: labelled C2, CEFR-J B2 — “economically”
