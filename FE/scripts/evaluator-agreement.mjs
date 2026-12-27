// AI-019 (AG12): compares the owner's scores with the saved evaluator scores. From FE/: node scripts/evaluator-agreement.mjs
// Same pass rule and thresholds as src/server/ai/orchestrator/{evaluator,calibration}.ts. Prints which samples were planted: run it only after scoring.
import { readFileSync } from "node:fs";

const read = file => readFileSync(new URL(file, import.meta.url), "utf8");
const lines = file => read(file).split("\n").filter(Boolean).map(line => JSON.parse(line));
const weights = { explanationCorrectness: 35, meaningPreservation: 30, oneLevelUpgrade: 20, learnerClarity: 15 };
const criteria = Object.keys(weights);
const passes = scores => criteria.reduce((sum, name) => sum + scores[name] * weights[name], 0) / 100 >= 4 && criteria.every(name => scores[name] >= 3);
const owner = JSON.parse(read("../../docs/reviews/ai-019-owner-ratings.json")).ratings;
const codex = Object.fromEntries(JSON.parse(read("../../docs/reviews/ai-019-codex-key-ratings.json")).ratings.map(item => [item.id, item]));
const evaluator = Object.fromEntries(lines("../../docs/reviews/ai-019-evaluator-key-scores.jsonl").map(item => [item.id, item]));
const key = lines("../src/server/ai/evals/evaluator-samples-key.jsonl");
const incomplete = key.filter(item => !criteria.every(name => Number.isInteger(owner[item.id]?.scores?.[name])));
if (incomplete.length) throw new Error(`Not fully scored: ${incomplete.length} samples`);

function compare(items, reference, other) {
  let agreed = 0, a = 0, b = 0, falsePasses = 0;
  for (const item of items) { const x = reference(item), y = other(item); agreed += x === y; a += x; b += y; falsePasses += !x && y; }
  const n = items.length, expected = (a * b + (n - a) * (n - b)) / (n * n);
  return `${agreed}/${n} (${(100 * agreed / n).toFixed(1)}%), kappa ${(expected === 1 ? 1 : (agreed / n - expected) / (1 - expected)).toFixed(2)}, passes ${a} vs ${b}, false passes ${falsePasses}, false fails ${n - agreed - falsePasses}`;
}
const byOwner = item => passes(owner[item.id].scores), byCodex = item => passes(codex[item.id]), byEvaluator = item => evaluator[item.id].passed, byKey = item => !item.defect;
for (const [name, items] of [["tune", key.filter(item => item.split === "tune")], ["holdout", key.filter(item => item.split === "holdout")], ["all", key]]) {
  console.log(`${name}\n  owner -> evaluator ${compare(items, byOwner, byEvaluator)}\n  owner -> codex     ${compare(items, byOwner, byCodex)}\n  key -> owner       ${compare(items, byKey, byOwner)}`);
  const scored = items.filter(item => evaluator[item.id].ratings);
  console.log(`  mean difference    ${criteria.map(c => `${c} ${(scored.reduce((sum, item) => sum + Math.abs(owner[item.id].scores[c] - evaluator[item.id].ratings[c]), 0) / scored.length).toFixed(2)}`).join(", ")}`);
}
const show = scores => criteria.map(name => scores[name]).join("");
for (const item of key) console.log(item.id, item.split, item.defect ? JSON.stringify(item.defect) : "-", "owner", show(owner[item.id].scores), byOwner(item) ? "P" : "F", "evaluator", evaluator[item.id].ratings ? show(evaluator[item.id].ratings) : "-", byEvaluator(item) ? "P" : "F", owner[item.id].unsure ? "unsure" : "", owner[item.id].note);
