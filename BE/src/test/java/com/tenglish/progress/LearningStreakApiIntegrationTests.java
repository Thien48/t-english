package com.tenglish.progress;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tenglish.account.service.ApplicationRole;
import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.progress.service.ExerciseAttemptService;
import com.tenglish.progress.service.LearningStreakService;
import jakarta.servlet.http.Cookie;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.session.SessionRepository;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(LearningStreakApiIntegrationTests.ControlledClockConfiguration.class)
class LearningStreakApiIntegrationTests {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired MutableClock clock;
    @Autowired LearningStreakService streaks;
    @Autowired ExerciseAttemptService attempts;
    @Autowired ObjectMapper mapper;
    @Autowired FindByIndexNameSessionRepository<? extends Session> sessions;

    UUID userA;
    UUID userB;
    UUID lesson;
    UUID exercise;

    @BeforeEach
    void fixtures() {
        clock.set(Instant.parse("2026-10-23T12:00:00Z"));
        userA = insertUser("America/New_York");
        userB = insertUser("UTC");
        lesson = UUID.randomUUID();
        jdbc.update("INSERT INTO lessons (id,content_key,version,status,resume_schema,published_at) "
                + "VALUES (?,'streak.lesson',1,'PUBLISHED','{\"schemaVersion\":1,\"stepKey\":\"start\"}',CURRENT_TIMESTAMP)", lesson);
        exercise = UUID.randomUUID();
        jdbc.update("INSERT INTO exercises (id,lesson_id,content_key,version,kind,status,answer_schema,grading_schema,published_at) "
                + "VALUES (?,?,'streak.choice',1,'CHOICE','PUBLISHED',"
                + "'{\"schemaVersion\":1,\"type\":\"CHOICE\"}',"
                + "'{\"schemaVersion\":1,\"mode\":\"EXACT_CHOICE\",\"acceptedAnswers\":[\"a\"]}',CURRENT_TIMESTAMP)",
                exercise, lesson);
    }

    @AfterEach
    void cleanup() {
        jdbc.update("DELETE FROM users WHERE id IN (?,?)", userA, userB);
        jdbc.update("DELETE FROM exercise_translations WHERE exercise_id=?", exercise);
        jdbc.update("DELETE FROM exercises WHERE id=?", exercise);
        jdbc.update("DELETE FROM lessons WHERE id=?", lesson);
    }

    @Test
    void acceptedWrongAnswerCreditsOnePrivateDayAndIgnoresClientOwnedFields() throws Exception {
        mvc.perform(get("/api/v1/me/streak"))
                .andExpect(status().isUnauthorized()).andExpect(header().string("Cache-Control", "no-store"));
        String body = "{\"exerciseId\":\"" + exercise + "\",\"answer\":{\"schemaVersion\":1,"
                + "\"type\":\"CHOICE\",\"choiceId\":\"wrong\",\"text\":null}}";
        submit(userA, "same", body).andExpect(status().isOk()).andExpect(jsonPath("$.score").value(0));
        submit(userA, "same", body).andExpect(status().isOk()).andExpect(jsonPath("$.score").value(0));

        mvc.perform(get("/api/v1/me/streak?userId=" + userB + "&timezone=UTC&learningDate=2000-01-01")
                        .with(asUser(userA)))
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.currentStreak").value(1)).andExpect(jsonPath("$.longestStreak").value(1))
                .andExpect(jsonPath("$.timezone").value("America/New_York"))
                .andExpect(jsonPath("$.userId").doesNotExist());
        mvc.perform(get("/api/v1/me/streak").with(asUser(userB)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.currentStreak").value(0));

        String forged = "{\"ownerId\":\"" + userB + "\",\"learningDate\":\"2000-01-01\","
                + "\"timezone\":\"UTC\",\"qualified\":true}";
        mvc.perform(post("/api/v1/me/streak").with(asUser(userA)).with(csrf())
                        .contentType("application/json").content(forged))
                .andExpect(status().isMethodNotAllowed());
        mvc.perform(delete("/api/v1/me/streak").with(asUser(userA)).with(csrf()))
                .andExpect(status().isMethodNotAllowed());
        assertThat(activityCount(userA)).isEqualTo(1);
        assertThat(activityCount(userB)).isZero();
    }

    @Test
    void newlyValidatedLessonCompletionQualifiesOnce() throws Exception {
        String body = "{\"expectedVersion\":0,\"percentage\":100,\"resumePosition\":null}";
        mvc.perform(put("/api/v1/me/progress/" + lesson).with(asUser(userB)).with(csrf())
                        .contentType("application/json").content(body))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("completed"));
        mvc.perform(put("/api/v1/me/progress/" + lesson).with(asUser(userB)).with(csrf())
                        .contentType("application/json").content(body.replace("\"expectedVersion\":0", "\"expectedVersion\":1")))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/me/streak").with(asUser(userB)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.currentStreak").value(1));
        assertThat(activityCount(userB)).isEqualTo(1);
    }

    @Test
    void calendarBoundariesDstLeapDaysAndMissedDaysUseTheStoredZone() {
        streaks.qualify(userA, Instant.parse("2026-03-08T04:59:00Z")); // 23:59 on March 7 in New York
        streaks.qualify(userA, Instant.parse("2026-03-08T05:01:00Z")); // 00:01 on March 8
        streaks.qualify(userA, Instant.parse("2026-03-09T07:30:00Z")); // after the spring DST jump
        clock.set(Instant.parse("2026-03-10T03:59:59Z")); // 23:59 on March 9
        assertThat(streaks.get(userA).currentStreak()).isEqualTo(3);
        clock.set(Instant.parse("2026-03-10T04:00:00Z")); // midnight on March 10; March 9 is yesterday
        assertThat(streaks.get(userA).currentStreak()).isEqualTo(3);
        clock.set(Instant.parse("2026-03-11T04:00:00Z")); // March 10 was missed
        assertThat(streaks.get(userA).currentStreak()).isZero();
        assertThat(streaks.get(userA).longestStreak()).isEqualTo(3);

        jdbc.update("UPDATE users SET timezone='UTC' WHERE id=?", userB);
        streaks.qualify(userB, Instant.parse("2024-02-28T12:00:00Z"));
        streaks.qualify(userB, Instant.parse("2024-02-29T12:00:00Z"));
        streaks.qualify(userB, Instant.parse("2024-03-01T12:00:00Z"));
        clock.set(Instant.parse("2024-03-01T13:00:00Z"));
        assertThat(streaks.get(userB).currentStreak()).isEqualTo(3);
    }

    @Test
    void repeatedFallBackHourCreditsTheDateOnce() {
        streaks.qualify(userA, Instant.parse("2026-10-31T12:00:00Z"));
        streaks.qualify(userA, Instant.parse("2026-11-01T05:30:00Z")); // first 01:30
        streaks.qualify(userA, Instant.parse("2026-11-01T06:30:00Z")); // repeated 01:30
        streaks.qualify(userA, Instant.parse("2026-11-02T07:00:00Z"));
        clock.set(Instant.parse("2026-11-02T12:00:00Z"));
        assertThat(streaks.get(userA).currentStreak()).isEqualTo(3);
        assertThat(activityCount(userA)).isEqualTo(3);
    }

    @Test
    void timezoneChangesWaitForExpiryAndNewPeriodsDoNotJoinAcrossTheGap() {
        streaks.qualify(userA, Instant.parse("2026-04-01T16:00:00Z"));
        UUID firstPeriod = jdbc.queryForObject("SELECT streak_period_id FROM learning_activity_days WHERE user_id=?",
                UUID.class, userA);
        jdbc.update("UPDATE users SET timezone='Pacific/Auckland' WHERE id=?", userA);
        streaks.qualify(userA, Instant.parse("2026-04-02T16:00:00Z"));
        assertThat(jdbc.queryForObject("SELECT COUNT(DISTINCT effective_timezone) FROM learning_activity_days WHERE user_id=?",
                Integer.class, userA)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT COUNT(DISTINCT streak_period_id) FROM learning_activity_days WHERE user_id=?",
                Integer.class, userA)).isEqualTo(1);

        streaks.qualify(userA, Instant.parse("2026-04-06T16:00:00Z"));
        assertThat(jdbc.queryForObject("SELECT COUNT(DISTINCT streak_period_id) FROM learning_activity_days WHERE user_id=?",
                Integer.class, userA)).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT effective_timezone FROM learning_activity_days WHERE user_id=? "
                + "ORDER BY first_qualified_at DESC LIMIT 1", String.class, userA)).isEqualTo("Pacific/Auckland");
        assertThat(jdbc.queryForObject("SELECT streak_period_id FROM learning_activity_days WHERE user_id=? "
                + "ORDER BY first_qualified_at DESC LIMIT 1", UUID.class, userA)).isNotEqualTo(firstPeriod);
        assertThat(jdbc.queryForObject("SELECT learning_date FROM learning_activity_days WHERE user_id=? "
                + "ORDER BY first_qualified_at ASC LIMIT 1", java.time.LocalDate.class, userA))
                .isEqualTo(java.time.LocalDate.parse("2026-04-01"));
        assertThat(jdbc.queryForObject("SELECT current_streak FROM learning_streaks WHERE user_id=?", Integer.class, userA))
                .isEqualTo(1);
    }

    @Test
    void timezoneShiftCannotRewriteOrDuplicateAnAlreadyCreditedDate() {
        jdbc.update("UPDATE users SET timezone='Pacific/Kiritimati' WHERE id=?", userA);
        streaks.qualify(userA, Instant.parse("2026-04-01T10:00:00Z")); // April 2 at UTC+14
        jdbc.update("UPDATE users SET timezone='Etc/GMT+12' WHERE id=?", userA);
        streaks.qualify(userA, Instant.parse("2026-04-03T10:00:00Z")); // expired in old zone; April 2 at UTC-12
        assertThat(activityCount(userA)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT effective_timezone FROM learning_activity_days WHERE user_id=?",
                String.class, userA)).isEqualTo("Pacific/Kiritimati");

        streaks.qualify(userA, Instant.parse("2026-04-04T10:00:00Z")); // April 3 at UTC-12
        assertThat(activityCount(userA)).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT COUNT(DISTINCT learning_date) FROM learning_activity_days WHERE user_id=?",
                Integer.class, userA)).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT current_streak FROM learning_streaks WHERE user_id=?", Integer.class, userA))
                .isEqualTo(1);
    }

    @Test
    void unsetTimezoneDoesNotInferOrGrantActivityAndReconciliationRepairsCache() {
        jdbc.update("UPDATE users SET timezone=NULL WHERE id=?", userA);
        streaks.qualify(userA, clock.instant());
        assertThat(activityCount(userA)).isZero();
        assertThat(streaks.get(userA).timezoneSelected()).isFalse();

        streaks.qualify(userB, Instant.parse("2026-10-20T12:00:00Z"));
        streaks.qualify(userB, Instant.parse("2026-10-21T12:00:00Z"));
        streaks.qualify(userB, Instant.parse("2026-10-22T12:00:00Z"));
        jdbc.update("UPDATE learning_streaks SET current_streak=99,longest_streak=99 WHERE user_id=?", userB);
        streaks.reconcile(userB);
        assertThat(jdbc.queryForObject("SELECT current_streak FROM learning_streaks WHERE user_id=?", Integer.class, userB))
                .isEqualTo(3);
        assertThat(jdbc.queryForObject("SELECT longest_streak FROM learning_streaks WHERE user_id=?", Integer.class, userB))
                .isEqualTo(3);
    }

    @Test
    void streakFailureRollsBackAcceptedAttemptAndProgressTouch() throws Exception {
        jdbc.update("UPDATE users SET timezone='Not/A_Real_Zone' WHERE id=?", userA);
        var request = mapper.readTree("{\"exerciseId\":\"" + exercise
                + "\",\"answer\":{\"schemaVersion\":1,\"type\":\"CHOICE\",\"choiceId\":\"a\",\"text\":null}}");
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> attempts.submit(userA, "rollback", request))
                .isInstanceOf(IllegalStateException.class);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM exercise_attempts WHERE user_id=?", Integer.class, userA))
                .isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_progress WHERE user_id=?", Integer.class, userA))
                .isZero();
        assertThat(activityCount(userA)).isZero();
    }

    private org.springframework.test.web.servlet.ResultActions submit(UUID user, String key, String body) throws Exception {
        return mvc.perform(post("/api/v1/me/exercise-attempts").with(asUser(user)).with(csrf())
                .header("Idempotency-Key", key).contentType("application/json").content(body));
    }

    private int activityCount(UUID user) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=?", Integer.class, user);
    }

    private UUID insertUser(String timezone) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id,preferred_language,timezone,status,created_at,updated_at) "
                + "VALUES (?,'en',?,'active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)", id, timezone);
        return id;
    }

    private RequestPostProcessor asUser(UUID id) {
        var principal = new LocalUserPrincipal(id, Set.of(ApplicationRole.USER));
        var auth = UsernamePasswordAuthenticationToken.authenticated(principal, null,
                List.of(new SimpleGrantedAuthority("ROLE_USER")));
        return request -> {
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            var repository = sessionRepository();
            var session = repository.createSession();
            session.setAttribute("SPRING_SECURITY_CONTEXT", context);
            session.setAttribute("T_ENGLISH_AUTHENTICATED_AT", clock.instant().toEpochMilli());
            repository.save(session);
            var cookies = new ArrayList<Cookie>();
            if (request.getCookies() != null) cookies.addAll(Arrays.asList(request.getCookies()));
            cookies.add(new Cookie("SESSION", java.util.Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(session.getId().getBytes(StandardCharsets.UTF_8))));
            request.setCookies(cookies.toArray(Cookie[]::new));
            return request;
        };
    }

    @SuppressWarnings("unchecked")
    private SessionRepository<Session> sessionRepository() {
        return (SessionRepository<Session>) (SessionRepository<?>) sessions;
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class ControlledClockConfiguration {
        @Bean @org.springframework.context.annotation.Primary MutableClock controlledClock() {
            return new MutableClock(Instant.parse("2026-10-23T12:00:00Z"));
        }
    }

    static final class MutableClock extends Clock {
        private final AtomicReference<Instant> instant;
        MutableClock(Instant instant) { this.instant = new AtomicReference<>(instant); }
        void set(Instant value) { instant.set(value); }
        @Override public ZoneId getZone() { return ZoneId.of("UTC"); }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return instant.get(); }
    }
}
