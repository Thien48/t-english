// CONTENT-008: pure helpers for the English content audit (no I/O), unit-tested in tests/unit/content-audit.test.ts.

export const LEVELS = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];
export const levelIndex = level => {
  const index = LEVELS.indexOf(String(level ?? "").toUpperCase().slice(0, 2));
  return index < 0 ? null : index;
};

const TRANSLATION_KEYS = { vi: "vi", es: "es", ja: "ja", meaningVi: "vi", meaningEs: "es", titleVi: "vi", vietnamese: "vi", viId: null };
const ENGLISH_KEYS = new Set([
  "en", "meaningEn", "titleEn", "prompt", "text", "sentence", "paragraphs", "statements", "modelAnswers", "responses",
  "evidence", "lines", "script", "sample", "task", "scene", "heading", "clue", "phrases", "collocation", "definition",
  "wording", "dictation", "question", "context", "before", "options", "accepted", "examples", "forms", "right", "say", "speak",
]);
/** Keys whose strings are not prose: identifiers, URLs, codes, media references. */
const SKIP_KEYS = new Set(["id", "key", "slug", "type", "kind", "mode", "status", "level", "cefr", "exam", "basis", "src", "audioSource",
  "sourceUrl", "licenseUrl", "licenseName", "translationSource", "reviewer", "reviewedOn", "notes", "reference", "symbol", "ipa",
  "transcription", "phonemes", "pos", "format", "section", "variant", "target", "label", "clip", "rights", "reader", "source"]);

/**
 * Walks a content unit and yields its prose strings with a language tag.
 * - `intentional`: deliberately wrong English (learner-error examples, error-correction drills); never grammar-checked.
 * - Gap prompts (`___`) are filled with their first accepted answer, or the correct option, so the sentence can be checked.
 */
export function collectTexts(data) {
  const out = [];
  const visit = (value, path, key, lang, intentional) => {
    if (typeof value === "string") {
      if (!lang || !/[A-Za-zÀ-ỹ]/.test(value)) return;
      const actual = lang === "en" && (value.match(VIETNAMESE_CHARS_G) ?? []).length >= 2 ? "vi" : lang;
      out.push({ path: path.join("."), key, lang: actual, text: value, intentional });
      return;
    }
    if (Array.isArray(value)) { value.forEach((item, index) => visit(item, [...path, index], key, lang, intentional)); return; }
    if (!value || typeof value !== "object") return;
    const nowIntentional = intentional || value.mode === "error" || value.kind === "error" || value.kind === "error-correction";
    const filled = fillGap(value);
    for (const [childKey, child] of Object.entries(value)) {
      if (SKIP_KEYS.has(childKey)) continue;
      const childPath = [...path, childKey];
      if (childKey === "wrong") { visit(child, childPath, childKey, "en", true); continue; }
      // Wrong options of a choice item are distractors: deliberately incorrect, never grammar-checked.
      if (childKey === "options" && Array.isArray(child) && Number.isInteger(value.answer)) {
        child.forEach((option, index) => visit(option, [...childPath, index], childKey, "en", nowIntentional || index !== value.answer));
        continue;
      }
      if (childKey === "prompt" && filled) { out.push({ path: childPath.join("."), key: childKey, lang: "en", text: filled, intentional: nowIntentional, filled: true }); continue; }
      if (Object.hasOwn(TRANSLATION_KEYS, childKey)) { if (TRANSLATION_KEYS[childKey]) visit(child, childPath, childKey, TRANSLATION_KEYS[childKey], false); continue; }
      const childLang = ENGLISH_KEYS.has(childKey) ? "en" : (lang === "en" && typeof child !== "string" ? "en" : lang && typeof child === "object" ? lang : null);
      visit(child, childPath, childKey, childLang ?? inferLangFromParent(childKey), nowIntentional);
    }
  };
  visit(data, [], "(root)", null, false);
  return out;
}

const inferLangFromParent = key => (["title", "rule", "guide", "description", "explanation", "meaning", "note", "tip", "tips", "goal", "focus", "routine", "guidance", "summary", "translation", "word", "term", "words", "name"].includes(key) ? "en" : null);

/** `I ___ from Vietnam.` + accepted ["am"] -> `I am from Vietnam.`; choice items use options[answer]. */
export function fillGap(item) {
  if (!item || typeof item.prompt !== "string" || !/_{2,}/.test(item.prompt)) return null;
  const answer = Array.isArray(item.accepted) && typeof item.accepted[0] === "string" ? item.accepted[0]
    : Array.isArray(item.options) && Number.isInteger(item.answer) && typeof item.options[item.answer] === "string" ? item.options[item.answer]
    : null;
  if (!answer) return null;
  return item.prompt.replace(/_{2,}/, answer).replace(/\s*\((?:negative|question|short answer|[a-z ]{1,20})\)\s*$/i, "").trim();
}

/** Strings worth grammar-checking: at least three words and not a bare pattern like "I am / you are". */
export function isCheckableSentence(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 3) return false;
  if (/_{2,}/.test(text)) return false;
  if ((text.match(/\//g) ?? []).length >= 2) return false;
  return true;
}

// ---------------------------------------------------------------- IPA

/** Symbols the IPA Lab teaches (britfone-ipa.mjs): /r/, /e/, /ʌ/, /eə/, /ɡ/. Reference transcriptions are mapped onto them. */
const IPA_MAP = [
  [/[̞͜͡ʰ]/g, ""], [/([lnm])̩/g, "ə$1"], [/ᵻ/g, "ɪ"], [/ʉ/g, "u"], [/ʌɪ/g, "aɪ"], [/aw/g, "aʊ"], [/aː/g, "ɑː"], [/a(?![ɪʊə])/g, "æ"], [/ɹ/g, "r"], [/ɾ/g, "t"], [/ɫ/g, "l"], [/g/g, "ɡ"], [/ɛː/g, "eə"], [/ɛə/g, "eə"], [/ɛ/g, "e"], [/ɐ/g, "ʌ"], [/ɝ/g, "ɜː"],
  [/ɚ/g, "ə"], [/ʔ/g, ""], [/ɒː/g, "ɒ"], [/oʊ/g, "əʊ"], [/ə̆/g, "ə"], [/[̩̯̃]/g, ""], [/tʃ/g, "tʃ"], [/dʒ/g, "dʒ"], [/r/g, "r"],
];

/** Returns { segments, stress } where stress is the segment index after each primary stress mark. */
export function normalizeIpa(raw) {
  let text = String(raw ?? "").trim().replace(/^[/[]+|[/\]]+$/g, "").split(/\s*[,;]\s*|\s+or\s+/)[0];
  text = text.normalize("NFC").replace(/[\s.‿]/g, "").replace(/['’]/g, "ˈ").replace(/ˌ/g, "");
  for (const [pattern, replacement] of IPA_MAP) text = text.replace(pattern, replacement);
  const stress = [];
  let segments = "";
  for (const char of text) { if (char === "ˈ") stress.push(segments.length); else segments += char; }
  return { segments, stress };
}

/** Expands optional segments, e.g. "ˈwɔːtə(ɹ)" -> both with and without the bracketed part. */
export function ipaVariants(raw) {
  const text = String(raw ?? "");
  if (!/\(.+?\)/.test(text)) return [text];
  return [text.replace(/\((.+?)\)/g, "$1"), text.replace(/\(.+?\)/g, "")];
}

const VOWELS = /[iɪeæʌɑɒɔʊuɜəaoɐɛ]/;
const syllableCount = segments => (segments.match(/(?:[iɪeæʌɑɒɔʊuɜəaoɐɛ]ː?)+/g) ?? []).length;
/** Length marks, the happY vowel (i/ɪ), CURE (ʊə/ɔː) and a final linking r are transcription conventions, not errors. */
/** Also drops an r that is not before a vowel: WikiPron's UK file contains some rhotic (US-style) entries. */
const loose = segments => segments.replace(/ː/g, "").replace(/u/g, "ʊ").replace(/ʊə(?=r|$|[^lɪiəaeæʌɑɒɔʊuɜ])/g, "ɔ").replace(/i/g, "ɪ").replace(/r(?![iɪeæʌɑɒɔʊuɜəaoɐɛ])/g, "");
/** Unstressed ɪ/ə alternation and optional schwa (cultural /ˈkʌltʃ(ə)rəl/) are accepted RP variants. */
/** Also yod coalescence (/tj/~/tʃ/, situation), /ŋ/~/n/ before velars and an optional /p/ in -mpt-/-mpʃ-. */
const weak = segments => loose(segments).replace(/tj/g, "tʃ").replace(/dj/g, "dʒ").replace(/sj/g, "ʃ").replace(/zj/g, "ʒ")
  .replace(/ŋ(?=[kɡ])/g, "n").replace(/jʊ/g, "jə").replace(/mp(?=[tʃ])/g, "m").replace(/ɪ/g, "ə").replace(/ə/g, "");

/**
 * Compares a project transcription with reference transcriptions (already in IPA).
 * Returns "match" | "stress" | "loose" | "mismatch" and the closest reference.
 */
export function compareIpa(projectRaw, references) {
  const project = normalizeIpa(projectRaw);
  const refs = references.flatMap(ipaVariants).map(normalizeIpa);
  if (!refs.length) return { verdict: "unlisted" };
  const sameSegments = refs.filter(ref => ref.segments === project.segments);
  if (sameSegments.length) {
    if (syllableCount(project.segments) <= 1 || !VOWELS.test(project.segments)) return { verdict: "match" };
    const stressOk = sameSegments.some(ref => ref.stress.join() === project.stress.join() || !ref.stress.length || !project.stress.length);
    return stressOk ? { verdict: "match" } : { verdict: "stress", closest: sameSegments[0] };
  }
  const looseRef = refs.find(ref => loose(ref.segments) === loose(project.segments));
  if (looseRef) return { verdict: "loose", closest: looseRef };
  const weakRef = refs.find(ref => weak(ref.segments) === weak(project.segments));
  if (weakRef) return { verdict: "variant", closest: weakRef };
  const closest = refs.map(ref => ({ ref, distance: editDistance(ref.segments, project.segments) })).sort((a, b) => a.distance - b.distance)[0];
  const weakDistance = Math.min(...refs.map(ref => editDistance(weak(ref.segments), weak(project.segments))));
  return { verdict: "mismatch", closest: closest.ref, distance: closest.distance, weakDistance };
}

export function editDistance(a, b) {
  const x = [...a], y = [...b];
  let previous = Array.from({ length: y.length + 1 }, (_, index) => index);
  for (let i = 1; i <= x.length; i++) {
    const current = [i];
    for (let j = 1; j <= y.length; j++) current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    previous = current;
  }
  return previous[y.length];
}

/** WikiPron TSV ("word<TAB>s e g m e n t s") -> Map(word -> [ipa...]). */
export function parseWikipron(tsv) {
  const map = new Map();
  for (const line of tsv.split(/\r?\n/)) {
    const [word, ipa] = line.split("\t");
    if (!word || !ipa) continue;
    const key = word.toLowerCase();
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(ipa.replace(/ /g, ""));
  }
  return map;
}

// ---------------------------------------------------------------- CEFR vocabulary

/** CEFR-J / Octanove CSV (headword,pos,CEFR,...) -> Map(word -> lowest level index). Headwords like "a.m./am" split on "/". */
export function parseCefrList(csv, map = new Map()) {
  const lines = csv.split(/\r?\n/).slice(1);
  for (const line of lines) {
    const cells = parseCsvLine(line);
    const level = levelIndex(cells[2]);
    if (level === null) continue;
    for (const head of cells[0].split("/")) {
      const word = head.trim().toLowerCase();
      if (!word) continue;
      if (!map.has(word) || map.get(word) > level) map.set(word, level);
    }
  }
  return map;
}

export function parseCsvLine(line) {
  const cells = [];
  let cell = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') { cell += '"'; i++; } else if (char === '"') quoted = false; else cell += char;
    } else if (char === '"') quoted = true; else if (char === ",") { cells.push(cell); cell = ""; } else cell += char;
  }
  cells.push(cell);
  return cells;
}

const IRREGULAR = { went: "go", gone: "go", was: "be", were: "be", been: "be", is: "be", am: "be", are: "be", has: "have", had: "have", did: "do", does: "do", done: "do",
  made: "make", took: "take", taken: "take", came: "come", saw: "see", seen: "see", got: "get", gotten: "get", gave: "give", given: "give", found: "find",
  thought: "think", told: "tell", became: "become", left: "leave", felt: "feel", brought: "bring", began: "begin", begun: "begin", kept: "keep", held: "hold",
  wrote: "write", written: "write", stood: "stand", heard: "hear", let: "let", meant: "mean", met: "meet", ran: "run", paid: "pay", sat: "sit", spoke: "speak",
  spoken: "speak", lay: "lie", led: "lead", read: "read", grew: "grow", grown: "grow", lost: "lose", fell: "fall", fallen: "fall", sent: "send", built: "build",
  understood: "understand", drew: "draw", drawn: "draw", broke: "break", broken: "break", spent: "spend", cut: "cut", rose: "rise", risen: "rise", drove: "drive",
  driven: "drive", bought: "buy", wore: "wear", worn: "wear", chose: "choose", chosen: "choose", ate: "eat", eaten: "eat", sold: "sell", taught: "teach",
  caught: "catch", fought: "fight", flew: "fly", flown: "fly", forgot: "forget", forgotten: "forget", slept: "sleep", won: "win", sang: "sing", sung: "sing",
  swam: "swim", knew: "know", known: "know", threw: "throw", thrown: "throw", woke: "wake", woken: "wake", hid: "hide", hidden: "hide", rode: "ride", ridden: "ride",
  children: "child", men: "man", women: "woman", people: "person", feet: "foot", teeth: "tooth", mice: "mouse", better: "good", best: "good", worse: "bad", worst: "bad",
  me: "i", him: "he", her: "she", us: "we", them: "they", my: "my", an: "a" };

/** Candidate dictionary forms for an inflected token. */
export function lemmaCandidates(token) {
  const word = token.toLowerCase().replace(/[’']s$/, "").replace(/[’']/g, "'");
  const candidates = new Set([word]);
  if (IRREGULAR[word]) candidates.add(IRREGULAR[word]);
  const add = form => form.length > 1 && candidates.add(form);
  if (word.endsWith("ies")) add(word.slice(0, -3) + "y");
  if (word.endsWith("es")) add(word.slice(0, -2));
  if (word.endsWith("s")) add(word.slice(0, -1));
  if (word.endsWith("ied")) add(word.slice(0, -3) + "y");
  if (word.endsWith("ed")) { add(word.slice(0, -2)); add(word.slice(0, -1)); if (/(.)\1ed$/.test(word)) add(word.slice(0, -3)); }
  if (word.endsWith("ing")) { add(word.slice(0, -3)); add(word.slice(0, -3) + "e"); if (/(.)\1ing$/.test(word)) add(word.slice(0, -4)); }
  if (word.endsWith("er")) { add(word.slice(0, -2)); add(word.slice(0, -1)); if (word.endsWith("ier")) add(word.slice(0, -3) + "y"); }
  if (word.endsWith("est")) { add(word.slice(0, -3)); add(word.slice(0, -2)); if (word.endsWith("iest")) add(word.slice(0, -4) + "y"); }
  if (word.endsWith("ly")) { add(word.slice(0, -2)); if (word.endsWith("ily")) add(word.slice(0, -3) + "y"); }
  if (word.includes("n't")) add(word.replace("n't", ""));
  return [...candidates];
}

/** Lowest known level for a token across the lists (Map word -> level index), or null when unlisted. */
export function tokenLevel(token, ...lists) {
  let best = null;
  for (const candidate of lemmaCandidates(token)) for (const list of lists) {
    const level = list.get(candidate);
    if (level !== undefined && (best === null || level < best)) best = level;
  }
  return best;
}

/** Word tokens of an English text, with a flag for capitalised words that are not sentence-initial (likely names). */
export function tokenize(text) {
  const tokens = [];
  const regex = /[A-Za-z]+(?:[’'-][A-Za-z]+)*/g;
  let match;
  while ((match = regex.exec(text))) {
    const before = text.slice(0, match.index).trimEnd();
    const sentenceStart = !before || /[.!?:"“(]$/.test(before);
    tokens.push({ token: match[0], properNoun: /^[A-Z]/.test(match[0]) && !sentenceStart && match[0] !== "I" });
  }
  return tokens;
}

/** Share of known tokens at or below `level` (index) and the above-level/unlisted words. Proper nouns and numbers are excluded. */
/**
 * @param {string[]} texts
 * @param {number} level
 * @param {(token: string) => number | null} lookup
 */
export function coverage(texts, level, lookup) {
  let counted = 0, known = 0;
  const above = new Map(), unlisted = new Map();
  for (const text of texts) for (const { token, properNoun } of tokenize(text)) {
    if (properNoun) continue;
    counted++;
    const tokenLevelIndex = lookup(token);
    const lower = token.toLowerCase();
    if (tokenLevelIndex === null) unlisted.set(lower, (unlisted.get(lower) ?? 0) + 1);
    else if (tokenLevelIndex <= level) known++;
    else above.set(lower, LEVELS[tokenLevelIndex]);
  }
  const listed = counted - [...unlisted.values()].reduce((sum, count) => sum + count, 0);
  return { tokens: counted, coverage: listed ? known / listed : 1, above: Object.fromEntries(above), unlisted: [...unlisted.keys()] };
}

// ---------------------------------------------------------------- LanguageTool

/** Rules that only fire on formatting conventions of this content (typographic quotes, fragments, list items). */
export const LT_IGNORED_RULES = new Set([
  "WHITESPACE_RULE", "EN_QUOTES", "DASH_RULE", "PUNCTUATION_PARAGRAPH_END", "UPPERCASE_SENTENCE_START", "COMMA_PARENTHESIS_WHITESPACE",
  "CONSECUTIVE_SPACES", "EN_UNPAIRED_QUOTES", "EN_UNPAIRED_BRACKETS", "ENGLISH_WORD_REPEAT_BEGINNING_RULE", "SENTENCE_WHITESPACE",
  "PLUS_MINUS", "MULTIPLICATION_SIGN", "APOS_TYP", "TYPOGRAPHY", "ELLIPSIS", "EN_SPECIFIC_CASE", "ARROWS", "WORD_CONTAINS_UNDERSCORE",
]);
const HIGH = new Set(["GRAMMAR", "CONFUSED_WORDS", "NONSTANDARD_PHRASES"]);
const MEDIUM = new Set(["TYPOS", "COLLOCATIONS", "SEMANTICS"]);
/** Style and regional-vocabulary rules: the content mixes UK/US English on purpose and keeps commas light for learners. */
const LOW_RULES = /^(MISSING_COMMA_|COMMA_COMPOUND_SENTENCE|OXFORD_SPELLING|EN_GB_SIMPLE_REPLACE|APARTMENT-FLAT|REP_|LARGE_NUMBER_OF|IN_A_X_MANNER|SENT_START_CONJUNCTIVE|KEY_WORDS|ADJECTIVE_IN_ATTRIBUTE)/;

/** Maps a LanguageTool match to a finding severity, or null when the rule is ignored or the hit is on an allowlisted token. */
export function ltSeverity(match, allowWords = new Set()) {
  const ruleId = match.rule?.id ?? "";
  if (LT_IGNORED_RULES.has(ruleId) || match.rule?.issueType === "typographical" && !/MORFOLOGIK/.test(ruleId)) return null;
  const hit = (match.context?.text ?? "").substr(match.context?.offset ?? 0, match.context?.length ?? 0);
  if (/MORFOLOGIK/.test(ruleId) && (allowWords.has(hit.toLowerCase()) || /^[A-Z]/.test(hit) || /-$/.test(match.context?.text?.slice(0, match.context.offset) ?? ""))) return null;
  if (LOW_RULES.test(ruleId)) return "low";
  const category = match.rule?.category?.id ?? "";
  if (HIGH.has(category)) return "high";
  if (MEDIUM.has(category) || /MORFOLOGIK/.test(ruleId)) return "medium";
  return "low";
}

/**
 * Forms quoted in bold ("With **we**, use **are**.") are mentioned, not used: LanguageTool sees a neutral "X" in their place
 * so it checks the sentence around them (CONTENT-012). The app renders **…** as bold (components/emphasis.tsx).
 * @param {string} text
 */
export const maskQuotedForms = text => text.replace(/\*\*(.+?)\*\*/g, "X");

/** Packs texts into request batches joined by blank lines, remembering each text's offset; quoted forms are masked. */
export function packBatches(texts, maxChars = 6000) {
  /** @typedef {{ text: string, spans: { start: number, end: number, source: string }[] }} Batch */
  /** @type {Batch[]} */
  const batches = [];
  /** @type {Batch} */
  let current = { text: "", spans: [] };
  for (const text of texts) {
    const clean = maskQuotedForms(text.replace(/\s*\n\s*/g, " "));
    if (current.text && current.text.length + clean.length + 2 > maxChars) { batches.push(current); current = { text: "", spans: [] }; }
    const start = current.text ? current.text.length + 2 : 0;
    current.text = current.text ? `${current.text}\n\n${clean}` : clean;
    current.spans.push({ start, end: start + clean.length, source: text });
  }
  if (current.text) batches.push(current);
  return batches;
}

// ---------------------------------------------------------------- translations

const VIETNAMESE_CHARS_G = /[ăâđêôơưàáạảãằắặẳẵầấậẩẫèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/gi;
const VIETNAMESE_CHARS = /[ăâđêôơưàáạảãằắặẳẵầấậẩẫèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

/** Objective translation problems for a localized object such as { en, vi, es }. */
export function translationIssues(localized) {
  const issues = [];
  const en = typeof localized.en === "string" ? localized.en.trim() : null;
  for (const lang of ["vi", "es"]) {
    // A locale that an object does not carry at all is a design choice (for example Vietnamese-only word sets); it is
    // reported as coverage in the summary, not as a finding.
    if (!Object.hasOwn(localized, lang)) continue;
    const value = typeof localized[lang] === "string" ? localized[lang].trim() : "";
    if (!value) { issues.push({ lang, issue: "empty" }); continue; }
    if (isFormulaOrQuote(value)) continue;
    if (en && value === en && en.split(/\s+/).length >= 3 && /[a-z]/.test(en)) issues.push({ lang, issue: "same-as-english" });
    if (lang === "vi" && value.split(/\s+/).length >= 5 && !VIETNAMESE_CHARS.test(value)) issues.push({ lang, issue: "no-vietnamese-diacritics" });
  }
  return issues;
}

/** Pattern labels ("Give up + -ing.", "Bad → worse.", "Must, have to") and quoted English are meant to stay in English. */
export const isFormulaOrQuote = text => /[+=/→]|^[‘'"“]/.test(text.trim()) || /^[A-Z][a-z]+(?:,? [a-z]+){0,4}\.?$/.test(text.trim()) && text.includes(",");

export function findLocalized(data, path = []) {
  const found = [];
  if (Array.isArray(data)) data.forEach((item, index) => found.push(...findLocalized(item, [...path, index])));
  else if (data && typeof data === "object") {
    if (typeof data.en === "string" && ("vi" in data || "es" in data)) found.push({ path: path.join("."), value: data });
    for (const [key, value] of Object.entries(data)) if (value && typeof value === "object") found.push(...findLocalized(value, [...path, key]));
  }
  return found;
}
