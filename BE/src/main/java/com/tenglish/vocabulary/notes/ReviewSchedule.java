package com.tenglish.vocabulary.notes;

import java.time.LocalDate;
import java.util.Locale;

/**
 * SM-2 style spaced review (VOCAB-008, docs/migrations/0015-vocab-008-word-review-schedule.md). Pure and shared in
 * behaviour with FE/src/server/vocabulary/review-schedule.ts; both are tested against the same table of cases.
 */
public final class ReviewSchedule {
    public static final int MIN_EASE = 1300, MAX_EASE = 3000, START_EASE = 2500, MAX_INTERVAL = 36_500;

    /** Learner ratings mapped to SM-2 quality scores. */
    public enum Rating {
        AGAIN(1), HARD(3), GOOD(4), EASY(5);
        private final int quality;
        Rating(int quality) { this.quality = quality; }
        public int quality() { return quality; }
        public static Rating parse(String value) {
            if (value == null) throw new IllegalArgumentException("Invalid rating.");
            return switch (value) {
                case "again" -> AGAIN; case "hard" -> HARD; case "good" -> GOOD; case "easy" -> EASY;
                default -> throw new IllegalArgumentException("Invalid rating.");
            };
        }
        public String json() { return name().toLowerCase(Locale.ROOT); }
    }

    public record State(int repetitions, int intervalDays, int easePermille, int lapses) {}

    private ReviewSchedule() {}

    /**
     * Next state after a rating. A failed recall (quality below 3) restarts the repetitions with a one-day interval
     * and counts a lapse. A success uses 1 day, then 6 days, then the previous interval times the current ease
     * (rounded, capped at 100 years). Ease then changes by 0.1 − (5 − q)(0.08 + (5 − q)0.02), kept within 1.3–3.0.
     */
    public static State next(State current, Rating rating) {
        int q = rating.quality(), miss = 5 - q;
        int ease = clamp(current.easePermille() + 100 - miss * (80 + miss * 20), MIN_EASE, MAX_EASE);
        if (q < 3) return new State(0, 1, ease, current.lapses() + 1);
        int repetitions = current.repetitions() + 1;
        int interval = repetitions == 1 ? 1 : repetitions == 2 ? 6
            : (int) Math.min(MAX_INTERVAL, Math.max(1, (Math.max(1L, current.intervalDays()) * current.easePermille() + 500) / 1000));
        return new State(repetitions, interval, ease, current.lapses());
    }

    public static LocalDate dueOn(LocalDate today, State state) { return today.plusDays(state.intervalDays()); }

    private static int clamp(int value, int min, int max) { return Math.max(min, Math.min(max, value)); }
}
