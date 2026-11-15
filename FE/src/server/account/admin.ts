import "server-only";
import { requireSession, type AuthContext } from "../auth/handlers";
import { revokeUserSessions } from "../auth/session-store";
import { problem, problemResponse } from "../problem";
import { isoInstant, jsonNoStore, methodNotAllowed, noContent, OwnerProblem, ownerProblemFor, parseUuid, readPaging } from "../owner/http";
import type { TransactionClient } from "../db";

const TITLE = "Account role update failed";
const STATUSES = new Set(["active", "deleting", "disabled"]);
type Tx = Pick<TransactionClient, "query">;

const refuse = (status: number, detail: string) => new OwnerProblem(status, detail, TITLE);
const normalize = (value: string | null) => (value === null || !value.trim() ? null : value.trim().toUpperCase());

type Row = { id: string; contact_email: string | null; display_name: string | null; status: string; created_at: Date };

/** GET /api/v1/admin/accounts — ADMIN role loaded from PostgreSQL on this request (see guardAdmin). */
async function list(request: Request, ctx: AuthContext): Promise<Response> {
  return jsonNoStore(await adminAccountPage(ctx, new URL(request.url).searchParams));
}

/** Validated page of accounts. Callers must already have established the ADMIN role for this request. */
export async function adminAccountPage(ctx: AuthContext, query: URLSearchParams) {
  const { page, size } = readPaging(query, 20, "Page must be non-negative and size must be between 1 and 50.", TITLE);
  if (page < 0 || size < 1 || size > 50) throw refuse(400, "Page must be non-negative and size must be between 1 and 50.");
  const role = normalize(query.get("role"));
  if (role !== null && role !== "USER" && role !== "ADMIN") throw refuse(400, "Role must be USER or ADMIN.");
  const rawStatus = normalize(query.get("status"));
  const status = rawStatus === null ? null : rawStatus.toLowerCase();
  if (status !== null && !STATUSES.has(status)) throw refuse(400, "Invalid account status.");
  const term = (query.get("query") ?? "").trim();
  if (term.length > 100) throw refuse(400, "Search query is too long.");

  const conditions: string[] = [];
  const args: unknown[] = [];
  const bind = (value: unknown) => { args.push(value); return `$${args.length}`; };
  if (term) {
    const lowered = term.toLowerCase();
    conditions.push(`(POSITION(${bind(lowered)} IN LOWER(COALESCE(u.display_name,''))) > 0 OR POSITION(${bind(lowered)} IN LOWER(COALESCE(u.contact_email,''))) > 0)`);
  }
  if (status) conditions.push(`u.status=${bind(status)}`);
  if (role) conditions.push(`EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role=${bind(role)})`);
  const where = conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
  return ctx.db.transaction(async tx => {
    const total = Number((await tx.query<{ n: string }>(`SELECT COUNT(*) AS n FROM users u${where}`, args)).rows[0].n);
    const limit = bind(size), offset = bind(page * size);
    const rows = (await tx.query<Row>(
      `SELECT u.id,u.contact_email,u.display_name,u.status,u.created_at FROM users u${where} ORDER BY u.created_at DESC,u.id LIMIT ${limit} OFFSET ${offset}`, args)).rows;
    const roles = new Map<string, string[]>();
    if (rows.length) {
      const found = await tx.query<{ user_id: string; role: string }>("SELECT user_id,role FROM user_roles WHERE user_id=ANY($1::uuid[]) ORDER BY role", [rows.map(row => row.id)]);
      for (const { user_id, role: name } of found.rows) roles.set(user_id, [...(roles.get(user_id) ?? []), name]);
    }
    return {
      items: rows.map(row => ({ id: row.id, email: row.contact_email, displayName: row.display_name, status: row.status, roles: roles.get(row.id) ?? [], createdAt: isoInstant(row.created_at) })),
      page, size, total, hasMore: (page + 1) * size < total,
    };
  });
}

const lockAuthorization = (tx: Tx) => tx.query("SELECT id FROM authorization_lock WHERE id=1 FOR UPDATE");

async function requireTarget(tx: Tx, id: string): Promise<string> {
  const found = await tx.query<{ status: string }>("SELECT status FROM users WHERE id=$1 FOR UPDATE", [id]);
  if (!found.rows[0]) throw refuse(404, "Account not found.");
  return found.rows[0].status;
}

/** After the global lock the caller must still be an active administrator (a concurrent revoke must not be outrun). */
async function requireActingAdmin(tx: Tx, actorId: string): Promise<void> {
  const found = await tx.query("SELECT 1 FROM users u JOIN user_roles r ON r.user_id=u.id WHERE u.id=$1 AND u.status='active' AND r.role='ADMIN'", [actorId]);
  if (found.rowCount !== 1) throw new OwnerProblem(403, "Access denied");
}

async function grant(ctx: AuthContext, targetId: string, actorId: string): Promise<Response> {
  await ctx.db.transaction(async tx => {
    await lockAuthorization(tx);
    await requireActingAdmin(tx, actorId);
    if (await requireTarget(tx, targetId) !== "active") throw refuse(409, "Target account is not active.");
    const added = await tx.query(
      `INSERT INTO user_roles(user_id,role,granted_at,granted_by_user_id)
       SELECT $1,'ADMIN',$2,$3 WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id=$1 AND role='ADMIN')`, [targetId, ctx.clock.now(), actorId]);
    if (added.rowCount === 1) await revokeUserSessions(tx, targetId); // stale authorities must not survive
  });
  return noContent();
}

async function revoke(ctx: AuthContext, targetId: string, actorId: string): Promise<Response> {
  await ctx.db.transaction(async tx => {
    await lockAuthorization(tx);
    await requireActingAdmin(tx, actorId);
    const status = await requireTarget(tx, targetId);
    if (status === "active") {
      const isAdmin = (await tx.query("SELECT 1 FROM user_roles WHERE user_id=$1 AND role='ADMIN'", [targetId])).rowCount === 1;
      if (isAdmin) {
        const active = Number((await tx.query<{ n: string }>("SELECT COUNT(*) AS n FROM users u JOIN user_roles r ON r.user_id=u.id WHERE u.status='active' AND r.role='ADMIN'")).rows[0].n);
        if (active <= 1) throw refuse(409, "At least one active administrator must remain.");
      }
    }
    const removed = await tx.query("DELETE FROM user_roles WHERE user_id=$1 AND role='ADMIN'", [targetId]);
    if (removed.rowCount === 1) await revokeUserSessions(tx, targetId);
  });
  return noContent();
}

export async function handleAdminAccounts(request: Request, ctx: AuthContext, segments: readonly string[]): Promise<Response> {
  // CSRF (unsafe methods) -> 401 -> 403 for non-admins, before any routing detail is revealed.
  const guard = await requireSession(request, ctx, { anyRole: ["ADMIN"] });
  if (!guard.ok) return guard.response;
  const roleRoute = segments.length === 3 && segments[1] === "roles" && segments[2] === "ADMIN";
  if (segments.length !== 0 && !roleRoute && segments.length !== 1) return problemResponse(problem(404, "Not Found"));
  if (segments.length === 0 && request.method !== "GET") return methodNotAllowed("GET");
  if (segments.length > 0 && (!roleRoute || (request.method !== "PUT" && request.method !== "DELETE"))) return roleRoute ? methodNotAllowed("PUT", "DELETE") : problemResponse(problem(404, "Not Found"));
  try {
    if (segments.length === 0) return await list(request, ctx);
    const target = parseUuid(segments[0]);
    if (!target) throw new OwnerProblem(400, "Invalid account id.", "Bad Request");
    return request.method === "PUT" ? await grant(ctx, target, guard.auth.principal.userId) : await revoke(ctx, target, guard.auth.principal.userId);
  } catch (error) {
    return ownerProblemFor(error);
  }
}
