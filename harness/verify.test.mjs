import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { changedMigrations, validateFeatureList, validateSkill, parseOptions } from "./verify.mjs";
import { selectFeatureContext } from "./feature-context.mjs";

const source = JSON.parse(readFileSync(new URL("./feature_list.json", import.meta.url), "utf8"));
// Mutation tests start from pending state even after real features are completed.
const fresh = () => {
  const data = structuredClone(source);
  for (const f of data.features) {
    f.status = "pending";
    f.blocked_reason = null;
    f.verification_evidence = [];
  }
  return data;
};
const feature = (data, id) => data.features.find(f => f.id === id);
function complete(data) {
  for (const f of data.features) {
    f.status = "completed";
    f.blocked_reason = null;
    f.verification_evidence = f.verification_requirements.map(r => ({
      requirement_id: r.id, outcome: "pass", checked_at: "2026-10-21T12:00:00Z",
      revision: "a".repeat(40), working_tree: "clean", cwd: ".", scope: "Synthetic validator fixture only",
      summary: "Synthetic passing evidence, never persisted to backlog", ...(r.kind === "automated" ? {command: "fixture check"} : {procedure: "fixture review"}),
    }));
  }
  return data;
}

test("current backlog is internally valid", () => {
  assert.deepEqual(validateFeatureList(source), []);
});
test("feature context returns one feature and direct dependency summaries only", () => {
  const context = selectFeatureContext(source, "AUTH-001");
  assert.equal(context.feature.id, "AUTH-001");
  assert.deepEqual(context.direct_dependencies.map(dependency => dependency.id),
    feature(source, "AUTH-001").dependencies);
  assert.ok(context.direct_dependencies.every(dependency => !("acceptance_criteria" in dependency)));
  assert.ok(!context.direct_dependencies.some(dependency => dependency.id === "DATA-001"));
  assert.throws(() => selectFeatureContext(source, "MISSING-001"), /Unknown feature ID/);
});
test("rejects duplicate feature IDs and dangling dependencies", () => {
  const data = fresh();
  data.features.push(structuredClone(data.features[0]));
  data.features[1].dependencies.push("MISSING-001");
  const errors = validateFeatureList(data).join("\n");
  assert.match(errors, /IDs must be unique/);
  assert.match(errors, /invalid dependency MISSING-001/);
});
test("rejects cycles without hanging", () => {
  const data = fresh();
  feature(data, "FOUNDATION-001").dependencies = ["AUTH-001"];
  assert.match(validateFeatureList(data).join("\n"), /Dependency cycle/);
});
test("rejects multiple active features and unfinished prerequisites", () => {
  const data = fresh();
  feature(data, "AUTH-001").status = "in_progress";
  feature(data, "AUTH-003").status = "in_progress";
  const errors = validateFeatureList(data).join("\n");
  assert.match(errors, /Only one feature/);
  assert.match(errors, /is not completed/);
});
test("requires a concrete blocker and valid status", () => {
  const data = fresh();
  data.features[0].status = "blocked";
  data.features[1].status = "done";
  const errors = validateFeatureList(data).join("\n");
  assert.match(errors, /blocked_reason/);
  assert.match(errors, /invalid status/);
});
test("does not accept source observations or absent evidence as completion", () => {
  const data = fresh();
  feature(data, "IPA-001").status = "completed";
  assert.match(validateFeatureList(data).join("\n"), /completion requires latest passing evidence/);
});
test("accepts structurally complete synthetic evidence and dependencies", () => {
  assert.deepEqual(validateFeatureList(complete(fresh())), []);
});
test("latest failed or skipped required check invalidates an earlier pass", () => {
  for (const outcome of ["fail", "skipped"]) {
    const data = complete(fresh());
    const f = feature(data, "AUTH-001");
    f.verification_evidence.push({...f.verification_evidence[0], outcome, checked_at: "2026-10-21T13:00:00Z", reason: "Fixture failure or unavailable service"});
    assert.match(validateFeatureList(data).join("\n"), /completion requires latest passing evidence/);
  }
});
test("evidence order cannot hide a newer failure", () => {
  const data = complete(fresh());
  const f = feature(data, "AUTH-001");
  f.verification_evidence.unshift({...f.verification_evidence[0], outcome: "fail", checked_at: "2026-10-21T13:00:00Z"});
  assert.match(validateFeatureList(data).join("\n"), /completion requires latest passing evidence/);
});
test("requires verification coverage of every acceptance criterion", () => {
  const data = fresh();
  const f = feature(data, "IPA-001");
  f.acceptance_criteria.push({id: "IPA-001-AC99", description: "Unverified new requirement"});
  assert.match(validateFeatureList(data).join("\n"), /has no required verification/);
});
test("rejects fabricated references, missing skip reasons, and unidentifiable dirty changes", () => {
  const data = complete(fresh());
  const evidence = data.features[0].verification_evidence[0];
  evidence.requirement_id = "UNKNOWN-V1";
  evidence.outcome = "skipped";
  evidence.working_tree = "dirty";
  evidence.cwd = "../outside";
  const errors = validateFeatureList(data).join("\n");
  assert.match(errors, /unknown requirement/);
  assert.match(errors, /needs a reason/);
  assert.match(errors, /SHA-256/);
  assert.match(errors, /repository-relative/);
});
test("malformed dependency containers are reported rather than crashing", () => {
  const data = fresh();
  data.features[0].dependencies = 123;
  assert.match(validateFeatureList(data).join("\n"), /dependencies must be/);
});
test("illustrative placeholder revision is not accepted as real evidence", () => {
  const data = complete(fresh());
  data.features[0].verification_evidence[0].revision = "0".repeat(40);
  assert.match(validateFeatureList(data).join("\n"), /non-placeholder full Git revision/);
});
test("skill names must match folders and descriptions must be usable metadata", () => {
  assert.deepEqual(validateSkill("---\nname: example\ndescription: Review example changes.\n---\nReview the relevant diff.\n", "example"), []);
  assert.notDeepEqual(validateSkill("---\nname: wrong\ndescription: \n---\nBody\n", "example"), []);
  assert.notDeepEqual(validateSkill("---\nname: example\nname: duplicate\ndescription: Review changes.\n---\nBody\n", "example"), []);
});
test("default runner selects no applications; server integration requires the explicit migration flag", () => {
  assert.deepEqual(parseOptions([]), {frontend: false, help: false});
  assert.throws(() => parseOptions(["--server-integration"]), /requires --allow-test-migrations/);
  assert.throws(() => parseOptions(["--allow-test-migrations"]), /requires --server-integration/);
  assert.throws(() => parseOptions(["--unknown"]), /Unknown option/);
  assert.equal(parseOptions(["--server-integration", "--allow-test-migrations"]).serverIntegration, true);
});
test("the retired Spring backend mode is refused with a pointer to its replacement", () => {
  assert.throws(() => parseOptions(["--backend", "--allow-test-migrations"]), /removed with Spring.*--server-integration/);
});

test("review queue counts only features blocked on a review", async () => {
  const { reviewQueue, REVIEW_QUEUE_LIMIT } = await import("./verify.mjs");
  const data = fresh();
  const [a, b, c] = data.features;
  Object.assign(a, { status: "blocked", blocked_reason: "V1 passes; waiting for the user V2 review of captures." });
  Object.assign(b, { status: "blocked", blocked_reason: "Deferred by the user: requires a paid service." });
  Object.assign(c, { status: "pending", blocked_reason: null });
  assert.deepEqual(reviewQueue(data).map(f => f.id), [a.id]);
  assert.equal(REVIEW_QUEUE_LIMIT, 5);
});

test("evidence manifest: open features fail on unrecorded evidence, completed ones warn, changed bytes fail", async () => {
  const { checkEvidence, referencedEvidence } = await import("./evidence-manifest.mjs");
  const entry = { path: "docs/reviews/evidence/X-001/run/a.png", bytes: 1, sha256: "a".repeat(64) };
  const open = { id: "X-001", status: "blocked", blocked_reason: "Waiting for review of docs/reviews/evidence/X-001/run." };
  const missing = { id: "X-002", status: "blocked", blocked_reason: "Review docs/reviews/evidence/X-002/run; and docs/reviews/evidence/X-002/<run-id>." };
  const done = { ...missing, id: "X-003", status: "completed" };
  assert.deepEqual(referencedEvidence(missing), ["docs/reviews/evidence/X-002/run"]);
  assert.deepEqual(checkEvidence([entry], { features: [open] }, null), { errors: [], warnings: [] });
  assert.equal(checkEvidence([entry], { features: [missing] }, null).errors.length, 1);
  const history = checkEvidence([entry], { features: [done] }, null);
  assert.equal(history.errors.length, 0);
  assert.equal(history.warnings.length, 1);
  // Paths compare case-sensitively, as on Linux CI.
  assert.equal(checkEvidence([entry], { features: [{ ...open, blocked_reason: "docs/reviews/evidence/x-001/run" }] }, null).errors.length, 1);
  assert.equal(checkEvidence([entry], { features: [] }, [{ ...entry, sha256: "b".repeat(64) }]).errors.length, 1);
  assert.equal(checkEvidence([entry], { features: [] }, []).errors.length, 1);
  const extra = checkEvidence([entry], { features: [] }, [entry, { ...entry, path: "docs/reviews/evidence/new.png" }]);
  assert.deepEqual([extra.errors.length, extra.warnings.length], [0, 1]);
});

test("skill mirror: .claude copies must match .agents sources except per-client vendor builds", async () => {
  const { skillMirrorErrors } = await import("./verify.mjs");
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { tmpdir } = await import("node:os");
  const root = mkdtempSync(join(tmpdir(), "skill-mirror-"));
  const put = (path, text) => { mkdirSync(join(root, path, ".."), { recursive: true }); writeFileSync(join(root, path), text); };
  try {
    put(".agents/skills/a/SKILL.md", "one\n");
    put(".claude/skills/a/SKILL.md", "one\r\n");
    assert.deepEqual(skillMirrorErrors(root), []);
    put(".claude/skills/a/SKILL.md", "two\n");
    assert.match(skillMirrorErrors(root)[0], /a differs/);
    put(".claude/skills/a/SKILL.md", "one\n");
    put(".agents/skills/a/extra.md", "x");
    assert.match(skillMirrorErrors(root)[0], /extra\.md/);
    put(".claude/skills/orphan/SKILL.md", "x");
    assert.ok(skillMirrorErrors(root).some(e => /orphan has no source/.test(e)));
    put(".agents/skills/impeccable/SKILL.md", "codex");
    put(".claude/skills/impeccable/SKILL.md", "claude");
    assert.ok(!skillMirrorErrors(root).some(e => /impeccable/.test(e)));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("markdown scan skips every generated or local-only output directory", async () => {
  const { markdownFiles, GENERATED_DIRS } = await import("./verify.mjs");
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import("node:fs");
  const { join, relative } = await import("node:path");
  const { tmpdir } = await import("node:os");
  const root = mkdtempSync(join(tmpdir(), "md-scan-"));
  try {
    assert.ok(GENERATED_DIRS.includes("graphify-out"));
    for (const dir of GENERATED_DIRS) {
      mkdirSync(join(root, "FE", dir), { recursive: true });
      writeFileSync(join(root, "FE", dir, "report.md"), "[x](./missing.md)\n");
    }
    mkdirSync(join(root, "docs"), { recursive: true });
    writeFileSync(join(root, "docs", "guide.md"), "# Guide\n");
    const found = markdownFiles(root).map(p => relative(root, p).split(/[\\/]/).join("/"));
    assert.deepEqual(found, ["docs/guide.md"]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("metrics: review wait, verification span, first-attempt pass rate", async () => {
  const { computeMetrics } = await import("./metrics.mjs");
  const ev = (id, outcome, at, tree = "clean") => ({ requirement_id: id, outcome, checked_at: at, working_tree: tree });
  const backlog = { features: [
    { id: "A-001", status: "completed", verification_evidence: [ev("A-001-V1", "fail", "2026-01-01T00:00:00Z"), ev("A-001-V1", "pass", "2026-01-03T00:00:00Z", "dirty")] },
    { id: "B-001", status: "blocked", blocked_reason: "V1 passes; waiting for the user V2 review.", verification_evidence: [ev("B-001-V1", "pass", "2026-01-05T00:00:00Z")] },
    { id: "C-001", status: "blocked", blocked_reason: "Deferred by the user: paid service.", verification_evidence: [] },
  ] };
  const m = computeMetrics(backlog, Date.parse("2026-01-10T00:00:00Z"));
  assert.deepEqual(m.status, { completed: 1, blocked: 2 });
  assert.equal(m.reviewQueue.size, 1);
  assert.equal(m.reviewQueue.maxWaitDays, 5);
  assert.equal(m.completed.medianCycleDays, 2);
  assert.deepEqual(m.completed.byMonth, { "2026-01": 1 });
  assert.equal(m.evidence.firstAttemptPassRate, 50);
  assert.equal(m.evidence.dirtyTreeShare, 33.3);
});

test("migrations: the repository matches its manifest, and one changed byte fails", () => {
  const manifest = JSON.parse(readFileSync(new URL("./migration-manifest.json", import.meta.url), "utf8"));
  const read = name => readFileSync(new URL(`../FE/db/migration/${name}`, import.meta.url), "utf8");
  assert.deepEqual(changedMigrations(manifest, read), []);
  assert.deepEqual(changedMigrations(manifest, name => read(name).replaceAll("\n", "\r\n")), []);
  const [{ name }] = manifest;
  assert.deepEqual(changedMigrations(manifest, item => read(item) + (item === name ? " " : "")), [`Applied migration was changed: ${name}`]);
});
