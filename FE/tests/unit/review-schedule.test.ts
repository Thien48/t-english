import { describe, expect, it } from "vitest";
import { addDays, isReviewRating, localDate, nextReview, previewIntervals, type ReviewState } from "@/server/vocabulary/review-schedule";

// Same table of cases as BE/src/test/java/com/tenglish/vocabulary/notes/ReviewScheduleTests.java (VOCAB-008).
const state = (repetitions: number, intervalDays: number, easePermille: number, lapses = 0): ReviewState => ({ repetitions, intervalDays, easePermille, lapses });
const START = state(0, 0, 2500);

describe("SM-2 review schedule", () => {
  it("uses 1 day, then 6 days, then interval x ease on success", () => {
    expect(nextReview(START, "good")).toEqual(state(1, 1, 2500));
    expect(nextReview(state(1, 1, 2500), "good")).toEqual(state(2, 6, 2500));
    expect(nextReview(state(2, 6, 2500), "good")).toEqual(state(3, 15, 2500));
    expect(nextReview(state(3, 15, 2500), "easy")).toEqual(state(4, 38, 2600));
    expect(nextReview(state(2, 6, 2500), "hard")).toEqual(state(3, 15, 2360));
  });

  it("restarts with one day after a lapse and lowers the ease", () => {
    expect(nextReview(state(4, 38, 2600), "again")).toEqual(state(0, 1, 2060, 1));
    expect(nextReview(START, "again")).toEqual(state(0, 1, 1960, 1));
  });

  it("keeps ease and interval within bounds", () => {
    expect(nextReview(state(0, 1, 1400, 3), "again").easePermille).toBe(1300);
    expect(nextReview(state(5, 30, 2950), "easy").easePermille).toBe(3000);
    expect(nextReview(state(9, 30_000, 3000), "good").intervalDays).toBe(36_500);
    expect(nextReview(state(2, 0, 1300), "good").intervalDays).toBe(1);
  });

  it("previews the interval of each rating, validates ratings and adds calendar days", () => {
    expect(previewIntervals(state(2, 6, 2500))).toEqual({ again: 1, hard: 15, good: 15, easy: 15 });
    expect(["again", "hard", "good", "easy"].every(isReviewRating)).toBe(true);
    for (const bad of [null, "", "Good", "perfect", 3]) expect(isReviewRating(bad)).toBe(false);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });

  it("uses the learner's local date, or UTC for a missing or invalid zone", () => {
    const now = new Date("2026-03-10T23:30:00Z");
    expect(localDate(now, "Asia/Ho_Chi_Minh")).toBe("2026-03-11");
    expect(localDate(now, "America/Los_Angeles")).toBe("2026-03-10");
    expect(localDate(now, null)).toBe("2026-03-10");
    expect(localDate(now, "Not/AZone")).toBe("2026-03-10");
  });
});
