# CONTENT-013 changes for review (V2)

2026-12-05. Static content only (`FE/src/features/toeic-path`, `FE/src/features/course/exam-formats.ts`); no database.

## Changes you can check directly

1. **TOEIC Speaking preparation time.** Questions 5–10 now have 3 seconds to prepare (before: not set). Source: ETS TOEIC Speaking & Writing examinee handbook: "You will have 3 seconds to prepare" (Q5–7) and "45 seconds to read the information… three seconds to prepare" (Q8–10). The course validator now checks this timing for every TOEIC Speaking item; no existing item changed.
2. **Lesson titles in the path.** The 21 listening, reading and speaking lessons had their English title copied into the Vietnamese field ("The Fox and the Grapes" both times). They are English lessons, and the path already marks the title as English, so each one is now a single English title. Learners see the same title as before, in every language, matching the lesson page. The 4 writing lessons keep their localized titles.
3. **One Vietnamese title.** Week 11 grammar: "Be going to" → "Dự định với be going to". All other Vietnamese and English text is unchanged.
4. **Spanish.** The guide had only Vietnamese and English, so Spanish learners read English. All 197 distinct texts now have Spanish, and the Spanish interface shows it. The Japanese interface still shows English, as before.

## Spanish (flagged for a Spanish-speaking reviewer)

You chose to flag VI/ES translations for human review. The Spanish below was written for this app and checked with LanguageTool (es). Every hit was an English example word quoted on purpose (for example *they*, *because*, *TOEIC*). LanguageTool also flagged "Primer condicional", which is correct Spanish. I changed one line after its "haz/has" hint: "haz dictado" → "haz un dictado". Terms match the existing Spanish interface: *Parte*, *serie*, *práctica fácil/difícil*. Approving V2 means approving the four changes above. The Spanish stays marked as pending a native reviewer (the page already shows "Pendiente de revisión").

### Grammar by week (title, then rule) (104)

| English | Spanish |
| --- | --- |
| The verb be (am/is/are) | El verbo be (am/is/are) |
| I am; he/she/it is; you/we/they are. Add not for negatives; move be first for questions. | I am; he/she/it is; you/we/they are. Añade not para negar; pon be delante para preguntar. |
| Present simple | Presente simple |
| Habits and facts. Add -s/-es for he/she/it; use do/does for negatives and questions. | Hábitos y hechos. Añade -s/-es con he/she/it; usa do/does en negativas y preguntas. |
| There is / There are | There is / There are |
| Say something exists: there is + singular/uncountable, there are + plural. | Para decir que algo existe: there is + singular/incontable, there are + plural. |
| Can / can’t | Can / can’t |
| Can + base verb for ability or permission; no -s and no to. | Can + verbo base para capacidad o permiso; sin -s y sin to. |
| Articles a/an/the and plurals | Artículos a/an/the y plurales |
| Use "a/an" for a singular countable noun mentioned first ("an" before a vowel sound) and "the" when the listener knows which one. | Usa "a/an" con un sustantivo contable singular que se menciona por primera vez ("an" ante sonido vocálico) y "the" cuando el oyente sabe cuál es. |
| Time prepositions in/on/at | Preposiciones de tiempo in/on/at |
| At + clock time; on + day/date; in + month/year/part of the day. | At + hora; on + día/fecha; in + mes/año/parte del día. |
| Place prepositions | Preposiciones de lugar |
| In (inside), on (surface), at (a point), next to, between, opposite, behind. | In (dentro), on (sobre una superficie), at (en un punto), next to, between, opposite, behind. |
| Present continuous | Presente continuo |
| Be + -ing for actions in progress or arranged near-future plans. | Be + -ing para acciones en curso o planes cercanos ya acordados. |
| Past simple (regular verbs) | Pasado simple (verbos regulares) |
| Add -ed for finished actions at a past time (yesterday, last week). | Añade -ed para acciones terminadas en un momento pasado (yesterday, last week). |
| Past simple (irregular, negatives, questions) | Pasado simple (irregulares, negativas, preguntas) |
| Learn irregular forms (go–went, buy–bought). Use did + base verb for negatives and questions. | Aprende las formas irregulares (go–went, buy–bought). Usa did + verbo base en negativas y preguntas. |
| Be going to | Planes con be going to |
| Plans already decided, or predictions from present evidence. | Planes ya decididos o predicciones basadas en lo que se ve ahora. |
| Will | Will |
| Instant decisions, promises, offers, general predictions. Will + base verb. | Decisiones en el momento, promesas, ofrecimientos y predicciones generales. Will + verbo base. |
| Comparatives | Comparativos |
| Short adjective + -er than; long adjectives use more … than; good → better, bad → worse. | Adjetivo corto + -er than; los adjetivos largos usan more … than; good → better, bad → worse. |
| Superlatives | Superlativos |
| The + short adjective + -est; the most + long adjective. | The + adjetivo corto + -est; the most + adjetivo largo. |
| Countable and uncountable nouns | Sustantivos contables e incontables |
| Uncountable nouns (information, equipment, advice) have no plural and take no a/an. | Los incontables (information, equipment, advice) no tienen plural ni llevan a/an. |
| Some / any / much / many | Some / any / much / many |
| Some in positives, any in negatives/questions; many + plural, much + uncountable. | Some en afirmativas, any en negativas/preguntas; many + plural, much + incontable. |
| Adverbs of frequency | Adverbios de frecuencia |
| Always, usually, often, sometimes, rarely, never go before main verbs and after be. | Always, usually, often, sometimes, rarely y never van antes del verbo principal y después de be. |
| Must / have to | Must / have to |
| Obligation. Don’t have to = not necessary; mustn’t = not allowed. | Obligación. Don’t have to = no es necesario; mustn’t = no está permitido. |
| Should | Should |
| Should + base verb for advice or the right thing to do. | Should + verbo base para dar consejos o decir lo que conviene hacer. |
| Linking with and / but / because / so | Conectores and / but / because / so |
| And adds, but contrasts, because gives a reason, so gives a result. | And añade, but contrasta, because da una razón y so da un resultado. |
| Present perfect | Presente perfecto |
| Have/has + past participle for experience or recent results (already, yet, just, since, for). | Have/has + participio pasado para experiencias o resultados recientes (already, yet, just, since, for). |
| Present perfect vs past simple | Presente perfecto frente a pasado simple |
| A finished past time (yesterday, in 2020) → past simple; no time given → present perfect. | Un momento pasado terminado (yesterday, in 2020) → pasado simple; sin momento indicado → presente perfecto. |
| First conditional | Primer condicional |
| If + present simple, will + base verb for real possibilities. | If + presente simple, will + verbo base para posibilidades reales. |
| Basic passive | Pasiva básica |
| Be + past participle when the doer is not important; present: is made, past: was made. | Be + participio pasado cuando no importa quién hace la acción; presente: is made, pasado: was made. |
| Relative clauses who/which/that | Oraciones de relativo who/which/that |
| Who for people, which for things, that for both in defining clauses. | Who para personas, which para cosas y that para ambos en las oraciones especificativas. |
| Word forms: noun suffixes | Formación de palabras: sufijos de sustantivo |
| After articles, adjectives or prepositions you need a noun: -tion, -ment, -ness, -ity, -er/-or. | Después de artículos, adjetivos o preposiciones va un sustantivo: -tion, -ment, -ness, -ity, -er/-or. |
| Word forms: adjectives and adverbs | Formación de palabras: adjetivos y adverbios |
| Adjectives (-ive, -ful, -able, -al) describe nouns; adverbs (-ly) describe verbs and adjectives. | Los adjetivos (-ive, -ful, -able, -al) describen sustantivos; los adverbios (-ly) describen verbos y adjetivos. |
| Stage 1 review | Repaso de la etapa 1 |
| Review the grammar of weeks 1–27, starting with the points in your error log. | Repasa la gramática de las semanas 1–27, empezando por los puntos de tu registro de errores. |
| Verb tenses in Part 5 | Tiempos verbales en la Parte 5 |
| Find the time signal (since, by next month, last year) before choosing a tense. | Busca la señal de tiempo (since, by next month, last year) antes de elegir el tiempo verbal. |
| Subject–verb agreement | Concordancia sujeto–verbo |
| The verb agrees with the head noun, not the phrase in between (The list of items is…). | El verbo concuerda con el sustantivo principal, no con la frase intermedia (The list of items is…). |
| Pronouns (him / his / himself) | Pronombres (him / his / himself) |
| Object after verbs/prepositions (him), possessive before nouns (his), reflexive when the subject acts on itself (himself). | Objeto después de verbos/preposiciones (him), posesivo antes de sustantivos (his) y reflexivo cuando el sujeto actúa sobre sí mismo (himself). |
| Preposition or conjunction | Preposición o conjunción |
| Because/although + clause; because of/despite + noun or -ing. | Because/although + oración; because of/despite + sustantivo o -ing. |
| -ing or to-infinitive | -ing o infinitivo con to |
| Enjoy/avoid/consider + -ing; plan/decide/agree + to; after prepositions use -ing. | Enjoy/avoid/consider + -ing; plan/decide/agree + to; después de preposición va -ing. |
| Second conditional | Segundo condicional |
| If + past simple, would + base verb for unreal present situations. | If + pasado simple, would + verbo base para situaciones irreales en el presente. |
| Passive in other tenses | La pasiva en otros tiempos |
| Has been + past participle, will be, is being, can be + past participle. | Has been + participio pasado; will be, is being, can be + participio pasado. |
| Relative clauses whose/where and reduced forms | Oraciones de relativo whose/where y formas reducidas |
| Whose + noun for possession; where for places; reduce with -ing (active) or past participle (passive). | Whose + sustantivo para la posesión; where para lugares; se reducen con -ing (activa) o con participio pasado (pasiva). |
| As … as and special comparisons | As … as y comparaciones especiales |
| As + adjective + as; the + comparative …, the + comparative … | As + adjetivo + as; the + comparativo …, the + comparativo … |
| Paired conjunctions | Conjunciones correlativas |
| Both … and, either … or, neither … nor, not only … but also — keep both parts parallel. | Both … and, either … or, neither … nor, not only … but also: las dos partes llevan la misma forma. |
| Linking words for Part 6 | Conectores para la Parte 6 |
| However (contrast), therefore (result), in addition (adding), for example (example) — read the sentences around the gap. | However (contraste), therefore (resultado), in addition (añadir), for example (ejemplo): lee las frases de alrededor del hueco. |
| Word forms review | Repaso de formación de palabras |
| Decide which word form the gap needs before reading the meanings of the options. | Decide qué tipo de palabra necesita el hueco antes de leer el significado de las opciones. |
| Diagnostic: verb tenses | Diagnóstico: tiempos verbales |
| After the diagnostic, review the tenses you missed most. | Después del diagnóstico, repasa los tiempos verbales en los que más fallaste. |
| Review: word forms | Repaso: formación de palabras |
| Drill 20 word-form items a day, under 20 seconds each. | Practica 20 preguntas de formación de palabras al día, en menos de 20 segundos cada una. |
| Review: prepositions and conjunctions | Repaso: preposiciones y conjunciones |
| Log confusing pairs: despite/although, during/while, due to/because. | Anota los pares que confundes: despite/although, during/while, due to/because. |
| Review: pronouns and agreement | Repaso: pronombres y concordancia |
| Check the real subject before choosing the verb or pronoun. | Comprueba el sujeto real antes de elegir el verbo o el pronombre. |
| Review: relative clauses and passive | Repaso: oraciones de relativo y pasiva |
| A thing receiving the action → passive; a person before the gap → who. | Una cosa que recibe la acción → pasiva; una persona antes del hueco → who. |
| Review: conditionals and comparisons | Repaso: condicionales y comparaciones |
| Spot if/unless/provided that and comparison signals (than, the most). | Reconoce if/unless/provided that y las señales de comparación (than, the most). |
| Review: Part 6 linking words | Repaso: conectores de la Parte 6 |
| Practise sentence insertion: the right sentence links what comes before and after. | Practica la inserción de frases: la frase correcta enlaza con lo que va antes y después. |
| Review from your error log | Repaso desde tu registro de errores |
| Pick the three most repeated grammar errors and redo the items you missed. | Elige los tres errores gramaticales más repetidos y vuelve a hacer las preguntas que fallaste. |
| Error log: Part 5 grammar | Registro de errores: gramática de la Parte 5 |
| Redo every Part 5 item you missed in the mock test and write why the answer is right. | Vuelve a hacer cada pregunta de la Parte 5 que fallaste en el simulacro y escribe por qué la respuesta es correcta. |
| Error log: linking and insertion | Registro de errores: conectores e inserción |
| Reread the Part 6 texts you missed and underline the words that link the sentences. | Relee los textos de la Parte 6 que fallaste y subraya las palabras que enlazan las frases. |
| Error log: vocabulary traps | Registro de errores: trampas de vocabulario |
| Review confusing pairs (affect/effect, rise/raise) and workplace collocations. | Repasa los pares confusos (affect/effect, rise/raise) y las colocaciones del trabajo. |
| Final review before the test | Repaso final antes del examen |
| Light review, enough sleep, and one timed section at real test pace. | Repaso ligero, dormir bien y una sección cronometrada al ritmo real del examen. |

### TOEIC Part names (7)

| English | Spanish |
| --- | --- |
| Photographs | Fotografías |
| Question–response | Pregunta–respuesta |
| Conversations | Conversaciones |
| Talks | Monólogos breves |
| Incomplete sentences | Frases incompletas |
| Text completion | Completar textos |
| Reading comprehension (single and multiple passages) | Comprensión lectora (textos simples y múltiples) |

### Strategy guides (40)

| English | Spanish |
| --- | --- |
| TOEIC Listening & Reading format | Formato del TOEIC Listening & Reading |
| 200 multiple-choice items in about two hours: Listening 100 items in 45 minutes, Reading 100 items in 75 minutes. | 200 preguntas de opción múltiple en unas dos horas: Listening, 100 preguntas en 45 minutos; Reading, 100 preguntas en 75 minutos. |
| Each section scores 5–495, total 10–990. Wrong answers are not penalised, so never leave a blank. | Cada sección puntúa de 5 a 495, y el total de 10 a 990. Las respuestas incorrectas no restan, así que no dejes ninguna en blanco. |
| 650 usually means about 350 Listening and 300 Reading; this is an estimate, not a promise. | 650 suele equivaler a unos 350 en Listening y 300 en Reading; es una estimación, no una promesa. |
| Part 1 · Photographs | Parte 1 · Fotografías |
| Scan the photo first: who, doing what, where things are. | Mira primero la foto: quién aparece, qué hace y dónde están las cosas. |
| Drop options with the right word but the wrong action, or things not in the photo. | Descarta las opciones con la palabra correcta pero la acción equivocada, o con cosas que no están en la foto. |
| Watch passive progressive: “is being cleaned” needs someone doing it now. | Cuidado con la pasiva continua: “is being cleaned” exige que alguien lo esté haciendo ahora. |
| Part 2 · Question–response | Parte 2 · Pregunta–respuesta |
| Catch the question word at the start (Who, When, Where, Why…) — it decides the answer. | Fíjate en la palabra interrogativa del principio (Who, When, Where, Why…): decide la respuesta. |
| Distrust options that repeat sounds or words from the question; they are often traps. | Desconfía de las opciones que repiten sonidos o palabras de la pregunta; suelen ser trampas. |
| Indirect answers (“I’ll check with Ana”) are often right at B1 level. | Las respuestas indirectas (“I’ll check with Ana”) suelen ser correctas en el nivel B1. |
| Part 3 · Conversations | Parte 3 · Conversaciones |
| Read the three questions ahead while the directions play; underline key words. | Lee las tres preguntas mientras suenan las instrucciones y subraya las palabras clave. |
| Questions usually follow the conversation: beginning, middle, end. | Las preguntas suelen seguir el orden de la conversación: principio, mitad y final. |
| Correct options usually paraphrase rather than repeat the words. | Las opciones correctas suelen parafrasear en lugar de repetir las palabras. |
| Part 4 · Talks | Parte 4 · Monólogos breves |
| Identify the talk type (announcement, voicemail, advert) from the first sentence. | Identifica el tipo de monólogo (anuncio, mensaje de voz, publicidad) desde la primera frase. |
| “What will the listener do next?” is usually answered at the end. | La respuesta a “What will the listener do next?” suele estar al final. |
| Speaker-intent questions need the context, not only the literal meaning. | Las preguntas sobre la intención del hablante necesitan el contexto, no solo el significado literal. |
| Part 5 · Incomplete sentences | Parte 5 · Frases incompletas |
| Look at the options first: same root, different endings → a word-form item; no need to translate. | Mira primero las opciones: misma raíz y distintas terminaciones → pregunta de formación de palabras; no hace falta traducir. |
| Aim for under 20 seconds an item to save time for Part 7. | Intenta tardar menos de 20 segundos por pregunta para ahorrar tiempo para la Parte 7. |
| Vocabulary items: read the whole sentence and look for collocations (make a decision, meet a deadline). | Preguntas de vocabulario: lee la frase entera y busca colocaciones (make a decision, meet a deadline). |
| Part 6 · Text completion | Parte 6 · Completar textos |
| Read the sentences before and after the gap; many items need the whole text. | Lee las frases de antes y después del hueco; muchas preguntas necesitan el texto completo. |
| Sentence insertion: pick the one whose reference words (this, these, such) match what comes before. | Inserción de frases: elige la frase cuyas palabras de referencia (this, these, such) encajan con lo anterior. |
| Verb tense depends on the time in the text (email date, upcoming event). | El tiempo verbal depende del momento del texto (fecha del correo, evento próximo). |
| Part 7 · Reading comprehension | Parte 7 · Comprensión lectora |
| Read the questions first, then scan for names, numbers and dates. | Lee primero las preguntas y luego busca nombres, números y fechas. |
| Double/triple passages: some items connect two texts — note which text holds what. | Textos dobles/triples: algunas preguntas conectan dos textos; anota qué información está en cada uno. |
| “NOT true/mentioned”: eliminate each option you find in the text. | “NOT true/mentioned”: descarta cada opción que encuentres en el texto. |
| Managing the 75-minute Reading section | Cómo gestionar los 75 minutos de Reading |
| Suggested split: Part 5 about 10 minutes, Part 6 about 8, the rest for Part 7. | Reparto sugerido: Parte 5 unos 10 minutos, Parte 6 unos 8 y el resto para la Parte 7. |
| Too hard? Guess, mark it and move on; come back if time remains. | ¿Demasiado difícil? Responde al azar, márcala y sigue; vuelve si te sobra tiempo. |
| Always time your practice exactly like the real test. | Cronometra siempre la práctica igual que en el examen real. |
| Error log | Registro de errores |
| For each miss write: Part, error type (vocabulary, grammar, mishearing, time), the right answer and why. | Por cada fallo anota: la parte, el tipo de error (vocabulario, gramática, oído, tiempo), la respuesta correcta y por qué. |
| At the end of the week count the most common error type and spend next week fixing it. | Al final de la semana cuenta el tipo de error más frecuente y dedica la semana siguiente a corregirlo. |
| Redo missed items three days later without looking at the key. | Vuelve a hacer las preguntas falladas tres días después sin mirar las respuestas. |

### Stage guides (30)

| English | Spanish |
| --- | --- |
| Read the 44 IPA sounds, know about 830 A1 words and say simple sentences about yourself. | Leer los 44 sonidos del AFI (IPA), conocer unas 830 palabras de nivel A1 y decir frases sencillas sobre ti. |
| About an hour a day: 15 min vocabulary, 20 min pronunciation, 15 min grammar, 10 min reading or writing. | Una hora al día aproximadamente: 15 min de vocabulario, 20 min de pronunciación, 15 min de gramática y 10 min de lectura o escritura. |
| Study word sets: Easy practice first, Hard practice the next day. | Estudia por series de palabras: primero la práctica fácil y al día siguiente la difícil. |
| Listen to the model and say it aloud; record yourself to compare. | Escucha el modelo y repítelo en voz alta; grábate para comparar. |
| No TOEIC test practice yet at this stage. | En esta etapa todavía no se practica el examen TOEIC. |
| Reach about 1,600 A1–A2 words, follow short everyday conversations and write short emails. | Llegar a unas 1.600 palabras de nivel A1–A2, seguir conversaciones cotidianas breves y escribir correos cortos. |
| About an hour a day: 15 min vocabulary, 15 min grammar, 20 min listening (listen, read the transcript, listen again), 10 min reading. | Una hora al día aproximadamente: 15 min de vocabulario, 15 min de gramática, 20 min de comprensión auditiva (escuchar, leer la transcripción y volver a escuchar) y 10 min de lectura. |
| Active listening: listen once, dictate the hard sentences, then shadow. | Escucha activa: escucha una vez, haz un dictado de las frases difíciles y luego repite a la vez (shadowing). |
| Redoing earlier lessons in another mode (dictation, gap fill) is good practice. | Repetir lecciones anteriores en otro modo (dictado, completar huecos) es una buena práctica. |
| Start an error log: note every grammar mistake you make. | Empieza un registro de errores: anota cada error gramatical que cometas. |
| Get to know all seven TOEIC parts at an easy level; estimated target about 450. | Conocer las siete partes del TOEIC en un nivel fácil; objetivo estimado: unos 450. |
| About an hour a day: 15 min TOEIC vocabulary, 15 min Part 5 grammar, 20 min listening by part, 10 min reading by part. | Una hora al día aproximadamente: 15 min de vocabulario TOEIC, 15 min de gramática de la Parte 5, 20 min de comprensión auditiva por partes y 10 min de lectura por partes. |
| One part per week: read the strategy guide, then do the matching lesson. | Una parte por semana: lee la guía de estrategia y luego haz la lección correspondiente. |
| Time each small section to get used to the pace. | Cronometra cada sección corta para acostumbrarte al ritmo. |
| Take a sample test at the end of the stage to see where you are. | Haz un examen de muestra al final de la etapa para ver tu nivel. |
| Reach B1: Part 5 grammar at B1, Part 6 insertion, Part 7 multiple passages and TOEIC vocabulary. | Llegar a B1: gramática de la Parte 5 de nivel B1, inserción de frases de la Parte 6, textos múltiples de la Parte 7 y vocabulario TOEIC. |
| 1–1.5 hours a day: 20 min TOEIC vocabulary, 20 min grammar, 25 min Part 2–4 listening, 20 min Part 7 reading. | De 1 a 1,5 horas al día: 20 min de vocabulario TOEIC, 20 min de gramática, 25 min de comprensión auditiva de las Partes 2–4 y 20 min de lectura de la Parte 7. |
| Focus on indirect answers in Part 2 and speaker-intent questions in Parts 3–4. | Céntrate en las respuestas indirectas de la Parte 2 y en las preguntas sobre la intención del hablante de las Partes 3–4. |
| Part 5 under 20 seconds an item. | Parte 5: menos de 20 segundos por pregunta. |
| Keep the error log every week and fix the most common error type. | Lleva el registro de errores cada semana y corrige el tipo de error más frecuente. |
| Eight weeks to 650: diagnostic, practice by groups of parts, timed sets and a full test. | Ocho semanas hasta 650: diagnóstico, práctica por grupos de partes, series cronometradas y un examen completo. |
| 1.5–2 hours a day; at least one timed section every week. | De 1,5 a 2 horas al día; al menos una sección cronometrada cada semana. |
| Week 41 diagnostic; weeks 42–43 Parts 1, 2, 5; weeks 44–45 Parts 3, 4, 6, 7. | Semana 41: diagnóstico; semanas 42–43: Partes 1, 2 y 5; semanas 44–45: Partes 3, 4, 6 y 7. |
| Weeks 46–47 timed practice and error fixing; week 48 a full test. | Semanas 46–47: práctica cronometrada y corrección de errores; semana 48: un examen completo. |
| The app has no full test yet: use the official ETS sample test for mock sessions. | La app aún no tiene un examen completo: usa el examen de muestra oficial de ETS para los simulacros. |
| Fix recurring errors, take a second full test and book the exam when results are stable. | Corregir los errores repetidos, hacer un segundo examen completo y reservar el examen cuando los resultados sean estables. |
| 1–1.5 hours a day from your error log; rest on the last day. | De 1 a 1,5 horas al día con tu registro de errores; descansa el último día. |
| Redo missed items a few days later without the key. | Vuelve a hacer las preguntas falladas unos días después sin mirar las respuestas. |
| Keep vocabulary going: redo TOEIC sets with Hard practice. | Mantén el vocabulario: repite las series TOEIC con la práctica difícil. |
| TOEIC Speaking/Writing is a separate test (0–200), not part of the 650. | El TOEIC Speaking/Writing es un examen aparte (0–200) y no cuenta para el 650. |

### Stage titles and targets (12)

| English | Spanish |
| --- | --- |
| Survival foundations | Bases para desenvolverse |
| Sounds and about 830 A1 words | Sonidos y unas 830 palabras A1 |
| Daily life and work basics | Vida diaria y trabajo básico |
| About 1,600 A1–A2 words, short conversations | Unas 1.600 palabras A1–A2, conversaciones breves |
| Exam bridge | Puente hacia el examen |
| All seven parts · estimate ~450 | Las siete partes · estimación ~450 |
| Part-by-part build | Avance parte por parte |
| Parts 5–7 at B1, TOEIC vocabulary | Partes 5–7 de nivel B1, vocabulario TOEIC |
| Eight weeks to 650 | Ocho semanas hasta 650 |
| Timed practice and a full test | Práctica cronometrada y un examen completo |
| Fix recurring errors | Corregir errores repetidos |
| Second full test · estimate ~650 | Segundo examen completo · estimación ~650 |

### Writing lesson titles (copied from the writing lessons) (4)

| English | Spanish |
| --- | --- |
| Hello and introductions | Saludos y presentaciones |
| My day | Mi día |
| Last weekend | El fin de semana pasado |
| Work and study | Trabajo y estudios |
