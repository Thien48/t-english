// CONTENT-014: lists every Vietnamese/Spanish text that was added or changed since a base version of the app, for review by
// native speakers. Run from FE/:
//   git archive HEAD FE/src FE/tests/server-only.ts FE/tsconfig.json FE/package.json | tar -x -C <dir>   (then link node_modules)
//   node scripts/content-audit/translation-review.mjs --base <dir>/FE --out ../harness/content-audit/translation-review
// Writes vi.csv and es.csv (UTF-8 with BOM, opens in Excel or Google Sheets) and summary.json. The base tree only needs the
// app sources and a node_modules link; this script copies the collectors into it.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const args = new Map(process.argv.slice(2).reduce((pairs, value, index, all) => (index % 2 === 0 ? [...pairs, [value, all[index + 1]]] : pairs), []));
const base = args.get("--base");
const out = resolve(args.get("--out") ?? "../harness/content-audit/translation-review");
if (!base) { console.error("Usage: node scripts/content-audit/translation-review.mjs --base <exported FE dir> [--out <dir>]"); process.exit(2); }

const here = fileURLToPath(new URL(".", import.meta.url));
const current = resolve(here, "../..");
mkdirSync(resolve(base, "scripts/content-audit"), { recursive: true });
for (const file of ["collect.ts", "collect-translations.ts"]) copyFileSync(resolve(here, file), resolve(base, "scripts/content-audit", file));

async function load(root) {
  // collect.ts reads the word-set JSON from the working directory, so each tree is loaded from its own folder.
  process.chdir(root);
  const { module } = await runnerImport("/scripts/content-audit/collect-translations.ts", {
    root, configFile: false, logLevel: "error",
    resolve: { alias: { "@": resolve(root, "src"), "server-only": resolve(root, "tests/server-only.ts") } },
  });
  return module.collectTranslations();
}

/** Which audit batch changed an area (harness/content-audit/assessment.md). */
const BATCH = { "word-sets": "CONTENT-009/010", "unit-words": "CONTENT-009/010", "ui-word-sets": "CONTENT-010", grammar: "CONTENT-012", "toeic-guide": "CONTENT-013" };
const batchOf = area => BATCH[area] ?? (area.startsWith("lesson-") ? "CONTENT-011" : "other");

const before = new Map((await load(resolve(base))).map(entry => [entry.key, entry]));
const after = await load(current);
process.chdir(current);
const rows = { vi: [], es: [] };
for (const entry of after) {
  const old = before.get(entry.key);
  for (const lang of ["vi", "es"]) {
    const translation = entry[lang];
    if (!translation) continue;
    const previous = old?.[lang];
    const kind = previous === undefined ? "added" : previous !== translation ? "changed" : old.en !== entry.en ? "english-changed" : null;
    if (!kind) continue;
    rows[lang].push({ batch: batchOf(entry.area), area: entry.area, where: entry.where, kind, english: entry.en, translation, previous_translation: kind === "added" ? "" : previous, previous_english: old && old.en !== entry.en ? old.en : "" });
  }
}

const ORDER = ["CONTENT-009/010", "CONTENT-010", "CONTENT-011", "CONTENT-012", "CONTENT-013", "other"];
const KIND = ["added", "changed", "english-changed"];
const columns = ["id", "batch", "area", "where", "kind", "english", "translation", "previous_translation", "previous_english", "verdict", "corrected", "note"];
const csvCell = value => /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
const summary = {};
mkdirSync(out, { recursive: true });
for (const lang of ["vi", "es"]) {
  const list = rows[lang].sort((a, b) => ORDER.indexOf(a.batch) - ORDER.indexOf(b.batch) || KIND.indexOf(a.kind) - KIND.indexOf(b.kind) || a.where.localeCompare(b.where));
  list.forEach((row, index) => { row.id = `${lang}-${String(index + 1).padStart(4, "0")}`; row.verdict = ""; row.corrected = ""; row.note = ""; });
  writeFileSync(resolve(out, `${lang}.csv`), "﻿" + [columns.join(","), ...list.map(row => columns.map(column => csvCell(String(row[column] ?? ""))).join(","))].join("\r\n") + "\r\n");
  summary[lang] = {};
  for (const row of list) {
    summary[lang][row.batch] ??= {};
    summary[lang][row.batch][row.area] ??= { added: 0, changed: 0, "english-changed": 0 };
    summary[lang][row.batch][row.area][row.kind]++;
  }
}
writeFileSync(resolve(out, "summary.json"), JSON.stringify({ base: args.get("--base-label") ?? null, entries: { before: before.size, after: after.length }, rows: { vi: rows.vi.length, es: rows.es.length }, byBatch: summary }, null, 2) + "\n");
console.log(`vi ${rows.vi.length} rows, es ${rows.es.length} rows → ${out}`);
