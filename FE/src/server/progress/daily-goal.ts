import "server-only";
import type { AuthContext } from "../auth/handlers";
import { AccountUnavailableError } from "../auth/identity";
import { badRequest, guardOwner, isPlainObject, jsonNoStore, lockActiveOwner, methodNotAllowed, ownerProblemFor, readJsonBody } from "../owner/http";
import type { TransactionClient } from "../db";
import { dateIn } from "./streak";

// Port of DailyGoalController/DailyGoalService (PROGRESS-006): an optional goal of 1-3 activities; today's count is
// distinct static lessons credited today in the profile zone (UTC). CONTENT-007 retired exercise attempts (V23).
const INVALID = "Invalid daily goal request.";
type Tx = Pick<TransactionClient, "query">;

function zoneOf(timezone: string | null): string {
  if (timezone === null) return "UTC";
  try { new Intl.DateTimeFormat("en-CA", { timeZone: timezone }); return timezone; } catch { return "UTC"; }
}

async function read(tx: Tx, owner: string, now: Date) {
  const row = (await tx.query<{ daily_goal: number | null; timezone: string | null; status: string }>("SELECT daily_goal,timezone,status FROM users WHERE id=$1", [owner])).rows[0];
  if (!row || row.status !== "active") throw new AccountUnavailableError();
  const zone = zoneOf(row.timezone);
  const today = dateIn(now, zone);
  const counts = (await tx.query<{ lessons: string }>(
    "SELECT COUNT(*) AS lessons FROM lesson_activity_credits WHERE user_id=$1 AND learning_date=$2::date", [owner, today])).rows[0];
  return { goal: row.daily_goal, completedToday: Number(counts.lessons), learningDate: today };
}

export async function handleDailyGoal(request: Request, ctx: AuthContext): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  try {
    if (request.method === "GET") return jsonNoStore(await read(ctx.db, owner, ctx.clock.now()));
    if (request.method !== "PUT") return methodNotAllowed("GET", "PUT");
    const body = await readJsonBody(request, INVALID);
    if (!isPlainObject(body) || Object.keys(body).length !== 1 || !("goal" in body)) throw badRequest(INVALID);
    const goal = body.goal;
    if (goal !== null && !(goal === 1 || goal === 2 || goal === 3)) throw badRequest(INVALID);
    const result = await ctx.db.transaction(async tx => {
      await lockActiveOwner(tx, owner);
      await tx.query("UPDATE users SET daily_goal=$1 WHERE id=$2", [goal, owner]);
      return read(tx, owner, ctx.clock.now());
    });
    return jsonNoStore(result);
  } catch (error) { return ownerProblemFor(error); }
}
