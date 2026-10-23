package com.tenglish.progress.service;

import com.tenglish.progress.api.LearningStreakResponse;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LearningStreakService {
    private final JdbcTemplate jdbc;
    private final Clock clock;

    public LearningStreakService(JdbcTemplate jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public LearningStreakResponse get(UUID userId) {
        return get(userId, clock.instant());
    }

    LearningStreakResponse get(UUID userId, Instant now) {
        User user = findActiveUser(userId);
        Streak streak = findStreak(userId);
        if (streak == null) {
            return new LearningStreakResponse(0, 0, null, user.timezone(), user.timezone() != null);
        }

        boolean active = isActive(streak.lastLearningDate(), streak.timezone(), now);
        String effectiveTimezone = active ? streak.timezone() : user.timezone();
        return new LearningStreakResponse(active ? streak.currentStreak() : 0, streak.longestStreak(),
                streak.lastLearningDate(), effectiveTimezone, effectiveTimezone != null);
    }

    /** Called only after a server-accepted exercise attempt or a new validated lesson completion. */
    @Transactional
    public void qualify(UUID userId, Instant qualifiedAt) {
        User user = lockActiveUser(userId);
        Activity latest = findLatestActivity(userId);
        ZoneId zone;
        UUID periodId;

        if (latest == null) {
            if (user.timezone() == null) return;
            zone = parseZone(user.timezone());
            periodId = UUID.randomUUID();
        } else {
            ZoneId currentRunZone = parseZone(latest.timezone());
            LocalDate dateInCurrentZone = qualifiedAt.atZone(currentRunZone).toLocalDate();
            boolean currentRunActive = !dateInCurrentZone.isAfter(latest.learningDate().plusDays(1));
            if (currentRunActive) {
                zone = currentRunZone;
                periodId = latest.periodId();
            } else {
                if (user.timezone() == null) return;
                zone = parseZone(user.timezone());
                periodId = UUID.randomUUID();
            }
        }

        LocalDate learningDate = qualifiedAt.atZone(zone).toLocalDate();
        int inserted = jdbc.update("""
                INSERT INTO learning_activity_days
                    (user_id, learning_date, streak_period_id, effective_timezone, first_qualified_at)
                SELECT ?, ?, ?, ?, ?
                 WHERE NOT EXISTS (
                       SELECT 1 FROM learning_activity_days WHERE user_id = ? AND learning_date = ?)
                """, userId, learningDate, periodId, zone.getId(), Timestamp.from(qualifiedAt), userId, learningDate);
        if (inserted == 1) rebuildCache(userId);
    }

    /** Rebuilds the materialized counters from immutable activity-day credits. */
    @Transactional
    public void reconcile(UUID userId) {
        lockActiveUser(userId);
        rebuildCache(userId);
    }

    private void rebuildCache(UUID userId) {
        List<Activity> activities = jdbc.query("""
                SELECT learning_date, streak_period_id, effective_timezone, first_qualified_at
                  FROM learning_activity_days
                 WHERE user_id = ?
                 ORDER BY first_qualified_at, learning_date
                """, this::mapActivity, userId);
        if (activities.isEmpty()) {
            jdbc.update("DELETE FROM learning_streaks WHERE user_id = ?", userId);
            return;
        }

        Map<UUID, List<LocalDate>> datesByPeriod = new HashMap<>();
        for (Activity activity : activities) {
            datesByPeriod.computeIfAbsent(activity.periodId(), ignored -> new ArrayList<>())
                    .add(activity.learningDate());
        }
        Activity latest = activities.getLast();
        int longest = 0;
        int current = 0;
        for (Map.Entry<UUID, List<LocalDate>> entry : datesByPeriod.entrySet()) {
            List<LocalDate> dates = entry.getValue().stream().distinct().sorted().toList();
            int run = 1;
            int periodLongest = dates.isEmpty() ? 0 : 1;
            for (int index = 1; index < dates.size(); index++) {
                if (dates.get(index).equals(dates.get(index - 1).plusDays(1))) run++;
                else run = 1;
                periodLongest = Math.max(periodLongest, run);
            }
            longest = Math.max(longest, periodLongest);
            if (entry.getKey().equals(latest.periodId())) current = run;
        }

        int updated = jdbc.update("""
                UPDATE learning_streaks
                   SET current_streak = ?, longest_streak = ?, last_learning_date = ?,
                       current_period_id = ?, streak_timezone = ?, version = version + 1
                 WHERE user_id = ?
                """, current, longest, latest.learningDate(), latest.periodId(), latest.timezone(), userId);
        if (updated == 0) {
            jdbc.update("""
                    INSERT INTO learning_streaks
                        (user_id, current_streak, longest_streak, last_learning_date,
                         current_period_id, streak_timezone, version)
                    VALUES (?, ?, ?, ?, ?, ?, 1)
                    """, userId, current, longest, latest.learningDate(), latest.periodId(), latest.timezone());
        }
    }

    private User findActiveUser(UUID userId) {
        List<User> found = jdbc.query("SELECT timezone, status FROM users WHERE id = ?",
                (result, row) -> new User(result.getString("timezone"), result.getString("status")), userId);
        if (found.isEmpty() || !"active".equals(found.getFirst().status())) throw new StreakNotFoundException();
        return found.getFirst();
    }

    private User lockActiveUser(UUID userId) {
        List<User> found = jdbc.query("SELECT timezone, status FROM users WHERE id = ? FOR UPDATE",
                (result, row) -> new User(result.getString("timezone"), result.getString("status")), userId);
        if (found.isEmpty() || !"active".equals(found.getFirst().status())) throw new StreakNotFoundException();
        return found.getFirst();
    }

    private Activity findLatestActivity(UUID userId) {
        List<Activity> found = jdbc.query("""
                SELECT learning_date, streak_period_id, effective_timezone, first_qualified_at
                  FROM learning_activity_days
                 WHERE user_id = ?
                 ORDER BY first_qualified_at DESC, learning_date DESC
                 LIMIT 1
                """, this::mapActivity, userId);
        return found.isEmpty() ? null : found.getFirst();
    }

    private Streak findStreak(UUID userId) {
        try {
            return jdbc.queryForObject("""
                    SELECT current_streak, longest_streak, last_learning_date, streak_timezone
                      FROM learning_streaks WHERE user_id = ?
                    """, (result, row) -> new Streak(result.getInt("current_streak"),
                    result.getInt("longest_streak"), result.getObject("last_learning_date", LocalDate.class),
                    result.getString("streak_timezone")), userId);
        } catch (EmptyResultDataAccessException missing) {
            return null;
        }
    }

    private Activity mapActivity(ResultSet result, int row) throws SQLException {
        return new Activity(result.getObject("learning_date", LocalDate.class),
                result.getObject("streak_period_id", UUID.class), result.getString("effective_timezone"),
                result.getTimestamp("first_qualified_at").toInstant());
    }

    private static boolean isActive(LocalDate lastLearningDate, String timezone, Instant now) {
        LocalDate today = now.atZone(parseZone(timezone)).toLocalDate();
        return !lastLearningDate.isAfter(today) && !lastLearningDate.isBefore(today.minusDays(1));
    }

    private static ZoneId parseZone(String timezone) {
        try {
            return ZoneId.of(timezone);
        } catch (DateTimeException invalid) {
            throw new IllegalStateException("Stored learning timezone is invalid.", invalid);
        }
    }

    private record User(String timezone, String status) {}
    private record Streak(int currentStreak, int longestStreak, LocalDate lastLearningDate, String timezone) {}
    private record Activity(LocalDate learningDate, UUID periodId, String timezone, Instant qualifiedAt) {}
}
