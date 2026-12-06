import type { LearningContentLocale } from "@/i18n/messages";

type Hint = Record<LearningContentLocale, string>;
const hint = (en: string, vi: string, es: string): Hint => ({ en, vi, es });

/**
 * A gap's bracket tag, such as “(negative)” or “(100%)”, is short English. These notes say in the learner's language what
 * the tag asks for, so a correct-looking answer of the wrong kind ("are" for a negative) is not a mystery.
 */
const tags: Record<string, Hint> = {
  "negative": hint("Write the negative form (with not or n't).", "Viết dạng phủ định (có not hoặc n't).", "Escribe la forma negativa (con not o n't)."),
  "negative promise": hint("Write the negative: you are promising not to do it.", "Viết dạng phủ định: bạn hứa sẽ không làm việc đó.", "Escribe el negativo: prometes no hacerlo."),
  "100%": hint("A frequency adverb: 100% means every time.", "Trạng từ tần suất: 100% nghĩa là lúc nào cũng vậy.", "Adverbio de frecuencia: 100 % significa siempre."),
  "0%": hint("A frequency adverb: 0% means not at any time.", "Trạng từ tần suất: 0% nghĩa là không bao giờ.", "Adverbio de frecuencia: 0 % significa nunca."),
  "give directions": hint("You are telling someone which way to go.", "Bạn đang chỉ đường cho ai đó.", "Estás diciendo a alguien por dónde ir."),
  "some / any": hint("Choose some or any.", "Chọn some hoặc any.", "Elige some o any."),
  "rule": hint("This is a rule: it is required.", "Đây là quy định: bắt buộc phải làm.", "Es una norma: es obligatorio."),
  "it is forbidden": hint("It is forbidden: it must not be done.", "Việc này bị cấm.", "Está prohibido."),
  "many teachers": hint("The possessive of a plural noun (many teachers).", "Sở hữu cách của danh từ số nhiều (nhiều giáo viên).", "El posesivo de un sustantivo plural (varios profesores)."),
  "pronoun": hint("Use a pronoun instead of the name.", "Dùng đại từ thay cho tên.", "Usa un pronombre en lugar del nombre."),
  "present": hint("Use the present tense.", "Dùng thì hiện tại.", "Usa el presente."),
  "advice": hint("You are giving advice.", "Bạn đang đưa ra lời khuyên.", "Estás dando un consejo."),
  "asking what is best": hint("You are asking what is the right thing to do.", "Bạn đang hỏi nên làm gì thì đúng.", "Preguntas qué es lo correcto."),
  "prediction": hint("You are predicting the future.", "Bạn đang dự đoán về tương lai.", "Estás prediciendo el futuro."),
  "inside": hint("Inside the city, not near it.", "Ở bên trong thành phố, không phải gần thành phố.", "Dentro de la ciudad, no cerca de ella."),
};

const form = (word: string, negative: boolean): Hint => negative
  ? hint(`Use the negative form of “${word}”.`, `Dùng dạng phủ định của “${word}”.`, `Usa la forma negativa de «${word}».`)
  : hint(`Use the correct form of “${word}”.`, `Dùng dạng đúng của từ trong ngoặc: “${word}”.`, `Usa la forma correcta de «${word}».`);

/** The note for the bracket tags of a gap prompt (a known tag first, then the word to inflect), or null when there is none. */
export function gapHint(prompt: string): Hint | null {
  const found = [...prompt.replace(/“[^”]*”/g, "").matchAll(/\(([^()]+)\)/g)].map(match => match[1].trim().toLowerCase());
  const known = found.find(tag => tags[tag]);
  if (known) return tags[known];
  for (const tag of found) {
    const negative = /^not\s*\/\s*(.+)$/.exec(tag);
    if (negative) return form(negative[1], true);
    if (/^[a-z][a-z' -]*$/.test(tag)) return form(tag, false);
  }
  return null;
}
