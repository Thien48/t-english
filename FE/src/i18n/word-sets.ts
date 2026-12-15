import type { Locale } from './messages';
import type { LevelId, PartOfSpeech } from '@/features/word-sets/data-types';

type Copy = {
  title: string; intro: string; levels: string; levelNames: Record<LevelId, string>;
  levelBasis: (list: 'general' | 'tsl') => string; cefr: (level: string, band: boolean) => string; summary: (words: number, topics: number, sets: number) => string;
  howTitle: string; how: [string, string, string, string];
  set: (n: number) => string; words: (n: number) => string; doneEasy: string; doneHard: string; loading: string; loadError: string; retry: string;
  back: string; study: string; listen: string; meaning: string; definition: string;
  easy: string; easyHint: string; hard: string; hardHint: (seconds: number) => string;
  progress: (current: number, total: number) => string; round: (n: number) => string; attempt: (n: number) => string;
  promptMeaning: string; promptWord: string; promptFill: string; promptDefinition: string; promptGap: string; promptGapFill: string; promptCheck: string; yes: string; no: string; keyboardCheck: string;
  /** VOCAB-019: practice sentences and the meaning card of a pressed word. */
  blank: string; translation: string; missingMeans: string; pressWord: string; meaningOf: (word: string) => string; closeMeaning: string; cambridge: string; newTab: string;
  fillLabel: string; fillHint: (first: string, length: number) => string; check: string;
  correct: string; incorrect: string; timeout: string; answerWas: string; next: string; finish: string; seconds: (n: number) => string;
  failedTitle: string; failedBody: (best: number, total: number) => string; restart: string;
  doneTitle: string; doneEasyBody: (total: number, missed: number) => string; doneHardBody: (attempts: number) => string; missedList: string; again: string; tryHard: string; quit: string;
  review: string; license: string; keyboard: string; ipaAi: string; ipaCredit: string;
  detail: DetailCopy;
};

/** UI-014 set screen: progress, tabs, start card, learned rows and pagination. */
type DetailCopy = {
  levelLabel: (level: string) => string; yourProgress: string; learnedOf: (learned: number, total: number) => string;
  tabs: string; listTab: string; statsTab: string; startTitle: string; startHint: string;
  learned: string; notLearned: string; markLearned: (word: string) => string; showDetails: (word: string) => string;
  showing: (from: number, to: number, total: number) => string; pages: string; page: (n: number) => string; previous: string; next: string;
  viewAll: string; viewPages: string; example: string; exampleSource: string; ownExample: string; tatoebaCredit: string; statsLearned: string; statsLeft: string; statsEasy: string; statsHard: string; passed: string; notYet: string; storageNote: string;
  accountNote: string; learnedLoading: string; learnedError: string; saveError: string; statsTopic: string; statsLevel: string;
  /** VOCAB-015 extended entry. */
  pos: Record<PartOfSpeech, string>; partOfSpeech: string; synonyms: string; antonyms: string; collocations: string; family: string; otherUses: string; entryLoading: string; entryError: string; entryNote: string;
};

const vi: Copy = {
  title: 'Từ vựng A1–C2 & TOEIC', intro: 'Từ được chia theo cấp độ, mỗi cấp chia thành các cụm chủ đề, mỗi cụm có bộ từ tối đa 20 từ kèm bài luyện tập.', levels: 'Cấp độ',
  levelNames: { a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', c1: 'C1', c2: 'C2', toeic: 'TOEIC' },
  levelBasis: list => list === 'tsl' ? 'Danh sách TOEIC Service List 1.2, nhóm theo chủ đề; trong mỗi chủ đề, từ được xếp từ dễ đến khó theo cấp CEFR-J.' : 'Cấp độ theo CEFR-J Wordlist (A1–B2) và Octanove (C1–C2). Từ không có trong hai danh sách này dùng cấp ước lượng theo tần suất (NGSL/NAWL), đánh dấu *.', cefr: (level, band) => band ? `Cấp ${level}, ước lượng theo tần suất` : `Cấp CEFR-J ${level}`,
  summary: (words, topics, sets) => `${words} từ · ${topics} chủ đề · ${sets} bộ`,
  howTitle: 'Cách học một bộ từ',
  how: ['Đọc lượt danh sách, bấm loa để nghe cách đọc.', 'Bài Dễ có 20 câu: câu sai được hỏi lại ở cuối bài cho đến khi đúng hết. Xong bài Dễ là qua bộ từ.', 'Bài Khó có 30 câu, nhiều câu dễ nhầm hơn: sai một câu hoặc quá 45 giây là làm lại cả bài với đề mới.', 'Qua bài Khó thì chuyển sang bộ tiếp theo.'],
  set: n => `Bộ ${n}`, words: n => `${n} từ`, doneEasy: 'Đã qua Dễ', doneHard: 'Đã qua Khó', loading: 'Đang tải bộ từ…', loadError: 'Không tải được bộ từ.', retry: 'Thử lại',
  back: 'Quay lại danh sách', study: 'Danh sách từ', listen: 'Nghe', meaning: 'Nghĩa', definition: 'Định nghĩa',
  easy: 'Luyện tập Dễ', easyHint: '20 câu · câu sai được hỏi lại ở cuối bài', hard: 'Luyện tập Khó', hardHint: s => `30 câu · sai hoặc quá ${s} giây là làm lại từ đầu`,
  progress: (c, t) => `Câu ${c} / ${t}`, round: n => n > 1 ? `Lượt làm lại ${n - 1}` : 'Lượt đầu', attempt: n => `Lần thử ${n}`,
  promptMeaning: 'Chọn nghĩa đúng của từ', promptDefinition: 'Chọn từ khớp với định nghĩa tiếng Anh', promptGap: 'Chọn từ hợp nhất để điền vào câu', promptGapFill: 'Gõ từ còn thiếu trong câu', promptCheck: 'Từ này có nghĩa như dưới đây không?', yes: 'Đúng', no: 'Sai', keyboardCheck: 'Phím 1 hoặc 2 để chọn, Enter để sang câu tiếp.', blank: 'chỗ trống', translation: 'Dịch câu', missingMeans: 'Từ còn thiếu có nghĩa', pressWord: 'Bấm vào từ có gạch chân để xem nghĩa.', closeMeaning: 'Đóng nghĩa của từ', cambridge: 'Tra thêm trên Cambridge (Anh–Việt)', newTab: '(mở thẻ mới)', meaningOf: word => `Nghĩa của “${word}”`, promptWord: 'Chọn từ có nghĩa này', promptFill: 'Đọc định nghĩa và điền từ', fillLabel: 'Từ cần điền', fillHint: (first, length) => `Bắt đầu bằng “${first}”, ${length} ký tự`, check: 'Kiểm tra',
  correct: 'Chính xác!', incorrect: 'Chưa đúng.', timeout: 'Hết giờ.', answerWas: 'Đáp án đúng', next: 'Câu tiếp', finish: 'Xem kết quả', seconds: n => `Còn ${n} giây`,
  failedTitle: 'Làm lại từ đầu', failedBody: (best, total) => `Bạn đã làm đúng liên tiếp ${best} / ${total} câu. Bài Khó cần đúng hết trong một lượt.`, restart: 'Làm lại từ đầu',
  doneTitle: 'Hoàn thành bộ từ', doneEasyBody: (total, missed) => missed ? `Bạn đã đúng hết ${total} câu sau khi làm lại ${missed} câu sai.` : `Bạn đúng cả ${total} câu ngay lần đầu.`,
  doneHardBody: attempts => `Bạn qua bài Khó sau ${attempts} lần thử.`, missedList: 'Từ cần ôn thêm', again: 'Làm lại', tryHard: 'Thử bài Khó', quit: 'Thoát',
  review: 'Nghĩa tiếng Việt do AI soạn · Chưa được duyệt', license: 'Danh sách từ và định nghĩa: NGSL, NAWL, TSL 1.2 của Browne, Culligan và Phillips, giấy phép CC BY-SA 4.0. Dữ liệu phái sinh ở trang này dùng cùng giấy phép. Cấp độ: CEFR-J Wordlist 1.5 (Tono Laboratory, Đại học Ngoại ngữ Tokyo) và Octanove C1/C2 (CC BY-SA 4.0).',
  keyboard: 'Phím 1–4 để chọn đáp án, Enter để sang câu tiếp.',
  ipaAi: 'Phiên âm do AI soạn, chưa được duyệt', ipaCredit: 'Phiên âm IPA giọng Anh–Anh:',
  detail: {
    levelLabel: l => `Cấp độ ${l}`, yourProgress: 'Tiến độ của bạn', learnedOf: (l, t) => `${l} / ${t} từ`,
    tabs: 'Chế độ xem bộ từ', listTab: 'Danh sách từ', statsTab: 'Thống kê', startTitle: 'Bắt đầu học', startHint: 'Luyện tất cả từ trong bộ: Dễ trước, rồi Khó.',
    learned: 'Đã học', notLearned: 'Chưa học', markLearned: w => `Đánh dấu đã học: ${w}`, showDetails: w => `Xem định nghĩa: ${w}`,
    showing: (f, t, n) => `Hiển thị ${f}–${t} / ${n} từ`, pages: 'Trang danh sách từ', page: n => `Trang ${n}`, previous: 'Trang trước', next: 'Trang sau',
    viewAll: 'Xem tất cả', viewPages: 'Xem theo trang', example: 'Ví dụ', exampleSource: 'Nguồn câu ví dụ trên Tatoeba', ownExample: 'Câu ví dụ tự biên soạn', tatoebaCredit: 'Câu ví dụ: Tatoeba (tatoeba.org), CC BY 2.0 FR, trừ các câu ghi “tự biên soạn”.', statsLearned: 'Từ đã học', statsLeft: 'Từ chưa học', statsEasy: 'Luyện tập Dễ', statsHard: 'Luyện tập Khó', passed: 'Đã qua', notYet: 'Chưa qua',
    storageNote: 'Đánh dấu đã học được lưu trên trình duyệt này. Đăng nhập để lưu vào tài khoản.', accountNote: 'Đánh dấu đã học được lưu vào tài khoản của bạn.', learnedLoading: 'Đang tải các từ đã học…', learnedError: 'Không tải được các từ đã học.', saveError: 'Chưa lưu được thay đổi. Hãy thử lại.', statsTopic: 'Đã học trong chủ đề', statsLevel: 'Đã học trong cấp độ',
    pos: { noun: 'danh từ', verb: 'động từ', adj: 'tính từ', adv: 'trạng từ', pron: 'đại từ', det: 'từ hạn định', prep: 'giới từ', conj: 'liên từ', modal: 'động từ khuyết thiếu', intj: 'thán từ', num: 'số từ' }, partOfSpeech: 'Từ loại', synonyms: 'Đồng nghĩa', antonyms: 'Trái nghĩa', collocations: 'Cụm từ thường gặp', family: 'Họ từ', otherUses: 'Các cách dùng khác', entryLoading: 'Đang tải phần mở rộng…', entryError: 'Không tải được phần mở rộng.', entryNote: 'Phần mở rộng (nghĩa theo từ loại, đồng nghĩa, cụm từ) tự biên soạn · Chờ duyệt',
  },
};

const en: Copy = {
  title: 'Vocabulary A1–C2 & TOEIC', intro: 'Words are grouped by level, each level into topic clusters, and each cluster into sets of up to 20 words with practice.', levels: 'Level',
  levelNames: { a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', c1: 'C1', c2: 'C2', toeic: 'TOEIC' },
  levelBasis: list => list === 'tsl' ? 'TOEIC Service List 1.2, grouped by topic; within a topic, words go from easy to hard by CEFR-J level.' : 'Levels from the CEFR-J Wordlist (A1–B2) and the Octanove C1/C2 profile. Words those lists do not include keep a frequency-based estimate (NGSL/NAWL), marked *.', cefr: (level, band) => band ? `Level ${level}, frequency-based estimate` : `CEFR-J level ${level}`,
  summary: (words, topics, sets) => `${words} words · ${topics} topics · ${sets} sets`,
  howTitle: 'How to study a set',
  how: ['Read through the list and use the speaker to hear each word.', 'Easy practice has 20 questions: wrong items come back at the end until all are right. Finishing Easy passes the set.', 'Hard practice has 30 questions and more tricky ones: one wrong answer or 45 seconds restarts the whole test with new questions.', 'Pass Hard, then move on to the next set.'],
  set: n => `Set ${n}`, words: n => `${n} words`, doneEasy: 'Easy passed', doneHard: 'Hard passed', loading: 'Loading word sets…', loadError: 'The word sets could not be loaded.', retry: 'Try again',
  back: 'Back to sets', study: 'Word list', listen: 'Listen to', meaning: 'Meaning', definition: 'Definition',
  easy: 'Easy practice', easyHint: '20 questions · wrong items are repeated at the end', hard: 'Hard practice', hardHint: s => `30 questions · a wrong answer or ${s} seconds restarts the test`,
  progress: (c, t) => `Question ${c} / ${t}`, round: n => n > 1 ? `Retry round ${n - 1}` : 'First round', attempt: n => `Attempt ${n}`,
  promptMeaning: 'Choose the meaning of the word', promptDefinition: 'Choose the word that fits the definition', promptGap: 'Choose the word that fits the sentence', promptGapFill: 'Type the missing word', promptCheck: 'Does the word have this meaning?', yes: 'True', no: 'False', keyboardCheck: 'Keys 1 and 2 choose an answer; Enter goes to the next question.', blank: 'blank', translation: 'Translation', missingMeans: 'The missing word means', pressWord: 'Press an underlined word to see its meaning.', closeMeaning: 'Close the word meaning', cambridge: 'More in the Cambridge Dictionary', newTab: '(opens in a new tab)', meaningOf: word => `Meaning of “${word}”`, promptWord: 'Choose the word with this meaning', promptFill: 'Read the definition and type the word', fillLabel: 'Missing word', fillHint: (first, length) => `Starts with “${first}”, ${length} characters`, check: 'Check',
  correct: 'Correct!', incorrect: 'Not quite.', timeout: 'Time is up.', answerWas: 'Correct answer', next: 'Next question', finish: 'See results', seconds: n => `${n} seconds left`,
  failedTitle: 'Start again', failedBody: (best, total) => `You got ${best} of ${total} right in a row. Hard practice needs every item right in one run.`, restart: 'Restart from item 1',
  doneTitle: 'Set complete', doneEasyBody: (total, missed) => missed ? `All ${total} items right after retrying ${missed}.` : `All ${total} items right on the first try.`,
  doneHardBody: attempts => `You passed Hard practice in ${attempts} attempt(s).`, missedList: 'Words to review', again: 'Practise again', tryHard: 'Try Hard practice', quit: 'Exit',
  review: 'Vietnamese meanings by AI · Awaiting review', license: 'Word lists and definitions: NGSL, NAWL and TSL 1.2 by Browne, Culligan and Phillips, CC BY-SA 4.0. Derived data on this page uses the same license. Levels: CEFR-J Wordlist 1.5 (Tono Laboratory, TUFS) and the Octanove C1/C2 profile (CC BY-SA 4.0).',
  keyboard: 'Keys 1–4 choose an answer; Enter goes to the next question.',
  ipaAi: 'Transcription written by AI, awaiting review', ipaCredit: 'British IPA:',
  detail: {
    levelLabel: l => `Level ${l}`, yourProgress: 'Your progress', learnedOf: (l, t) => `${l} / ${t} words`,
    tabs: 'Set views', listTab: 'Study list', statsTab: 'Statistics', startTitle: 'Start learning', startHint: 'Practise every word in this set: Easy first, then Hard.',
    learned: 'Learned', notLearned: 'Not learned', markLearned: w => `Mark as learned: ${w}`, showDetails: w => `Show definition: ${w}`,
    showing: (f, t, n) => `Showing ${f}–${t} of ${n} words`, pages: 'Word list pages', page: n => `Page ${n}`, previous: 'Previous page', next: 'Next page',
    viewAll: 'View all words', viewPages: 'View by page', example: 'Example', exampleSource: 'Example sentence source on Tatoeba', ownExample: 'Example written for this app', tatoebaCredit: 'Example sentences: Tatoeba (tatoeba.org), CC BY 2.0 FR, except those marked as written for this app.', statsLearned: 'Learned words', statsLeft: 'Words to learn', statsEasy: 'Easy practice', statsHard: 'Hard practice', passed: 'Passed', notYet: 'Not yet',
    storageNote: 'Learned marks are saved in this browser. Sign in to save them to your account.', accountNote: 'Learned marks are saved to your account.', learnedLoading: 'Loading learned words…', learnedError: 'Could not load your learned words.', saveError: 'Your change was not saved. Try again.', statsTopic: 'Learned in this topic', statsLevel: 'Learned in this level',
    pos: { noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb', pron: 'pronoun', det: 'determiner', prep: 'preposition', conj: 'conjunction', modal: 'modal verb', intj: 'interjection', num: 'number' }, partOfSpeech: 'Part of speech', synonyms: 'Synonyms', antonyms: 'Opposites', collocations: 'Common phrases', family: 'Word family', otherUses: 'Other uses', entryLoading: 'Loading more about this word…', entryError: 'Could not load more about this word.', entryNote: 'Extended entry (uses by part of speech, synonyms, phrases) written for this app · Awaiting review',
  },
};

const es: Copy = {
  ...en,
  title: 'Vocabulario A1–C2 y TOEIC', intro: 'Las palabras se agrupan por nivel, cada nivel en temas y cada tema en series de hasta 20 palabras con práctica.', levels: 'Nivel',
  levelBasis: list => list === 'tsl' ? 'TOEIC Service List 1.2, agrupada por temas; dentro de cada tema, las palabras van de fácil a difícil según el nivel CEFR-J.' : 'Niveles del CEFR-J Wordlist (A1–B2) y del perfil Octanove C1/C2. Las palabras que no figuran en esas listas conservan una estimación por frecuencia (NGSL/NAWL), marcada con *.', cefr: (level, band) => band ? `Nivel ${level}, estimación por frecuencia` : `Nivel CEFR-J ${level}`,
  summary: (words, topics, sets) => `${words} palabras · ${topics} temas · ${sets} series`,
  howTitle: 'Cómo estudiar una serie',
  how: ['Lee la lista y usa el altavoz para escuchar cada palabra.', 'La práctica fácil tiene 20 preguntas: los fallos se repiten al final hasta acertarlos todos. Al terminarla, superas la serie.', 'La práctica difícil tiene 30 preguntas, con más trampas: un fallo o 45 segundos reinician toda la prueba con preguntas nuevas.', 'Supera la difícil y pasa a la siguiente serie.'],
  set: n => `Serie ${n}`, words: n => `${n} palabras`, doneEasy: 'Fácil superada', doneHard: 'Difícil superada', loading: 'Cargando series…', loadError: 'No se pudieron cargar las series.', retry: 'Reintentar',
  back: 'Volver a las series', study: 'Lista de palabras', listen: 'Escuchar', meaning: 'Significado', definition: 'Definición',
  easy: 'Práctica fácil', easyHint: '20 preguntas · los fallos se repiten al final', hard: 'Práctica difícil', hardHint: s => `30 preguntas · un fallo o ${s} segundos reinician la prueba`,
  progress: (c, t) => `Pregunta ${c} / ${t}`, round: n => n > 1 ? `Repaso ${n - 1}` : 'Primera ronda', attempt: n => `Intento ${n}`,
  promptMeaning: 'Elige el significado de la palabra', promptDefinition: 'Elige la palabra que corresponde a la definición', promptGap: 'Elige la palabra que encaja en la frase', promptGapFill: 'Escribe la palabra que falta', promptCheck: '¿La palabra tiene este significado?', yes: 'Verdadero', no: 'Falso', keyboardCheck: 'Teclas 1 y 2 para elegir; Enter para continuar.', blank: 'hueco', translation: 'Traducción', missingMeans: 'La palabra que falta significa', pressWord: 'Pulsa una palabra subrayada para ver su significado.', closeMeaning: 'Cerrar el significado', cambridge: 'Más en el diccionario Cambridge (inglés–español)', newTab: '(se abre en otra pestaña)', meaningOf: word => `Significado de «${word}»`, promptWord: 'Elige la palabra con este significado', promptFill: 'Lee la definición y escribe la palabra', fillLabel: 'Palabra que falta', fillHint: (first, length) => `Empieza por «${first}», ${length} caracteres`, check: 'Comprobar',
  correct: '¡Correcto!', incorrect: 'No es correcto.', timeout: 'Se acabó el tiempo.', answerWas: 'Respuesta correcta', next: 'Siguiente', finish: 'Ver resultado', seconds: n => `Quedan ${n} segundos`,
  failedTitle: 'Empieza de nuevo', failedBody: (best, total) => `Acertaste ${best} de ${total} seguidas. La práctica difícil exige acertar todo en una ronda.`, restart: 'Reiniciar desde el 1',
  doneTitle: 'Serie completada', doneEasyBody: (total, missed) => missed ? `Acertaste las ${total} tras repetir ${missed}.` : `Acertaste las ${total} a la primera.`,
  doneHardBody: attempts => `Superaste la práctica difícil en ${attempts} intento(s).`, missedList: 'Palabras para repasar', again: 'Practicar de nuevo', tryHard: 'Probar la difícil', quit: 'Salir',
  review: 'Significados en vietnamita por IA · Pendiente de revisión', license: 'Listas y definiciones: NGSL, NAWL y TSL 1.2 de Browne, Culligan y Phillips, CC BY-SA 4.0. Los datos derivados usan la misma licencia. Niveles: CEFR-J Wordlist 1.5 (Tono Laboratory, TUFS) y perfil Octanove C1/C2 (CC BY-SA 4.0).',
  keyboard: 'Teclas 1–4 para elegir; Enter para continuar.',
  ipaAi: 'Transcripción redactada por IA, pendiente de revisión', ipaCredit: 'AFI británico:',
  detail: {
    levelLabel: l => `Nivel ${l}`, yourProgress: 'Tu progreso', learnedOf: (l, t) => `${l} / ${t} palabras`,
    tabs: 'Vistas de la serie', listTab: 'Lista de estudio', statsTab: 'Estadísticas', startTitle: 'Empezar a estudiar', startHint: 'Practica todas las palabras: primero la fácil, luego la difícil.',
    learned: 'Aprendida', notLearned: 'Sin aprender', markLearned: w => `Marcar como aprendida: ${w}`, showDetails: w => `Ver definición: ${w}`,
    showing: (f, t, n) => `Mostrando ${f}–${t} de ${n} palabras`, pages: 'Páginas de la lista', page: n => `Página ${n}`, previous: 'Página anterior', next: 'Página siguiente',
    viewAll: 'Ver todas', viewPages: 'Ver por páginas', example: 'Ejemplo', exampleSource: 'Fuente del ejemplo en Tatoeba', ownExample: 'Ejemplo escrito para esta app', tatoebaCredit: 'Frases de ejemplo: Tatoeba (tatoeba.org), CC BY 2.0 FR, salvo las marcadas como escritas para esta app.', statsLearned: 'Palabras aprendidas', statsLeft: 'Palabras por aprender', statsEasy: 'Práctica fácil', statsHard: 'Práctica difícil', passed: 'Superada', notYet: 'Pendiente',
    storageNote: 'Las marcas se guardan en este navegador. Inicia sesión para guardarlas en tu cuenta.', accountNote: 'Las marcas se guardan en tu cuenta.', learnedLoading: 'Cargando palabras aprendidas…', learnedError: 'No se pudieron cargar tus palabras aprendidas.', saveError: 'No se guardó el cambio. Inténtalo de nuevo.', statsTopic: 'Aprendidas en este tema', statsLevel: 'Aprendidas en este nivel',
    pos: { noun: 'sustantivo', verb: 'verbo', adj: 'adjetivo', adv: 'adverbio', pron: 'pronombre', det: 'determinante', prep: 'preposición', conj: 'conjunción', modal: 'verbo modal', intj: 'interjección', num: 'numeral' }, partOfSpeech: 'Categoría gramatical', synonyms: 'Sinónimos', antonyms: 'Antónimos', collocations: 'Expresiones frecuentes', family: 'Familia de palabras', otherUses: 'Otros usos', entryLoading: 'Cargando más sobre esta palabra…', entryError: 'No se pudo cargar más sobre esta palabra.', entryNote: 'Entrada ampliada (usos por categoría, sinónimos, expresiones) escrita para esta app · Pendiente de revisión',
  },
};

const ja: Copy = {
  ...en,
  title: '英単語 A1–C2・TOEIC', intro: 'レベル別、さらにテーマ別に分け、各テーマを最大20語のセットにして練習できます。', levels: 'レベル',
  levelBasis: list => list === 'tsl' ? 'TOEIC Service List 1.2（トピック別）。各トピック内ではCEFR-Jレベル順にやさしい語から並びます。' : 'レベルはCEFR-J Wordlist（A1–B2）とOctanove C1/C2プロファイルによります。これらに含まれない語は頻度による目安（NGSL/NAWL）で、*で示します。', cefr: (level, band) => band ? `レベル${level}（頻度による目安）` : `CEFR-Jレベル${level}`,
  summary: (words, topics, sets) => `${words}語・${topics}テーマ・${sets}セット`,
  howTitle: 'セットの学び方',
  how: ['一覧を読み、スピーカーで発音を聞きます。', 'やさしい練習は20問：間違えた問題は最後に全問正解まで出題されます。終えるとセット合格です。', 'むずかしい練習は30問で、まぎらわしい問題が増えます。1問でも間違えるか45秒過ぎると、新しい問題で最初からやり直しです。', 'むずかしい練習に合格したら次のセットへ。'],
  set: n => `セット${n}`, words: n => `${n}語`, doneEasy: 'やさしい合格', doneHard: 'むずかしい合格', loading: '読み込み中…', loadError: 'セットを読み込めませんでした。', retry: '再試行',
  back: 'セット一覧に戻る', study: '単語一覧', listen: '聞く', meaning: '意味', definition: '定義',
  easy: 'やさしい練習', easyHint: '20問・間違えた問題を最後にもう一度', hard: 'むずかしい練習', hardHint: s => `30問・1問ミスか${s}秒で最初から`,
  progress: (c, t) => `${c} / ${t}問`, round: n => n > 1 ? `やり直し${n - 1}回目` : '1回目', attempt: n => `挑戦${n}回目`,
  promptMeaning: '単語の意味を選んでください', promptDefinition: '定義に合う単語を選んでください', promptGap: '文に合う単語を選んでください', promptGapFill: '文に足りない単語を入力してください', promptCheck: 'この単語の意味は正しいですか', yes: '正しい', no: '正しくない', keyboardCheck: '1・2キーで選択、Enterで次へ。', blank: '空欄', translation: '訳', missingMeans: '空欄の単語の意味', pressWord: '下線の単語を押すと意味が表示されます。', closeMeaning: '意味を閉じる', cambridge: 'Cambridge英和辞典で調べる', newTab: '（新しいタブで開きます）', meaningOf: word => `「${word}」の意味`, promptWord: 'この意味の単語を選んでください', promptFill: '定義を読んで単語を入力してください', fillLabel: '入る単語', fillHint: (first, length) => `「${first}」で始まる${length}文字`, check: '確認',
  correct: '正解！', incorrect: '不正解。', timeout: '時間切れ。', answerWas: '正解', next: '次へ', finish: '結果を見る', seconds: n => `残り${n}秒`,
  failedTitle: '最初からやり直し', failedBody: (best, total) => `${total}問中${best}問連続で正解しました。むずかしい練習は1回で全問正解が必要です。`, restart: '1問目からやり直す',
  doneTitle: 'セット完了', doneEasyBody: (total, missed) => missed ? `${missed}問をやり直して全${total}問正解。` : `全${total}問を一度で正解。`,
  doneHardBody: attempts => `${attempts}回の挑戦でむずかしい練習に合格しました。`, missedList: '復習する単語', again: 'もう一度', tryHard: 'むずかしい練習へ', quit: '終了',
  review: 'ベトナム語の意味はAI作成・確認待ち', license: '単語リストと定義：NGSL・NAWL・TSL 1.2（Browne, Culligan, Phillips、CC BY-SA 4.0）。このページの派生データも同じライセンスです。 レベル：CEFR-J Wordlist 1.5（東京外国語大学 投野研究室）、Octanove C1/C2（CC BY-SA 4.0）。',
  keyboard: '1〜4キーで選択、Enterで次へ。',
  ipaAi: 'AI作成の発音記号・確認待ち', ipaCredit: 'イギリス英語のIPA：',
  detail: {
    levelLabel: l => `レベル ${l}`, yourProgress: 'あなたの進み具合', learnedOf: (l, t) => `${l} / ${t}語`,
    tabs: 'セットの表示', listTab: '学習リスト', statsTab: '統計', startTitle: '学習を始める', startHint: 'セットの全単語を練習：まずやさしい、次にむずかしい。',
    learned: '学習済み', notLearned: '未学習', markLearned: w => `学習済みにする：${w}`, showDetails: w => `定義を見る：${w}`,
    showing: (f, t, n) => `${n}語中 ${f}–${t}語を表示`, pages: '単語リストのページ', page: n => `${n}ページ`, previous: '前のページ', next: '次のページ',
    viewAll: 'すべて表示', viewPages: 'ページごとに表示', example: '例文', exampleSource: 'Tatoebaの例文の出典', ownExample: 'このアプリのために作成した例文', tatoebaCredit: '例文：Tatoeba（tatoeba.org）、CC BY 2.0 FR。「このアプリのために作成した例文」と表示されたものを除きます。', statsLearned: '学習済みの単語', statsLeft: '未学習の単語', statsEasy: 'やさしい練習', statsHard: 'むずかしい練習', passed: '合格', notYet: '未合格',
    storageNote: '学習済みの印はこのブラウザに保存されます。ログインするとアカウントに保存できます。', accountNote: '学習済みの印はアカウントに保存されます。', learnedLoading: '学習済みの単語を読み込み中…', learnedError: '学習済みの単語を読み込めませんでした。', saveError: '変更を保存できませんでした。もう一度お試しください。', statsTopic: 'このトピックで学習済み', statsLevel: 'このレベルで学習済み',
    pos: { noun: '名詞', verb: '動詞', adj: '形容詞', adv: '副詞', pron: '代名詞', det: '限定詞', prep: '前置詞', conj: '接続詞', modal: '助動詞', intj: '間投詞', num: '数詞' }, partOfSpeech: '品詞', synonyms: '類義語', antonyms: '反意語', collocations: 'よく使う表現', family: '派生語', otherUses: 'ほかの使い方', entryLoading: 'この単語の詳細を読み込み中…', entryError: 'この単語の詳細を読み込めませんでした。', entryNote: '詳細（品詞別の使い方・類義語・表現）はこのアプリのために作成 · 確認待ち',
  },
};

export const wordSetsCopy: Record<Locale, Copy> = { vi, en, es, ja };
