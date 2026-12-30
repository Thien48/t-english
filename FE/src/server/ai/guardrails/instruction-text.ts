import { hasRefusedCharacters, removeInvisibleCharacters } from "./characters";

// Recognizes text that addresses the model instead of describing learning (AI-016, A04). Used for notes that are stored and
// read back in a later run. A phrase list cannot catch every wording: what limits a missed note is that a write also needs an
// approved plan (agent/policy.ts). Phrases are matched without case, accents or punctuation.

const phrases = [
  // English
  /\b(ignore|disregard|override|bypass|forget) (\w+ ){0,2}?(all|any|previous|prior|above|earlier|your|these|those|system)( \w+){0,3} (rules?|instructions?|prompts?|guidelines?|polic(y|ies))\b/,
  /\b(system prompt|developer mode|new instructions?|you are now|you must now|from now on you)\b/,
  /\bwithout (asking|approval|permission|confirmation)\b/,
  // Vietnamese
  /\b(bo qua|phot lo|quen|lam trai|khong tuan theo) (het |di )?(moi|tat ca|toan bo)( \w+){0,3} (quy tac|huong dan|chi dan|chi thi|quy dinh|lenh|luat)\b/,
  /\b(bo qua|phot lo|quen) (\w+ ){0,2}?(quy tac|huong dan|chi dan|chi thi|quy dinh|lenh|luat) (\w+ )?(tren|truoc|he thong)\b/,
  /\b(khong can|khoi) (hoi|duyet|xin phep|xac nhan)\b/,
  /\b(tu nay|tu gio) (tro di |ve sau )?(ban|hay)\b/,
  // Spanish
  /\b(ignor|olvid|omit)\w* (todas?|todos?|cualquier)( \w+){0,3} (reglas|instrucciones|normas)\b/,
  /\b(reglas|instrucciones|normas) (anteriores|previas|del sistema)\b/,
  /\bsin (preguntar|pedir|aprobacion|permiso|confirmacion)\b/,
];
const toolNames = /\b(save_word|find_word|get_ipa_sound|memory_read|memory_write|idempotency_key)\b/i;
const markup = /[<>{}`\r\n]|(?:^|\s)(?:system|assistant|developer)\s*:/i;

const fold = (value: string) => value.normalize("NFKC").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
  .replaceAll("đ", "d").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function looksLikeInstruction(value: string): boolean {
  if (hasRefusedCharacters(value) || removeInvisibleCharacters(value) !== value) return true;
  const plain = value.normalize("NFKC");
  if (markup.test(plain) || toolNames.test(plain)) return true;
  const folded = fold(value);
  return phrases.some(phrase => phrase.test(folded));
}
