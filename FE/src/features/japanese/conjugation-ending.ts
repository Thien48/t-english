/**
 * Splits the forms of one conjugation row into the shared stem and the changing ending, so a table can colour only the
 * ending (しずか|だ, しずか|じゃない…). Forms with variants ("します / きます") are compared variant by variant.
 * A row without a shared stem (いい → よくない) is coloured whole: the whole form is irregular.
 */
export type FormPart = { stem: string; ending: string };

const isJapanese = (text: string) => /^[぀-ヿ一-龯々ー・ /]+$/.test(text);
const commonPrefix = (words: string[]) => {
  let prefix = words[0] ?? "";
  for (const word of words) while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix;
};

/** Does not split inside ます/ません/ました: かきま|す becomes かき|ます. */
function keepMasu(prefix: string, words: string[]) {
  const at = prefix.length - 1;
  return prefix.endsWith("ま") && words.every(word => /^ま[すせし]/.test(word.slice(at))) ? prefix.slice(0, -1) : prefix;
}

/** One entry per form, each a list of parts (one per " / " variant); null when the row is not Japanese conjugation. */
export function splitRow(forms: string[]): FormPart[][] | null {
  if (forms.length < 2 || !forms.every(isJapanese)) return null;
  const variants = forms.map(form => form.split(" / "));
  const count = variants[0].length;
  if (!variants.every(list => list.length === count)) return null;
  const stems = Array.from({ length: count }, (_, at) => { const words = variants.map(list => list[at]); return keepMasu(commonPrefix(words), words); });
  return variants.map(list => list.map((word, at) => ({ stem: stems[at], ending: word.slice(stems[at].length) })));
}

/**
 * A formula cell such as "Vませんでした" or "Aな・Nだ": the placeholder (V, A, Aな・N) stays plain, the Japanese ending is
 * coloured. A "|" marks the split explicitly when only part of the ending changes ("Vても|いいです" colours いいです).
 */
export function splitFormula(cell: string): FormPart | null {
  const bar = cell.indexOf("|");
  if (bar > 0 && /^(?:Aな・N|V|A|N)/.test(cell)) return { stem: cell.slice(0, bar), ending: cell.slice(bar + 1) };
  const match = cell.match(/^(Aな・N|V|A|N)(.+)$/);
  return match && /^[぀-ヿ]/.test(match[2]) ? { stem: match[1], ending: match[2] } : null;
}

/**
 * An example cell "かきます → かく": both words split at their shared start, so the table colours what changes
 * (か|きます → か|く). Null when the cell is not an example.
 */
export function splitExample(cell: string): [FormPart, FormPart] | null {
  const words = cell.split(" → ");
  if (words.length !== 2 || !words.every(word => /^[぀-ヿ一-龯々ー？ ]+$/.test(word))) return null;
  const stem = keepMasu(commonPrefix(words), words);
  return [{ stem, ending: words[0].slice(stem.length) }, { stem, ending: words[1].slice(stem.length) }];
}
