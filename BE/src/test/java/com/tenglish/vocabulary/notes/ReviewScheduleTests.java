package com.tenglish.vocabulary.notes;

import static org.assertj.core.api.Assertions.*;
import com.tenglish.vocabulary.notes.ReviewSchedule.Rating;
import com.tenglish.vocabulary.notes.ReviewSchedule.State;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

/** Same table of cases as FE/tests/unit/review-schedule.test.ts (VOCAB-008). */
class ReviewScheduleTests {
    static final State START = new State(0, 0, 2500, 0);

    @Test void firstSecondAndLaterSuccesses() {
        assertThat(ReviewSchedule.next(START, Rating.GOOD)).isEqualTo(new State(1, 1, 2500, 0));
        assertThat(ReviewSchedule.next(new State(1, 1, 2500, 0), Rating.GOOD)).isEqualTo(new State(2, 6, 2500, 0));
        assertThat(ReviewSchedule.next(new State(2, 6, 2500, 0), Rating.GOOD)).isEqualTo(new State(3, 15, 2500, 0));
        assertThat(ReviewSchedule.next(new State(3, 15, 2500, 0), Rating.EASY)).isEqualTo(new State(4, 38, 2600, 0));
        assertThat(ReviewSchedule.next(new State(2, 6, 2500, 0), Rating.HARD)).isEqualTo(new State(3, 15, 2360, 0));
    }

    @Test void lapseRestartsWithOneDayAndLowersEase() {
        assertThat(ReviewSchedule.next(new State(4, 38, 2600, 0), Rating.AGAIN)).isEqualTo(new State(0, 1, 2060, 1));
        assertThat(ReviewSchedule.next(START, Rating.AGAIN)).isEqualTo(new State(0, 1, 1960, 1));
    }

    @Test void easeAndIntervalStayWithinBounds() {
        assertThat(ReviewSchedule.next(new State(0, 1, 1400, 3), Rating.AGAIN).easePermille()).isEqualTo(1300);
        assertThat(ReviewSchedule.next(new State(5, 30, 2950, 0), Rating.EASY).easePermille()).isEqualTo(3000);
        assertThat(ReviewSchedule.next(new State(9, 30_000, 3000, 0), Rating.GOOD).intervalDays()).isEqualTo(36_500);
        // An interval of 0 after manual edits still moves forward by at least one day.
        assertThat(ReviewSchedule.next(new State(2, 0, 1300, 0), Rating.GOOD).intervalDays()).isEqualTo(1);
    }

    @Test void parsesOnlyKnownRatingsAndAddsCalendarDays() {
        assertThat(Rating.parse("hard")).isEqualTo(Rating.HARD);
        for (String bad : new String[] { null, "", "Good", "perfect", "3" })
            assertThatThrownBy(() -> Rating.parse(bad)).isInstanceOf(IllegalArgumentException.class);
        assertThat(ReviewSchedule.dueOn(LocalDate.of(2026, 12, 31), new State(1, 1, 2500, 0))).isEqualTo(LocalDate.of(2027, 1, 1));
    }
}
