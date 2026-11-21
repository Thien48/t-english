/**
 * Guidance text for the TOEIC 650 path (COURSE-006). Written for this app from harness/english-path-plan.md and the
 * public ETS test format; awaiting the user's review (COURSE-006-V2). Content is Vietnamese and English; other
 * interface locales show the English text.
 */
export type GuideText = { vi: string; en: string };
export type GrammarPoint = { title: GuideText; rule: GuideText; example: string };

// One grammar focus per week, in the order of the plan (stage 1A: be … present continuous; 1B; 1C; 2T Part 5/6).
export const grammarByWeek: GrammarPoint[] = [
  { title: { vi: 'Động từ to be (am/is/are)', en: 'The verb be (am/is/are)' }, rule: { vi: 'I đi với am; he/she/it với is; you/we/they với are. Phủ định thêm not, câu hỏi đảo be lên đầu.', en: 'I am; he/she/it is; you/we/they are. Add not for negatives; move be first for questions.' }, example: 'She is a nurse. Are you ready?' },
  { title: { vi: 'Thì hiện tại đơn', en: 'Present simple' }, rule: { vi: 'Diễn tả thói quen, sự thật. Ngôi he/she/it thêm -s/-es; phủ định và câu hỏi dùng do/does.', en: 'Habits and facts. Add -s/-es for he/she/it; use do/does for negatives and questions.' }, example: 'He works in a bank. Does she drive?' },
  { title: { vi: 'There is / There are', en: 'There is / There are' }, rule: { vi: 'Giới thiệu sự tồn tại: there is + danh từ số ít/không đếm được, there are + danh từ số nhiều.', en: 'Say something exists: there is + singular/uncountable, there are + plural.' }, example: 'There are two printers on this floor.' },
  { title: { vi: 'Can / can’t', en: 'Can / can’t' }, rule: { vi: 'Can + động từ nguyên mẫu để nói khả năng hoặc xin phép; không thêm -s, không dùng to.', en: 'Can + base verb for ability or permission; no -s and no to.' }, example: 'Can I park here? I can’t swim.' },
  { title: { vi: 'Mạo từ a/an/the và số nhiều', en: 'Articles a/an/the and plurals' }, rule: { vi: 'A/an cho danh từ đếm được số ít nhắc lần đầu (an trước nguyên âm); the khi người nghe đã biết vật đó.', en: 'A/an for a singular countable noun mentioned first (an before a vowel sound); the when the listener knows which one.' }, example: 'I bought a laptop. The laptop is fast.' },
  { title: { vi: 'Giới từ thời gian in/on/at', en: 'Time prepositions in/on/at' }, rule: { vi: 'At + giờ; on + ngày/thứ; in + tháng/năm/buổi (in the morning).', en: 'At + clock time; on + day/date; in + month/year/part of the day.' }, example: 'The meeting is on Monday at 9 a.m.' },
  { title: { vi: 'Giới từ nơi chốn', en: 'Place prepositions' }, rule: { vi: 'In (bên trong), on (trên bề mặt), at (tại điểm), next to, between, opposite, behind.', en: 'In (inside), on (surface), at (a point), next to, between, opposite, behind.' }, example: 'The café is opposite the station.' },
  { title: { vi: 'Thì hiện tại tiếp diễn', en: 'Present continuous' }, rule: { vi: 'Be + V-ing cho việc đang diễn ra hoặc kế hoạch gần đã sắp xếp.', en: 'Be + -ing for actions in progress or arranged near-future plans.' }, example: 'They are setting up the room now.' },
  { title: { vi: 'Quá khứ đơn (động từ có quy tắc)', en: 'Past simple (regular verbs)' }, rule: { vi: 'Thêm -ed cho việc đã xong ở thời điểm xác định trong quá khứ (yesterday, last week).', en: 'Add -ed for finished actions at a past time (yesterday, last week).' }, example: 'We visited the factory last week.' },
  { title: { vi: 'Quá khứ đơn (bất quy tắc, phủ định, câu hỏi)', en: 'Past simple (irregular, negatives, questions)' }, rule: { vi: 'Học dạng bất quy tắc (go–went, buy–bought). Phủ định/câu hỏi dùng did + động từ nguyên mẫu.', en: 'Learn irregular forms (go–went, buy–bought). Use did + base verb for negatives and questions.' }, example: 'Did you send the invoice? I didn’t see it.' },
  { title: { vi: 'Be going to', en: 'Be going to' }, rule: { vi: 'Nói dự định đã có hoặc dự đoán dựa trên dấu hiệu hiện tại.', en: 'Plans already decided, or predictions from present evidence.' }, example: 'We are going to open a new branch.' },
  { title: { vi: 'Will', en: 'Will' }, rule: { vi: 'Quyết định ngay lúc nói, lời hứa, đề nghị, dự đoán chung. Will + động từ nguyên mẫu.', en: 'Instant decisions, promises, offers, general predictions. Will + base verb.' }, example: 'I’ll call the client back this afternoon.' },
  { title: { vi: 'So sánh hơn', en: 'Comparatives' }, rule: { vi: 'Tính từ ngắn + -er than; tính từ dài dùng more … than; good → better, bad → worse.', en: 'Short adjective + -er than; long adjectives use more … than; good → better, bad → worse.' }, example: 'This model is cheaper than the old one.' },
  { title: { vi: 'So sánh nhất', en: 'Superlatives' }, rule: { vi: 'The + tính từ ngắn + -est; the most + tính từ dài.', en: 'The + short adjective + -est; the most + long adjective.' }, example: 'It is the most popular product this year.' },
  { title: { vi: 'Danh từ đếm được và không đếm được', en: 'Countable and uncountable nouns' }, rule: { vi: 'Không đếm được (information, equipment, advice) không có số nhiều và không đi với a/an.', en: 'Uncountable nouns (information, equipment, advice) have no plural and take no a/an.' }, example: 'We need more information about the order.' },
  { title: { vi: 'Some / any / much / many', en: 'Some / any / much / many' }, rule: { vi: 'Some trong câu khẳng định, any trong phủ định/câu hỏi; many + số nhiều, much + không đếm được.', en: 'Some in positives, any in negatives/questions; many + plural, much + uncountable.' }, example: 'There aren’t many seats left. Is there any coffee?' },
  { title: { vi: 'Trạng từ tần suất', en: 'Adverbs of frequency' }, rule: { vi: 'Always, usually, often, sometimes, rarely, never đứng trước động từ thường, sau be.', en: 'Always, usually, often, sometimes, rarely, never go before main verbs and after be.' }, example: 'She usually arrives early. He is never late.' },
  { title: { vi: 'Must / have to', en: 'Must / have to' }, rule: { vi: 'Diễn tả bắt buộc. Don’t have to = không cần; mustn’t = bị cấm.', en: 'Obligation. Don’t have to = not necessary; mustn’t = not allowed.' }, example: 'Visitors must sign in at reception.' },
  { title: { vi: 'Should', en: 'Should' }, rule: { vi: 'Should + động từ nguyên mẫu để khuyên hoặc nói điều nên làm.', en: 'Should + base verb for advice or the right thing to do.' }, example: 'You should book the room in advance.' },
  { title: { vi: 'Liên từ and / but / because / so', en: 'Linking with and / but / because / so' }, rule: { vi: 'And thêm ý, but đối lập, because nêu lý do, so nêu kết quả.', en: 'And adds, but contrasts, because gives a reason, so gives a result.' }, example: 'The train was late, so we took a taxi.' },
  { title: { vi: 'Thì hiện tại hoàn thành', en: 'Present perfect' }, rule: { vi: 'Have/has + V3 cho trải nghiệm hoặc việc vừa xong còn liên quan hiện tại (already, yet, just, since, for).', en: 'Have/has + past participle for experience or recent results (already, yet, just, since, for).' }, example: 'I have already sent the report.' },
  { title: { vi: 'Hiện tại hoàn thành và quá khứ đơn', en: 'Present perfect vs past simple' }, rule: { vi: 'Có thời điểm xác định trong quá khứ (yesterday, in 2020) → quá khứ đơn; không có → hiện tại hoàn thành.', en: 'A finished past time (yesterday, in 2020) → past simple; no time given → present perfect.' }, example: 'She joined in 2020. She has worked here for five years.' },
  { title: { vi: 'Câu điều kiện loại 1', en: 'First conditional' }, rule: { vi: 'If + hiện tại đơn, will + động từ nguyên mẫu cho điều có thể xảy ra.', en: 'If + present simple, will + base verb for real possibilities.' }, example: 'If the shipment arrives today, we will deliver it tomorrow.' },
  { title: { vi: 'Câu bị động cơ bản', en: 'Basic passive' }, rule: { vi: 'Be + V3 khi người làm không quan trọng; hiện tại: is made, quá khứ: was made.', en: 'Be + past participle when the doer is not important; present: is made, past: was made.' }, example: 'The parcel was delivered this morning.' },
  { title: { vi: 'Mệnh đề quan hệ who/which/that', en: 'Relative clauses who/which/that' }, rule: { vi: 'Who cho người, which cho vật, that cho cả hai trong mệnh đề xác định.', en: 'Who for people, which for things, that for both in defining clauses.' }, example: 'The manager who hired me has retired.' },
  { title: { vi: 'Từ loại: đuôi danh từ', en: 'Word forms: noun suffixes' }, rule: { vi: 'Sau mạo từ/tính từ/giới từ cần danh từ: -tion, -ment, -ness, -ity, -er/-or.', en: 'After articles, adjectives or prepositions you need a noun: -tion, -ment, -ness, -ity, -er/-or.' }, example: 'The management approved the expansion.' },
  { title: { vi: 'Từ loại: tính từ và trạng từ', en: 'Word forms: adjectives and adverbs' }, rule: { vi: 'Tính từ (-ive, -ful, -able, -al) bổ nghĩa danh từ; trạng từ (-ly) bổ nghĩa động từ/tính từ.', en: 'Adjectives (-ive, -ful, -able, -al) describe nouns; adverbs (-ly) describe verbs and adjectives.' }, example: 'The new system works efficiently.' },
  { title: { vi: 'Ôn tập chặng 1', en: 'Stage 1 review' }, rule: { vi: 'Ôn lại các điểm ngữ pháp từ tuần 1–27, ưu tiên điểm bạn sai nhiều trong sổ lỗi.', en: 'Review the grammar of weeks 1–27, starting with the points in your error log.' }, example: 'If you finish early, we will review the errors together.' },
  { title: { vi: 'Thì động từ trong Part 5', en: 'Verb tenses in Part 5' }, rule: { vi: 'Tìm dấu hiệu thời gian (since, by next month, last year) trước khi chọn thì.', en: 'Find the time signal (since, by next month, last year) before choosing a tense.' }, example: 'By next month, the team will have completed the audit.' },
  { title: { vi: 'Hòa hợp chủ ngữ – động từ', en: 'Subject–verb agreement' }, rule: { vi: 'Động từ chia theo chủ ngữ chính, bỏ qua cụm giới từ chen giữa (The list of items is…).', en: 'The verb agrees with the head noun, not the phrase in between (The list of items is…).' }, example: 'The price of the tickets has increased.' },
  { title: { vi: 'Đại từ (him / his / himself)', en: 'Pronouns (him / his / himself)' }, rule: { vi: 'Tân ngữ sau động từ/giới từ (him), sở hữu trước danh từ (his), phản thân khi chủ ngữ tự làm (himself).', en: 'Object after verbs/prepositions (him), possessive before nouns (his), reflexive when the subject acts on itself (himself).' }, example: 'Ms. Tan reviewed the contract herself.' },
  { title: { vi: 'Giới từ hay liên từ', en: 'Preposition or conjunction' }, rule: { vi: 'Because/although + mệnh đề; because of/despite + danh từ hoặc V-ing.', en: 'Because/although + clause; because of/despite + noun or -ing.' }, example: 'Despite the rain, the event continued.' },
  { title: { vi: 'V-ing hay to V', en: '-ing or to-infinitive' }, rule: { vi: 'Enjoy/avoid/consider + V-ing; plan/decide/agree + to V; sau giới từ dùng V-ing.', en: 'Enjoy/avoid/consider + -ing; plan/decide/agree + to; after prepositions use -ing.' }, example: 'We decided to postpone the launch.' },
  { title: { vi: 'Câu điều kiện loại 2', en: 'Second conditional' }, rule: { vi: 'If + quá khứ đơn, would + động từ nguyên mẫu cho tình huống giả định ở hiện tại.', en: 'If + past simple, would + base verb for unreal present situations.' }, example: 'If we had more staff, we would open on Sundays.' },
  { title: { vi: 'Bị động với các thì', en: 'Passive in other tenses' }, rule: { vi: 'Has been + V3, will be + V3, is being + V3, can be + V3.', en: 'Has been + past participle, will be, is being, can be + past participle.' }, example: 'The schedule has been updated.' },
  { title: { vi: 'Mệnh đề quan hệ whose/where và rút gọn', en: 'Relative clauses whose/where and reduced forms' }, rule: { vi: 'Whose + danh từ chỉ sở hữu; where cho nơi chốn; rút gọn bằng V-ing (chủ động) hoặc V3 (bị động).', en: 'Whose + noun for possession; where for places; reduce with -ing (active) or past participle (passive).' }, example: 'Applications received after Friday will not be accepted.' },
  { title: { vi: 'So sánh bằng và cấu trúc đặc biệt', en: 'As … as and special comparisons' }, rule: { vi: 'As + tính từ + as; the + so sánh hơn …, the + so sánh hơn …', en: 'As + adjective + as; the + comparative …, the + comparative …' }, example: 'The sooner you register, the cheaper the fee.' },
  { title: { vi: 'Liên từ kép', en: 'Paired conjunctions' }, rule: { vi: 'Both … and, either … or, neither … nor, not only … but also — hai vế cùng dạng.', en: 'Both … and, either … or, neither … nor, not only … but also — keep both parts parallel.' }, example: 'You can pay either online or at the counter.' },
  { title: { vi: 'Từ nối trong Part 6', en: 'Linking words for Part 6' }, rule: { vi: 'However (đối lập), therefore (kết quả), in addition (bổ sung), for example (ví dụ) — đọc câu trước và sau chỗ trống.', en: 'However (contrast), therefore (result), in addition (adding), for example (example) — read the sentences around the gap.' }, example: 'The office will close early. Therefore, please submit forms by noon.' },
  { title: { vi: 'Ôn tập từ loại tổng hợp', en: 'Word forms review' }, rule: { vi: 'Xác định vị trí trống cần loại từ nào trước khi đọc nghĩa các lựa chọn.', en: 'Decide which word form the gap needs before reading the meanings of the options.' }, example: 'The proposal was carefully reviewed by the committee.' },
  { title: { vi: 'Chẩn đoán: thì động từ', en: 'Diagnostic: verb tenses' }, rule: { vi: 'Sau bài chẩn đoán, ôn lại các thì bạn chọn sai nhiều nhất.', en: 'After the diagnostic, review the tenses you missed most.' }, example: 'The client has requested a revised quote.' },
  { title: { vi: 'Ôn: từ loại', en: 'Review: word forms' }, rule: { vi: 'Luyện nhanh 20 câu từ loại mỗi ngày, mục tiêu dưới 20 giây mỗi câu.', en: 'Drill 20 word-form items a day, under 20 seconds each.' }, example: 'Our success depends on effective communication.' },
  { title: { vi: 'Ôn: giới từ và liên từ', en: 'Review: prepositions and conjunctions' }, rule: { vi: 'Ghi các cặp dễ nhầm vào sổ lỗi: despite/although, during/while, due to/because.', en: 'Log confusing pairs: despite/although, during/while, due to/because.' }, example: 'During the meeting, phones must be silent.' },
  { title: { vi: 'Ôn: đại từ và hòa hợp', en: 'Review: pronouns and agreement' }, rule: { vi: 'Kiểm tra chủ ngữ thật của câu trước khi chọn động từ hoặc đại từ.', en: 'Check the real subject before choosing the verb or pronoun.' }, example: 'Each of the participants receives a certificate.' },
  { title: { vi: 'Ôn: mệnh đề quan hệ và bị động', en: 'Review: relative clauses and passive' }, rule: { vi: 'Chủ ngữ là vật chịu tác động → bị động; danh từ chỉ người trước chỗ trống → who.', en: 'A thing receiving the action → passive; a person before the gap → who.' }, example: 'The report, which was published yesterday, is online.' },
  { title: { vi: 'Ôn: điều kiện và so sánh', en: 'Review: conditionals and comparisons' }, rule: { vi: 'Nhận diện if/unless/provided that và dấu hiệu so sánh (than, the most).', en: 'Spot if/unless/provided that and comparison signals (than, the most).' }, example: 'Unless we hear from you, the order will ship on Monday.' },
  { title: { vi: 'Ôn: từ nối Part 6', en: 'Review: Part 6 linking words' }, rule: { vi: 'Luyện câu chèn: câu đúng phải nối được ý câu trước và câu sau.', en: 'Practise sentence insertion: the right sentence links what comes before and after.' }, example: 'In addition, all staff must complete the safety training.' },
  { title: { vi: 'Ôn theo sổ lỗi', en: 'Review from your error log' }, rule: { vi: 'Chọn 3 lỗi ngữ pháp lặp lại nhiều nhất và làm lại các câu đã sai.', en: 'Pick the three most repeated grammar errors and redo the items you missed.' }, example: '—' },
  { title: { vi: 'Sổ lỗi: ngữ pháp Part 5', en: 'Error log: Part 5 grammar' }, rule: { vi: 'Làm lại toàn bộ câu Part 5 sai trong đề thử, viết lý do đúng bằng lời của bạn.', en: 'Redo every Part 5 item you missed in the mock test and write why the answer is right.' }, example: '—' },
  { title: { vi: 'Sổ lỗi: từ nối và câu chèn', en: 'Error log: linking and insertion' }, rule: { vi: 'Đọc lại các đoạn Part 6 sai, gạch chân từ khóa nối hai câu.', en: 'Reread the Part 6 texts you missed and underline the words that link the sentences.' }, example: '—' },
  { title: { vi: 'Sổ lỗi: bẫy từ vựng', en: 'Error log: vocabulary traps' }, rule: { vi: 'Ôn các cặp từ dễ nhầm (affect/effect, rise/raise) và collocation công việc.', en: 'Review confusing pairs (affect/effect, rise/raise) and workplace collocations.' }, example: 'Prices rose sharply. The company raised prices.' },
  { title: { vi: 'Tổng ôn trước kỳ thi', en: 'Final review before the test' }, rule: { vi: 'Ôn nhẹ, ngủ đủ, làm lại một phần đề với đúng thời gian thi.', en: 'Light review, enough sleep, and one timed section at real test pace.' }, example: '—' },
];

export type PartTip = { id: string; title: GuideText; tips: GuideText[] };

/** TOEIC Listening and Reading parts with the official counts and timing (ETS). */
export const toeicParts = [
  { part: 1, section: 'listening', questions: 6, name: { vi: 'Mô tả tranh', en: 'Photographs' } },
  { part: 2, section: 'listening', questions: 25, name: { vi: 'Hỏi – đáp', en: 'Question–response' } },
  { part: 3, section: 'listening', questions: 39, name: { vi: 'Hội thoại', en: 'Conversations' } },
  { part: 4, section: 'listening', questions: 30, name: { vi: 'Bài nói ngắn', en: 'Talks' } },
  { part: 5, section: 'reading', questions: 30, name: { vi: 'Hoàn thành câu', en: 'Incomplete sentences' } },
  { part: 6, section: 'reading', questions: 16, name: { vi: 'Hoàn thành đoạn văn', en: 'Text completion' } },
  { part: 7, section: 'reading', questions: 54, name: { vi: 'Đọc hiểu (đoạn đơn, kép, ba)', en: 'Reading comprehension (single and multiple passages)' } },
] as const;

export const strategyTips: Record<string, PartTip> = {
  'format': { id: 'format', title: { vi: 'Cấu trúc đề TOEIC Listening & Reading', en: 'TOEIC Listening & Reading format' }, tips: [
    { vi: '200 câu trắc nghiệm, khoảng 2 giờ: Listening 100 câu trong 45 phút, Reading 100 câu trong 75 phút.', en: '200 multiple-choice items in about two hours: Listening 100 items in 45 minutes, Reading 100 items in 75 minutes.' },
    { vi: 'Điểm mỗi phần 5–495, tổng 10–990. Không trừ điểm câu sai, nên không bỏ trống câu nào.', en: 'Each section scores 5–495, total 10–990. Wrong answers are not penalised, so never leave a blank.' },
    { vi: '650 thường cần khoảng 350 Listening và 300 Reading; đây là ước tính, không phải cam kết.', en: '650 usually means about 350 Listening and 300 Reading; this is an estimate, not a promise.' },
  ] },
  'part1': { id: 'part1', title: { vi: 'Part 1 · Mô tả tranh', en: 'Part 1 · Photographs' }, tips: [
    { vi: 'Nhìn tranh trước khi nghe: ai, đang làm gì, vật ở đâu.', en: 'Scan the photo first: who, doing what, where things are.' },
    { vi: 'Loại đáp án có từ đúng nhưng hành động sai, hoặc nói đến thứ không có trong tranh.', en: 'Drop options with the right word but the wrong action, or things not in the photo.' },
    { vi: 'Chú ý bị động tiếp diễn: “is being cleaned” cần có người đang làm.', en: 'Watch passive progressive: “is being cleaned” needs someone doing it now.' },
  ] },
  'part2': { id: 'part2', title: { vi: 'Part 2 · Hỏi – đáp', en: 'Part 2 · Question–response' }, tips: [
    { vi: 'Bắt chặt từ để hỏi đầu câu (Who, When, Where, Why…) — đó là chìa khóa.', en: 'Catch the question word at the start (Who, When, Where, Why…) — it decides the answer.' },
    { vi: 'Cẩn thận đáp án lặp lại âm hoặc từ trong câu hỏi; thường là bẫy.', en: 'Distrust options that repeat sounds or words from the question; they are often traps.' },
    { vi: 'Câu trả lời gián tiếp (“I’ll check with Ana”) thường đúng ở mức B1.', en: 'Indirect answers (“I’ll check with Ana”) are often right at B1 level.' },
  ] },
  'part3': { id: 'part3', title: { vi: 'Part 3 · Hội thoại', en: 'Part 3 · Conversations' }, tips: [
    { vi: 'Đọc trước 3 câu hỏi trong lúc nghe hướng dẫn; gạch chân từ khóa.', en: 'Read the three questions ahead while the directions play; underline key words.' },
    { vi: 'Câu hỏi thường theo thứ tự hội thoại: đầu – giữa – cuối.', en: 'Questions usually follow the conversation: beginning, middle, end.' },
    { vi: 'Đáp án đúng hay diễn đạt lại (paraphrase) chứ không lặp nguyên từ.', en: 'Correct options usually paraphrase rather than repeat the words.' },
  ] },
  'part4': { id: 'part4', title: { vi: 'Part 4 · Bài nói ngắn', en: 'Part 4 · Talks' }, tips: [
    { vi: 'Xác định loại bài nói (thông báo, tin nhắn thoại, quảng cáo) ngay câu đầu.', en: 'Identify the talk type (announcement, voicemail, advert) from the first sentence.' },
    { vi: 'Câu hỏi “What will the listener do next?” thường nằm ở cuối bài.', en: '“What will the listener do next?” is usually answered at the end.' },
    { vi: 'Câu hỏi ý định người nói (“Why does the speaker say…?”) cần hiểu ngữ cảnh, không chỉ nghĩa đen.', en: 'Speaker-intent questions need the context, not only the literal meaning.' },
  ] },
  'part5': { id: 'part5', title: { vi: 'Part 5 · Hoàn thành câu', en: 'Part 5 · Incomplete sentences' }, tips: [
    { vi: 'Nhìn 4 lựa chọn trước: cùng gốc từ khác đuôi → câu từ loại, làm nhanh không cần dịch cả câu.', en: 'Look at the options first: same root, different endings → a word-form item; no need to translate.' },
    { vi: 'Mục tiêu dưới 20 giây mỗi câu để dành thời gian cho Part 7.', en: 'Aim for under 20 seconds an item to save time for Part 7.' },
    { vi: 'Câu từ vựng: đọc cả câu, chú ý collocation (make a decision, meet a deadline).', en: 'Vocabulary items: read the whole sentence and look for collocations (make a decision, meet a deadline).' },
  ] },
  'part6': { id: 'part6', title: { vi: 'Part 6 · Hoàn thành đoạn văn', en: 'Part 6 · Text completion' }, tips: [
    { vi: 'Đọc câu trước và sau chỗ trống; nhiều câu cần ngữ cảnh cả đoạn.', en: 'Read the sentences before and after the gap; many items need the whole text.' },
    { vi: 'Câu chèn: chọn câu nối được ý và có từ chỉ (this, these, such) khớp với câu trước.', en: 'Sentence insertion: pick the one whose reference words (this, these, such) match what comes before.' },
    { vi: 'Thì của động từ phụ thuộc thời gian trong đoạn (ngày gửi email, sự kiện sắp tới).', en: 'Verb tense depends on the time in the text (email date, upcoming event).' },
  ] },
  'part7': { id: 'part7', title: { vi: 'Part 7 · Đọc hiểu', en: 'Part 7 · Reading comprehension' }, tips: [
    { vi: 'Đọc câu hỏi trước, rồi tìm (scan) tên riêng, số, ngày trong đoạn.', en: 'Read the questions first, then scan for names, numbers and dates.' },
    { vi: 'Đoạn kép/ba: câu hỏi nối thông tin giữa hai văn bản — ghi chú văn bản nào chứa ý nào.', en: 'Double/triple passages: some items connect two texts — note which text holds what.' },
    { vi: 'Câu “NOT true/mentioned”: loại dần từng đáp án có trong bài.', en: '“NOT true/mentioned”: eliminate each option you find in the text.' },
  ] },
  'timing': { id: 'timing', title: { vi: 'Quản lý thời gian Reading 75 phút', en: 'Managing the 75-minute Reading section' }, tips: [
    { vi: 'Gợi ý: Part 5 khoảng 10 phút, Part 6 khoảng 8 phút, còn lại cho Part 7.', en: 'Suggested split: Part 5 about 10 minutes, Part 6 about 8, the rest for Part 7.' },
    { vi: 'Câu quá khó: đoán, đánh dấu và đi tiếp; quay lại nếu còn giờ.', en: 'Too hard? Guess, mark it and move on; come back if time remains.' },
    { vi: 'Luyện đề luôn bấm giờ đúng như thi thật.', en: 'Always time your practice exactly like the real test.' },
  ] },
  'errors': { id: 'errors', title: { vi: 'Sổ lỗi', en: 'Error log' }, tips: [
    { vi: 'Mỗi câu sai ghi: Part, loại lỗi (từ vựng, ngữ pháp, nghe nhầm, hết giờ), đáp án đúng và lý do.', en: 'For each miss write: Part, error type (vocabulary, grammar, mishearing, time), the right answer and why.' },
    { vi: 'Cuối tuần đếm loại lỗi nhiều nhất và dành tuần sau để sửa nó.', en: 'At the end of the week count the most common error type and spend next week fixing it.' },
    { vi: 'Làm lại câu sai sau 3 ngày mà không nhìn đáp án.', en: 'Redo missed items three days later without looking at the key.' },
  ] },
};

export type StageGuide = { goal: GuideText; routine: GuideText; focus: GuideText[] };

/** Stage guidance shown on the path (targets are estimates from the plan, not promises). */
export const stageGuides: Record<string, StageGuide> = {
  '1A': {
    goal: { vi: 'Đọc đúng 44 âm IPA, nắm khoảng 500 từ thông dụng nhất và nói được câu đơn giản về bản thân.', en: 'Read the 44 IPA sounds, know the 500 most common words and say simple sentences about yourself.' },
    routine: { vi: 'Mỗi ngày khoảng 1 giờ: 15 phút từ vựng, 20 phút phát âm, 15 phút ngữ pháp, 10 phút đọc hoặc viết.', en: 'About an hour a day: 15 min vocabulary, 20 min pronunciation, 15 min grammar, 10 min reading or writing.' },
    focus: [
      { vi: 'Học từ theo bộ: làm bài Dễ trước, ngày hôm sau làm bài Khó.', en: 'Study word sets: Easy practice first, Hard practice the next day.' },
      { vi: 'Nghe mẫu và nói to theo; ghi âm để so sánh.', en: 'Listen to the model and say it aloud; record yourself to compare.' },
      { vi: 'Chưa cần học đề TOEIC ở chặng này.', en: 'No TOEIC test practice yet at this stage.' },
    ],
  },
  '1B': {
    goal: { vi: 'Tích lũy khoảng 1.200 từ, nghe hiểu hội thoại ngắn đời thường và viết được email ngắn.', en: 'Reach about 1,200 words, follow short everyday conversations and write short emails.' },
    routine: { vi: 'Mỗi ngày khoảng 1 giờ: 15 phút từ vựng, 15 phút ngữ pháp, 20 phút nghe (nghe – đọc transcript – nghe lại), 10 phút đọc.', en: 'About an hour a day: 15 min vocabulary, 15 min grammar, 20 min listening (listen, read the transcript, listen again), 10 min reading.' },
    focus: [
      { vi: 'Nghe chủ động: nghe 1 lần, chép chính tả câu khó, rồi nói theo (shadowing).', en: 'Active listening: listen once, dictate the hard sentences, then shadow.' },
      { vi: 'Ôn lại các bài cũ ở chế độ khác (chép chính tả, điền từ) là cách luyện tốt.', en: 'Redoing earlier lessons in another mode (dictation, gap fill) is good practice.' },
      { vi: 'Bắt đầu sổ lỗi: ghi mọi lỗi ngữ pháp bạn gặp.', en: 'Start an error log: note every grammar mistake you make.' },
    ],
  },
  '1C': {
    goal: { vi: 'Làm quen cả 7 Part của đề TOEIC ở mức dễ; mục tiêu ước tính khoảng 450.', en: 'Get to know all seven TOEIC parts at an easy level; estimated target about 450.' },
    routine: { vi: 'Mỗi ngày khoảng 1 giờ: 15 phút từ vựng TOEIC, 15 phút ngữ pháp Part 5, 20 phút nghe theo Part, 10 phút đọc theo Part.', en: 'About an hour a day: 15 min TOEIC vocabulary, 15 min Part 5 grammar, 20 min listening by part, 10 min reading by part.' },
    focus: [
      { vi: 'Mỗi tuần học một Part: đọc hướng dẫn chiến thuật rồi làm bài tương ứng.', en: 'One part per week: read the strategy guide, then do the matching lesson.' },
      { vi: 'Bấm giờ từng phần nhỏ để quen tốc độ.', en: 'Time each small section to get used to the pace.' },
      { vi: 'Cuối chặng làm một đề mẫu để biết mình đang ở đâu.', en: 'Take a sample test at the end of the stage to see where you are.' },
    ],
  },
  '2T-a': {
    goal: { vi: 'Lên B1: nắm ngữ pháp Part 5 mức B1, câu chèn Part 6, đoạn kép/ba Part 7 và từ vựng TOEIC.', en: 'Reach B1: Part 5 grammar at B1, Part 6 insertion, Part 7 multiple passages and TOEIC vocabulary.' },
    routine: { vi: 'Mỗi ngày 1–1,5 giờ: 20 phút từ vựng TOEIC, 20 phút ngữ pháp, 25 phút nghe Part 2–4, 20 phút đọc Part 7.', en: '1–1.5 hours a day: 20 min TOEIC vocabulary, 20 min grammar, 25 min Part 2–4 listening, 20 min Part 7 reading.' },
    focus: [
      { vi: 'Ưu tiên câu trả lời gián tiếp ở Part 2 và câu hỏi ý định người nói ở Part 3–4.', en: 'Focus on indirect answers in Part 2 and speaker-intent questions in Parts 3–4.' },
      { vi: 'Part 5 dưới 20 giây mỗi câu.', en: 'Part 5 under 20 seconds an item.' },
      { vi: 'Mỗi tuần ghi sổ lỗi và sửa loại lỗi nhiều nhất.', en: 'Keep the error log every week and fix the most common error type.' },
    ],
  },
  '2T-b': {
    goal: { vi: 'Lịch 8 tuần đến 650: chẩn đoán, luyện theo cụm Part, bấm giờ và làm đề đầy đủ.', en: 'Eight weeks to 650: diagnostic, practice by groups of parts, timed sets and a full test.' },
    routine: { vi: 'Mỗi ngày 1,5–2 giờ; mỗi tuần ít nhất một phần đề bấm giờ.', en: '1.5–2 hours a day; at least one timed section every week.' },
    focus: [
      { vi: 'Tuần 41 làm đề chẩn đoán, tuần 42–43 Part 1, 2, 5; tuần 44–45 Part 3, 4, 6, 7.', en: 'Week 41 diagnostic; weeks 42–43 Parts 1, 2, 5; weeks 44–45 Parts 3, 4, 6, 7.' },
      { vi: 'Tuần 46–47 bấm giờ và chữa lỗi; tuần 48 làm đề đầy đủ.', en: 'Weeks 46–47 timed practice and error fixing; week 48 a full test.' },
      { vi: 'App chưa có đề đầy đủ: dùng đề mẫu chính thức của ETS cho các buổi thi thử.', en: 'The app has no full test yet: use the official ETS sample test for mock sessions.' },
    ],
  },
  '2T-c': {
    goal: { vi: 'Sửa các lỗi lặp lại và làm đề lần hai; chọn ngày thi khi kết quả ổn định.', en: 'Fix recurring errors, take a second full test and book the exam when results are stable.' },
    routine: { vi: 'Mỗi ngày 1–1,5 giờ ôn theo sổ lỗi; ngày cuối nghỉ ngơi.', en: '1–1.5 hours a day from your error log; rest on the last day.' },
    focus: [
      { vi: 'Làm lại câu sai sau vài ngày không nhìn đáp án.', en: 'Redo missed items a few days later without the key.' },
      { vi: 'Giữ nhịp từ vựng: ôn lại bộ TOEIC đã học bằng bài Khó.', en: 'Keep vocabulary going: redo TOEIC sets with Hard practice.' },
      { vi: 'Phần Speaking/Writing TOEIC là bài thi riêng (0–200), không tính vào 650.', en: 'TOEIC Speaking/Writing is a separate test (0–200), not part of the 650.' },
    ],
  },
};
