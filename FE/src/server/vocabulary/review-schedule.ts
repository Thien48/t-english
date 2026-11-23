import "server-only";

/**
 * SM-2 style spaced review (VOCAB-008, docs/migrations/0015-vocab-008-word-review-schedule.md). It mirrored the Spring
 * ReviewSchedule.java until Spring was retired (ARCH-007); tests/unit/review-schedule.test.ts keeps the shared case table.
 * Pure: no I/O. The review queue sends each card's next intervals, so the client never needs a copy of this rule.
 */
export const reviewRatings = ["again", "hard", "good", "easy"] as const;
export type ReviewRating = (typeof reviewRatings)[number];
export type ReviewState = { repetitions: number; intervalDays: number; easePermille: number; lapses: number };

export const MIN_EASE = 1300, MAX_EASE = 3000, START_EASE = 2500, MAX_INTERVAL = 36_500;
const quality: Record<ReviewRating, number> = { again: 1, hard: 3, good: 4, easy: 5 };

export const isReviewRating = (value: unknown): value is ReviewRating => typeof value === "string" && (reviewRatings as readonly string[]).includes(value);

/**
 * Next state after a rating. A failed recall (quality below 3) restarts the repetitions with a one-day interval and
 * counts a lapse. A success uses 1 day, then 6 days, then the previous interval times the current ease (rounded half
 * up, capped at 100 years). Ease then changes by 0.1 − (5 − q)(0.08 + (5 − q)0.02), kept within 1.3–3.0.
 */
export function nextReview(current: ReviewState, rating: ReviewRating): ReviewState {
  const q = quality[rating], miss = 5 - q;
  const ease = Math.max(MIN_EASE, Math.min(MAX_EASE, current.easePermille + 100 - miss * (80 + miss * 20)));
  if (q < 3) return { repetitions: 0, intervalDays: 1, easePermille: ease, lapses: current.lapses + 1 };
  const repetitions = current.repetitions + 1;
  const intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 6
    : Math.min(MAX_INTERVAL, Math.max(1, Math.floor((Math.max(1, current.intervalDays) * current.easePermille + 500) / 1000)));
  return { repetitions, intervalDays, easePermille: ease, lapses: current.lapses };
}

/** `YYYY-MM-DD` plus a number of days, in calendar terms (no time zone involved). */
export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** The learner's local date in their profile time zone, or UTC when it is unset or invalid (same rule as the streak). */
export function localDate(now: Date, timezone: string | null | undefined): string {
  const format = (zone: string) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  if (timezone) { try { return format(timezone); } catch { /* invalid zone: fall back to UTC */ } }
  return format("UTC");
}

/** Interval in days that each rating would give, shown on the rating buttons. */
export const previewIntervals = (current: ReviewState): Record<ReviewRating, number> =>
  Object.fromEntries(reviewRatings.map(rating => [rating, nextReview(current, rating).intervalDays])) as Record<ReviewRating, number>;
