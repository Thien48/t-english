package com.tenglish.progress.service;

import com.tenglish.content.contract.ExerciseAnswer;
import com.tenglish.content.contract.ExerciseGradingSchema;
import com.tenglish.progress.api.ExerciseAttemptPageResponse;
import com.tenglish.progress.api.ExerciseAttemptResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.text.Normalizer;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class ExerciseAttemptService {
    private static final Set<String> LOCALES = Set.of("en", "vi", "es");
    private static final Set<String> REQUEST_FIELDS = Set.of("exerciseId", "answer");
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    private final Clock clock;
    private final LearningStreakService streaks;
    private final String jsonParameter;

    public ExerciseAttemptService(JdbcTemplate jdbc, ObjectMapper mapper, Clock clock, LearningStreakService streaks) {
        this.jdbc = jdbc;
        this.mapper = mapper;
        this.clock = clock;
        this.streaks = streaks;
        this.jsonParameter = jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<String>) connection ->
                "H2".equalsIgnoreCase(connection.getMetaData().getDatabaseProductName())
                        ? "? FORMAT JSON" : "CAST(? AS JSONB)");
    }

    @Transactional
    public ExerciseAttemptResponse submit(UUID userId, String idempotencyKey, JsonNode request) {
        String key = validateKey(idempotencyKey);
        Submission submission = parseSubmission(request);
        lockActiveUser(userId);
        Exercise exercise = findExercise(submission.exerciseId());
        validateAnswer(exercise, submission.answer());
        String canonicalAnswer = mapper.writeValueAsString(mapper.valueToTree(submission.answer()));
        String requestHash = sha256(submission.exerciseId() + "\n" + canonicalAnswer);

        ExistingKey existing = findByKey(userId, key);
        if (existing != null) {
            if (!existing.requestHash().equals(requestHash)) throw new AttemptConflictException();
            return get(userId, existing.id().toString(), "en");
        }

        ExerciseGradingSchema grading;
        try {
            grading = mapper.readValue(exercise.gradingSchema(), ExerciseGradingSchema.class);
        } catch (RuntimeException invalid) {
            throw new IllegalStateException("Stored exercise grading schema is invalid.", invalid);
        }
        int score = matches(submission.answer(), grading) ? 100 : 0;
        UUID attemptId = UUID.randomUUID();
        Instant submittedAt = clock.instant();
        jdbc.update("""
                INSERT INTO exercise_attempts
                    (id, user_id, exercise_id, idempotency_key, request_hash, submitted_answer, score,
                     grading_status, answer_version, grading_version, submitted_at)
                VALUES (?, ?, ?, ?, ?, %s, ?, 'GRADED', ?, ?, ?)
                """.formatted(jsonParameter), attemptId, userId, exercise.id(), key, requestHash, canonicalAnswer,
                score, submission.answer().schemaVersion(), grading.schemaVersion(), Timestamp.from(submittedAt));
        touchProgress(userId, exercise.lessonId(), submittedAt);
        streaks.qualify(userId, submittedAt);
        return get(userId, attemptId.toString(), "en");
    }

    @Transactional(readOnly = true)
    public ExerciseAttemptPageResponse list(UUID userId, String locale, int page, int size) {
        validateLocale(locale);
        if (page < 0 || page > 100_000 || size < 1 || size > 100) {
            throw new AttemptValidationException("Page must be non-negative and size must be between 1 and 100.");
        }
        long offset = (long) page * size;
        var found = jdbc.query(selectSql("a.user_id = ?", " ORDER BY a.submitted_at DESC, a.id DESC LIMIT ? OFFSET ?"),
                this::mapAttempt, locale, userId, size + 1, offset);
        boolean hasMore = found.size() > size;
        return new ExerciseAttemptPageResponse(
                new ArrayList<>(found.subList(0, Math.min(found.size(), size))), page, size, hasMore);
    }

    @Transactional(readOnly = true)
    public ExerciseAttemptResponse get(UUID userId, String attemptId, String locale) {
        validateLocale(locale);
        UUID id = parseUuid(attemptId, "Attempt id must be a UUID.");
        try {
            return jdbc.queryForObject(selectSql("a.user_id = ? AND a.id = ?", " LIMIT 1"), this::mapAttempt,
                    locale, userId, id);
        } catch (EmptyResultDataAccessException missing) {
            throw new AttemptNotFoundException();
        }
    }

    private Submission parseSubmission(JsonNode request) {
        if (request == null || !request.isObject()) throw new AttemptValidationException("A JSON object is required.");
        request.properties().forEach(property -> {
            if (!REQUEST_FIELDS.contains(property.getKey())) {
                throw new AttemptValidationException("Unknown exercise attempt field: " + property.getKey() + ".");
            }
        });
        JsonNode exerciseId = request.get("exerciseId");
        JsonNode answerNode = request.get("answer");
        if (exerciseId == null || !exerciseId.isTextual() || answerNode == null || !answerNode.isObject()) {
            throw new AttemptValidationException("Exercise id and answer are required.");
        }
        try {
            return new Submission(parseUuid(exerciseId.textValue(), "Exercise id must be a UUID."),
                    mapper.treeToValue(answerNode, ExerciseAnswer.class));
        } catch (AttemptValidationException invalid) {
            throw invalid;
        } catch (RuntimeException invalid) {
            throw new AttemptValidationException("Answer does not match the supported versioned contract.");
        }
    }

    private Exercise findExercise(UUID id) {
        try {
            return jdbc.queryForObject("""
                    SELECT id, lesson_id, kind, status, answer_schema, grading_schema
                      FROM exercises WHERE id = ?
                    """, (result, row) -> new Exercise(result.getObject("id", UUID.class),
                    result.getObject("lesson_id", UUID.class), result.getString("kind"), result.getString("status"),
                    result.getString("answer_schema"), result.getString("grading_schema")), id);
        } catch (EmptyResultDataAccessException missing) {
            throw new AttemptNotFoundException();
        }
    }

    private void validateAnswer(Exercise exercise, ExerciseAnswer answer) {
        if (!("PUBLISHED".equals(exercise.status()) || "ARCHIVED".equals(exercise.status()))) {
            throw new AttemptNotFoundException();
        }
        if (!exercise.kind().equals(answer.type().name())) {
            throw new AttemptValidationException("Answer type does not match the exercise version.");
        }
        try {
            JsonNode schema = mapper.readTree(exercise.answerSchema());
            if (schema.path("schemaVersion").asInt(-1) != answer.schemaVersion()
                    || !answer.type().name().equals(schema.path("type").asText())) {
                throw new AttemptValidationException("Answer does not match the exercise version.");
            }
        } catch (AttemptValidationException invalid) {
            throw invalid;
        } catch (RuntimeException invalid) {
            throw new IllegalStateException("Stored exercise answer schema is invalid.", invalid);
        }
    }

    private static boolean matches(ExerciseAnswer answer, ExerciseGradingSchema grading) {
        return switch (grading.mode()) {
            case EXACT_CHOICE -> answer.type() == ExerciseAnswer.Type.CHOICE
                    && grading.acceptedAnswers().contains(answer.choiceId());
            case NORMALIZED_TEXT -> answer.type() == ExerciseAnswer.Type.SHORT_TEXT
                    && grading.acceptedAnswers().stream().map(ExerciseAttemptService::normalize)
                    .anyMatch(normalize(answer.text())::equals);
        };
    }

    private void touchProgress(UUID userId, UUID lessonId, Instant now) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM learning_progress WHERE user_id = ? AND lesson_id = ?",
                Integer.class, userId, lessonId);
        if (count != null && count > 0) {
            jdbc.update("""
                    UPDATE learning_progress SET last_accessed_at = ?, version = version + 1
                     WHERE user_id = ? AND lesson_id = ? AND status <> 'completed'
                    """, Timestamp.from(now), userId, lessonId);
        } else {
            jdbc.update("""
                    INSERT INTO learning_progress
                        (id, user_id, lesson_id, status, percentage, resume_position, version, last_accessed_at, completed_at)
                    VALUES (?, ?, ?, 'in_progress', 1, NULL, 1, ?, NULL)
                    """, UUID.randomUUID(), userId, lessonId, Timestamp.from(now));
        }
    }

    private void lockActiveUser(UUID userId) {
        var states = jdbc.query("SELECT status FROM users WHERE id = ? FOR UPDATE",
                (result, row) -> result.getString(1), userId);
        if (states.isEmpty() || !"active".equals(states.getFirst())) throw new AttemptNotFoundException();
    }

    private ExistingKey findByKey(UUID userId, String key) {
        var found = jdbc.query("SELECT id, request_hash FROM exercise_attempts WHERE user_id = ? AND idempotency_key = ?",
                (result, row) -> new ExistingKey(result.getObject("id", UUID.class), result.getString("request_hash")),
                userId, key);
        return found.isEmpty() ? null : found.getFirst();
    }

    private static String selectSql(String predicate, String suffix) {
        return """
                SELECT a.id, a.exercise_id, e.content_key, e.version,
                       COALESCE(requested.prompt, english.prompt, e.content_key) AS prompt,
                       a.submitted_answer, a.score, a.grading_status, a.answer_version, a.grading_version,
                       a.submitted_at
                  FROM exercise_attempts a
                  JOIN exercises e ON e.id = a.exercise_id
                  LEFT JOIN exercise_translations requested ON requested.exercise_id = e.id AND requested.locale = ?
                  LEFT JOIN exercise_translations english ON english.exercise_id = e.id AND english.locale = 'en'
                 WHERE """ + " " + predicate + suffix;
    }

    private ExerciseAttemptResponse mapAttempt(ResultSet result, int row) throws SQLException {
        return new ExerciseAttemptResponse(result.getObject("id", UUID.class),
                result.getObject("exercise_id", UUID.class), result.getString("content_key"), result.getInt("version"),
                result.getString("prompt"), mapper.readTree(result.getString("submitted_answer")),
                result.getInt("score"), result.getString("grading_status"), result.getInt("answer_version"),
                result.getInt("grading_version"), result.getTimestamp("submitted_at").toInstant());
    }

    private static String validateKey(String key) {
        if (key == null || key.isBlank() || key.length() > 120) {
            throw new AttemptValidationException("Idempotency-Key must contain 1 to 120 characters.");
        }
        return key;
    }

    private static void validateLocale(String locale) {
        if (!LOCALES.contains(locale)) throw new AttemptValidationException("Locale must be en, vi, or es.");
    }

    private static UUID parseUuid(String value, String message) {
        try { return UUID.fromString(value); }
        catch (RuntimeException invalid) { throw new AttemptValidationException(message); }
    }

    private static String normalize(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFKC).trim().replaceAll("\\s+", " ")
                .toLowerCase(Locale.ROOT);
    }

    private static String sha256(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    private record Submission(UUID exerciseId, ExerciseAnswer answer) {}
    private record Exercise(UUID id, UUID lessonId, String kind, String status, String answerSchema,
            String gradingSchema) {}
    private record ExistingKey(UUID id, String requestHash) {}
}
