import "server-only";
import { z } from "zod";
import { idSchema, type FailureReason, type Usage } from "../team/types";

// Contract of the code-review comparison (AI-018, docs/plans/multi-agent-g5/plan-review-code.md). Labels never enter a Bundle.
export const bundleSchema = z.strictObject({
  id: idSchema,
  files: z.array(z.strictObject({ path: z.string().regex(/^[A-Za-z0-9_./-]{1,200}$/), text: z.string().min(1) })).min(1).max(40),
}).refine(bundle => new Set(bundle.files.map(file => file.path)).size === bundle.files.length, "Duplicate file");
export type Bundle = z.infer<typeof bundleSchema>;

export const roles = ["correctness", "safety", "lifecycle"] as const;
export const reviewerIds = [...roles, "single"] as const;
export type ReviewerId = (typeof reviewerIds)[number];

export const severities = ["high", "medium", "low"] as const;
export const maxFindings = 15;
/** `quote` is one line copied from the file. Untrusted until code has found it there. */
export const findingSchema = z.strictObject({
  file: z.string().max(200), line: z.int().min(1).max(100_000), quote: z.string().trim().min(1).max(300),
  consequence: z.string().trim().min(1).max(400), severity: z.enum(severities),
});
export type Finding = z.infer<typeof findingSchema>;

type Spent = Readonly<{ reviewer: ReviewerId; attempts: number; turns: number; usage: Usage; costMicroUsd: number; startedAt: number; endedAt: number }>;
export type ReviewOutcome = Spent & (Readonly<{ status: "ok"; findings: readonly Finding[] }> | Readonly<{ status: "failed"; reason: FailureReason }>);

/** A finding whose quote exists. `line` is where code found the quote, not what the model said. */
export type Located = Finding & Readonly<{ reviewer: ReviewerId }>;
/** Findings about one place, merged. `votes` counts reviewer runs, and `claims` keeps every wording. */
export type Merged = Readonly<{ file: string; line: number; severity: Finding["severity"]; votes: number; claims: readonly Located[] }>;

export const labelSchema = z.strictObject({
  id: idSchema, file: z.string(), line: z.int().min(1), why: z.string(),
  /** Other lines where the same defect can fairly be reported, fixed before any run. */
  also: z.array(z.int().min(1)).default([]),
  /** The test that fails because of this defect. */
  test: z.string(),
});
export type Label = z.infer<typeof labelSchema>;
export const reviewCaseSchema = z.strictObject({ split: z.enum(["dev", "holdout"]), bundle: bundleSchema, labels: z.array(labelSchema) });
export type ReviewCase = z.infer<typeof reviewCaseSchema>;
/** A finding counts for a defect in the same file at most this many lines away. */
export const matchDistance = 5;
