import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateFeatureList, validateSkill, parseOptions, backendEnvironment } from "./verify.mjs";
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
test("default runner selects no applications; backend requires the explicit migration flag", () => {
  assert.deepEqual(parseOptions([]), {frontend: false, backend: false, help: false});
  assert.throws(() => parseOptions(["--backend"]), /Flyway/);
  assert.throws(() => parseOptions(["--allow-test-migrations"]), /requires --backend/);
  assert.throws(() => parseOptions(["--unknown"]), /Unknown option/);
  assert.equal(parseOptions(["--backend", "--allow-test-migrations"]).backend, true);
});
test("backend environment refuses external databases and configuration overrides", () => {
  assert.throws(() => backendEnvironment({TEST_DB_URL: "jdbc:postgresql://remote.example/production"}), /Refusing inherited TEST_DB_URL/);
  for (const key of ["SPRING_DATASOURCE_URL", "SPRING_CONFIG_LOCATION", "JAVA_TOOL_OPTIONS", "MAVEN_ARGS"]) assert.throws(() => backendEnvironment({[key]: "override"}), /Refusing inherited/);
  const env = backendEnvironment({DB_URL: "jdbc:postgresql://remote.example/production", DB_PASSWORD: "fixture", PATH: "fixture-path"});
  assert.match(env.TEST_DB_URL, /^jdbc:h2:mem:/);
  assert.equal(env.DB_URL, env.TEST_DB_URL);
  assert.equal(env.DB_PASSWORD, "");
  assert.equal(env.TEST_DB_DRIVER, "org.h2.Driver");
  assert.equal(env.PATH, "fixture-path");
});
