#!/usr/bin/env node
// Repository checks only by default. No installs, database connections, or file writes.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, resolve, relative, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { assertIsolatedEnvironment } from "./server-test-guard.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const REQUIRED_IDS = ["AUTH-001", "AUTH-002", "AUTH-003", "AUTH-004", "USER-001", "PROGRESS-001", "PROGRESS-002", "PROGRESS-003", "PROGRESS-004", "IPA-001", "IPA-002", "IPA-003"];
const CORE_SKILLS = ["implement-feature", "verify-feature", "security-review", "session-handoff"];
const PROJECT_SKILLS = [...CORE_SKILLS, "tenglish-ui-rules", "responsive-ui-ux"];
// Vendor skills use standard YAML (nested metadata/folded descriptions); preserve
// their upstream format rather than applying our deliberately minimal core schema.
const SKILLS = [...PROJECT_SKILLS, "design-taste-frontend", "vercel-react-best-practices", "web-design-guidelines"];
const DOCS = ["architecture", "product-requirements", "api-contracts", "authentication", "database-design", "security-guidelines", "verification"].map(name => `docs/${name}.md`);
const REQUIRED_FILES = ["AGENTS.md", "FE/AGENTS.md", "BE/AGENTS.md", ...DOCS, "docs/decisions/0001-authentication-ownership.md", "harness/feature_list.json", "harness/feature-context.mjs", "harness/PROGRESS.md", "harness/session-handoff.md", "harness/verify.test.mjs", ...SKILLS.map(name => `.agents/skills/${name}/SKILL.md`)];
const H2_URL = "jdbc:h2:mem:tenglish;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DATABASE_TO_LOWER=TRUE";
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

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if ([".git", "node_modules", ".next", ".next-e2e", "target", "coverage", "playwright-report", "test-results"].includes(entry.name)) return [];
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? markdownFiles(path) : entry.isFile() && path.endsWith(".md") ? [path] : [];
  });
}

export function validateRepository(root = ROOT) {
  const errors = [];
  for (const path of REQUIRED_FILES) {
    if (!existsSync(resolve(root, path)) || !readFileSync(resolve(root, path), "utf8").trim()) errors.push(`Missing/empty required file: ${path}`);
  }
  if (errors.length) return errors;
  for (const scope of ["FE", "BE"]) {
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
  for (const path of markdownFiles(root)) {
    const content = readFileSync(path, "utf8");
    if (/AGENTS\.override\.md$/.test(path)) errors.push(`Instruction override needs explicit hierarchy review: ${relative(root, path)}`);
    // Ignore examples inside fenced code; validate local file links, not remote URLs or heading anchors.
    const prose = content.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, "");
    for (const match of prose.matchAll(/\[[^\]\n]*\]\(([^)\n]+)\)/g)) {
      const target = match[1].trim().replace(/^<|>$/g, "");
      if (/^(?:https?:|mailto:|#)/i.test(target)) continue;
      const file = target.split("#")[0];
      const absolute = resolve(dirname(path), file);
      const rel = relative(root, absolute);
      if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel) || !existsSync(absolute)) errors.push(`Broken/outside local link: ${relative(root, path)} -> ${target}`);
    }
  }
  for (const f of Array.isArray(backlog?.features) ? backlog.features : []) {
    for (const observation of Array.isArray(f?.existing_implementation) ? f.existing_implementation : []) if (localPath(observation?.path) && !existsSync(resolve(root, observation.path))) errors.push(`Missing observation source: ${observation.path}`);
  }
  try {
    const pkg = JSON.parse(readFileSync(resolve(root, "FE/package.json"), "utf8"));
    const lock = JSON.parse(readFileSync(resolve(root, "FE/package-lock.json"), "utf8"));
    for (const name of ["lint", "test", "test:e2e", "typecheck", "build"]) if (!nonempty(pkg.scripts?.[name])) errors.push(`Documented FE script is missing: ${name}`);
    for (const kind of ["dependencies", "devDependencies"]) for (const [name, value] of Object.entries(pkg[kind] ?? {})) if (lock.packages?.[""]?.[kind]?.[name] !== value) errors.push(`Manifest/lockfile mismatch: ${name}`);
  } catch (error) { errors.push(`Cannot inspect frontend commands/lockfile: ${error.message}`); }
  for (const file of ["BE/pom.xml", "BE/mvnw", "BE/mvnw.cmd", "BE/src/test/resources/application-test.yml"]) if (!existsSync(resolve(root, file))) errors.push(`Missing documented backend input: ${file}`);
  return errors;
}

export function parseOptions(args) {
  const allowed = new Set(["--harness", "--frontend", "--backend", "--server-integration", "--allow-test-migrations", "--help"]);
  for (const arg of args) if (!allowed.has(arg)) throw new Error(`Unknown option: ${arg}`);
  if (args.includes("--allow-test-migrations") && !args.includes("--backend") && !args.includes("--server-integration")) throw new Error("--allow-test-migrations requires --backend or --server-integration");
  if (args.includes("--server-integration") && !args.includes("--allow-test-migrations")) throw new Error("Server integration requires --allow-test-migrations and an approved plan");
  if (args.includes("--backend") && !args.includes("--allow-test-migrations")) throw new Error("Backend tests run Flyway. Obtain an approved disposable test-migration plan, then explicitly use --backend --allow-test-migrations. Harness setup excludes this execution.");
  const result = { frontend: args.includes("--frontend"), backend: args.includes("--backend"), help: args.includes("--help") };
  if (args.includes("--server-integration")) result.serverIntegration = true;
  return result;
}

export function backendEnvironment(parent) {
  if (parent.TEST_DB_URL && parent.TEST_DB_URL !== H2_URL) throw new Error("Refusing inherited TEST_DB_URL; this runner only supports its fixed disposable H2 database. Use the reviewed PostgreSQL CI job for PostgreSQL verification.");
  // Prevent inherited standard Spring/JVM overrides from redirecting the fixture connection.
  for (const key of Object.keys(parent)) if (/^(?:SPRING_|JAVA_TOOL_OPTIONS$|JDK_JAVA_OPTIONS$|_JAVA_OPTIONS$|MAVEN_OPTS$|MAVEN_ARGS$)/i.test(key) && parent[key]) throw new Error(`Refusing inherited ${key}; clear external Spring/JVM/Maven overrides for the isolated test run.`);
  return { ...parent, DB_URL: H2_URL, DB_USERNAME: "sa", DB_PASSWORD: "", TEST_DB_URL: H2_URL, TEST_DB_USERNAME: "sa", TEST_DB_PASSWORD: "", TEST_DB_DRIVER: "org.h2.Driver", SPRING_PROFILES_ACTIVE: "test" };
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
    console.log("Usage: node harness/verify.mjs [--harness] [--frontend] [--backend --allow-test-migrations] [--server-integration --allow-test-migrations]\nDefault: read-only harness validation. Frontend runs lint, unit/component tests, typecheck, build, and isolated browser tests (install Chromium separately). Backend runs fixed disposable H2; server-integration creates owned local PostgreSQL17 containers. Approved migration plans are required. No dependency installation or automatic feature-status changes.");
    return 0;
  }
  const errors = validateRepository();
  for (const error of errors) console.error(`FAIL ${error}`);
  if (errors.length) return 1;
  console.log("PASS harness structure, local links, skill metadata, feature dependencies/evidence, and existing command inputs");
  const backlog = JSON.parse(readFileSync(resolve(ROOT, "harness/feature_list.json"), "utf8"));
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
  if (options.backend) {
    try {
      const env = backendEnvironment(process.env);
      const ok = windows ? run("cmd.exe", ["/d", "/s", "/c", ".\\mvnw.cmd -B -ntp verify"], resolve(ROOT, "BE"), env) : run("sh", ["./mvnw", "-B", "-ntp", "verify"], resolve(ROOT, "BE"), env);
      passed = ok && passed;
    } catch (error) { console.error(`FAIL ${error.message}`); passed = false; }
  } else console.log("SKIPPED backend tests/migrations: not selected; harness setup prohibits migration execution");
  console.log("INFO Browser/security/PostgreSQL/manual verification must be recorded per feature; this runner does not infer those checks passed.");
  return passed ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
