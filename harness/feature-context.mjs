#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FEATURE_LIST = fileURLToPath(new URL("./feature_list.json", import.meta.url));

function latestEvidence(feature) {
  const latest = new Map();
  for (const evidence of feature.verification_evidence ?? []) {
    const previous = latest.get(evidence.requirement_id);
    if (!previous || Date.parse(evidence.checked_at) >= Date.parse(previous.checked_at)) {
      latest.set(evidence.requirement_id, evidence);
    }
  }
  return feature.verification_requirements
    .filter(requirement => requirement.required)
    .map(requirement => {
      const evidence = latest.get(requirement.id);
      return {
        requirement_id: requirement.id,
        outcome: evidence?.outcome ?? "not_recorded",
        ...(evidence?.checked_at ? { checked_at: evidence.checked_at } : {}),
      };
    });
}

export function selectFeatureContext(data, featureId) {
  if (!data || !Array.isArray(data.features)) throw new Error("Invalid feature list");
  if (typeof featureId !== "string" || !featureId.trim()) throw new Error("Feature ID is required");

  const feature = data.features.find(candidate => candidate.id === featureId);
  if (!feature) throw new Error(`Unknown feature ID: ${featureId}`);

  const byId = new Map(data.features.map(candidate => [candidate.id, candidate]));
  const directDependencies = feature.dependencies.map(id => {
    const dependency = byId.get(id);
    if (!dependency) throw new Error(`${feature.id}: missing direct dependency ${id}`);
    return {
      id: dependency.id,
      name: dependency.name,
      status: dependency.status,
      blocked_reason: dependency.blocked_reason,
      required_verification: latestEvidence(dependency),
    };
  });

  return {
    schema_version: data.schema_version,
    updated_at: data.updated_at,
    feature,
    direct_dependencies: directDependencies,
  };
}

function main(args) {
  if (args.length !== 1 || ["--help", "-h"].includes(args[0])) {
    const stream = args.length === 1 ? process.stdout : process.stderr;
    stream.write("Usage: node harness/feature-context.mjs <FEATURE-ID>\n");
    return args.length === 1 ? 0 : 1;
  }

  try {
    const data = JSON.parse(readFileSync(FEATURE_LIST, "utf8"));
    process.stdout.write(`${JSON.stringify(selectFeatureContext(data, args[0]), null, 2)}\n`);
    return 0;
  } catch (error) {
    process.stderr.write(`FAIL ${error.message}\n`);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
