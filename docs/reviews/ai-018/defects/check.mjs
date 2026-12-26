// node check.mjs <set.mjs>: proves each planted defect in the throwaway worktree, then writes the reviewed text and labels.
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const dir = path.dirname(new URL(import.meta.url).pathname), root = process.cwd();
if (!root.includes("/worktrees/ai-018-labels/")) throw new Error("run in the throwaway worktree");
const set = await import(pathToFileURL(path.resolve(process.argv[2])));
const git = file => execFileSync("git", ["show", `HEAD:FE/${file}`], { encoding: "utf8" });
const once = (text, a, b, id) => { if (text.split(a).length !== 2) throw new Error(`${id}: ${text.split(a).length - 1} places for ${a}`); return text.replace(a, () => b); };
const mutate = (text, d) => (d.edits ?? [[d.old, d.new]]).reduce((t, [a, b]) => once(t, a, b, d.id), text);
copyFileSync(path.join(dir, path.basename(set.extra)), set.extra);
const test = () => {
  const out = path.join(dir, "vitest.json");
  spawnSync("npx", ["--no-install", "vitest", "run", ...set.suites, set.extra, "--reporter=json", `--outputFile=${out}`], { encoding: "utf8" });
  const report = JSON.parse(readFileSync(out, "utf8"));
  return { total: report.numPassedTests, failed: report.testResults.flatMap(f => f.assertionResults.filter(a => a.status === "failed").map(a => `${path.basename(f.name)} > ${a.title}`)).concat(report.testResults.filter(f => f.status === "failed" && f.assertionResults.length === 0).map(f => `SUITE ${f.name}: ${f.message}`)) };
};
const clean = test();
console.log("original:", clean.total, "passed,", clean.failed.length, "failed", clean.failed);
if (clean.failed.length) process.exit(1);
const result = {};
for (const d of set.defects) {
  const original = git(d.file);
  try { writeFileSync(d.file, mutate(original, d)); const { failed } = test(); result[d.id] = failed; } finally { writeFileSync(d.file, original); }
  const own = result[d.id].some(name => name.includes(`> ${d.id} `));
  console.log(d.id, own ? "caught" : "NOT CAUGHT", `by ${result[d.id].length}`, own ? "" : result[d.id]);
}
const text = Object.fromEntries(set.files.map(file => [file, git(file)]));
for (const [file, a, b] of set.comments) text[file] = once(text[file], a, b, "comment");
const commented = { ...text };
for (const d of set.defects) text[d.file] = mutate(text[d.file], d);
const labels = set.defects.map(d => {
  const anchor = d.anchor ?? d.new, at = text[d.file].indexOf(anchor);
  if (at < 0 || text[d.file].split(anchor).length !== 2) throw new Error(`${d.id}: anchor`);
  return { id: d.id, file: d.file, line: text[d.file].slice(0, at).split("\n").length, why: d.why, also: (d.also ?? []).map(a => { if (text[d.file].split(a).length !== 2) throw new Error(d.id + " also"); return text[d.file].slice(0, text[d.file].indexOf(a)).split("\n").length; }), test: result[d.id].find(name => name.includes(`> ${d.id} `)) ?? "" };
});
for (const a of labels) for (const b of labels) if (a.id < b.id && a.file === b.file && Math.abs(a.line - b.line) < 12) throw new Error(`${a.id} and ${b.id} are too close`);
for (const file of set.files) writeFileSync(file, text[file]);
const tsc = spawnSync("npx", ["--no-install", "tsc", "--noEmit", "--incremental", "false"], { encoding: "utf8" });
const lint = spawnSync("npx", ["--no-install", "eslint", "--max-warnings=0", ...set.files], { encoding: "utf8" });
for (const file of set.files) writeFileSync(file, git(file));
console.log("typecheck", tsc.status, tsc.stdout, "lint", lint.status, lint.stdout);
mkdirSync(path.join(dir, "out"), { recursive: true });
writeFileSync(path.join(dir, "out", `${set.bundle}.json`), JSON.stringify({ split: set.split, bundle: { id: set.bundle, files: set.files.map(file => ({ path: file, text: text[file] })) }, labels }));
console.log(labels.map(l => `${l.id} ${path.basename(l.file)}:${l.line} ${l.test ? "" : "NO TEST"}`).join("\n"), "\nbytes", set.files.reduce((n, f) => n + Buffer.byteLength(text[f]), 0));
