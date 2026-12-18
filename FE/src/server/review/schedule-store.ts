import "server-only";
import type { TransactionClient } from "../db";
import { addDays, localDate, nextReview, previewIntervals, type ReviewRating, type ReviewState } from "../vocabulary/review-schedule";

/**
 * One implementation of the review queue plumbing for every table that carries the VOCAB-008 schedule columns
 * (`review_due_on`, `review_interval_days`, `review_repetitions`, `review_ease_permille`, `review_lapses`,
 * `last_reviewed_at`). `word_notes` and `missed_item_reviews` both use it, so the SM-2 rule and the learner's local
 * "today" are applied in one place. Table names come from this closed union, never from request input.
 */
export type Tx = Pick<TransactionClient, "query">;
export type ScheduledTable = "word_notes" | "missed_item_reviews";

export type ScheduleRow = { review_due_on: string; review_interval_days: number; review_repetitions: number; review_ease_permille: number; review_lapses: number };
/** Column list (alias `n`) that returns the schedule in the shape `ScheduleRow` describes. */
export const SCHEDULE_COLUMNS = "to_char(n.review_due_on,'YYYY-MM-DD') AS review_due_on,n.review_interval_days,n.review_repetitions,n.review_ease_permille,n.review_lapses";

export const stateOf = (row: ScheduleRow): ReviewState =>
  ({ repetitions: row.review_repetitions, intervalDays: row.review_interval_days, easePermille: row.review_ease_permille, lapses: row.review_lapses });
export const previewOf = (row: ScheduleRow) => previewIntervals(stateOf(row));

/** The learner's local date in their profile time zone (UTC when unset or invalid), the same rule as the streak. */
export async function learnerToday(tx: Tx, userId: string, now: Date): Promise<string> {
  const timezone = (await tx.query<{ timezone: string | null }>("SELECT timezone FROM users WHERE id=$1", [userId])).rows[0]?.timezone;
  return localDate(now, timezone);
}

/** Rows of the owner's active account that are due on or before `day`. */
export async function countDue(tx: Tx, table: ScheduledTable, userId: string, day: string): Promise<number> {
  const sql = `SELECT count(*)::int AS due FROM ${table} n JOIN users u ON u.id=n.user_id WHERE n.user_id=$1 AND u.status='active' AND n.review_due_on<=$2::date`;
  return (await tx.query<{ due: number }>(sql, [userId, day])).rows[0]?.due ?? 0;
}

export async function countAll(tx: Tx, table: ScheduledTable, userId: string): Promise<number> {
  const sql = `SELECT count(*)::int AS total FROM ${table} n JOIN users u ON u.id=n.user_id WHERE n.user_id=$1 AND u.status='active'`;
  return (await tx.query<{ total: number }>(sql, [userId])).rows[0]?.total ?? 0;
}

/**
 * Writes the schedule that `rating` gives. `where` is a fixed predicate that identifies the owner's row (for example
 * `id=$7 AND user_id=$8`); its parameters follow the six the helper uses. Returns the new state.
 */
export async function applyRating(tx: Tx, table: ScheduledTable, row: ScheduleRow, rating: ReviewRating, day: string, now: Date, where: string, whereValues: unknown[]): Promise<ReviewState> {
  const next = nextReview(stateOf(row), rating);
  await tx.query(`UPDATE ${table} SET review_due_on=$1::date, review_repetitions=$2, review_interval_days=$3, review_ease_permille=$4, review_lapses=$5, last_reviewed_at=$6 WHERE ${where}`,
    [addDays(day, next.intervalDays), next.repetitions, next.intervalDays, next.easePermille, next.lapses, now, ...whereValues]);
  return next;
}
