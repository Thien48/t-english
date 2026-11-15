import "server-only";

import { ZodError, type ZodType } from "zod";

export type Problem = Readonly<{ type: string; title: string; status: number; detail?: string; errors?: ReadonlyArray<Readonly<{ path: string; message: string }>> }>;

export class ProblemError extends Error {
  constructor(readonly problem: Problem) {
    super(problem.detail ?? problem.title);
  }
}

export function problem(status: number, title: string, detail?: string): Problem {
  return Object.freeze({ type: "about:blank", title, status, ...(detail ? { detail } : {}) });
}

export function problemResponse(value: Problem, headers: HeadersInit = {}): Response {
  const result = new Headers(headers);
  result.set("Content-Type", "application/problem+json");
  result.set("Cache-Control", "no-store");
  return Response.json(value, { status: value.status, headers: result });
}

export function parseRequest<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  throw new ProblemError(Object.freeze({
    ...problem(400, "Invalid request"),
    errors: result.error.issues.map(issue => Object.freeze({ path: issue.path.join("."), message: issue.message })),
  }));
}

export function asProblemResponse(error: unknown): Response {
  if (error instanceof ProblemError) return problemResponse(error.problem);
  if (error instanceof ZodError) return problemResponse(problem(400, "Invalid request"));
  return problemResponse(problem(500, "Internal Server Error", "An unexpected server error occurred."));
}
