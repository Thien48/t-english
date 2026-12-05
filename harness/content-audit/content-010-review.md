# CONTENT-010 review (V4)

Generated 2026-12-05 from the rebuilt data. Plan: `docs/migrations/0022-content-010-cefr-relevel.md`.

## Level sizes

| Level | Before | After |
| --- | ---: | ---: |
| A1 | 500 | 827 |
| A2 | 700 | 793 |
| B1 | 800 | 1,054 |
| B2 | 809 | 591 |
| C1 | 480 | 286 |
| C2 | 477 | 215 |
| TOEIC | 1,250 | 1,250 (reordered by CEFR inside each topic) |

433 general words are not in CEFR-J/Octanove and keep their frequency band; the app marks them with *.

## Sample of words that changed level (up to 12 per move, alphabetical)

| Move | Words | Sample |
| --- | ---: | --- |
| A1 → A2 | 121 | account, across, actually, against, allow, although, among, appear, area, base, bit, cause |
| A1 → B1 | 21 | able, approach, available, charge, decision, development, economic, general, individual, involve, main, per |
| A1 → B2 | 2 | community, particular |
| A2 → A1 | 223 | address, afternoon, alone, animal, anyone, arm, arrive, art, article, baby, band, bank |
| A2 → B1 | 190 | absolutely, access, administration, advance, advertise, affect, agreement, aim, alternative, amount, analysis, announce |
| A2 → B2 | 28 | campaign, candidate, conference, contract, data, decade, employee, energy, environment, executive, factor, federal |
| B1 → A1 | 153 | actor, afraid, angry, anybody, bag, ball, beach, bedroom, bike, bird, birth, blow |
| B1 → A2 | 197 | abroad, accident, advertisement, advise, affair, alive, ancient, anywhere, apparently, appearance, appointment, appreciate |
| B1 → B2 | 116 | abuse, accommodation, actual, aircraft, amaze, assess, assessment, assumption, ban, bind, cast, chip |
| B1 → C1 | 3 | criteria, mechanism, premise |
| B2 → A1 | 74 | album, aunt, autumn, bath, bell, beside, bowl, bread, brush, button, cake, cap |
| B2 → A2 | 166 | acceptable, adjust, admire, adventure, alarm, alright, anxious, anymore, apartment, apologize, architecture, athlete |
| B2 → B1 | 322 | absolute, abstract, accomplish, accurate, achievement, adapt, adviser, agenda, aggressive, agricultural, airline, alcohol |
| B2 → C1 | 12 | allege, cite, clinical, comprise, constraint, coverage, diversity, hence, isolate, structural, voluntary, whilst |
| B2 → C2 | 2 | counsel, hypothesis |
| C1 → A1 | 4 | classroom, dictionary, leaf, monkey |
| C1 → A2 | 20 | artificial, atom, clone, comparative, composer, correctly, disadvantage, harvest, impact, insect, logical, occupation |
| C1 → B1 | 92 | absorb, accuracy, agriculture, arrow, aspect, assignment, authority, bilingual, biology, bound, calculation, cattle |
| C1 → B2 | 106 | accumulate, acid, acute, adverse, amongst, analogy, approximate, articulate, assembly, assert, availability, axis |
| C1 → C2 | 20 | cognitive, corpus, correlate, correlation, denote, embed, equilibrium, induce, integration, mediate, methodology, parameter |
| C2 → A1 | 17 | airplane, apple, bat, blank, bucket, cinema, clever, elementary, fever, ghost, homework, interviewer |
| C2 → A2 | 30 | ancestor, audio, bargain, bonus, campus, cheer, chess, clue, container, continent, diary, gram |
| C2 → B1 | 98 | accent, accurately, admission, afterward, anti, applause, architect, artistic, athletic, atomic, bang, barrel |
| C2 → B2 | 106 | actively, alliance, altitude, aluminum, audit, backward, bizarre, bracket, breakdown, broadly, cheat, chemotherapy |
| C2 → C1 | 33 | acidic, anthropology, antiquity, bulk, carrier, circulate, comply, conserve, consultation, credibility, crude, degrade |

## Units 1–28: replaced CEFR-J B2 words

| Unit | Removed | Added (Spanish · example) |
| --- | --- | --- |
| 7 In town | community | bridge (puente · There is an old bridge over the river.) |
| 15 Shopping and money | purchase | cash (dinero en efectivo · Do you want to pay in cash or by card?) |
| 19 The body and health | energy | fever (fiebre · My son has a high fever today.) |
| 20 Phones, messages and technology | user | printer (impresora · The printer in our office is not working.) |
| 21 Work and rules | employee | boss (jefe · My boss gave me a day off.) |
| 21 Work and rules | conference | schedule (horario · Can you send me the meeting schedule?) |
| 26 Environment and causes | environment | pollution (contaminación · Air pollution is a big problem in many cities.) |
| 28 Business and the office | contract | deal (acuerdo · We made a deal with a new supplier.) |
| 28 Business and the office | profit | bonus (bonificación · Every worker got a bonus at the end of the year.) |
| 28 Business and the office | project | appointment (cita · I have an appointment with a client at ten.) |
| 28 Business and the office | candidate | assistant (asistente · My assistant will call you tomorrow.) |

82 CEFR-J B1 words stay in units 1–28 as stretch words and show their B1 badge.

## New examples

- A1 *slow*: The bus is very slow in the morning traffic. / Xe buýt chạy rất chậm khi kẹt xe buổi sáng.
- B1 *consonant*: In the word sun, the letter s is a consonant. / Trong từ sun, chữ s là một phụ âm.

## Copy

- Level line (word sets): "Levels from the CEFR-J Wordlist (A1–B2) and the Octanove C1/C2 profile. Words those lists do not include keep a frequency-based estimate (NGSL/NAWL), marked *." (VI/ES/JA equivalents in `FE/src/i18n/word-sets.ts`). TOEIC: "TOEIC Service List 1.2, grouped by topic; within a topic, words go from easy to hard by CEFR-J level."
- Word badge: "CEFR-J level B1" (or "Level C1, frequency-based estimate") for screen readers and as a tooltip; visible text is the level.
- TOEIC path: stage 1A "Sounds and about 830 A1 words", stage 1B "About 1,600 A1–A2 words, short conversations"; guide goals updated the same way.

## Not yet done (needs your go-ahead)

- Applying V24 to the local dev database (backup → `docker compose --profile migrate run --rm flyway migrate` → start the new build).
- Shared/production rollout: V24 and the new build together (drain → backup → migrate → start).
