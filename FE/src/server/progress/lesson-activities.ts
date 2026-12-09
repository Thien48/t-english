import "server-only";
import type { AuthContext } from "../auth/handlers";
import { badRequest, guardOwner, isPlainObject, jsonNoStore, lockActiveOwner, methodNotAllowed, ownerProblemFor, readJsonBody } from "../owner/http";
import { dateIn, qualify } from "./streak";

// Port of LessonActivityController/LessonActivityService (PROGRESS-005): one completion credit per owner, static lesson
// and local day; the first credit of a day qualifies the streak. Lessons are graded in the browser, so no score is stored.
const INVALID = "Invalid lesson activity request.";
const LESSON_KEY = /^(reading|listening|speaking|writing):[a-z0-9-]{1,80}$/;

/** The profile time zone, or UTC when it is unset or invalid (matches the Spring service). */
function zoneOf(timezone: string | null): string {
  if (timezone === null) return "UTC";
  try { new Intl.DateTimeFormat("en-CA", { timeZone: timezone }); return timezone; } catch { return "UTC"; }
}

export async function handleLessonActivities(request: Request, ctx: AuthContext): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  // COURSE-001: the course path marks lessons this owner has finished on any device. Only the owner's own distinct keys
  // are returned (no dates, no other user); keys of lessons that were later unpublished stay, so a mark never disappears.
  if (request.method === "GET") {
    if (new URL(request.url).search) return ownerProblemFor(badRequest(INVALID));
    const rows = await ctx.db.query<{ lesson_key: string }>("SELECT DISTINCT lesson_key FROM lesson_activity_credits WHERE user_id=$1 ORDER BY lesson_key", [owner]);
    return jsonNoStore({ lessonKeys: rows.rows.map(row => row.lesson_key) });
  }
  if (request.method !== "POST") return methodNotAllowed("GET", "POST");
  try {
    const body = await readJsonBody(request, INVALID);
    if (!isPlainObject(body) || Object.keys(body).length !== 1 || typeof body.lessonKey !== "string" || !LESSON_KEY.test(body.lessonKey)) throw badRequest(INVALID);
    const lessonKey = body.lessonKey;
    const now = ctx.clock.now();
    const credit = await ctx.db.transaction(async tx => {
      await lockActiveOwner(tx, owner);
      const published = await tx.query(
        "SELECT 1 FROM lessons WHERE content_key=$1 AND status='PUBLISHED' AND published_key=content_key AND archived_at IS NULL AND section IS NOT NULL",
        [lessonKey]);
      if (published.rowCount !== 1) throw badRequest(INVALID);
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
