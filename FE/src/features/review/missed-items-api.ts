import { apiGet, apiWrite } from "@/lib/api-client";
import { reviewRatings, type ReviewRating } from "@/features/vocabulary/word-notes-api";

export { ApiError as MissedItemApiError } from "@/lib/api-client";
export { reviewRatings, type ReviewRating };

/** REVIEW-001. The server stores an opaque question key and a schedule; it owns today's date and the intervals. */
export type MissedQueueItem = { itemKey: string; reviewPreview: Record<ReviewRating, number> };
export type MissedQueue = { items: MissedQueueItem[]; dueToday: number; today: string };
type Count = { dueToday: number; total: number };
export type ReviewOverview = { words: Count; missed: Count; dueToday: number; today: string };

const isCount = (value: unknown) => typeof value === "number" && Number.isInteger(value) && value >= 0;
const isCountPair = (value: unknown): value is Count => !!value && typeof value === "object" && isCount((value as Count).dueToday) && isCount((value as Count).total);

/** Accept only the documented shape, so an unexpected payload never shows a wrong number. */
export function isReviewOverview(value: unknown): value is ReviewOverview {
  const overview = value as Partial<ReviewOverview> | null;
  return !!overview && isCountPair(overview.words) && isCountPair(overview.missed) && isCount(overview.dueToday) && typeof overview.today === "string";
}
export function isMissedQueue(value: unknown): value is MissedQueue {
  const queue = value as Partial<MissedQueue> | null;
  return !!queue && Array.isArray(queue.items) && isCount(queue.dueToday) && queue.items.every(item =>
    !!item && typeof item.itemKey === "string" && reviewRatings.every(rating => isCount(item.reviewPreview?.[rating])));
}

export const getReviewOverview = (signal?: AbortSignal) => apiGet<unknown>("/api/v1/me/review/summary", signal);
export const getMissedQueue = (size = 20, signal?: AbortSignal) => apiGet<unknown>(`/api/v1/me/missed-items/review?size=${size}`, signal);
export const rateMissedItem = (itemKey: string, rating: ReviewRating) => apiWrite("POST", "/api/v1/me/missed-items/review", { itemKey, rating }, { response: "none" });
export const reportMissedItem = (itemKey: string) => apiWrite("POST", "/api/v1/me/missed-items", { itemKey }, { response: "none" });
export const removeMissedItem = (itemKey: string) => apiWrite("DELETE", `/api/v1/me/missed-items?itemKey=${encodeURIComponent(itemKey)}`, undefined, { response: "none" });
