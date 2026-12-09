/**
 * Rule-based answer checking for WRITING-001 (no AI service). An answer is correct when its normalized tokens equal
 * one accepted form. Otherwise the answer is aligned with the nearest accepted form and each difference is
 * classified, so feedback can point at common Vietnamese learner errors: articles, plurals, verb forms and
 * word order, plus spelling, missing and extra words.
 */

const contractions: [RegExp, string][] = [
  [/\bwon't\b/g, "will not"], [/\bcan't\b/g, "can not"], [/\bshan't\b/g, "shall not"], [/\bain't\b/g, "is not"],
  [/\bcannot\b/g, "can not"],
  [/n't\b/g, " not"], [/'m\b/g, " am"], [/'re\b/g, " are"], [/'ve\b/g, " have"], [/'ll\b/g, " will"], [/'d\b/g, " would"],
  // 's is "is" only after pronouns and question words; after nouns it is a possessive and stays.
  [/\b(it|he|she|that|what|there|here|who|where|how|this)'s\b/g, "$1 is"], [/\blet's\b/g, "let us"],
];

/** Lower-case, unify apostrophes, expand contractions, drop punctuation and extra spaces. */
export function normalize(text: string): string {
  let value = text.normalize("NFKC").toLowerCase().replace(/[‘’ʼ`´]/g, "'");
  for (const [pattern, replacement] of contractions) value = value.replace(pattern, replacement);
  return value
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/(^|\s)['-]+|['-]+(?=\s|$)/g, "$1")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const tokens = (text: string) => { const value = normalize(text); return value ? value.split(" ") : []; };

export type IssueKind = "article" | "plural" | "verb-form" | "word-order" | "spelling" | "missing-word" | "extra-word" | "word-choice";
export type Issue = { kind: IssueKind; expected?: string; found?: string };
export type CheckResult =
  | { status: "empty" }
  | { status: "correct"; accepted: string }
  | { status: "incorrect"; accepted: string; issues: Issue[] };

const articles = new Set(["a", "an", "the"]);
const subjects = new Set(["i", "you", "he", "she", "it", "we", "they", "this", "that", "who", "my", "his", "her", "our", "their", "your"]);

const irregularPlurals: Record<string, string> = { child: "children", person: "people", man: "men", woman: "women", foot: "feet", tooth: "teeth", mouse: "mice" };
/** Verb families: every form of one verb shares a set. */
const verbFamilies = [
  ["be", "am", "is", "are", "was", "were", "been", "being"], ["have", "has", "had", "having"], ["do", "does", "did", "done", "doing"],
  ["go", "goes", "went", "gone", "going"], ["see", "sees", "saw", "seen"], ["buy", "buys", "bought"], ["eat", "eats", "ate", "eaten"],
  ["take", "takes", "took", "taken"], ["make", "makes", "made"], ["get", "gets", "got", "gotten"], ["come", "comes", "came"],
  ["write", "writes", "wrote", "written"], ["meet", "meets", "met"], ["send", "sends", "sent"], ["leave", "leaves", "left"],
  ["find", "finds", "found"], ["think", "thinks", "thought"], ["give", "gives", "gave", "given"], ["speak", "speaks", "spoke", "spoken"],
  ["begin", "begins", "began", "begun"], ["drink", "drinks", "drank", "drunk"], ["swim", "swims", "swam", "swum"], ["sleep", "sleeps", "slept"],
  ["teach", "teaches", "taught"], ["bring", "brings", "brought"], ["feel", "feels", "felt"], ["lose", "loses", "lost"], ["pay", "pays", "paid"],
  ["will", "would"], ["can", "could"], ["shall", "should"],
].map(family => new Set(family));

function regularForms(base: string) {
  const stem = base.endsWith("e") ? base.slice(0, -1) : base;
  const consonantY = /[^aeiou]y$/.test(base);
  return new Set([
    base, `${base}s`, `${base}es`, `${base}ed`, `${base}d`, `${stem}ing`, `${base}ing`,
    ...(consonantY ? [`${base.slice(0, -1)}ies`, `${base.slice(0, -1)}ied`] : []),
    // Doubled final consonant: stop/stopped, plan/planning.
    ...(/[^aeiou][aeiou][bdgklmnprt]$/.test(base) ? [`${base}${base.at(-1)}ed`, `${base}${base.at(-1)}ing`] : []),
  ]);
}

export const isPluralPair = (a: string, b: string) => {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (irregularPlurals[short] === long) return true;
  return long === `${short}s` || long === `${short}es` || (/[^aeiou]y$/.test(short) && long === `${short.slice(0, -1)}ies`);
};
export const isVerbPair = (a: string, b: string) => {
  if (verbFamilies.some(family => family.has(a) && family.has(b))) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.length >= 2 && regularForms(short).has(long);
};

function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

type Op = { type: "same" | "sub" | "del" | "ins"; expected?: string; found?: string; before?: string };

/** Token-level alignment of the learner's answer with an accepted form (minimum edits). */
function align(expected: string[], found: string[]): Op[] {
  const cost = Array.from({ length: expected.length + 1 }, () => new Array<number>(found.length + 1).fill(0));
  for (let i = 0; i <= expected.length; i++) cost[i][0] = i;
  for (let j = 0; j <= found.length; j++) cost[0][j] = j;
  for (let i = 1; i <= expected.length; i++) for (let j = 1; j <= found.length; j++) {
    cost[i][j] = Math.min(cost[i - 1][j] + 1, cost[i][j - 1] + 1, cost[i - 1][j - 1] + (expected[i - 1] === found[j - 1] ? 0 : 1));
  }
  const ops: Op[] = [];
  let i = expected.length, j = found.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && cost[i][j] === cost[i - 1][j - 1] + (expected[i - 1] === found[j - 1] ? 0 : 1)) {
      ops.push({ type: expected[i - 1] === found[j - 1] ? "same" : "sub", expected: expected[i - 1], found: found[j - 1], before: expected[i - 2] });
      i--; j--;
    } else if (i > 0 && cost[i][j] === cost[i - 1][j] + 1) {
      ops.push({ type: "del", expected: expected[i - 1], before: expected[i - 2] }); i--;
    } else {
      ops.push({ type: "ins", found: found[j - 1] }); j--;
    }
  }
  return ops.reverse();
}

const sameWords = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join(" ") === [...b].sort().join(" ");

/** Classify the differences between an answer and one accepted form. */
export function diagnose(expected: string[], found: string[]): Issue[] {
  if (sameWords(expected, found)) return [{ kind: "word-order" }];
  const issues: Issue[] = [];
  for (const op of align(expected, found)) {
    if (op.type === "same") continue;
    if (op.type === "del") issues.push({ kind: articles.has(op.expected!) ? "article" : "missing-word", expected: op.expected });
    else if (op.type === "ins") issues.push({ kind: articles.has(op.found!) ? "article" : "extra-word", found: op.found });
    else {
      const { expected: want, found: got } = op as Required<Pick<Op, "expected" | "found">> & Op;
      let kind: IssueKind = "word-choice";
      if (articles.has(want) && articles.has(got)) kind = "article";
      // "work" vs "works" after a subject is agreement (a verb form); elsewhere it is a noun plural.
      else if (isPluralPair(want, got) && !(op.before && subjects.has(op.before))) kind = "plural";
      else if (isVerbPair(want, got)) kind = "verb-form";
      else if (want.length >= 3 && editDistance(want, got) <= (want.length >= 6 ? 2 : 1)) kind = "spelling";
      issues.push({ kind, expected: want, found: got });
    }
  }
  return issues;
}

/**
 * Check an answer against every accepted form. Feedback uses the nearest form (fewest token edits), so the
 * learner sees the version closest to what they wrote.
 */
export function checkAnswer(answer: string, accepted: readonly string[]): CheckResult {
  if (!accepted.length) throw new Error("A writing task needs at least one accepted answer");
  const found = tokens(answer);
  if (!found.length) return { status: "empty" };
  const forms = accepted.map(text => ({ text, words: tokens(text) }));
  const exact = forms.find(form => form.words.join(" ") === found.join(" "));
  if (exact) return { status: "correct", accepted: exact.text };
  const distance = (words: string[]) => align(words, found).filter(op => op.type !== "same").length;
  const nearest = forms.reduce((best, form) => distance(form.words) < distance(best.words) ? form : best);
  return { status: "incorrect", accepted: nearest.text, issues: diagnose(nearest.words, found) };
}
