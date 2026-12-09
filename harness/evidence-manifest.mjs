#!/usr/bin/env node
// Review evidence (screenshots, notes) under docs/reviews/evidence is gitignored because it is large.
// harness/evidence-manifest.json is the tracked record of it: path, size and SHA-256 of every file, so a
// review approval refers to exact bytes and a later change or loss is detected.
// Usage: node harness/evidence-manifest.mjs --write   (after capturing or deliberately replacing evidence)
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
export const EVIDENCE_DIR = "docs/reviews/evidence";
export const MANIFEST_PATH = "harness/evidence-manifest.json";

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? files(path) : entry.isFile() ? [path] : [];
  });
}

/** Scans the evidence directory; returns sorted entries, or null when the directory is absent (CI, fresh clone). */
export function scanEvidence(root = ROOT) {
  const dir = resolve(root, EVIDENCE_DIR);
  if (!existsSync(dir)) return null;
  return files(dir).map(path => {
    const bytes = readFileSync(path);
    return { path: relative(root, path).split(sep).join("/"), bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
  }).sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/** Evidence paths named in a feature (blocked reason, evidence records), without placeholders or trailing punctuation. */
export function referencedEvidence(feature) {
  const refs = new Set();
  for (const match of JSON.stringify(feature).matchAll(/docs\/reviews\/evidence\/[^\s"`)(]+/g)) {
    const ref = match[0].replace(/[.,;:]+$/, "").replace(/\/$/, "");
    if (!ref.includes("<")) refs.add(ref);
  }
  return [...refs].sort();
}

/**
 * Errors: an open (not completed) feature references evidence with no manifest entry, or a local file differs from
 * or is missing against the manifest. Warnings: the same gap on completed features (history that cannot be
 * re-captured), and local files not yet recorded. Without a local evidence directory only references are checked.
 * Paths compare case-sensitively, as on Linux CI.
 */
export function checkEvidence(manifest, backlog, scanned) {
  const errors = [], warnings = [];
  const paths = manifest.map(e => e.path);
  for (const f of backlog.features ?? []) {
    for (const ref of referencedEvidence(f)) {
      if (paths.some(p => p === ref || p.startsWith(`${ref}/`))) continue;
      const message = `${f.id}: evidence it references is not in ${MANIFEST_PATH}: ${ref}`;
      (f.status === "completed" ? warnings : errors).push(message);
    }
  }
  if (scanned) {
    const local = new Map(scanned.map(e => [e.path, e]));
    for (const entry of manifest) {
      const found = local.get(entry.path);
      if (!found) errors.push(`Recorded evidence file is missing locally: ${entry.path}`);
      else if (found.sha256 !== entry.sha256) errors.push(`Recorded evidence file changed after it was recorded: ${entry.path}`);
    }
    const recorded = new Set(paths);
    const unrecorded = scanned.filter(e => !recorded.has(e.path));
    if (unrecorded.length) warnings.push(`${unrecorded.length} evidence file(s) not yet recorded (first: ${unrecorded[0].path}); run node harness/evidence-manifest.mjs --write`);
  }
  return { errors, warnings };
}

export function readManifest(root = ROOT) {
  const path = resolve(root, MANIFEST_PATH);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
}

function main(args) {
  if (!args.includes("--write")) {
    console.log(`Usage: node harness/evidence-manifest.mjs --write\nRecords path, size and SHA-256 of every file under ${EVIDENCE_DIR} in ${MANIFEST_PATH}. node harness/verify.mjs checks it.`);
    return 0;
  }
  const scanned = scanEvidence();
  if (!scanned) { console.error(`FAIL ${EVIDENCE_DIR} does not exist here; write the manifest where the evidence is`); return 1; }
  // One entry per line keeps diffs readable when evidence is added.
  writeFileSync(resolve(ROOT, MANIFEST_PATH), `[\n${scanned.map(e => JSON.stringify(e)).join(",\n")}\n]\n`);
  console.log(`PASS recorded ${scanned.length} evidence files in ${MANIFEST_PATH}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
