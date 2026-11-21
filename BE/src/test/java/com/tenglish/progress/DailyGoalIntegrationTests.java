package com.tenglish.progress;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.tenglish.account.service.*;
import com.tenglish.progress.service.DailyGoalService;
import com.tenglish.progress.service.ExerciseAttemptService;
import com.tenglish.progress.service.LessonActivityService;
import jakarta.servlet.http.Cookie;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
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
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import tools.jackson.databind.ObjectMapper;

/** PROGRESS-006: owner-scoped daily goal; today's count = lesson credits + accepted attempts on the local day. */
@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
class DailyGoalIntegrationTests {
    private static final String ZONE = "Asia/Ho_Chi_Minh";
    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private Clock clock;
    @Autowired private ObjectMapper mapper;
    @Autowired private FindByIndexNameSessionRepository<? extends Session> sessions;
    @Autowired private DailyGoalService goals;
    @Autowired private LessonActivityService lessons;
    @Autowired private ExerciseAttemptService attempts;
    private UUID userA, userB, lesson, exercise;

    @BeforeEach void fixtures() {
        userA = user(ZONE); userB = user(ZONE); lesson = UUID.randomUUID(); exercise = UUID.randomUUID();
        jdbc.update("INSERT INTO lessons (id,content_key,version,status,resume_schema,published_at) VALUES (?,?,1,'PUBLISHED','{\"schemaVersion\":1,\"stepKey\":\"start\"}',CURRENT_TIMESTAMP)", lesson, "goal.lesson." + lesson);
        jdbc.update("INSERT INTO exercises (id,lesson_id,content_key,version,kind,status,answer_schema,grading_schema,published_at) "
                + "VALUES (?,?,?,1,'CHOICE','PUBLISHED','{\"schemaVersion\":1,\"type\":\"CHOICE\"}',"
                + "'{\"schemaVersion\":1,\"mode\":\"EXACT_CHOICE\",\"acceptedAnswers\":[\"a\"]}',CURRENT_TIMESTAMP)", exercise, lesson, "goal.exercise." + exercise);
    }

    @AfterEach void cleanup() {
        jdbc.update("DELETE FROM users WHERE id IN (?, ?)", userA, userB);
        jdbc.update("DELETE FROM exercises WHERE id=?", exercise);
        jdbc.update("DELETE FROM lessons WHERE id=?", lesson);
    }

    private UUID user(String timezone) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id,preferred_language,timezone,status,created_at,updated_at) VALUES (?, 'vi', ?, 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", id, timezone);
        return id;
    }

    private ResultActions put(UUID owner, String body) throws Exception {
        return mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/v1/me/daily-goal")
                .with(asUser(owner)).with(csrf()).contentType("application/json").content(body));
    }

    private void attempt(UUID owner, String key) {
        attempts.submit(owner, key, mapper.readTree("{\"exerciseId\":\"" + exercise + "\",\"answer\":{\"schemaVersion\":1,\"type\":\"CHOICE\",\"choiceId\":\"a\",\"text\":null}}"));
    }

    @Test void setReadAndClearTheGoalWithTodaysCount() throws Exception {
        String today = LocalDate.now(clock.withZone(ZoneId.of(ZONE))).toString();
        mvc.perform(get("/api/v1/me/daily-goal").with(asUser(userA))).andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.goal").doesNotExist()).andExpect(jsonPath("$.completedToday").value(0)).andExpect(jsonPath("$.learningDate").value(today));
        put(userA, "{\"goal\":2}").andExpect(status().isOk()).andExpect(jsonPath("$.goal").value(2)).andExpect(jsonPath("$.completedToday").value(0));
        lessons.record(userA, "reading:morning-at-the-cafe");
        lessons.record(userA, "reading:morning-at-the-cafe"); // replay adds nothing
        lessons.record(userA, "writing:my-day");
        attempt(userA, "goal-1");
        mvc.perform(get("/api/v1/me/daily-goal").with(asUser(userA))).andExpect(jsonPath("$.goal").value(2)).andExpect(jsonPath("$.completedToday").value(3));
        put(userA, "{\"goal\":null}").andExpect(status().isOk()).andExpect(jsonPath("$.goal").doesNotExist());
        assertThat(jdbc.queryForObject("SELECT daily_goal FROM users WHERE id=?", Integer.class, userA)).isNull();
    }

    @Test void onlyTodayInTheLearnersZoneCounts() {
        LocalDate today = LocalDate.now(clock.withZone(ZoneId.of(ZONE)));
        jdbc.update("INSERT INTO lesson_activity_credits (user_id,lesson_key,learning_date,completed_at) VALUES (?,?,?,CURRENT_TIMESTAMP)", userA, "reading:library-bag", today.minusDays(1));
        assertThat(goals.get(userA).completedToday()).isZero();
        // Without a profile zone the day is the UTC day.
        jdbc.update("UPDATE users SET timezone=NULL WHERE id=?", userB);
        assertThat(goals.get(userB).learningDate()).isEqualTo(LocalDate.now(clock.withZone(ZoneId.of("UTC"))));
    }

    @Test void rejectsInvalidValuesExtraFieldsAndForgedOwners() throws Exception {
        for (String body : List.of("{}", "null", "[]", "{\"goal\":0}", "{\"goal\":4}", "{\"goal\":-1}", "{\"goal\":1.5}", "{\"goal\":\"2\"}", "{\"goal\":true}",
                "{\"goal\":2,\"extra\":1}", "{\"goal\":2,\"userId\":\"" + userB + "\"}", "{\"goal\":99999999999}"))
            put(userA, body).andExpect(status().isBadRequest()).andExpect(content().contentTypeCompatibleWith("application/problem+json"));
        assertThat(jdbc.queryForObject("SELECT daily_goal FROM users WHERE id=?", Integer.class, userA)).isNull();
        assertThatThrownBy(() -> jdbc.update("UPDATE users SET daily_goal=4 WHERE id=?", userA)).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
    }

    @Test void requiresSessionAndCsrf() throws Exception {
        mvc.perform(get("/api/v1/me/daily-goal")).andExpect(status().isUnauthorized());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/v1/me/daily-goal").with(asUser(userA))
                .contentType("application/json").content("{\"goal\":1}")).andExpect(status().isForbidden());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/v1/me/daily-goal").with(asUser(userA)).with(csrf().useInvalidToken())
                .contentType("application/json").content("{\"goal\":1}")).andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("SELECT daily_goal FROM users WHERE id=?", Integer.class, userA)).isNull();
    }

    @Test void goalsAndCountsStayWithTheirOwner() throws Exception {
        put(userA, "{\"goal\":3}").andExpect(status().isOk());
        lessons.record(userA, "speaking:daily-routine");
        attempt(userA, "goal-a");
        mvc.perform(get("/api/v1/me/daily-goal").with(asUser(userB))).andExpect(jsonPath("$.goal").doesNotExist()).andExpect(jsonPath("$.completedToday").value(0));
        put(userB, "{\"goal\":1}").andExpect(status().isOk());
        assertThat(goals.get(userA).goal()).isEqualTo(3);
        assertThat(goals.get(userA).completedToday()).isEqualTo(2);
    }

    @Test void unavailableAccountsCannotReadOrWrite() {
        jdbc.update("UPDATE users SET status='deleting' WHERE id=?", userA);
        assertThatThrownBy(() -> goals.get(userA)).isInstanceOf(LocalAccountUnavailableException.class);
        assertThatThrownBy(() -> goals.set(userA, 1)).isInstanceOf(LocalAccountUnavailableException.class);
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
