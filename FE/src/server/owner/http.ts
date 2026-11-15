import "server-only";
import type { TransactionClient } from "../db";
import { problem, problemResponse } from "../problem";
import { requireSession, type AuthContext, type Guard } from "../auth/handlers";
import { AccountUnavailableError } from "../auth/identity";

// Shared plumbing for owner-scoped (`/api/v1/me/**`) handlers. The owner always comes from the verified session.
export const NO_STORE = { "Cache-Control": "no-store" } as const;
export const JSON_BODY_LIMIT = 64 * 1024;

const REASONS: Record<number, string> = {
  400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 409: "Conflict",
  413: "Content Too Large", 415: "Unsupported Media Type", 422: "Unprocessable Content", 429: "Too Many Requests", 503: "Service Unavailable",
};

/** A client-visible refusal with an exact status and detail (Spring's ProblemDetail.forStatusAndDetail). */
export class OwnerProblem extends Error {
  constructor(readonly status: number, detail: string, readonly title?: string) { super(detail); this.name = "OwnerProblem"; }
}
export const badRequest = (detail: string) => new OwnerProblem(400, detail);

export const ownerFail = (status: number, detail: string, title?: string) =>
  problemResponse(problem(status, title ?? REASONS[status] ?? "Error", detail));
export const jsonNoStore = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
export const noContent = () => new Response(null, { status: 204, headers: NO_STORE });

/** Maps expected failures to Spring-compatible responses; anything unexpected is rethrown (generic 500 upstream). */
export function ownerProblemFor(error: unknown): Response {
  if (error instanceof OwnerProblem) return ownerFail(error.status, error.message, error.title);
  if (error instanceof AccountUnavailableError) return ownerFail(401, "Account unavailable.");
  throw error;
}

/** CSRF (unsafe methods) -> 401 -> USER role 403, exactly like the Spring filter chain for `/api/v1/me/**`. */
export const guardOwner = (request: Request, ctx: AuthContext): Promise<Guard> => requireSession(request, ctx, { anyRole: ["USER"] });

export const methodNotAllowed = (...allowed: string[]) => problemResponse(problem(405, REASONS[405], undefined), { Allow: allowed.join(", ") });

/**
 * Reads a JSON body of at most `limit` bytes. Declared oversize is 413; a body that grows past the limit or is not
 * valid JSON is `invalid`; a non-JSON content type is 415.
 */
export async function readJsonBody(request: Request, invalid: string, limit = JSON_BODY_LIMIT, title?: string, tooLarge: { detail: string; title?: string } = { detail: "Request body exceeds the limit." }): Promise<unknown> {
  const bad = () => new OwnerProblem(400, invalid, title);
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json" && !type?.endsWith("+json")) throw new OwnerProblem(415, "Content type must be application/json.");
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > limit) throw new OwnerProblem(413, tooLarge.detail, tooLarge.title);
  const reader = request.body?.getReader();
  if (!reader) throw bad();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); throw bad(); }
    chunks.push(value);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown; } catch { throw bad(); }
}

/** Like lockActiveOwner, but raises the caller's own "not found" error (progress/attempt/streak use 404, not 401). */
export async function lockActiveOwnerOr(tx: Pick<TransactionClient, "query">, userId: string, unavailable: () => Error): Promise<void> {
  const result = await tx.query<{ status: string }>("SELECT status FROM users WHERE id=$1 FOR UPDATE", [userId]);
  if (result.rows[0]?.status !== "active") throw unavailable();
}

/** java.time.Instant.toString() for a millisecond-precision Date (the fraction is omitted when zero). */
export const isoInstant = (date: Date): string => date.toISOString().replace(".000Z", "Z");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const parseUuid = (value: unknown): string | null => (typeof value === "string" && UUID.test(value) ? value.toLowerCase() : null);

/** Spring `int` request parameter: a malformed number is a 400, exactly like MethodArgumentTypeMismatchException. */
export function intParam(query: URLSearchParams, name: string, fallback: number, malformed: string, title: string): number {
  const raw = query.get(name);
  if (raw === null) return fallback;
  if (!/^[+-]?[0-9]{1,10}$/.test(raw)) throw new OwnerProblem(400, malformed, title);
  const value = Number(raw);
  if (value < -2_147_483_648 || value > 2_147_483_647) throw new OwnerProblem(400, malformed, title);
  return value;
}
export const readPaging = (query: URLSearchParams, defaultSize: number, malformed: string, title: string) =>
  ({ page: intParam(query, "page", 0, malformed, title), size: intParam(query, "size", defaultSize, malformed, title) });

export const isPlainObject =(value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Locks the owner row and requires an active account. Shares the lock with account deletion, so a write racing a
 * deletion either sees `deleting` (401) or finishes first; it can never recreate rows for a deleting owner.
 */
export async function lockActiveOwner(tx: Pick<TransactionClient, "query">, userId: string): Promise<void> {
  const result = await tx.query<{ status: string }>("SELECT status FROM users WHERE id=$1 FOR UPDATE", [userId]);
  if (result.rows[0]?.status !== "active") throw new AccountUnavailableError();
}

export const decodeSegment = (value: string): string | null => { try { return decodeURIComponent(value); } catch { return null; } };
