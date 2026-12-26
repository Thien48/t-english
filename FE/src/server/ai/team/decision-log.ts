import "server-only";
import { closeSync, constants, fstatSync, lstatSync, openSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { checks, failureReasons, idSchema, rules, workerIds } from "./types";
import type { Review } from "./types";

const claimSchema = z.strictObject({
  worker: z.enum(workerIds), verdict: z.enum(["ok", "defect"]),
  evidence: z.string().max(400), detail: z.string().max(400), proven: z.boolean(),
});
const common = { runId: idSchema, at: z.int().nonnegative() };
const decisionLineSchema = z.strictObject({ ...common,
  packetId: idSchema, itemId: idSchema, check: z.enum(checks), claims: z.array(claimSchema),
  missing: z.array(z.enum(workerIds)), rule: z.enum(rules),
  status: z.enum(["ok", "defect", "needs_person", "unreviewed"]),
});
const failureLineSchema = z.strictObject({ ...common,
  worker: z.enum(workerIds), reason: z.enum(failureReasons), checks: z.array(z.enum(checks)),
});
export const decisionLogLineSchema = z.union([decisionLineSchema, failureLineSchema]);
export type DecisionLogLine = z.infer<typeof decisionLogLineSchema>;

function logFile(directory: string, runId: string): string {
  idSchema.parse(runId);
  if (!lstatSync(directory).isDirectory()) throw new Error("Invalid decision-log directory");
  return path.join(directory, `${runId}.jsonl`);
}

/** One coordinator writes a run. The caller owns the clock and the directory. */
export function appendDecisionLog(directory: string, runId: string, at: number, review: Review): void {
  const file = logFile(directory, runId);
  const lines = [
    ...review.decisions.map(decision => ({ runId, at, ...decision })),
    ...review.failed.map(failure => ({ runId, at, ...failure })),
  ].map(line => JSON.stringify(decisionLogLineSchema.parse(line)) + "\n");
  const fd = openSync(file, constants.O_WRONLY | constants.O_CREAT | constants.O_APPEND | constants.O_NOFOLLOW, 0o600);
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || (stat.mode & 0o777) !== 0o600) throw new Error("Invalid decision-log file mode");
    writeFileSync(fd, lines.join(""), "utf8");
  } finally { closeSync(fd); }
}

/** Throws with the damaged line number; never exposes a partly parsed log. */
export function readDecisionLog(directory: string, runId: string): DecisionLogLine[] {
  const file = logFile(directory, runId);
  const stat = lstatSync(file);
  if (!stat.isFile() || (stat.mode & 0o777) !== 0o600) throw new Error("Invalid decision-log file mode");
  const contents = readFileSync(file, "utf8");
  if (contents === "") return [];
  const lines = contents.split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines.map((line, index) => {
    try {
      const parsed = decisionLogLineSchema.parse(JSON.parse(line));
      if (parsed.runId !== runId) throw new Error("Run ID mismatch");
      return parsed;
    } catch { throw new Error(`Damaged decision log at line ${index + 1}`); }
  });
}
