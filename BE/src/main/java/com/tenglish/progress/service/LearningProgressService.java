package com.tenglish.progress.service;

import com.tenglish.content.contract.LessonResumePosition;
import com.tenglish.progress.api.ProgressPageResponse;
import com.tenglish.progress.api.ProgressResponse;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Set;
import java.util.UUID;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.JsonNode;

@Service
public class LearningProgressService {
    private static final Set<String> LOCALES = Set.of("en", "vi", "es");
    private static final Set<String> UPDATE_FIELDS = Set.of("expectedVersion", "percentage", "resumePosition");
    private static final Set<String> RESUME_FIELDS = Set.of("schemaVersion", "stepKey", "itemIndex");
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    private final Clock clock;
    private final LearningStreakService streaks;
    private final String jsonParameter;

    public LearningProgressService(JdbcTemplate jdbc, ObjectMapper mapper, Clock clock, LearningStreakService streaks) {
        this.jdbc = jdbc;
        this.mapper = mapper;
        this.clock = clock;
        this.streaks = streaks;
        this.jsonParameter = jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<String>) connection ->
                "H2".equalsIgnoreCase(connection.getMetaData().getDatabaseProductName())
                        ? "? FORMAT JSON" : "CAST(? AS JSONB)");
    }

    @Transactional(readOnly = true)
    public ProgressPageResponse list(UUID userId, String locale, int page, int size) {
        validateLocale(locale);
        if (page < 0 || page > 100_000 || size < 1 || size > 100) {
            throw new ProgressValidationException("Page must be non-negative and size must be between 1 and 100.");
        }
        long offset = (long) page * size;
        var found = jdbc.query(selectSql("p.user_id = ?", " ORDER BY p.last_accessed_at DESC, p.id LIMIT ? OFFSET ?"), this::mapProgress,
                locale, userId, size + 1, offset);
        boolean hasMore = found.size() > size;
        var items = new ArrayList<>(found.subList(0, Math.min(found.size(), size)));
        return new ProgressPageResponse(items, page, size, hasMore);
    }

    @Transactional(readOnly = true)
    public ProgressResponse get(UUID userId, String lessonId, String locale) {
        validateLocale(locale);
        UUID lesson = parseLessonId(lessonId);
        try {
            return jdbc.queryForObject(selectSql("p.user_id = ? AND p.lesson_id = ?", " LIMIT 1"), this::mapProgress,
                    locale, userId, lesson);
        } catch (EmptyResultDataAccessException missing) {
            throw new ProgressNotFoundException();
        }
    }

    @Transactional
    public ProgressResponse update(UUID userId, String lessonId, JsonNode request) {
        UUID lessonIdValue = parseLessonId(lessonId);
        Update update = parseUpdate(request);
        lockActiveUser(userId);
        Lesson lesson = findLesson(lessonIdValue);
        if (!("PUBLISHED".equals(lesson.status()) || "ARCHIVED".equals(lesson.status()))) {
            throw new ProgressNotFoundException();
        }
        validateResume(update.resumePosition(), lesson.resumeSchema());

        ProgressResponse current = findForUpdate(userId, lessonIdValue);
        Instant now = clock.instant();
        String status = update.percentage() == 100 ? "completed" : "in_progress";
        Instant completedAt = "completed".equals(status) ? now : null;

        if (current == null) {
            if (update.expectedVersion() != 0) throw new ProgressConflictException(0);
            jdbc.update("""
                    INSERT INTO learning_progress
                        (id, user_id, lesson_id, status, percentage, resume_position, version, last_accessed_at, completed_at)
                    VALUES (?, ?, ?, ?, ?, %s, 1, ?, ?)
                    """.formatted(jsonParameter),
                    UUID.randomUUID(), userId, lessonIdValue, status, update.percentage(),
                    serialize(update.resumePosition()), Timestamp.from(now), timestamp(completedAt));
            if ("completed".equals(status)) streaks.qualify(userId, now);
            return get(userId, lessonId, "en");
        }

        boolean sameState = current.percentage() == update.percentage()
                && java.util.Objects.equals(current.resumePosition(), update.resumePosition());
        if ((update.expectedVersion() == current.version() || update.expectedVersion() == current.version() - 1)
                && sameState) {
            return current;
        }
        if (update.expectedVersion() != current.version() || "completed".equals(current.status())) {
            throw new ProgressConflictException(current.version());
        }

        int updated = jdbc.update("""
                UPDATE learning_progress
                   SET status = ?, percentage = ?, resume_position = %s,
                       version = version + 1, last_accessed_at = ?, completed_at = ?
                 WHERE user_id = ? AND lesson_id = ? AND version = ?
                """.formatted(jsonParameter),
                status, update.percentage(), serialize(update.resumePosition()), Timestamp.from(now),
                timestamp(completedAt), userId, lessonIdValue, current.version());
        if (updated != 1) throw new ProgressConflictException(current.version());
        if ("completed".equals(status)) streaks.qualify(userId, now);
        return get(userId, lessonId, "en");
    }

    private void lockActiveUser(UUID userId) {
        var states = jdbc.query("SELECT status FROM users WHERE id = ? FOR UPDATE",
                (result, row) -> result.getString(1), userId);
        if (states.isEmpty() || !"active".equals(states.getFirst())) throw new ProgressNotFoundException();
    }

    private Lesson findLesson(UUID lessonId) {
        try {
            return jdbc.queryForObject("SELECT status, resume_schema FROM lessons WHERE id = ?",
                    (result, row) -> new Lesson(result.getString("status"), result.getString("resume_schema")),
                    lessonId);
        } catch (EmptyResultDataAccessException missing) {
            throw new ProgressNotFoundException();
        }
    }

    private ProgressResponse findForUpdate(UUID userId, UUID lessonId) {
        try {
            return jdbc.queryForObject(selectSql("p.user_id = ? AND p.lesson_id = ?", " LIMIT 1"), this::mapProgress,
                    "en", userId, lessonId);
        } catch (EmptyResultDataAccessException missing) {
            return null;
        }
    }

    private static String selectSql(String predicate, String suffix) {
        return """
                SELECT p.id, p.lesson_id, l.content_key,
                       COALESCE(requested.title, english.title, l.content_key) AS title,
                       p.status, p.percentage, p.resume_position, p.version,
                       p.last_accessed_at, p.completed_at
                  FROM learning_progress p
                  JOIN lessons l ON l.id = p.lesson_id
                  LEFT JOIN lesson_translations requested ON requested.lesson_id = l.id AND requested.locale = ?
                  LEFT JOIN lesson_translations english ON english.lesson_id = l.id AND english.locale = 'en'
                """ + " WHERE " + predicate + suffix;
    }

    private Update parseUpdate(JsonNode request) {
        if (request == null || !request.isObject()) {
            throw new ProgressValidationException("A JSON object is required.");
        }
        for (var property : request.properties()) {
            String field = property.getKey();
            if (!UPDATE_FIELDS.contains(field)) {
                throw new ProgressValidationException("Unknown progress field: " + field + ".");
            }
        }
        JsonNode expected = request.get("expectedVersion");
        JsonNode percentage = request.get("percentage");
        JsonNode resume = request.get("resumePosition");
        if (expected == null || !expected.isIntegralNumber() || !expected.canConvertToLong()
                || expected.longValue() < 0 || percentage == null || !percentage.isIntegralNumber()
                || !percentage.canConvertToInt() || percentage.intValue() < 0 || percentage.intValue() > 100
                || resume == null) {
            throw new ProgressValidationException("Expected version, percentage, and resume position are required and must be valid.");
        }
        LessonResumePosition position = null;
        if (!resume.isNull()) {
            if (!resume.isObject()) throw new ProgressValidationException("Resume position must be an object or null.");
            for (var property : resume.properties()) {
                String field = property.getKey();
                if (!RESUME_FIELDS.contains(field)) {
                    throw new ProgressValidationException("Unknown resume position field: " + field + ".");
                }
            }
            try {
                position = mapper.treeToValue(resume, LessonResumePosition.class);
            } catch (RuntimeException invalid) {
                throw new ProgressValidationException("Resume position is invalid.");
            }
        }
        if (percentage.intValue() > 0 && percentage.intValue() < 100 && position == null) {
            throw new ProgressValidationException("Unfinished progress requires a resume position.");
        }
        if (percentage.intValue() == 100 && position != null) {
            throw new ProgressValidationException("Completed progress cannot retain a resume position.");
        }
        return new Update(expected.longValue(), percentage.intValue(), position);
    }

    private void validateResume(LessonResumePosition position, String rawSchema) {
        if (position == null) return;
        JsonNode schema;
        try {
            schema = mapper.readTree(rawSchema);
        } catch (RuntimeException invalid) {
            throw new ProgressValidationException("Lesson resume schema is invalid.");
        }
        if (!schema.path("schemaVersion").isIntegralNumber()
                || schema.path("schemaVersion").intValue() != position.schemaVersion()) {
            throw new ProgressValidationException("Resume schema version does not match the lesson.");
        }

        JsonNode steps = schema.get("stepKeys");
        boolean allowedStep = false;
        if (steps != null && steps.isArray()) {
            for (JsonNode step : steps) allowedStep |= step.isTextual() && position.stepKey().equals(step.textValue());
        } else {
            JsonNode step = schema.get("stepKey");
            allowedStep = step != null && step.isTextual() && position.stepKey().equals(step.textValue());
        }
        if (!allowedStep) throw new ProgressValidationException("Resume step does not belong to the lesson.");

        JsonNode itemCount = schema.get("itemCount");
        if (itemCount != null && itemCount.isIntegralNumber()) {
            if (position.itemIndex() == null || position.itemIndex() >= itemCount.intValue()) {
                throw new ProgressValidationException("Resume item does not belong to the lesson.");
            }
        }
    }

    private ProgressResponse mapProgress(ResultSet result, int row) throws SQLException {
        String position = result.getString("resume_position");
        LessonResumePosition resume = null;
        if (position != null) {
            try {
                resume = mapper.readValue(position, LessonResumePosition.class);
            } catch (RuntimeException invalidStoredJson) {
                throw new IllegalStateException("Stored lesson resume position is invalid.", invalidStoredJson);
            }
        }
        return new ProgressResponse(result.getObject("id", UUID.class), result.getObject("lesson_id", UUID.class),
                result.getString("content_key"), result.getString("title"), result.getString("status"),
                result.getInt("percentage"), resume, result.getLong("version"),
                result.getTimestamp("last_accessed_at").toInstant(),
                result.getTimestamp("completed_at") == null ? null : result.getTimestamp("completed_at").toInstant());
    }

    private String serialize(LessonResumePosition position) {
        if (position == null) return null;
        return mapper.writeValueAsString(position);
    }

    private static Timestamp timestamp(Instant instant) {
        return instant == null ? null : Timestamp.from(instant);
    }

    private static UUID parseLessonId(String lessonId) {
        try {
            return UUID.fromString(lessonId);
        } catch (RuntimeException invalid) {
            throw new ProgressValidationException("Lesson id must be a UUID.");
        }
    }

    private static void validateLocale(String locale) {
        if (!LOCALES.contains(locale)) throw new ProgressValidationException("Locale must be en, vi, or es.");
    }

    private record Lesson(String status, String resumeSchema) {}
    private record Update(long expectedVersion, int percentage, LessonResumePosition resumePosition) {}

}
