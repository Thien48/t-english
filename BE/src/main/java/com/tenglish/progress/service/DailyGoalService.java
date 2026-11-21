package com.tenglish.progress.service;

import com.tenglish.account.service.LocalAccountUnavailableException;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * PROGRESS-006: an optional daily goal of 1-3 activities. Today's count is computed on read from existing records:
 * distinct static lessons credited today plus server-accepted exercise attempts submitted today, in the profile time
 * zone (UTC when unset). The streak rule is unchanged. The column is written with JDBC only, so JPA account writes
 * (which do not map it) never touch it.
 */
@Service
public class DailyGoalService {
    private final JdbcTemplate jdbc;
    private final Clock clock;

    public DailyGoalService(JdbcTemplate jdbc, Clock clock) { this.jdbc = jdbc; this.clock = clock; }

    public record DailyGoal(Integer goal, int completedToday, LocalDate learningDate) {}
    private record Owner(Integer goal, String timezone) {}

    @Transactional(readOnly = true)
    public DailyGoal get(UUID owner) { return read(owner, owner(owner, false)); }

    @Transactional
    public DailyGoal set(UUID owner, Integer goal) {
        if (goal != null && (goal < 1 || goal > 3)) throw new IllegalArgumentException("Goal must be 1, 2, 3 or null.");
        owner(owner, true); // shares the owner-row lock with account deletion
        jdbc.update("UPDATE users SET daily_goal = ? WHERE id = ?", goal, owner);
        return read(owner, new Owner(goal, owner(owner, false).timezone()));
    }

    private DailyGoal read(UUID owner, Owner row) {
        ZoneId zone = zone(row.timezone());
        Instant now = clock.instant();
        LocalDate today = now.atZone(zone).toLocalDate();
        Instant start = today.atStartOfDay(zone).toInstant(), end = today.plusDays(1).atStartOfDay(zone).toInstant();
        Integer lessons = jdbc.queryForObject("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id = ? AND learning_date = ?",
                Integer.class, owner, today);
        Integer attempts = jdbc.queryForObject("SELECT COUNT(*) FROM exercise_attempts WHERE user_id = ? AND submitted_at >= ? AND submitted_at < ?",
                Integer.class, owner, Timestamp.from(start), Timestamp.from(end));
        return new DailyGoal(row.goal(), (lessons == null ? 0 : lessons) + (attempts == null ? 0 : attempts), today);
    }

    private Owner owner(UUID owner, boolean lock) {
        var rows = jdbc.query("SELECT daily_goal, timezone, status FROM users WHERE id = ?" + (lock ? " FOR UPDATE" : ""),
                (row, index) -> "active".equals(row.getString("status"))
                        ? new Owner(row.getObject("daily_goal") == null ? null : row.getInt("daily_goal"), row.getString("timezone")) : null, owner);
        if (rows.isEmpty() || rows.getFirst() == null) throw new LocalAccountUnavailableException();
        return rows.getFirst();
    }

    private static ZoneId zone(String timezone) {
        if (timezone == null) return ZoneOffset.UTC;
        try { return ZoneId.of(timezone); } catch (DateTimeException invalid) { return ZoneOffset.UTC; }
    }
}
