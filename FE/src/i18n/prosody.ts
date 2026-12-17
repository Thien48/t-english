import type { Locale } from "./messages";

// IPA-009 drill UI copy. Drill titles and rules live with the content in features/ipa/prosody.ts.
type Copy = {
  open: string; eyebrow: string; title: string; description: string; back: string; voice: string; voiceLimited: string;
  sections: Record<"word" | "sentence" | "linking", string>; items: (count: number) => string; start: string;
  progress: (current: number, total: number) => string; listen: string; listening: string; audioError: string;
  question: { syllable: (word: string) => string; mainStress: string; weakForm: (word: string) => string; linkPlace: string; linkSound: string };
  context: string; check: string; next: string; finish: string; correct: string; incorrect: string; answer: string;
  practice: string; practiceHint: string; mine: string; result: (score: number, total: number) => string; retry: string; session: string; choose: string;
};

export const prosodyCopy: Record<Locale, Copy> = {
  vi: {
    open: "Trọng âm & nối âm", eyebrow: "PHÁT ÂM · NGỮ ĐIỆU", title: "Trọng âm và nối âm", description: "Luyện trọng âm từ, trọng âm câu, dạng yếu và cách nối từ. Nghe, chọn đáp án rồi tự ghi âm để so sánh.",
    back: "Quay lại Phát âm IPA", voice: "Âm thanh dùng giọng đọc tiếng Anh-Anh có sẵn trên trình duyệt, không phải giọng người thật; giọng có thể khác nhau giữa các thiết bị.",
    voiceLimited: "Giọng trình duyệt thường không nhấn để đối chiếu. Hãy chọn theo ý nghĩa của câu trả lời, rồi tự đọc có nhấn.",
    sections: { word: "Trọng âm từ", sentence: "Trọng âm câu và dạng yếu", linking: "Nối âm" }, items: count => `${count} câu`, start: "Bắt đầu luyện",
    progress: (current, total) => `Câu ${current}/${total}`, listen: "Nghe mẫu", listening: "Đang phát…", audioError: "Trình duyệt này chưa phát được giọng đọc. Bạn vẫn có thể đọc câu và chọn đáp án.",
    question: { syllable: word => `Âm tiết nào của “${word}” được nhấn?`, mainStress: "Từ nào mang trọng âm chính?", weakForm: word => `Ở câu này, “${word}” được đọc thế nào?`, linkPlace: "Các từ được nối ở đâu?", linkSound: "Âm nào nối hai từ này?" },
    context: "Câu hỏi", check: "Kiểm tra", next: "Câu tiếp", finish: "Xem kết quả", correct: "Đúng", incorrect: "Chưa đúng", answer: "Đáp án",
    practice: "Tự đọc và so sánh", practiceHint: "Ghi âm chỉ giữ trong bộ nhớ khi đang mở bài, không tải lên và không chấm điểm.", mine: "Nghe bản ghi của tôi",
    result: (score, total) => `Kết quả: ${score}/${total} đúng`, retry: "Luyện lại", session: "Kết quả chỉ giữ trong lần luyện này, không lưu lại.", choose: "Chọn một đáp án",
  },
  en: {
    open: "Stress & linking", eyebrow: "PRONUNCIATION · RHYTHM", title: "Stress and linking", description: "Practise word stress, sentence stress, weak forms and linking. Listen, choose, then record yourself to compare.",
    back: "Back to IPA", voice: "Audio uses your browser's built-in British English voice, not a human recording; it can differ between devices.",
    voiceLimited: "Browser voices rarely stress for contrast. Choose from the meaning of the reply, then say it yourself with the stress.",
    sections: { word: "Word stress", sentence: "Sentence stress and weak forms", linking: "Linking" }, items: count => `${count} items`, start: "Start drill",
    progress: (current, total) => `Item ${current}/${total}`, listen: "Listen", listening: "Playing…", audioError: "This browser could not play the voice. You can still read the item and choose an answer.",
    question: { syllable: word => `Which syllable of “${word}” is stressed?`, mainStress: "Which word carries the main stress?", weakForm: word => `How is “${word}” said in this sentence?`, linkPlace: "Where do the words join?", linkSound: "Which sound joins the two words?" },
    context: "Question", check: "Check", next: "Next item", finish: "See results", correct: "Correct", incorrect: "Not quite", answer: "Answer",
    practice: "Say it and compare", practiceHint: "Recordings stay in memory only while this drill is open; they are not uploaded or scored.", mine: "Play my recording",
    result: (score, total) => `Result: ${score}/${total} correct`, retry: "Practise again", session: "Results are kept for this session only and are not saved.", choose: "Choose one answer",
  },
  es: {
    open: "Acento y enlace", eyebrow: "PRONUNCIACIÓN · RITMO", title: "Acento y enlace", description: "Practica el acento de palabra y de frase, las formas débiles y el enlace. Escucha, elige y grábate para comparar.",
    back: "Volver a IPA", voice: "El audio usa la voz de inglés británico integrada en tu navegador, no una grabación humana; puede variar entre dispositivos.",
    voiceLimited: "Las voces del navegador casi nunca marcan el contraste. Elige según el significado de la respuesta y luego dila tú con el acento.",
    sections: { word: "Acento de palabra", sentence: "Acento de frase y formas débiles", linking: "Enlace" }, items: count => `${count} ítems`, start: "Empezar",
    progress: (current, total) => `Ítem ${current}/${total}`, listen: "Escuchar", listening: "Reproduciendo…", audioError: "Este navegador no pudo reproducir la voz. Aun así puedes leer el ítem y elegir una respuesta.",
    question: { syllable: word => `¿Qué sílaba de “${word}” lleva el acento?`, mainStress: "¿Qué palabra lleva el acento principal?", weakForm: word => `¿Cómo se pronuncia “${word}” en esta frase?`, linkPlace: "¿Dónde se unen las palabras?", linkSound: "¿Qué sonido une las dos palabras?" },
    context: "Pregunta", check: "Comprobar", next: "Siguiente", finish: "Ver resultados", correct: "Correcto", incorrect: "No es correcto", answer: "Respuesta",
    practice: "Dilo y compara", practiceHint: "Las grabaciones solo se guardan en memoria mientras el ejercicio está abierto; no se suben ni se puntúan.", mine: "Escuchar mi grabación",
    result: (score, total) => `Resultado: ${score}/${total} correctas`, retry: "Practicar de nuevo", session: "Los resultados solo se guardan durante esta sesión.", choose: "Elige una respuesta",
  },
  ja: {
    open: "強勢とリンキング", eyebrow: "発音 · リズム", title: "強勢とリンキング", description: "語の強勢、文の強勢、弱形、音のつながりを練習します。聞いて選び、自分の声を録音して比べましょう。",
    back: "IPA 発音に戻る", voice: "音声はブラウザー内蔵のイギリス英語の音声で、人の録音ではありません。端末によって聞こえ方が異なります。",
    voiceLimited: "ブラウザーの音声は対比の強勢をほとんど表現しません。答えの意味から選び、強勢をつけて自分で言ってみましょう。",
    sections: { word: "語の強勢", sentence: "文の強勢と弱形", linking: "リンキング" }, items: count => `${count} 問`, start: "練習を始める",
    progress: (current, total) => `${current}/${total} 問目`, listen: "聞く", listening: "再生中…", audioError: "このブラウザーでは音声を再生できませんでした。問題を読んで答えを選ぶことはできます。",
    question: { syllable: word => `“${word}” のどの音節に強勢がありますか？`, mainStress: "主な強勢がある語はどれですか？", weakForm: word => `この文で “${word}” はどう発音しますか？`, linkPlace: "どこで語がつながりますか？", linkSound: "2つの語をつなぐ音はどれですか？" },
    context: "質問", check: "答え合わせ", next: "次の問題", finish: "結果を見る", correct: "正解", incorrect: "不正解", answer: "正解",
    practice: "言ってみて比べる", practiceHint: "録音はこの練習を開いている間だけメモリに保持され、送信も採点もされません。", mine: "自分の録音を聞く",
    result: (score, total) => `結果：${score}/${total} 問正解`, retry: "もう一度練習", session: "結果はこの練習の間だけ保持され、保存されません。", choose: "答えを1つ選んでください",
  },
};

/** $option-feedback: why a chosen wrong option is wrong, computed from the drill type (no stored notes). */
type ProsodyNotes = {
  syllable: (chosen: string, ipa: string) => string; mainStress: (chosen: string) => string;
  weakChosen: (chosen: string) => string; strongChosen: (chosen: string) => string; linkPlace: (chosen: string) => string;
  linkSound: Record<"/j/" | "/w/" | "/r/", string>;
};
export const prosodyOptionNotes: Record<Locale, ProsodyNotes> = {
  vi: {
    syllable: (chosen, ipa) => `“${chosen}” không phải âm tiết được nhấn; trong ${ipa}, dấu ˈ đứng ngay trước âm tiết mang trọng âm.`,
    mainStress: chosen => `“${chosen}” không mang thông tin mới hay ý đối lập trong câu này, nên không nhận trọng âm chính.`,
    weakChosen: chosen => `${chosen} là dạng yếu, chỉ dùng khi từ không được nhấn; ở câu này từ được nhấn hoặc đứng cuối câu.`,
    strongChosen: chosen => `${chosen} là dạng mạnh, chỉ dùng khi từ được nhấn hoặc đứng cuối câu; ở câu này từ không được nhấn.`,
    linkPlace: chosen => `Ở chỗ “${chosen}”, âm cuối và âm đầu không tạo điều kiện nối (phụ âm gặp nguyên âm, hai âm giống nhau hoặc nguyên âm gặp nguyên âm).`,
    linkSound: { "/j/": "/j/ chỉ chen vào sau nguyên âm kết thúc bằng /iː/, /eɪ/, /aɪ/, /ɔɪ/; từ đầu ở đây không kết thúc như vậy.", "/w/": "/w/ chỉ chen vào sau nguyên âm kết thúc bằng /uː/, /əʊ/, /aʊ/; từ đầu ở đây không kết thúc như vậy.", "/r/": "/r/ chỉ xuất hiện khi từ đầu viết có chữ r ở cuối (như far, here); từ đầu ở đây không có." },
  },
  en: {
    syllable: (chosen, ipa) => `“${chosen}” is not the stressed syllable; in ${ipa} the mark ˈ comes right before the stressed syllable.`,
    mainStress: chosen => `“${chosen}” is not the new or contrasting information in this sentence, so it does not take the main stress.`,
    weakChosen: chosen => `${chosen} is the weak form, used only when the word is unstressed; here the word is stressed or ends the sentence.`,
    strongChosen: chosen => `${chosen} is the strong form, used only when the word is stressed or ends the sentence; here it is unstressed.`,
    linkPlace: chosen => `At “${chosen}” the sounds do not link (no consonant before a vowel, no repeated sound, no vowel before a vowel).`,
    linkSound: { "/j/": "/j/ only joins after a vowel ending in /iː/, /eɪ/, /aɪ/ or /ɔɪ/; the first word here does not end like that.", "/w/": "/w/ only joins after a vowel ending in /uː/, /əʊ/ or /aʊ/; the first word here does not end like that.", "/r/": "/r/ only appears when the first word is spelled with a final r (far, here); this one is not." },
  },
  es: {
    syllable: (chosen, ipa) => `«${chosen}» no es la sílaba acentuada; en ${ipa} la marca ˈ va justo antes de la sílaba acentuada.`,
    mainStress: chosen => `«${chosen}» no es la información nueva ni el contraste de esta frase, así que no lleva el acento principal.`,
    weakChosen: chosen => `${chosen} es la forma débil, que se usa solo cuando la palabra no lleva acento; aquí lleva acento o cierra la frase.`,
    strongChosen: chosen => `${chosen} es la forma fuerte, que se usa solo cuando la palabra lleva acento o cierra la frase; aquí no lleva acento.`,
    linkPlace: chosen => `En «${chosen}» los sonidos no se enlazan (no hay consonante ante vocal, sonido repetido ni vocal ante vocal).`,
    linkSound: { "/j/": "/j/ solo se inserta tras una vocal que termina en /iː/, /eɪ/, /aɪ/ u /ɔɪ/; la primera palabra aquí no termina así.", "/w/": "/w/ solo se inserta tras una vocal que termina en /uː/, /əʊ/ o /aʊ/; la primera palabra aquí no termina así.", "/r/": "/r/ solo aparece cuando la primera palabra se escribe con r final (far, here); esta no la tiene." },
  },
  ja: {
    syllable: (chosen, ipa) => `「${chosen}」は強く読む音節ではありません。${ipa}では、ˈの記号が強く読む音節の直前にあります。`,
    mainStress: chosen => `「${chosen}」はこの文の新しい情報や対比の部分ではないので、主な強勢を受けません。`,
    weakChosen: chosen => `${chosen}は弱形で、強く読まないときだけ使います。この文ではその語が強く読まれるか文末にあります。`,
    strongChosen: chosen => `${chosen}は強形で、強く読むときや文末だけで使います。この文ではその語は強く読まれません。`,
    linkPlace: chosen => `「${chosen}」の位置では音がつながりません（子音＋母音、同じ音の連続、母音＋母音のどれでもありません）。`,
    linkSound: { "/j/": "/j/は/iː/、/eɪ/、/aɪ/、/ɔɪ/で終わる母音の後だけに入ります。ここの最初の語はそう終わっていません。", "/w/": "/w/は/uː/、/əʊ/、/aʊ/で終わる母音の後だけに入ります。ここの最初の語はそう終わっていません。", "/r/": "/r/は最初の語がrで終わるつづり（far、here）のときだけ現れます。この語は違います。" },
  },
};
