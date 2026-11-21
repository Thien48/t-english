import "server-only";
import type { AuthContext } from "../auth/handlers";
import { badRequest, guardOwner, isPlainObject, jsonNoStore, lockActiveOwner, methodNotAllowed, ownerProblemFor, readJsonBody } from "../owner/http";
import keys from "./lesson-activity-keys.json";
import { dateIn, qualify } from "./streak";

// Port of LessonActivityController/LessonActivityService (PROGRESS-005): one completion credit per owner, static lesson
// and local day; the first credit of a day qualifies the streak. Lessons are graded in the browser, so no score is stored.
export const LESSON_KEYS: ReadonlySet<string> = new Set(keys);
const INVALID = "Invalid lesson activity request.";

/** The profile time zone, or UTC when it is unset or invalid (matches the Spring service). */
function zoneOf(timezone: string | null): string {
  if (timezone === null) return "UTC";
  try { new Intl.DateTimeFormat("en-CA", { timeZone: timezone }); return timezone; } catch { return "UTC"; }
}

export async function handleLessonActivities(request: Request, ctx: AuthContext): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  if (request.method !== "POST") return methodNotAllowed("POST");
  const owner = guard.auth.principal.userId;
  try {
    const body = await readJsonBody(request, INVALID);
    if (!isPlainObject(body) || Object.keys(body).length !== 1 || typeof body.lessonKey !== "string" || !LESSON_KEYS.has(body.lessonKey)) throw badRequest(INVALID);
    const lessonKey = body.lessonKey;
    const now = ctx.clock.now();
    const credit = await ctx.db.transaction(async tx => {
      await lockActiveOwner(tx, owner);
      const { timezone } = (await tx.query<{ timezone: string | null }>("SELECT timezone FROM users WHERE id=$1", [owner])).rows[0];
      const learningDate = dateIn(now, zoneOf(timezone));
      const inserted = await tx.query(
        "INSERT INTO lesson_activity_credits(user_id,lesson_key,learning_date,completed_at) VALUES ($1,$2,$3::date,$4) ON CONFLICT DO NOTHING",
        [owner, lessonKey, learningDate, now]);
      if (inserted.rowCount === 1) await qualify(tx, owner, now);
      return { lessonKey, learningDate, alreadyRecorded: inserted.rowCount !== 1 };
    });
    return jsonNoStore(credit, credit.alreadyRecorded ? 200 : 201);
  } catch (error) { return ownerProblemFor(error); }
}
