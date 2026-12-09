/**
 * COURSE-005-AC3: short paraphrases of the public IELTS band descriptors (Writing, updated May 2023; Speaking) for
 * bands 5, 6 and 7, the range of the 6.5 track. They are our own wording for self-review, not the official text: the
 * links go to the full descriptors. No band is computed from them.
 * Sources (harness/english-path-plan.md section 9): ielts.org Writing band descriptors PDF; the Speaking descriptors
 * (public version, Cambridge English copy).
 */
type Text = { en: string; vi: string; es: string };
export type Descriptor = { id: string; name: Text; bands: Record<5 | 6 | 7, Text> };

export const WRITING_DESCRIPTORS_URL = "https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf";
export const SPEAKING_DESCRIPTORS_URL = "https://assets.cambridgeenglish.org/webinars/ielts-speaking-band-descriptors.pdf";

export const writingDescriptors: Descriptor[] = [
  { id: "task", name: { en: "Task achievement (Task 1) / Task response (Task 2)", vi: "Hoàn thành yêu cầu (Task 1) / Trả lời đề (Task 2)", es: "Cumplimiento de la tarea (Task 1) / Respuesta a la tarea (Task 2)" }, bands: {
    5: { en: "Deals with the task only in part; the position or the main ideas are unclear at times and not well developed.", vi: "Chỉ đáp ứng một phần đề; quan điểm hoặc ý chính đôi lúc không rõ và chưa được phát triển.", es: "Trata la tarea solo en parte; la postura o las ideas principales a veces no están claras y apenas se desarrollan." },
    6: { en: "Covers every part of the task, some more fully than others; the position is relevant but some ideas are not developed enough.", vi: "Trả lời mọi phần của đề, có phần kỹ hơn phần khác; quan điểm phù hợp nhưng vài ý chưa được phát triển đủ.", es: "Cubre todas las partes de la tarea, unas mejor que otras; la postura es pertinente, pero algunas ideas no se desarrollan lo suficiente." },
    7: { en: "Covers every part; the position (or the overview in Task 1) is clear throughout and the main ideas are extended and supported.", vi: "Trả lời mọi phần; quan điểm (hoặc đoạn tổng quan ở Task 1) rõ ràng suốt bài, ý chính được mở rộng và có dẫn chứng.", es: "Cubre todas las partes; la postura (o la visión general en Task 1) es clara de principio a fin y las ideas principales se amplían y se apoyan." },
  } },
  { id: "coherence", name: { en: "Coherence and cohesion", vi: "Mạch lạc và liên kết", es: "Coherencia y cohesión" }, bands: {
    5: { en: "Some organisation, but the ideas do not always move forward; linking words are few, wrong or repeated, and paragraphs may be missing.", vi: "Có sắp xếp nhưng ý chưa luôn tiến triển; từ nối ít, sai hoặc lặp, có thể thiếu chia đoạn.", es: "Hay cierta organización, pero las ideas no siempre avanzan; los conectores son pocos, erróneos o repetidos, y puede faltar división en párrafos." },
    6: { en: "Ideas are arranged with a clear overall progression; linking works but can be mechanical, and paragraphs are not always logical.", vi: "Ý được sắp xếp với mạch tiến triển rõ; từ nối có tác dụng nhưng có thể máy móc, chia đoạn chưa luôn hợp lý.", es: "Las ideas siguen una progresión clara; los conectores funcionan, aunque a veces de forma mecánica, y los párrafos no siempre son lógicos." },
    7: { en: "Ideas progress logically throughout; a range of linking devices is used, with some over- or under-use; each paragraph has a clear central topic.", vi: "Ý tiến triển hợp lý suốt bài; dùng nhiều kiểu liên kết, đôi khi thừa hoặc thiếu; mỗi đoạn có chủ đề chính rõ ràng.", es: "Las ideas avanzan con lógica en todo el texto; usa variedad de conectores, con algún exceso o carencia; cada párrafo tiene un tema central claro." },
  } },
  { id: "lexical", name: { en: "Lexical resource", vi: "Vốn từ vựng", es: "Recursos léxicos" }, bands: {
    5: { en: "A limited range of words, just enough for the task; spelling or word-form errors are noticeable and may make reading harder.", vi: "Vốn từ hạn chế, vừa đủ cho đề; lỗi chính tả hoặc dạng từ dễ thấy và có thể gây khó đọc.", es: "Un vocabulario limitado, justo suficiente; los errores de ortografía o de forma de las palabras se notan y pueden dificultar la lectura." },
    6: { en: "An adequate range; tries less common words with some mistakes; spelling and word-form errors do not stop the reader understanding.", vi: "Vốn từ đủ dùng; có thử từ ít phổ biến nhưng còn sai; lỗi chính tả, dạng từ không làm người đọc khó hiểu.", es: "Un vocabulario adecuado; intenta palabras menos comunes con algunos errores; los fallos de ortografía y forma no impiden entender." },
    7: { en: "Enough range to be flexible and precise; uses some less common words and collocations with awareness of style; only occasional errors.", vi: "Vốn từ đủ để linh hoạt và chính xác; dùng một số từ và kết hợp từ ít phổ biến, có ý thức về văn phong; chỉ thỉnh thoảng sai.", es: "Vocabulario suficiente para ser flexible y preciso; usa algunas palabras y colocaciones menos comunes con conciencia del registro; solo errores ocasionales." },
  } },
  { id: "grammar", name: { en: "Grammatical range and accuracy", vi: "Độ đa dạng và chính xác ngữ pháp", es: "Variedad y corrección gramatical" }, bands: {
    5: { en: "A limited range of structures; complex sentences are tried but are less accurate than simple ones; errors are frequent and can cause difficulty.", vi: "Cấu trúc hạn chế; có thử câu phức nhưng kém chính xác hơn câu đơn; lỗi thường xuyên và có thể gây khó hiểu.", es: "Pocas estructuras; intenta oraciones complejas, pero son menos correctas que las simples; los errores son frecuentes y pueden dificultar la comprensión." },
    6: { en: "A mix of simple and complex sentences; some grammar and punctuation errors, which rarely make the meaning unclear.", vi: "Kết hợp câu đơn và câu phức; có lỗi ngữ pháp và dấu câu nhưng hiếm khi làm nghĩa không rõ.", es: "Mezcla de oraciones simples y complejas; algunos errores de gramática y puntuación que rara vez oscurecen el significado." },
    7: { en: "A variety of complex structures; many sentences are error-free and control is good, although a few errors remain.", vi: "Nhiều cấu trúc phức; nhiều câu không lỗi và kiểm soát tốt, dù vẫn còn vài lỗi.", es: "Variedad de estructuras complejas; muchas oraciones sin errores y buen control, aunque quedan algunos fallos." },
  } },
];

export const speakingDescriptors: Descriptor[] = [
  { id: "fluency", name: { en: "Fluency and coherence", vi: "Độ trôi chảy và mạch lạc", es: "Fluidez y coherencia" }, bands: {
    5: { en: "Keeps going but with repetition, self-correction or slow speech; overuses some linking words; simple talk is fluent, harder ideas cause problems.", vi: "Nói được tiếp nhưng lặp, tự sửa hoặc chậm; lạm dụng vài từ nối; nói chuyện đơn giản thì trôi chảy, ý khó hơn thì gặp khó.", es: "Mantiene el discurso, pero con repeticiones, autocorrecciones o lentitud; abusa de algunos conectores; lo simple es fluido, lo complejo cuesta." },
    6: { en: "Willing to speak at length, though repetition or hesitation sometimes breaks the thread; linking words are not always used well.", vi: "Sẵn sàng nói dài, dù đôi lúc lặp hoặc ngập ngừng làm đứt mạch; từ nối chưa luôn dùng đúng.", es: "Está dispuesto a hablar extensamente, aunque la repetición o la duda a veces rompen el hilo; los conectores no siempre son adecuados." },
    7: { en: "Speaks at length without noticeable effort or losing the thread; some hesitation while searching for language; flexible linking.", vi: "Nói dài mà không thấy gắng sức hay mất mạch; đôi lúc ngập ngừng khi tìm từ; liên kết linh hoạt.", es: "Habla extensamente sin esfuerzo visible ni perder el hilo; alguna duda al buscar palabras; conectores flexibles." },
  } },
  { id: "lexical", name: { en: "Lexical resource", vi: "Vốn từ vựng", es: "Recursos léxicos" }, bands: {
    5: { en: "Manages familiar and unfamiliar topics with little flexibility; tries to paraphrase with mixed success.", vi: "Xoay xở được chủ đề quen và lạ nhưng thiếu linh hoạt; có thử diễn đạt lại, lúc được lúc không.", es: "Se defiende con temas conocidos y desconocidos, con poca flexibilidad; intenta parafrasear con éxito desigual." },
    6: { en: "Enough vocabulary to talk at length and make the meaning clear, despite some wrong choices; usually paraphrases successfully.", vi: "Đủ từ để nói dài và làm rõ ý dù có lúc dùng từ chưa hợp; thường diễn đạt lại được.", es: "Vocabulario suficiente para hablar extensamente y hacerse entender, pese a algunas elecciones poco adecuadas; suele parafrasear bien." },
    7: { en: "Uses vocabulary flexibly on many topics, including some less common and idiomatic words, with some wrong choices; paraphrases well.", vi: "Dùng từ linh hoạt với nhiều chủ đề, có cả từ ít phổ biến và thành ngữ, đôi khi chưa hợp; diễn đạt lại tốt.", es: "Usa el vocabulario con flexibilidad en muchos temas, incluidas palabras menos comunes e idiomáticas, con algún desacierto; parafrasea bien." },
  } },
  { id: "grammar", name: { en: "Grammatical range and accuracy", vi: "Độ đa dạng và chính xác ngữ pháp", es: "Variedad y corrección gramatical" }, bands: {
    5: { en: "Basic sentences are fairly accurate; complex structures are few and usually contain errors.", vi: "Câu cơ bản khá chính xác; ít câu phức và thường có lỗi.", es: "Las oraciones básicas son bastante correctas; hay pocas estructuras complejas y suelen tener errores." },
    6: { en: "A mix of simple and complex structures with limited flexibility; frequent mistakes in complex sentences rarely block understanding.", vi: "Kết hợp câu đơn và câu phức nhưng chưa linh hoạt; câu phức hay sai nhưng hiếm khi gây khó hiểu.", es: "Mezcla estructuras simples y complejas con poca flexibilidad; los errores frecuentes en las complejas rara vez impiden entender." },
    7: { en: "A range of complex structures used with some flexibility; many sentences are error-free, though some mistakes remain.", vi: "Dùng nhiều cấu trúc phức khá linh hoạt; nhiều câu không lỗi, dù vẫn còn vài lỗi.", es: "Variedad de estructuras complejas con cierta flexibilidad; muchas oraciones sin errores, aunque quedan algunos." },
  } },
  { id: "pronunciation", name: { en: "Pronunciation", vi: "Phát âm", es: "Pronunciación" }, bands: {
    5: { en: "Has the strengths of band 4 and some of band 6: often understood, but some sounds or stress cause strain.", vi: "Có điểm mạnh của band 4 và một phần của band 6: thường hiểu được nhưng vài âm hoặc trọng âm khiến người nghe phải cố.", es: "Tiene los puntos fuertes de la banda 4 y algunos de la 6: se entiende a menudo, pero algunos sonidos o acentos exigen esfuerzo." },
    6: { en: "Uses a range of features (stress, rhythm, intonation) with mixed control; generally easy to understand, though some words reduce clarity.", vi: "Dùng nhiều đặc điểm (trọng âm, nhịp, ngữ điệu) nhưng kiểm soát chưa đều; nhìn chung dễ hiểu dù vài từ làm giảm độ rõ.", es: "Usa varios rasgos (acento, ritmo, entonación) con control desigual; en general se entiende bien, aunque algunas palabras restan claridad." },
    7: { en: "Has the strengths of band 6 and some of band 8: easy to understand throughout, with only occasional lapses.", vi: "Có điểm mạnh của band 6 và một phần của band 8: dễ hiểu suốt bài, chỉ thỉnh thoảng sơ suất.", es: "Tiene los puntos fuertes de la banda 6 y algunos de la 8: se entiende con facilidad, con fallos solo ocasionales." },
  } },
];
