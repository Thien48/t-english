package com.tenglish.progress;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.tenglish.account.service.*;
import com.tenglish.progress.service.LessonActivityService;
import jakarta.servlet.http.Cookie;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.session.*;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

/** PROGRESS-005: completion-only streak credit for static lessons. */
@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
class LessonActivityIntegrationTests {
    private static final String ZONE = "Asia/Ho_Chi_Minh";
    private static final String KEY = "reading:morning-at-the-cafe";
    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private Clock clock;
    @Autowired private FindByIndexNameSessionRepository<? extends Session> sessions;
    @Autowired private LessonActivityService service;
    private UUID userA, userB;

    @BeforeEach void fixtures() { userA = user(ZONE); userB = user(ZONE); }
    @AfterEach void cleanup() { jdbc.update("DELETE FROM users WHERE id IN (?, ?)", userA, userB); }

    private UUID user(String timezone) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id,preferred_language,timezone,status,created_at,updated_at) VALUES (?, 'vi', ?, 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", id, timezone);
        return id;
    }

    private org.springframework.test.web.servlet.ResultActions post(UUID owner, String body) throws Exception {
        return mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/v1/me/lesson-activities")
                .with(asUser(owner)).with(csrf()).contentType("application/json").content(body));
    }

    private int count(String sql, Object... args) { return jdbc.queryForObject(sql, Integer.class, args); }

    @Test void firstFinishCreditsTheDayAndQualifiesTheStreakWhileReplaysAddNothing() throws Exception {
        String today = LocalDate.now(clock.withZone(ZoneId.of(ZONE))).toString();
        post(userA, "{\"lessonKey\":\"" + KEY + "\"}").andExpect(status().isCreated())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.lessonKey").value(KEY)).andExpect(jsonPath("$.learningDate").value(today))
                .andExpect(jsonPath("$.alreadyRecorded").value(false));
        for (int i = 0; i < 3; i++)
            post(userA, "{\"lessonKey\":\"" + KEY + "\"}").andExpect(status().isOk()).andExpect(jsonPath("$.alreadyRecorded").value(true));
        // A second lesson the same day is its own credit but the same streak day.
        post(userA, "{\"lessonKey\":\"writing:my-day\"}").andExpect(status().isCreated());
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id=?", userA)).isEqualTo(2);
        assertThat(count("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=?", userA)).isEqualTo(1);
        mvc.perform(get("/api/v1/me/streak").with(asUser(userA))).andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStreak").value(1)).andExpect(jsonPath("$.lastLearningDate").value(today));
    }

    @Test void aCreditFromAnEarlierDayDoesNotBlockToday() throws Exception {
        LocalDate today = LocalDate.now(clock.withZone(ZoneId.of(ZONE)));
        jdbc.update("INSERT INTO lesson_activity_credits (user_id,lesson_key,learning_date,completed_at) VALUES (?,?,?,CURRENT_TIMESTAMP)", userA, KEY, today.minusDays(1));
        post(userA, "{\"lessonKey\":\"" + KEY + "\"}").andExpect(status().isCreated());
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id=? AND lesson_key=?", userA, KEY)).isEqualTo(2);
    }

    @Test void existingStreakRowsAreKeptAndExtendedNotRewritten() throws Exception {
        LocalDate today = LocalDate.now(clock.withZone(ZoneId.of(ZONE)));
        UUID period = UUID.randomUUID();
        jdbc.update("INSERT INTO learning_activity_days (user_id,learning_date,streak_period_id,effective_timezone,first_qualified_at) VALUES (?,?,?,?,CURRENT_TIMESTAMP - INTERVAL '1' DAY)", userA, today.minusDays(1), period, ZONE);
        jdbc.update("INSERT INTO learning_streaks (user_id,current_streak,longest_streak,last_learning_date,current_period_id,streak_timezone,version) VALUES (?,1,1,?,?,?,1)", userA, today.minusDays(1), period, ZONE);
        post(userA, "{\"lessonKey\":\"speaking:daily-routine\"}").andExpect(status().isCreated());
        assertThat(count("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=? AND learning_date=? AND streak_period_id=?", userA, today.minusDays(1), period)).isEqualTo(1);
        assertThat(count("SELECT current_streak FROM learning_streaks WHERE user_id=?", userA)).isEqualTo(2);
    }

    @Test void forgedMalformedAndScoredRequestsWriteNothing() throws Exception {
        for (String body : List.of("{}", "null", "[]", "{\"lessonKey\":null}", "{\"lessonKey\":1}",
                "{\"lessonKey\":\"reading:not-a-lesson\"}", "{\"lessonKey\":\"ipa:i-long\"}", "{\"lessonKey\":\"READING:morning-at-the-cafe\"}",
                "{\"lessonKey\":\"" + KEY + "\",\"score\":100}", "{\"lessonKey\":\"" + KEY + "\",\"userId\":\"" + userB + "\"}"))
            post(userA, body).andExpect(status().isBadRequest()).andExpect(content().contentTypeCompatibleWith("application/problem+json"));
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id IN (?,?)", userA, userB)).isZero();
        assertThat(count("SELECT COUNT(*) FROM learning_activity_days WHERE user_id IN (?,?)", userA, userB)).isZero();
        assertThatThrownBy(() -> jdbc.update("INSERT INTO lesson_activity_credits (user_id,lesson_key,learning_date,completed_at) VALUES (?, 'ipa:e', CURRENT_DATE, CURRENT_TIMESTAMP)", userA))
                .isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
    }

    @Test void guestsAndRequestsWithoutCsrfAreRejected() throws Exception {
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/v1/me/lesson-activities").with(csrf())
                .contentType("application/json").content("{\"lessonKey\":\"" + KEY + "\"}")).andExpect(status().isUnauthorized());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/v1/me/lesson-activities").with(asUser(userA))
                .contentType("application/json").content("{\"lessonKey\":\"" + KEY + "\"}")).andExpect(status().isForbidden());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/v1/me/lesson-activities").with(asUser(userA)).with(csrf().useInvalidToken())
                .contentType("application/json").content("{\"lessonKey\":\"" + KEY + "\"}")).andExpect(status().isForbidden());
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id=?", userA)).isZero();
    }

    @Test void creditsAndStreakStayWithTheirOwner() throws Exception {
        post(userA, "{\"lessonKey\":\"" + KEY + "\"}").andExpect(status().isCreated());
        post(userB, "{\"lessonKey\":\"" + KEY + "\"}").andExpect(status().isCreated());
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id=?", userA)).isEqualTo(1);
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id=?", userB)).isEqualTo(1);
        jdbc.update("DELETE FROM users WHERE id=?", userA);
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id=?", userA)).isZero();
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id=?", userB)).isEqualTo(1);
        mvc.perform(get("/api/v1/me/streak").with(asUser(userB))).andExpect(jsonPath("$.currentStreak").value(1));
    }

    @Test void concurrentDuplicateSubmitsCreateOneCreditAndOneStreakDay() throws Exception {
        try (var executor = Executors.newFixedThreadPool(4)) {
            var futures = new ArrayList<Future<LessonActivityService.Credit>>();
            for (int i = 0; i < 16; i++) futures.add(executor.submit(() -> service.record(userA, KEY)));
            int fresh = 0;
            for (var future : futures) if (!future.get(10, TimeUnit.SECONDS).alreadyRecorded()) fresh++;
            assertThat(fresh).isEqualTo(1);
        }
        assertThat(count("SELECT COUNT(*) FROM lesson_activity_credits WHERE user_id=?", userA)).isEqualTo(1);
        assertThat(count("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=?", userA)).isEqualTo(1);
    }

    @Test void unavailableAccountsAndUnsetTimezonesBehaveSafely() throws Exception {
        jdbc.update("UPDATE users SET status='deleting' WHERE id=?", userA);
        assertThatThrownBy(() -> service.record(userA, KEY)).isInstanceOf(LocalAccountUnavailableException.class);
        // Without a profile time zone the credit uses UTC and, as for exercise attempts, no streak day is started.
        jdbc.update("UPDATE users SET timezone=NULL WHERE id=?", userB);
        assertThat(service.record(userB, KEY).learningDate()).isEqualTo(LocalDate.now(clock.withZone(ZoneId.of("UTC"))));
        assertThat(count("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=?", userB)).isZero();
    }

    @Test void serverAllowlistMatchesTheFrontendCopy() throws Exception {
        String frontend = Files.readString(Path.of("../FE/src/server/progress/lesson-activity-keys.json"));
        var keys = new HashSet<String>();
        var matcher = java.util.regex.Pattern.compile("\"([^\"]+)\"").matcher(frontend);
        while (matcher.find()) keys.add(matcher.group(1));
        assertThat(keys).isNotEmpty().containsExactlyInAnyOrderElementsOf(LessonActivityService.LESSON_KEYS);
    }

    private RequestPostProcessor asUser(UUID id) {
        var principal = new LocalUserPrincipal(id, Set.of(ApplicationRole.USER));
        var auth = UsernamePasswordAuthenticationToken.authenticated(principal, null, List.of(new SimpleGrantedAuthority("ROLE_USER")));
        return request -> {
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            var repository = sessionRepository();
            var session = repository.createSession();
            session.setAttribute("SPRING_SECURITY_CONTEXT", context);
            session.setAttribute("T_ENGLISH_AUTHENTICATED_AT", clock.instant().toEpochMilli());
            repository.save(session);
            var cookie = new Cookie("SESSION", Base64.getUrlEncoder().withoutPadding().encodeToString(session.getId().getBytes(StandardCharsets.UTF_8)));
            var cookies = new ArrayList<Cookie>();
            if (request.getCookies() != null) cookies.addAll(Arrays.asList(request.getCookies()));
            cookies.add(cookie);
            request.setCookies(cookies.toArray(Cookie[]::new));
            return request;
        };
    }

    @SuppressWarnings("unchecked")
    private SessionRepository<Session> sessionRepository() { return (SessionRepository<Session>) (SessionRepository<?>) sessions; }
}
