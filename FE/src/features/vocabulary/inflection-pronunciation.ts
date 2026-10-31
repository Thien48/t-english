export type SEnding = "/s/" | "/z/" | "/ɪz/";
export type EdEnding = "/t/" | "/d/" | "/ɪd/";
export type EndingAnalysis = { base: string; sForm: string; sSound: SEnding; edForm: string; edSound: EdEnding };

const doubled = new Set(["admit", "beg", "chat", "commit", "drop", "fit", "hug", "nod", "plan", "prefer", "rob", "shop", "slip", "stop", "tap", "travel"]);

function consonantBeforeY(word: string) { return word.endsWith("y") && word.length > 1 && !/[aeiou]y$/.test(word); }
function sForm(word: string) {
  if (consonantBeforeY(word)) return `${word.slice(0, -1)}ies`;
  if (/(?:s|x|z|ch|sh|o)$/.test(word)) return `${word}es`;
  return `${word}s`;
}
function edForm(word: string) {
  if (consonantBeforeY(word)) return `${word.slice(0, -1)}ied`;
  if (word.endsWith("e")) return `${word}d`;
  if (doubled.has(word)) return `${word}${word.at(-1)}ed`;
  return `${word}ed`;
}
function sSound(word: string): SEnding {
  if (/(?:s|z|x|ch|sh|ce|se|ge|dge)$/.test(word)) return "/ɪz/";
  if (/(?:p|t|k|f|th)$/.test(word)) return "/s/";
  return "/z/";
}
function edSound(word: string): EdEnding {
  if (/(?:t|d)$/.test(word)) return "/ɪd/";
  if (/(?:p|k|f|s|x|ch|sh|th)$/.test(word)) return "/t/";
  return "/d/";
}

export function analyzeEnding(raw: string): EndingAnalysis | undefined {
  const base = raw.trim().toLowerCase();
  if (!/^[a-z]{1,40}$/.test(base)) return;
  return { base, sForm: sForm(base), sSound: sSound(base), edForm: edForm(base), edSound: edSound(base) };
}
