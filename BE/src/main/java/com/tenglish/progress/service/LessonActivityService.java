package com.tenglish.progress.service;

import com.tenglish.account.service.LocalAccountUnavailableException;
import java.io.IOException;
import java.io.InputStream;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

/**
 * PROGRESS-005: a finished static lesson earns at most one completion credit per lesson and local day, and the
 * first credit of a day qualifies the streak. Lessons are graded in the browser, so no score is ever stored.
 */
@Service
public class LessonActivityService {
    public static final Set<String> LESSON_KEYS = loadKeys();
    private final JdbcTemplate jdbc;
    private final Clock clock;
    private final LearningStreakService streaks;

    public LessonActivityService(JdbcTemplate jdbc, Clock clock, LearningStreakService streaks) {
        this.jdbc = jdbc;
        this.clock = clock;
        this.streaks = streaks;
    }

    public record Credit(String lessonKey, LocalDate learningDate, boolean alreadyRecorded) {}

    @Transactional
    public Credit record(UUID owner, String lessonKey) {
        if (lessonKey == null || !LESSON_KEYS.contains(lessonKey)) throw new IllegalArgumentException("Unsupported lesson key.");
        // Shares the owner-row lock with account deletion and serializes duplicate submits on PostgreSQL and H2.
        var timezones = jdbc.query("SELECT timezone, status FROM users WHERE id = ? FOR UPDATE",
                (row, index) -> "active".equals(row.getString("status")) ? String.valueOf(row.getString("timezone")) : null, owner);
        if (timezones.isEmpty() || timezones.getFirst() == null) throw new LocalAccountUnavailableException();
        Instant now = clock.instant();
        LocalDate learningDate = now.atZone(zone(timezones.getFirst())).toLocalDate();
        Integer existing = jdbc.queryForObject(
                "SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id = ? AND lesson_key = ? AND learning_date = ?",
                Integer.class, owner, lessonKey, learningDate);
        if (existing != null && existing > 0) return new Credit(lessonKey, learningDate, true);
        jdbc.update("INSERT INTO lesson_activity_credits (user_id, lesson_key, learning_date, completed_at) VALUES (?, ?, ?, ?)",
                owner, lessonKey, learningDate, Timestamp.from(now));
        streaks.qualify(owner, now);
        return new Credit(lessonKey, learningDate, false);
    }

    /** The profile time zone, or UTC when it is unset ("null") or invalid. */
    private static ZoneId zone(String timezone) {
        if ("null".equals(timezone)) return ZoneOffset.UTC;
        try { return ZoneId.of(timezone); } catch (DateTimeException invalid) { return ZoneOffset.UTC; }
    }

    private static Set<String> loadKeys() {
        try (InputStream input = LessonActivityService.class.getResourceAsStream("/lesson-activity-keys.json")) {
            if (input == null) throw new IllegalStateException("lesson-activity-keys.json is missing.");
            String[] keys = new ObjectMapper().readValue(input, String[].class);
            return Set.of(keys);
        } catch (IOException failed) {
            throw new IllegalStateException("lesson-activity-keys.json is unreadable.", failed);
        }
    }
}
