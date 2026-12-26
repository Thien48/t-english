// Pads each holdout bundle to the calibrated size with unmodified server files, and joins them.
import { execFileSync } from "node:child_process"; import { readFileSync, writeFileSync } from "node:fs";
const out = new URL("./out/", import.meta.url).pathname, target = 137_884;
const pads = [
  ["vocabulary/notes.ts", "vocabulary/learned-words.ts", "vocabulary/saved.ts", "vocabulary/review-schedule.ts", "progress/progress.ts", "progress/streak.ts", "progress/lesson-activities.ts", "progress/daily-goal.ts", "review/missed-items.ts", "review/schedule-store.ts", "words/word-data.ts", "ipa/completions.ts", "ipa/sounds.ts"],
  ["dictionary/service.ts", "dictionary/handlers.ts", "dictionary/provider.ts", "dictionary/config.ts", "translate/service.ts", "translate/handlers.ts", "translate/reading.ts", "pronunciation/provider.ts", "pronunciation/handlers.ts", "ai/agent/loop.ts", "ai/agent/plan.ts", "ai/agent/context.ts"],
  ["content/document-schemas.ts", "content/lesson-documents.ts", "content/read-api.ts", "content/import-lessons.ts", "content/import-plan.ts", "content/canonical.ts", "ai/call.ts", "ai/budget.ts", "ai/provider.ts", "ai/retry.ts"],
];
const lines = pads.map((extra, i) => {
  const item = JSON.parse(readFileSync(`${out}holdout-${i + 1}.json`, "utf8")), files = [...item.bundle.files], size = () => files.reduce((n, f) => n + Buffer.byteLength(f.text), 0);
  for (const name of extra) { const p = `src/server/${name}`; if (size() < target - 2000 && !files.some(f => f.path === p)) files.push({ path: p, text: execFileSync("git", ["show", `HEAD:FE/${p}`], { encoding: "utf8" }) }); }
  files.sort((x, y) => (x.path < y.path ? -1 : 1));
  console.log(item.bundle.id, files.length, "files", size(), "bytes", item.labels.length, "defects");
  return JSON.stringify({ ...item, bundle: { ...item.bundle, files } });
});
writeFileSync(out + "holdout.jsonl", lines.join("\n") + "\n");
