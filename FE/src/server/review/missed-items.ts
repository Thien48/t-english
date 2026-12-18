import "server-only";
import type { AuthContext } from "../auth/handlers";
import { guardOwner, isPlainObject, jsonNoStore, lockActiveOwner, methodNotAllowed, noContent, OwnerProblem, ownerProblemFor, readJsonBody } from "../owner/http";
import { isReviewRating, type ReviewRating } from "../vocabulary/review-schedule";
import { MISSED_ITEM_LIMIT, parseMissedItemKey } from "@/lib/review-item-key";
import allowlist from "./item-keys.json";
import { applyRating, countAll, countDue, learnerToday, previewOf, SCHEDULE_COLUMNS, type ScheduleRow, type Tx } from "./schedule-store";

// REVIEW-001: SM-2 review of multiple-choice questions a learner missed. The row holds an opaque catalog key and the
// schedule only (docs/migrations/0023-review-001-missed-item-reviews.md). Questions and answers stay in static course data.
const INVALID = "Invalid missed item request.";
const BODY_LIMIT = 2 * 1024;
const known = new Set<string>(allowlist);
type Row = ScheduleRow & { item_key: string };

/** A well-formed key. Reads, ratings and removals need nothing more: they only touch the owner's own rows, and a row whose question later left the catalog must stay removable. */
export function requireKey(value: unknown): string {
  if (typeof value !== "string" || !parseMissedItemKey(value)) throw new OwnerProblem(400, INVALID);
  return value;
}
/** A new miss also needs a key the generated allowlist knows, so no arbitrary text is ever stored. */
export function requireKnownKey(value: unknown): string {
  const key = requireKey(value);
  if (!known.has(key)) throw new OwnerProblem(400, INVALID);
  return key;
}

/**
 * Records a miss. New item: due today. Already due: only the miss time moves. Scheduled later: due today again,
 * repetitions reset and one lapse added (the learner got it wrong, so the interval restarts).
 */
export async function reportMiss(tx: Tx, userId: string, key: string, now: Date): Promise<{ created: boolean; reviewDueOn: string }> {
  await lockActiveOwner(tx, userId);
  const day = await learnerToday(tx, userId, now);
  const existing = (await tx.query<Row>(`SELECT n.item_key,${SCHEDULE_COLUMNS} FROM missed_item_reviews n WHERE n.user_id=$1 AND n.item_key=$2`, [userId, key])).rows[0];
  if (!existing) {
    if (await countAll(tx, "missed_item_reviews", userId) >= MISSED_ITEM_LIMIT) throw new OwnerProblem(409, "Too many missed items.");
    await tx.query("INSERT INTO missed_item_reviews(user_id,item_key,review_due_on,last_missed_at) VALUES ($1,$2,$3::date,$4)", [userId, key, day, now]);
    return { created: true, reviewDueOn: day };
  }
  if (existing.review_due_on <= day) {
    await tx.query("UPDATE missed_item_reviews SET last_missed_at=$3 WHERE user_id=$1 AND item_key=$2", [userId, key, now]);
    return { created: false, reviewDueOn: existing.review_due_on };
  }
  await tx.query("UPDATE missed_item_reviews SET review_due_on=$3::date, review_repetitions=0, review_interval_days=0, review_lapses=review_lapses+1, last_missed_at=$4 WHERE user_id=$1 AND item_key=$2",
    [userId, key, day, now]);
  return { created: false, reviewDueOn: day };
}

export async function missedQueue(tx: Tx, userId: string, size: number, now: Date) {
  await lockActiveOwnerRead(tx, userId);
  if (!Number.isInteger(size) || size < 1 || size > 50) throw new OwnerProblem(400, INVALID);
  const day = await learnerToday(tx, userId, now);
  const rows = (await tx.query<Row>(`SELECT n.item_key,${SCHEDULE_COLUMNS} FROM missed_item_reviews n JOIN users u ON u.id=n.user_id
    WHERE n.user_id=$1 AND u.status='active' AND n.review_due_on<=$2::date ORDER BY n.review_due_on, n.last_missed_at, n.item_key LIMIT $3`, [userId, day, size])).rows;
  return { items: rows.map(row => ({ itemKey: row.item_key, reviewPreview: previewOf(row) })), dueToday: await countDue(tx, "missed_item_reviews", userId, day), today: day };
}

/** Applies a rating under the owner-row lock. An item that is not due (double submit, stale tab) is a 409. */
export async function rateMissed(tx: Tx, userId: string, key: string, rating: ReviewRating, now: Date) {
  await lockActiveOwner(tx, userId);
  const row = (await tx.query<Row>(`SELECT n.item_key,${SCHEDULE_COLUMNS} FROM missed_item_reviews n WHERE n.user_id=$1 AND n.item_key=$2`, [userId, key])).rows[0];
  if (!row) throw new OwnerProblem(404, "Missed item not found.");
  const day = await learnerToday(tx, userId, now);
  if (row.review_due_on > day) throw new OwnerProblem(409, "Item is not due for review.");
  const next = await applyRating(tx, "missed_item_reviews", row, rating, day, now, "user_id=$7 AND item_key=$8", [userId, key]);
  const due = (await tx.query<{ d: string }>("SELECT to_char(review_due_on,'YYYY-MM-DD') AS d FROM missed_item_reviews WHERE user_id=$1 AND item_key=$2", [userId, key])).rows[0].d;
  return { itemKey: key, reviewDueOn: due, reviewIntervalDays: next.intervalDays };
}

export async function removeMissed(tx: Tx, userId: string, key: string): Promise<void> {
  await lockActiveOwner(tx, userId);
  await tx.query("DELETE FROM missed_item_reviews WHERE user_id=$1 AND item_key=$2", [userId, key]);
}

/** Read paths still need an active account; they take no row lock. */
async function lockActiveOwnerRead(tx: Tx, userId: string): Promise<void> {
  const status = (await tx.query<{ status: string }>("SELECT status FROM users WHERE id=$1", [userId])).rows[0]?.status;
  if (status !== "active") throw new OwnerProblem(401, "Account unavailable.");
}

/** Home badge: due counts of saved words and missed questions in one request. */
export async function reviewSummary(tx: Tx, userId: string, now: Date) {
  await lockActiveOwnerRead(tx, userId);
  const day = await learnerToday(tx, userId, now);
  const words = { dueToday: await countDue(tx, "word_notes", userId, day), total: await countAll(tx, "word_notes", userId) };
  const missed = { dueToday: await countDue(tx, "missed_item_reviews", userId, day), total: await countAll(tx, "missed_item_reviews", userId) };
  return { words, missed, dueToday: words.dueToday + missed.dueToday, today: day };
}

const exactKeys = (body: unknown, keys: string[]): Record<string, unknown> => {
  if (!isPlainObject(body)) throw new OwnerProblem(400, INVALID);
  const actual = Object.keys(body);
  if (actual.length !== keys.length || !keys.every(key => actual.includes(key))) throw new OwnerProblem(400, INVALID);
  return body;
};

export async function handleMissedItems(request: Request, ctx: AuthContext, segments: readonly string[]): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  try {
    const url = new URL(request.url);
    if (segments.length === 0) {
      if (request.method === "POST") {
        const body = exactKeys(await readJsonBody(request, INVALID, BODY_LIMIT), ["itemKey"]);
        const saved = await ctx.db.transaction(tx => reportMiss(tx, owner, requireKnownKey(body.itemKey), ctx.clock.now()));
        return jsonNoStore(saved, saved.created ? 201 : 200);
      }
      if (request.method === "DELETE") {
        if ([...url.searchParams.keys()].join() !== "itemKey") throw new OwnerProblem(400, INVALID);
        await ctx.db.transaction(tx => removeMissed(tx, owner, requireKey(url.searchParams.get("itemKey"))));
        return noContent();
      }
      return methodNotAllowed("POST", "DELETE");
    }
    if (segments.length === 1 && segments[0] === "review") {
      if (request.method === "GET") {
        const raw = url.searchParams.get("size");
        const size = raw === null ? 20 : /^\d{1,3}$/.test(raw) ? Number(raw) : Number.NaN;
        return jsonNoStore(await ctx.db.transaction(tx => missedQueue(tx, owner, size, ctx.clock.now())));
      }
      if (request.method === "POST") {
        const body = exactKeys(await readJsonBody(request, INVALID, BODY_LIMIT), ["itemKey", "rating"]);
        if (!isReviewRating(body.rating)) throw new OwnerProblem(400, INVALID);
        const rating = body.rating;
        return jsonNoStore(await ctx.db.transaction(tx => rateMissed(tx, owner, requireKey(body.itemKey), rating, ctx.clock.now())));
      }
      return methodNotAllowed("GET", "POST");
    }
    return ownerProblemFor(new OwnerProblem(404, "Not found."));
  } catch (error) { return ownerProblemFor(error); }
}

export async function handleReviewSummary(request: Request, ctx: AuthContext): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  if (request.method !== "GET") return methodNotAllowed("GET");
  try { return jsonNoStore(await ctx.db.transaction(tx => reviewSummary(tx, guard.auth.principal.userId, ctx.clock.now()))); } catch (error) { return ownerProblemFor(error); }
}
