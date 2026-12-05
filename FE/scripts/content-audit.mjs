// CONTENT-008: offline audit of the bundled English learning content against local reference data.
// Usage from FE/:
//   node scripts/content-audit.mjs --refs ../tmp/english-refs [--lt http://localhost:8081] [--out ../harness/content-audit] [--no-lt]
// --refs holds (not committed): cmudict.dict, wikipron_eng_uk.tsv, wikipron_eng_us.tsv, cefrj-vocabulary-profile-1.5.csv,
//   octanove-vocabulary-profile-c1c2-1.0.csv, exam-facts.json. --lt is a local LanguageTool server (default http://localhost:8081).
// Reads static content only: no database, and no network except the LanguageTool URL given. Writes findings.json and report.md.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadUnits } from "./content-audit/load.mjs";
import {
  LEVELS, collectTexts, compareIpa, coverage, findLocalized, isCheckableSentence, levelIndex, ltSeverity, packBatches,
  parseCefrList, parseWikipron, tokenLevel, translationIssues,
} from "./content-audit/lib.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => { const index = args.indexOf(name); return index >= 0 ? args[index + 1] : fallback; };
const refsDir = option("--refs");
const ltUrl = args.includes("--no-lt") ? null : option("--lt", "http://localhost:8081");
const outDir = resolve(option("--out", "../harness/content-audit"));
if (!refsDir) { console.error("Missing --refs <dir>"); process.exit(2); }

const REQUIRED = ["cmudict.dict", "wikipron_eng_uk.tsv", "wikipron_eng_us.tsv", "cefrj-vocabulary-profile-1.5.csv", "octanove-vocabulary-profile-c1c2-1.0.csv", "exam-facts.json"];
const missing = REQUIRED.filter(file => !existsSync(resolve(refsDir, file)));
if (missing.length) { console.error(`Missing reference files in ${refsDir}: ${missing.join(", ")}`); process.exit(2); }
const ref = file => readFileSync(resolve(refsDir, file), "utf8");

const findings = [];
// Transcripts of recorded public-domain audio must match the recording, so their findings are reported but locked.
const lockedUnits = new Set();
const add = finding => findings.push(lockedUnits.has(finding.unitId) && /^lesson-listening/.test(finding.area) ? { ...finding, locked: "recorded audio" } : finding);
const checked = {};
const count = (area, check, n = 1) => { checked[area] ??= {}; checked[area][check] = (checked[area][check] ?? 0) + n; };

console.log("Loading content…");
const units = await loadUnits();
const ukIpa = parseWikipron(ref("wikipron_eng_uk.tsv"));
const usIpa = parseWikipron(ref("wikipron_eng_us.tsv"));
const cmu = new Set(ref("cmudict.dict").split(/\r?\n/).map(line => line.split(" ")[0].replace(/\(\d+\)$/, "").toLowerCase()).filter(Boolean));
const cefrj = parseCefrList(ref("octanove-vocabulary-profile-c1c2-1.0.csv"), parseCefrList(ref("cefrj-vocabulary-profile-1.5.csv")));
const examFacts = JSON.parse(ref("exam-facts.json"));
// Transcriptions a reviewer confirmed as accepted variants (word<TAB>IPA<TAB>reason); they are not reported again.
const reviewedIpa = new Set(readFileSync(new URL("./content-audit/ipa-reviewed.tsv", import.meta.url), "utf8").split(/\r?\n/)
  .filter(line => line && !line.startsWith("#")).map(line => line.split("\t").slice(0, 2).join("|")));
for (const unit of units) if (/"(reader|rights)":/.test(JSON.stringify(unit.data))) lockedUnits.add(unit.id);

// NGSL/NAWL/TSL band levels from the word sets, used only for words CEFR-J does not list.
const bandLevel = new Map();
for (const unit of units.filter(unit => unit.area === "word-sets")) {
  const level = levelIndex(unit.cefr);
  const word = String(unit.data.word ?? "").toLowerCase();
  if (level !== null && word && (!bandLevel.has(word) || bandLevel.get(word) > level)) bandLevel.set(word, level);
}
const lookup = token => tokenLevel(token, cefrj) ?? tokenLevel(token, bandLevel);

// ---------------------------------------------------------------- 1. texts and translations
const englishTexts = new Map(); // text -> [{ area, unitId, path }]
const localeCoverage = {}; // area -> localized objects with a vi / es value
for (const unit of units) {
  for (const entry of collectTexts(unit.data)) {
    if (entry.lang !== "en" || entry.intentional || !isCheckableSentence(entry.text)) continue;
    const text = entry.text.trim();
    if (!englishTexts.has(text)) englishTexts.set(text, []);
    englishTexts.get(text).push({ area: unit.area, unitId: unit.id, path: entry.path });
  }
  for (const { path, value } of findLocalized(unit.data)) {
    count(unit.area, "translation");
    for (const lang of ["vi", "es"]) { localeCoverage[unit.area] ??= { objects: 0, vi: 0, es: 0 }; if (lang === "vi") localeCoverage[unit.area].objects++; if (String(value[lang] ?? "").trim()) localeCoverage[unit.area][lang]++; }
    for (const issue of translationIssues(value)) {
      add({ area: unit.area, unitId: unit.id, check: "translation", severity: issue.issue === "missing" || issue.issue === "empty" ? "medium" : "low", path, message: `${issue.lang}: ${issue.issue}`, text: value.en });
    }
  }
  if ((unit.area === "word-sets" || unit.area === "unit-words")) {
    count(unit.area, "translation");
    if (!String(unit.data.vi ?? "").trim()) add({ area: unit.area, unitId: unit.id, check: "translation", severity: "medium", path: "vi", message: "vi: missing", text: unit.data.word });
  }
}

// ---------------------------------------------------------------- 2. LanguageTool
// Grammar/spelling hits a reviewer judged correct English (rule<TAB>hit<TAB>full text<TAB>reason); not reported again.
const reviewedText = new Set(readFileSync(new URL("./content-audit/text-reviewed.tsv", import.meta.url), "utf8").split(/\r?\n/)
  .filter(line => line && !line.startsWith("#")).map(line => line.split("\t").slice(0, 3).join("\t")));
const isReviewed = record => reviewedText.has([record.rule, record.hit, record.text].join("\t"));
async function ltCheck(text, language) {
  const body = new URLSearchParams({ language, text, level: "default" });
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(`${ltUrl}/v2/check`, { method: "POST", body, signal: AbortSignal.timeout(120_000) });
      if (response.ok) return (await response.json()).matches;
      await new Promise(done => setTimeout(done, 1000));
    } catch (error) { if (attempt === 2) throw error; }
  }
  throw new Error(`LanguageTool failed for a ${text.length}-character batch`);
}

let ltVersion = null;
if (ltUrl) {
  try { ltVersion = (await (await fetch(`${ltUrl}/v2/languages`, { signal: AbortSignal.timeout(5000) })).json()).length ? "LanguageTool server" : null; } catch { ltVersion = null; }
  if (!ltVersion) { console.error(`LanguageTool is not reachable at ${ltUrl}; start it or pass --no-lt.`); process.exit(2); }
  const allowWords = new Set([...bandLevel.keys()]);
  const texts = [...englishTexts.keys()].sort();
  const batches = packBatches(texts);
  console.log(`LanguageTool: ${texts.length} texts in ${batches.length} batches…`);
  const spellingCandidates = [];
  let done = 0;
  const queue = [...batches];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const batch = queue.shift();
      const matches = await ltCheck(batch.text, "en-GB");
      for (const match of matches) {
        const severity = ltSeverity(match, allowWords);
        if (!severity) continue;
        const span = batch.spans.find(candidate => match.offset >= candidate.start && match.offset < candidate.end);
        if (!span) continue;
        const hit = batch.text.substr(match.offset, match.length);
        const record = { text: span.source, hit, rule: match.rule.id, category: match.rule.category?.id, message: match.message, suggestion: match.replacements?.slice(0, 3).map(r => r.value) ?? [], severity };
        // Explanations quote the forms they teach ("I always takes am"), which LanguageTool reads as errors.
        const meta = place => /(^|\.)(explanation|rule|note|tips?|focus)(\.|$)/.test(place.path) && severity === "high" ? { severity: "low", message: `${record.message} (explanation text: likely quoted forms; consider quoting them)` } : {};
        if (isReviewed(record)) continue;
        if (/MORFOLOGIK/.test(match.rule.id)) spellingCandidates.push(record); else for (const place of englishTexts.get(span.source)) add({ ...place, check: "grammar", ...record, ...meta(place) });
      }
      done++;
      if (done % 25 === 0) console.log(`  ${done}/${batches.length}`);
    }
  }));
  // A spelling hit counts only if American English rejects it too (the content mixes UK and US spelling on purpose).
  const usChecked = new Map();
  for (const record of spellingCandidates) {
    if (!usChecked.has(record.hit)) usChecked.set(record.hit, (await ltCheck(record.hit, "en-US")).some(match => /MORFOLOGIK/.test(match.rule.id)));
    if (usChecked.get(record.hit)) for (const place of englishTexts.get(record.text)) add({ ...place, check: "spelling", ...record });
  }
  for (const places of englishTexts.values()) for (const place of places) count(place.area, "grammar");
}

// ---------------------------------------------------------------- 3. IPA
const ipaPairs = new Map(); // word|ipa -> { word, ipa, places }
const addIpa = (word, ipa, place) => {
  if (typeof word !== "string" || typeof ipa !== "string" || !ipa.trim() || /\s/.test(word.trim())) return;
  const key = `${word.toLowerCase()}|${ipa}`;
  if (!ipaPairs.has(key)) ipaPairs.set(key, { word: word.toLowerCase(), ipa, places: [] });
  ipaPairs.get(key).places.push(place);
};
const walkIpa = (value, unit, path = []) => {
  if (Array.isArray(value)) value.forEach((item, index) => walkIpa(item, unit, [...path, index]));
  else if (value && typeof value === "object") {
    const word = value.word ?? value.term;
    if (typeof value.ipa === "string") addIpa(word, value.ipa, { area: unit.area, unitId: unit.id, path: [...path, "ipa"].join(".") });
    if (typeof value.transcription === "string") addIpa(word, value.transcription, { area: unit.area, unitId: unit.id, path: [...path, "transcription"].join(".") });
    for (const [key, child] of Object.entries(value)) if (child && typeof child === "object") walkIpa(child, unit, [...path, key]);
  }
};
for (const unit of units) walkIpa(unit.data, unit);
const ipaVerdicts = {};
for (const { word, ipa, places } of ipaPairs.values()) {
  const result = compareIpa(ipa, ukIpa.get(word) ?? []);
  const verdict = result.verdict === "unlisted" && usIpa.has(word) ? "us-only" : result.verdict;
  ipaVerdicts[verdict] = (ipaVerdicts[verdict] ?? 0) + places.length;
  for (const place of places) count(place.area, "ipa");
  if (verdict === "match" || verdict === "loose" || verdict === "variant") continue;
  if (reviewedIpa.has(`${word}|${ipa.replace(/^\/|\/$/g, "")}`)) { ipaVerdicts.reviewed = (ipaVerdicts.reviewed ?? 0) + places.length; continue; }
  // WikiPron often lists one of several accepted RP forms, so only a clear segment difference is "high".
  const severity = verdict === "mismatch" ? (result.weakDistance >= 2 ? "high" : "medium") : verdict === "stress" ? "medium" : "low";
  const references = verdict === "us-only" ? usIpa.get(word) : ukIpa.get(word) ?? [];
  const message = verdict === "unlisted" ? `not in WikiPron UK/US${cmu.has(word) ? " (in CMUdict)" : ""}` : verdict === "us-only" ? "no UK reference; US reference shown" : `${verdict} vs WikiPron UK`;
  for (const place of places) add({ ...place, check: "ipa", severity, message, text: word, hit: ipa, suggestion: references.slice(0, 3).map(r => `/${r}/`) });
}

// ---------------------------------------------------------------- 4. word levels (CEFR-J)
const wordLevelGaps = {};
for (const unit of units.filter(unit => unit.area === "word-sets" || unit.area === "unit-words")) {
  const level = levelIndex(unit.data.cefr ?? unit.cefr);
  if (level === null) continue;
  count(unit.area, "word-level");
  const word = String(unit.data.word ?? "");
  // A headword is looked up exactly first; lemmatising it would read "liver" as "live" (CONTENT-010).
  const listed = /\s/.test(word) ? null : cefrj.get(word.toLowerCase()) ?? tokenLevel(word, cefrj);
  if (listed === null) { wordLevelGaps.unlisted = (wordLevelGaps.unlisted ?? 0) + 1; continue; }
  const gap = listed - level;
  wordLevelGaps[gap] = (wordLevelGaps[gap] ?? 0) + 1;
  // gap > 0: the word is harder than its set's label; gap < 0: a basic word placed in an advanced set.
  if (Math.abs(gap) >= 2) add({ area: unit.area, unitId: unit.id, check: "word-level", severity: gap > 0 ? "medium" : "low", path: "cefr", message: `labelled ${LEVELS[level]}, CEFR-J ${LEVELS[listed]}`, text: word });
}

// ---------------------------------------------------------------- 5. text level (coverage)
for (const unit of units) {
  const level = levelIndex(unit.cefr);
  if (level === null || !/^lesson-|^grammar$/.test(unit.area)) continue;
  // Learner-facing target language only: explanations, rules, tips and titles use metalanguage (pronoun, possessive…).
  const texts = collectTexts(unit.data).filter(entry => entry.lang === "en" && !entry.intentional && isCheckableSentence(entry.text)
    && !/(^|\.)(explanation|rule|note|guide|guidance|tip|tips|title|instructions?|focus|description|summary|definition|meaning|clue|point)(\.|$)/.test(entry.path)).map(entry => entry.text);
  if (!texts.length) continue;
  count(unit.area, "text-level");
  // A0 (pre-A1) lessons are written with A1 words, so they are measured against A1.
  const result = coverage(texts, Math.max(level, 1), lookup);
  if (result.coverage < 0.95) {
    const aboveWords = Object.entries(result.above).sort((a, b) => b[1].localeCompare(a[1])).slice(0, 15).map(([word, wordLevel]) => `${word} (${wordLevel})`);
    add({ area: unit.area, unitId: unit.id, check: "text-level", severity: result.coverage < 0.9 ? "medium" : "low", path: "", message: `${(result.coverage * 100).toFixed(1)}% of listed tokens at or below ${LEVELS[level]} (${result.tokens} tokens)`, suggestion: aboveWords });
  }
}

// ---------------------------------------------------------------- 6. grammar point levels
for (const unit of units.filter(unit => unit.area === "grammar")) {
  count("grammar", "grammar-level");
  const core = unit.data.coreInventory?.level;
  if (core && core !== unit.data.cefr) add({ area: "grammar", unitId: unit.id, check: "grammar-level", severity: "low", path: "cefr", message: `point ${unit.data.cefr}, Core Inventory ${core}`, text: unit.data.coreInventory?.wording });
}

// ---------------------------------------------------------------- 7. exam formats
const formats = units.find(unit => unit.area === "exam-formats")?.data ?? {};
const examCheck = (path, actual, expected) => {
  count("exam-formats", "exam-format");
  if (JSON.stringify(actual) !== JSON.stringify(expected)) add({ area: "exam-formats", unitId: "course/exam-formats", check: "exam-format", severity: actual === null ? "low" : "high", path, message: `app ${JSON.stringify(actual)}, official ${JSON.stringify(expected)}` });
};
for (const [part, questions] of Object.entries(examFacts.toeicListeningReadingParts)) examCheck(`toeicListeningReadingParts.${part}`, formats.toeicListeningReadingParts?.[part]?.questions, questions);
examCheck("toeicSectionMinutes", formats.toeicSectionMinutes, examFacts.toeicSectionMinutes);
for (const [question, [prep, response]] of Object.entries(examFacts.toeicSpeakingQuestions)) {
  examCheck(`toeicSpeakingQuestions.${question}.prepSeconds`, formats.toeicSpeakingQuestions?.[question]?.prepSeconds ?? null, prep);
  examCheck(`toeicSpeakingQuestions.${question}.responseSeconds`, formats.toeicSpeakingQuestions?.[question]?.responseSeconds, response);
}
examCheck("toeicWritingQuestions.8.minWords", formats.toeicWritingQuestions?.[8]?.minWords, examFacts.toeicWriting.q8TypicalMinWords);
examCheck("ieltsListeningSections", formats.ieltsListeningSections?.length, examFacts.ielts.listening.parts);
examCheck("ieltsReadingMinutes", formats.ieltsReadingMinutes, examFacts.ielts.reading.minutes);
examCheck("ieltsWritingMinWords", formats.ieltsWritingMinWords, { 1: examFacts.ielts.writing.task1MinWords, 2: examFacts.ielts.writing.task2MinWords });
examCheck("ieltsSpeakingPart2", formats.ieltsSpeakingPart2, { prepSeconds: examFacts.ielts.speaking.part2PrepSeconds, maxResponseSeconds: examFacts.ielts.speaking.part2TalkSeconds });

// ---------------------------------------------------------------- output
const severityRank = { high: 0, medium: 1, low: 2 };
findings.sort((a, b) => a.area.localeCompare(b.area) || a.check.localeCompare(b.check) || severityRank[a.severity] - severityRank[b.severity] || a.unitId.localeCompare(b.unitId) || a.path.localeCompare(b.path));
mkdirSync(outDir, { recursive: true });
const meta = {
  generated: new Date().toISOString().slice(0, 10),
  references: { languageTool: ltUrl ? "LanguageTool 6.6 (local server, en-GB; spelling confirmed with en-US)" : "skipped", ipa: "WikiPron eng_latn_uk/us_broad (CC BY-SA, from Wiktionary), CMUdict", vocabulary: "CEFR-J Wordlist 1.5 (Tono Laboratory, TUFS) + Octanove C1/C2 1.0 (CC BY-SA 4.0); NGSL/NAWL/TSL bands as fallback", exams: examFacts.sources },
  units: units.length,
  checked,
  ipaVerdicts,
  wordLevelGaps,
  localeCoverage,
};
writeFileSync(resolve(outDir, "findings.json"), JSON.stringify({ meta, findings }, null, 1) + "\n");
writeFileSync(resolve(outDir, "report.md"), renderReport(meta, findings));
console.log(`Wrote ${findings.length} findings to ${outDir}`);

function renderReport(meta, findings) {
  const lines = [`# English content audit (CONTENT-008)`, "", `Generated ${meta.generated} by \`node scripts/content-audit.mjs\` from FE/. ${meta.units} content units. Machine findings: each needs human confirmation before a rewrite uses it.`, "", "## References", ""];
  for (const [name, value] of Object.entries(meta.references)) lines.push(`- **${name}:** ${typeof value === "string" ? value : Object.values(value).join(", ")}`);
  lines.push("", "## Findings by area and check", "", "| Area | Check | Items checked | High | Medium | Low |", "| --- | --- | ---: | ---: | ---: | ---: |");
  const areas = [...new Set([...Object.keys(meta.checked), ...findings.map(f => f.area)])].sort();
  for (const area of areas) {
    const checks = [...new Set([...Object.keys(meta.checked[area] ?? {}), ...findings.filter(f => f.area === area).map(f => f.check)])].sort();
    for (const check of checks) {
      const of = severity => findings.filter(f => f.area === area && f.check === check && f.severity === severity).length;
      lines.push(`| ${area} | ${check} | ${meta.checked[area]?.[check] ?? "–"} | ${of("high")} | ${of("medium")} | ${of("low")} |`);
    }
  }
  lines.push("", `IPA verdicts (occurrences): ${Object.entries(meta.ipaVerdicts).map(([k, v]) => `${k} ${v}`).join(", ")}. "loose" = same sounds except length/happY/CURE-vowel conventions; "variant" = also unstressed ɪ/ə or an optional schwa; both count as a match.`);
  lines.push(`Localized objects with Vietnamese / Spanish text: ${Object.entries(meta.localeCoverage).map(([area, c]) => `${area} ${c.vi}/${c.es} of ${c.objects}`).join("; ")}.`);
  lines.push(`Word level vs CEFR-J (CEFR-J level minus label, words): ${Object.entries(meta.wordLevelGaps).sort().map(([k, v]) => `${k}: ${v}`).join(", ")}.`, "");
  lines.push("## Samples (first 12 per area and check, highest severity first)", "");
  for (const area of areas) for (const check of [...new Set(findings.filter(f => f.area === area).map(f => f.check))].sort()) {
    const group = findings.filter(f => f.area === area && f.check === check);
    lines.push(`### ${area} · ${check} (${group.length})`, "");
    for (const f of group.slice(0, 12)) {
      const detail = [f.hit ? `\`${f.hit}\`` : null, f.message, f.suggestion?.length ? `→ ${f.suggestion.join(" | ")}` : null].filter(Boolean).join(" ");
      lines.push(`- [${f.severity}${f.locked ? `, locked: ${f.locked}` : ""}] \`${f.unitId}\`${f.path ? ` ${f.path}` : ""}: ${detail}${f.text ? ` — “${String(f.text).slice(0, 140)}”` : ""}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}
