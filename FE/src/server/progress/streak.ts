import "server-only";
import { randomUUID } from "node:crypto";
import type { Database, TransactionClient } from "../db";
import { guardOwner, jsonNoStore, methodNotAllowed, ownerFail } from "../owner/http";
import type { AuthContext } from "../auth/handlers";

// Port of LearningStreakService. Streak days are immutable per-owner credits; the cache row is rebuilt from them.
export class StreakNotFoundError extends Error { constructor() { super("Learning streak not found."); this.name = "StreakNotFoundError"; } }
type Tx = Pick<TransactionClient, "query">;

export type StreakResponse = Readonly<{ currentStreak: number; longestStreak: number; lastLearningDate: string | null; timezone: string | null; timezoneSelected: boolean }>;
type Activity = { learningDate: string; periodId: string; timezone: string; qualifiedAt: Date };

/** The local calendar date (YYYY-MM-DD) of an instant in an IANA zone. Throws for a stored invalid zone. */
export function dateIn(instant: Date, zone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(instant);
}
export const addDays = (date: string, days: number): string => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

const ACTIVITY_COLUMNS = "learning_date::text AS learning_date, streak_period_id, effective_timezone, first_qualified_at";
const toActivity = (row: { learning_date: string; streak_period_id: string; effective_timezone: string; first_qualified_at: Date }): Activity =>
  ({ learningDate: row.learning_date, periodId: row.streak_period_id, timezone: row.effective_timezone, qualifiedAt: row.first_qualified_at });

function isActive(lastLearningDate: string, timezone: string, now: Date): boolean {
  const today = dateIn(now, timezone);
  return !(lastLearningDate > today) && !(lastLearningDate < addDays(today, -1));
}

export async function getStreak(tx: Tx, userId: string, now: Date): Promise<StreakResponse> {
  const user = (await tx.query<{ timezone: string | null; status: string }>("SELECT timezone,status FROM users WHERE id=$1", [userId])).rows[0];
  if (!user || user.status !== "active") throw new StreakNotFoundError();
  const streak = (await tx.query<{ current_streak: number; longest_streak: number; last_learning_date: string; streak_timezone: string }>(
    "SELECT current_streak,longest_streak,last_learning_date::text AS last_learning_date,streak_timezone FROM learning_streaks WHERE user_id=$1", [userId])).rows[0];
  if (!streak) return { currentStreak: 0, longestStreak: 0, lastLearningDate: null, timezone: user.timezone, timezoneSelected: user.timezone !== null };
  const active = isActive(streak.last_learning_date, streak.streak_timezone, now);
  const effective = active ? streak.streak_timezone : user.timezone;
  return { currentStreak: active ? streak.current_streak : 0, longestStreak: streak.longest_streak, lastLearningDate: streak.last_learning_date,
    timezone: effective, timezoneSelected: effective !== null };
}

async function lockActiveUser(tx: Tx, userId: string): Promise<{ timezone: string | null }> {
  const user = (await tx.query<{ timezone: string | null; status: string }>("SELECT timezone,status FROM users WHERE id=$1 FOR UPDATE", [userId])).rows[0];
  if (!user || user.status !== "active") throw new StreakNotFoundError();
  return user;
}

/** Called only after a server-accepted exercise attempt or a new validated lesson completion, inside the caller's transaction. */
export async function qualify(tx: Tx, userId: string, qualifiedAt: Date): Promise<void> {
  const user = await lockActiveUser(tx, userId);
  const latestRow = (await tx.query<Parameters<typeof toActivity>[0]>(
    `SELECT ${ACTIVITY_COLUMNS} FROM learning_activity_days WHERE user_id=$1 ORDER BY first_qualified_at DESC, learning_date DESC LIMIT 1`, [userId])).rows[0];
  let zone: string, periodId: string;
  if (!latestRow) {
    if (user.timezone === null) return;
    zone = user.timezone; periodId = randomUUID();
  } else {
    const latest = toActivity(latestRow);
    const dateInCurrentZone = dateIn(qualifiedAt, latest.timezone);
    if (!(dateInCurrentZone > addDays(latest.learningDate, 1))) { zone = latest.timezone; periodId = latest.periodId; }
    else {
      if (user.timezone === null) return;
      zone = user.timezone; periodId = randomUUID();
    }
  }
  const learningDate = dateIn(qualifiedAt, zone);
  const inserted = await tx.query(
    `INSERT INTO learning_activity_days(user_id,learning_date,streak_period_id,effective_timezone,first_qualified_at)
     SELECT $1,$2::date,$3,$4,$5 WHERE NOT EXISTS (SELECT 1 FROM learning_activity_days WHERE user_id=$1 AND learning_date=$2::date)`,
    [userId, learningDate, periodId, zone, qualifiedAt]);
  if (inserted.rowCount === 1) await rebuildCache(tx, userId);
}

/** Rebuilds the materialized counters from the immutable activity-day credits. */
export async function reconcile(tx: Tx, userId: string): Promise<void> {
  await lockActiveUser(tx, userId);
  await rebuildCache(tx, userId);
}

async function rebuildCache(tx: Tx, userId: string): Promise<void> {
  const activities = (await tx.query<Parameters<typeof toActivity>[0]>(
    `SELECT ${ACTIVITY_COLUMNS} FROM learning_activity_days WHERE user_id=$1 ORDER BY first_qualified_at, learning_date`, [userId])).rows.map(toActivity);
  if (activities.length === 0) { await tx.query("DELETE FROM learning_streaks WHERE user_id=$1", [userId]); return; }
  const byPeriod = new Map<string, string[]>();
  for (const activity of activities) byPeriod.set(activity.periodId, [...(byPeriod.get(activity.periodId) ?? []), activity.learningDate]);
  const latest = activities[activities.length - 1];
  let longest = 0, current = 0;
  for (const [period, rawDates] of byPeriod) {
    const dates = [...new Set(rawDates)].sort();
    let run = 1, periodLongest = dates.length === 0 ? 0 : 1;
    for (let index = 1; index < dates.length; index++) {
      run = dates[index] === addDays(dates[index - 1], 1) ? run + 1 : 1;
      periodLongest = Math.max(periodLongest, run);
    }
    longest = Math.max(longest, periodLongest);
    if (period === latest.periodId) current = run;
  }
  const updated = await tx.query(
    `UPDATE learning_streaks SET current_streak=$1,longest_streak=$2,last_learning_date=$3::date,current_period_id=$4,streak_timezone=$5,version=version+1 WHERE user_id=$6`,
    [current, longest, latest.learningDate, latest.periodId, latest.timezone, userId]);
  if (updated.rowCount === 0) {
    await tx.query(
      `INSERT INTO learning_streaks(user_id,current_streak,longest_streak,last_learning_date,current_period_id,streak_timezone,version) VALUES ($1,$2,$3,$4::date,$5,$6,1)`,
      [userId, current, longest, latest.learningDate, latest.periodId, latest.timezone]);
  }
}

export async function handleStreak(request: Request, ctx: AuthContext): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  if (request.method !== "GET") return methodNotAllowed("GET");
  try {
    return jsonNoStore(await getStreak(ctx.db as Database, guard.auth.principal.userId, ctx.clock.now()));
  } catch (error) {
    if (error instanceof StreakNotFoundError) return ownerFail(404, error.message, "Learning streak not found");
    throw error;
  }
}
