#!/usr/bin/env node
// Repository checks only by default. No installs, database connections, or file writes.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, resolve, relative, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { assertIsolatedEnvironment } from "./server-test-guard.mjs";
import { checkEvidence, readManifest, scanEvidence, EVIDENCE_DIR, MANIFEST_PATH } from "./evidence-manifest.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const REQUIRED_IDS = ["AUTH-001", "AUTH-002", "AUTH-003", "AUTH-004", "USER-001", "PROGRESS-001", "PROGRESS-002", "PROGRESS-003", "PROGRESS-004", "IPA-001", "IPA-002", "IPA-003"];
const CORE_SKILLS = ["implement-feature", "verify-feature", "security-review", "session-handoff"];
const LEARNING_SKILLS = ["english-language-teaching", "cefr-curriculum-design", "learning-science", "adaptive-learning", "language-assessment", "vocabulary-acquisition", "english-grammar", "phonetics-ipa", "educational-ux", "ielts-toeic-preparation", "ai-tutor-design", "educational-content-generation"];
const PROJECT_SKILLS = [...CORE_SKILLS, "horizontal-rollout", "option-feedback", "orchestrate", "writing-correction", "tenglish-ui-rules", "responsive-ui-ux", ...LEARNING_SKILLS];
// Vendor skills use standard YAML (nested metadata/folded descriptions); preserve
// their upstream format rather than applying our deliberately minimal core schema.
const SKILLS = [...PROJECT_SKILLS, "design-taste-frontend", "vercel-react-best-practices", "web-design-guidelines", "ui-ux-pro-max", "impeccable", "shadcn", "playwright-cli"];
const DOCS = ["architecture", "product-requirements", "api-contracts", "authentication", "database-design", "security-guidelines", "verification"].map(name => `docs/${name}.md`);
const REQUIRED_FILES = ["AGENTS.md", "FE/AGENTS.md", ...DOCS, "docs/decisions/0001-authentication-ownership.md", "harness/feature_list.json", "harness/feature-context.mjs", "harness/PROGRESS.md", "harness/session-handoff.md", "harness/verify.test.mjs", ...SKILLS.map(name => `.agents/skills/${name}/SKILL.md`)];
const nonempty = value => typeof value === "string" && value.trim().length > 0;
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const localPath = value => nonempty(value) && !isAbsolute(value) && !/^[A-Za-z]:|\\/.test(value) && !value.split("/").includes("..");
const unique = values => new Set(values).size === values.length;

export function validateFeatureList(data) {
  const errors = [];
  const check = (condition, message) => { if (!condition) errors.push(message); };
  if (!object(data)) return ["Backlog must be an object"];
  check(data.schema_version === 1, "schema_version must be 1");
  check(typeof data.updated_at === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.updated_at) && !Number.isNaN(Date.parse(data.updated_at)) && new Date(data.updated_at).toISOString().slice(0, 10) === data.updated_at, "updated_at must be a calendar date");
  if (!Array.isArray(data.features) || data.features.length === 0) return [...errors, "features must be a nonempty array"];
  const features = data.features.filter(object);
  check(features.length === data.features.length, "Every feature must be an object");
  const ids = features.map(f => f.id);
  check(unique(ids), "Feature IDs must be unique");
  for (const id of REQUIRED_IDS) check(ids.includes(id), `Missing required feature ${id}`);
  const byId = new Map(features.map(f => [f.id, f]));
  check(features.filter(f => f.status === "in_progress").length <= 1, "Only one feature may be in_progress");

  for (const f of features) {
    const prefix = String(f.id ?? "unknown feature");
    check(typeof f.id === "string" && /^[A-Z]+-\d{3}$/.test(f.id), `${prefix}: invalid stable ID`);
    for (const key of ["name", "description"]) check(nonempty(f[key]), `${prefix}: ${key} is required`);
    check(["P0", "P1", "P2"].includes(f.priority), `${prefix}: invalid priority`);
    check(["pending", "in_progress", "blocked", "completed"].includes(f.status), `${prefix}: invalid status`);
    check(f.status === "blocked" ? nonempty(f.blocked_reason) : f.blocked_reason === null, `${prefix}: blocked_reason must explain a blocked state and otherwise be null`);
    const deps = Array.isArray(f.dependencies) ? f.dependencies : [];
    check(Array.isArray(f.dependencies) && unique(deps), `${prefix}: dependencies must be a unique array`);
    for (const dep of deps) {
      check(typeof dep === "string" && byId.has(dep) && dep !== f.id, `${prefix}: invalid dependency ${String(dep)}`);
      if (["in_progress", "completed"].includes(f.status)) check(byId.get(dep)?.status === "completed", `${prefix}: dependency ${String(dep)} is not completed`);
    }
    const criteria = Array.isArray(f.acceptance_criteria) ? f.acceptance_criteria.filter(object) : [];
    check(criteria.length > 0 && criteria.length === f.acceptance_criteria?.length, `${prefix}: acceptance criteria must be nonempty objects`);
    const criterionIds = criteria.map(c => c.id);
    check(unique(criterionIds), `${prefix}: duplicate acceptance criterion IDs`);
    for (const c of criteria) {
      check(typeof c.id === "string" && c.id.startsWith(`${f.id}-AC`) && /^.+-AC[1-9]\d*$/.test(c.id), `${prefix}: invalid criterion ID`);
      check(nonempty(c.description), `${prefix}: empty acceptance criterion`);
    }
    const requirements = Array.isArray(f.verification_requirements) ? f.verification_requirements.filter(object) : [];
    check(requirements.length > 0 && requirements.length === f.verification_requirements?.length, `${prefix}: verification requirements must be nonempty objects`);
    check(unique(requirements.map(r => r.id)), `${prefix}: duplicate verification requirement IDs`);
    const reqById = new Map(requirements.map(r => [r.id, r]));
    for (const r of requirements) {
      check(typeof r.id === "string" && r.id.startsWith(`${f.id}-V`) && /^.+-V[1-9]\d*$/.test(r.id), `${prefix}: invalid verification ID`);
      check(nonempty(r.description), `${prefix}: empty verification description`);
      check(["automated", "manual", "review"].includes(r.kind), `${prefix}: invalid verification kind`);
      check(typeof r.required === "boolean", `${prefix}: verification required must be boolean`);
      check(Array.isArray(r.criteria) && r.criteria.length > 0 && unique(r.criteria) && r.criteria.every(id => criterionIds.includes(id)), `${prefix}: ${String(r.id)} must reference valid unique criteria`);
    }
    for (const id of criterionIds) check(requirements.some(r => r.required === true && Array.isArray(r.criteria) && r.criteria.includes(id)), `${prefix}: ${String(id)} has no required verification`);
    check(Array.isArray(f.verification_evidence), `${prefix}: verification_evidence must be an array`);
    const latest = new Map();
    for (const e of Array.isArray(f.verification_evidence) ? f.verification_evidence : []) {
      if (!object(e)) { errors.push(`${prefix}: evidence must be an object`); continue; }
      const r = reqById.get(e.requirement_id);
      check(Boolean(r), `${prefix}: evidence references unknown requirement`);
      check(["pass", "fail", "skipped"].includes(e.outcome), `${prefix}: invalid evidence outcome`);
      check(typeof e.checked_at === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(e.checked_at) && !Number.isNaN(Date.parse(e.checked_at)), `${prefix}: evidence needs an ISO timestamp with timezone`);
      check(typeof e.revision === "string" && /^[a-f0-9]{40}$/.test(e.revision) && e.revision !== "0".repeat(40), `${prefix}: evidence needs a non-placeholder full Git revision`);
      check(["clean", "dirty"].includes(e.working_tree), `${prefix}: evidence needs working_tree state`);
      if (e.working_tree === "dirty") check(typeof e.diff_fingerprint === "string" && /^[a-f0-9]{64}$/.test(e.diff_fingerprint), `${prefix}: dirty evidence needs a SHA-256 fingerprint of the reviewed changes`);
      check(localPath(e.cwd), `${prefix}: evidence cwd must be a repository-relative path`);
      check(nonempty(e.scope) && nonempty(e.summary), `${prefix}: evidence needs scope and summary`);
      check(r?.kind === "automated" ? nonempty(e.command) : nonempty(e.procedure), `${prefix}: evidence needs the actual command or review/manual procedure`);
      if (e.outcome === "skipped") check(nonempty(e.reason), `${prefix}: skipped evidence needs a reason`);
      const previous = latest.get(e.requirement_id);
      if (!previous || Date.parse(e.checked_at) >= Date.parse(previous.checked_at)) latest.set(e.requirement_id, e);
    }
    if (f.status === "completed") {
      for (const r of requirements.filter(r => r.required)) check(latest.get(r.id)?.outcome === "pass", `${prefix}: completion requires latest passing evidence for ${r.id}`);
    }
    check(Array.isArray(f.existing_implementation), `${prefix}: existing_implementation must be an array`);
    for (const observation of Array.isArray(f.existing_implementation) ? f.existing_implementation : []) check(object(observation) && localPath(observation.path) && nonempty(observation.observation), `${prefix}: invalid source observation`);
  }
  const visiting = new Set(), visited = new Set();
  function visit(id) {
    if (visiting.has(id)) { errors.push(`Dependency cycle includes ${String(id)}`); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dep of byId.get(id)?.dependencies ?? []) if (typeof dep === "string" && byId.has(dep)) visit(dep);
    visiting.delete(id);
    visited.add(id);
  }
  // Invalid dependency containers were reported above; avoid iterating them here.
  for (const f of features) if (!Array.isArray(f.dependencies)) return errors;
  for (const id of byId.keys()) visit(id);
  return errors;
}

export function validateSkill(text, expectedName) {
  const errors = [];
  const match = text.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/);
  if (!match) return [`${expectedName}: missing YAML frontmatter/body`];
  // These repo skills deliberately use only simple single-line name/description scalars.
  const fields = {};
  for (const line of match[1].split("\n")) {
    const field = line.match(/^(name|description): (.+)$/);
    if (!field || Object.hasOwn(fields, field[1])) { errors.push(`${expectedName}: unsupported or duplicate metadata field`); continue; }
    let value = field[2];
    if (value.startsWith('"')) {
      try { value = JSON.parse(value); } catch { errors.push(`${expectedName}: malformed quoted scalar`); }
    } else if (/[:]\s|\s#|^[\[\]{}&*!|>'%@`]/.test(value)) errors.push(`${expectedName}: quote complex YAML scalars or use simple metadata`);
    fields[field[1]] = value;
  }
  if (fields.name !== expectedName || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.name ?? "") || fields.name.length > 64) errors.push(`${expectedName}: name must match its folder in hyphen-case`);
  if (!nonempty(fields.description) || fields.description.length > 1024 || /[<>]/.test(fields.description)) errors.push(`${expectedName}: invalid description`);
  if (!match[2].trim() || /\[TODO:[^\n]*\]/.test(text)) errors.push(`${expectedName}: empty or unfinished skill`);
  return errors;
}

// Generated or local-only output directories; their Markdown is not repository documentation.
export const GENERATED_DIRS = [".git", "node_modules", ".next", ".next-e2e", "target", "coverage", "playwright-report", "test-results", "graphify-out"];

export function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (GENERATED_DIRS.includes(entry.name)) return [];
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? markdownFiles(path) : entry.isFile() && path.endsWith(".md") ? [path] : [];
  });
}

/** Applied migrations are forward-only, so their bytes must still match the approved hashes. Hashes use LF line endings. */
export function changedMigrations(manifest, read) {
  return manifest.flatMap(({ name, sha256 }) => {
    const text = read(name);
    if (text === null) return []; // a missing file is reported by the name comparison
    return createHash("sha256").update(text.replaceAll("\r\n", "\n")).digest("hex") === sha256 ? [] : [`Applied migration was changed: ${name}`];
  });
}

export function validateRepository(root = ROOT) {
  const errors = [];
  const evidencePaths = (readManifest(root) ?? []).map(e => e.path);
  const recordedEvidence = rel => rel.startsWith(`${EVIDENCE_DIR}/`) && evidencePaths.some(p => p === rel.replace(/\/$/, "") || p.startsWith(`${rel.replace(/\/$/, "")}/`));
  for (const path of REQUIRED_FILES) {
    if (!existsSync(resolve(root, path)) || !readFileSync(resolve(root, path), "utf8").trim()) errors.push(`Missing/empty required file: ${path}`);
  }
  if (errors.length) return errors;
  for (const scope of ["FE"]) {
    const instructionBytes = readFileSync(resolve(root, "AGENTS.md")).length + readFileSync(resolve(root, scope, "AGENTS.md")).length;
    if (instructionBytes > 32768) errors.push(`${scope}: root plus scoped instructions exceed the default 32 KiB discovery budget`);
  }
  let backlog;
  try {
    backlog = JSON.parse(readFileSync(resolve(root, "harness/feature_list.json"), "utf8"));
    errors.push(...validateFeatureList(backlog));
  } catch (error) { errors.push(`Cannot validate feature JSON: ${error.message}`); }
  for (const name of PROJECT_SKILLS) errors.push(...validateSkill(readFileSync(resolve(root, `.agents/skills/${name}/SKILL.md`), "utf8"), name));
  for (const name of SKILLS.filter(name => !PROJECT_SKILLS.includes(name))) {
    const content = readFileSync(resolve(root, `.agents/skills/${name}/SKILL.md`), "utf8");
    if (!content.startsWith("---") || !content.includes(`name: ${name}`) || !/^description:/m.test(content)) errors.push(`Invalid vendor skill metadata: ${name}`);
  }
  const skillFolders = readdirSync(resolve(root, ".agents/skills"), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);
  for (const name of skillFolders) if (!SKILLS.includes(name)) errors.push(`Unregistered local skill: ${name}; update the harness catalog when adding a skill`);
  errors.push(...skillMirrorErrors(root));
  for (const path of markdownFiles(root)) {
    const content = readFileSync(path, "utf8");
    if (/AGENTS\.override\.md$/.test(path)) errors.push(`Instruction override needs explicit hierarchy review: ${relative(root, path)}`);
    // Ignore examples inside fenced or inline code; validate local file links, not remote URLs or heading anchors.
    const prose = content.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, "").replace(/`[^`\n]*`/g, "");
    for (const match of prose.matchAll(/\[[^\]\n]*\]\(([^)\n]+)\)/g)) {
      const target = match[1].trim().replace(/^<|>$/g, "");
      if (/^(?:https?:|mailto:|#)/i.test(target)) continue;
      const file = target.split("#")[0];
      const absolute = resolve(dirname(path), file);
      const rel = relative(root, absolute);
      if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) { errors.push(`Broken/outside local link: ${relative(root, path)} -> ${target}`); continue; }
      // Review screenshots are gitignored; a link to one is valid when the evidence manifest records it.
      if (!existsSync(absolute) && !recordedEvidence(rel.split(sep).join("/"))) errors.push(`Broken/outside local link: ${relative(root, path)} -> ${target}`);
    }
  }
  for (const f of Array.isArray(backlog?.features) ? backlog.features : []) {
    for (const observation of Array.isArray(f?.existing_implementation) ? f.existing_implementation : []) {
      if (!localPath(observation?.path) || existsSync(resolve(root, observation.path))) continue;
      // Spring sources removed by ARCH-007 stay valid history only if they exist in the last commit that contained BE/.
      if (observation.path.startsWith("BE/") && retiredBackendFiles(root).has(observation.path)) continue;
      errors.push(`Missing observation source: ${observation.path}`);
    }
  }
  try {
    const pkg = JSON.parse(readFileSync(resolve(root, "FE/package.json"), "utf8"));
    const lock = JSON.parse(readFileSync(resolve(root, "FE/package-lock.json"), "utf8"));
    for (const name of ["lint", "test", "test:e2e", "typecheck", "build"]) if (!nonempty(pkg.scripts?.[name])) errors.push(`Documented FE script is missing: ${name}`);
    for (const kind of ["dependencies", "devDependencies"]) for (const [name, value] of Object.entries(pkg[kind] ?? {})) if (lock.packages?.[""]?.[kind]?.[name] !== value) errors.push(`Manifest/lockfile mismatch: ${name}`);
  } catch (error) { errors.push(`Cannot inspect frontend commands/lockfile: ${error.message}`); }
  // Spring was retired by ARCH-007; the Flyway history now lives in FE/db/migration and must match the approved manifest, names and bytes.
  try {
    const manifest = JSON.parse(readFileSync(resolve(root, "harness/migration-manifest.json"), "utf8"));
    const files = readdirSync(resolve(root, "FE/db/migration")).filter(name => name.endsWith(".sql")).sort();
    if (JSON.stringify(files) !== JSON.stringify(manifest.map(entry => entry.name).sort())) errors.push("FE/db/migration differs from harness/migration-manifest.json");
    errors.push(...changedMigrations(manifest, name => files.includes(name) ? readFileSync(resolve(root, "FE/db/migration", name), "utf8") : null));
  } catch (error) { errors.push(`Cannot inspect FE/db/migration: ${error.message}`); }
  return errors;
}

// Skills the vendor builds per client (Claude Code wording vs Codex wording); their .claude copy may differ.
export const CLIENT_VARIANT_SKILLS = ["impeccable"];

/**
 * .agents/skills is the source; .claude/skills holds copies for Claude Code. A copy must exist in the source and,
 * unless it is a per-client vendor build, match it file for file (line endings ignored), so the two cannot drift.
 */
export function skillMirrorErrors(root = ROOT) {
  const mirror = resolve(root, ".claude/skills");
  if (!existsSync(mirror)) return [];
  const errors = [];
  const tree = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? tree(resolve(dir, e.name)).map(p => `${e.name}/${p}`) : e.isFile() ? [e.name] : []);
  const text = path => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
  for (const entry of readdirSync(mirror, { withFileTypes: true }).filter(e => e.isDirectory())) {
    const name = entry.name, source = resolve(root, ".agents/skills", name);
    if (!existsSync(source)) { errors.push(`.claude/skills/${name} has no source in .agents/skills`); continue; }
    if (CLIENT_VARIANT_SKILLS.includes(name)) continue;
    const copy = resolve(mirror, name), copyFiles = tree(copy).sort(), sourceFiles = tree(source).sort();
    const differing = [...new Set([...copyFiles, ...sourceFiles])].filter(f => !copyFiles.includes(f) || !sourceFiles.includes(f) || text(resolve(copy, f)) !== text(resolve(source, f)));
    if (differing.length) errors.push(`.claude/skills/${name} differs from .agents/skills/${name} (${differing.slice(0, 3).join(", ")}); copy the source over it`);
  }
  return errors;
}

/** More features than this waiting on a user review means work is piling up faster than it is accepted. */
export const REVIEW_QUEUE_LIMIT = 5;

/** Blocked features whose reason says they wait on a review: the queue the user has to clear. */
export function reviewQueue(backlog) {
  return (backlog.features ?? []).filter(f => f.status === "blocked" && /\breview|waiting (?:only )?for (?:the )?user|awaiting required manual/i.test(f.blocked_reason ?? ""));
}

/** Files of the retired Spring backend at its last commit (ARCH-007). Empty when git history is unavailable. */
export const RETIRED_BACKEND_COMMIT = "b71acb4";
let retiredBackendCache;
function retiredBackendFiles(root) {
  if (retiredBackendCache) return retiredBackendCache;
  const result = spawnSync("git", ["ls-tree", "-r", "--name-only", RETIRED_BACKEND_COMMIT, "--", "BE/"], { cwd: root, encoding: "utf8", windowsHide: true });
  retiredBackendCache = new Set(result.status === 0 ? result.stdout.split(/\r?\n/).filter(Boolean) : []);
  return retiredBackendCache;
}

export function parseOptions(args) {
  const allowed = new Set(["--harness", "--frontend", "--server-integration", "--allow-test-migrations", "--help"]);
  for (const arg of args) {
    if (arg === "--backend") throw new Error("--backend was removed with Spring (ARCH-007); use --server-integration --allow-test-migrations");
    if (!allowed.has(arg)) throw new Error(`Unknown option: ${arg}`);
  }
  if (args.includes("--allow-test-migrations") && !args.includes("--server-integration")) throw new Error("--allow-test-migrations requires --server-integration");
  if (args.includes("--server-integration") && !args.includes("--allow-test-migrations")) throw new Error("Server integration requires --allow-test-migrations and an approved plan");
  const result = { frontend: args.includes("--frontend"), help: args.includes("--help") };
  if (args.includes("--server-integration")) result.serverIntegration = true;
  return result;
}

function run(command, args, cwd, env = process.env) {
  console.log(`RUN ${relative(ROOT, cwd) || "."}: ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd, env, stdio: "inherit", windowsHide: true });
  if (result.error) console.error(result.error.message);
  const passed = !result.error && result.status === 0;
  console.log(`${passed ? "PASS" : "FAIL"} command (exit ${result.status ?? "unavailable"})`);
  return passed;
}

function main(args) {
  let options;
  try { options = parseOptions(args); } catch (error) { console.error(`FAIL ${error.message}`); return 1; }
  if (options.help) {
    console.log("Usage: node harness/verify.mjs [--harness] [--frontend] [--server-integration --allow-test-migrations]\nDefault: read-only harness validation. Frontend runs lint, unit/component tests, typecheck, build, and isolated browser tests (install Chromium separately). Server-integration creates owned local PostgreSQL17 containers and applies FE/db/migration. Approved migration plans are required. No dependency installation or automatic feature-status changes.");
    return 0;
  }
  const errors = validateRepository();
  const backlog = errors.length ? null : JSON.parse(readFileSync(resolve(ROOT, "harness/feature_list.json"), "utf8"));
  const manifest = readManifest();
  if (backlog && !manifest) errors.push(`Missing ${MANIFEST_PATH}; run node harness/evidence-manifest.mjs --write where the evidence is`);
  const evidence = backlog && manifest ? checkEvidence(manifest, backlog, scanEvidence()) : { errors: [], warnings: [] };
  errors.push(...evidence.errors);
  for (const error of errors) console.error(`FAIL ${error}`);
  if (errors.length) return 1;
  console.log("PASS harness structure, local links, skill metadata, feature dependencies/evidence, review evidence manifest, and existing command inputs");
  for (const warning of evidence.warnings) console.log(`WARN ${warning}`);
  const queue = reviewQueue(backlog);
  console.log(`INFO review queue: ${queue.length} feature(s) blocked on a review${queue.length ? ` (${queue.map(f => f.id).join(", ")})` : ""}`);
  if (queue.length > REVIEW_QUEUE_LIMIT) console.log(`WARN review queue exceeds ${REVIEW_QUEUE_LIMIT}; clear reviews before starting new features (AGENTS.md checkpoint rule)`);
  console.log(`INFO ${backlog.features.length} features; ${backlog.features.filter(f => f.status === "completed").length} completed. Harness validity is not product verification.`);
  const pkg = JSON.parse(readFileSync(resolve(ROOT, "FE/package.json"), "utf8"));
  for (const name of ["lint", "test", "test:e2e"]) if (!pkg.scripts?.[name]) console.log(`SKIPPED FE ${name}: no configured script; see FOUNDATION-001`);
  let passed = true;
  if (options.serverIntegration) {
    try {
      assertIsolatedEnvironment(process.env);
      passed = run(process.execPath, ["harness/server-tests.mjs", "--allow-test-migrations"], ROOT) && passed;
    } catch(error) { console.error(`FAIL ${error.message}`); passed=false; }
  }
  const windows = process.platform === "win32";
  if (options.frontend) {
    if (!existsSync(resolve(ROOT, "FE/node_modules/.bin/next"))) { console.error("FAIL frontend dependencies absent; install the reviewed lockfile separately"); passed = false; }
    else for (const task of ["lint", "test", "typecheck", "build", "test:e2e"]) {
      // Windows command text is constant/allowlisted; no user arguments or file paths are interpolated.
      const ok = windows ? run("cmd.exe", ["/d", "/s", "/c", `npm.cmd run ${task}`], resolve(ROOT, "FE")) : run("npm", ["run", task], resolve(ROOT, "FE"));
      passed = ok && passed;
    }
  } else console.log("SKIPPED frontend lint/unit/typecheck/build/browser: harness-only unless --frontend is selected");
  console.log("INFO Browser/security/PostgreSQL/manual verification must be recorded per feature; this runner does not infer those checks passed.");
  return passed ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
