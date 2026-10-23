package com.tenglish.progress;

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
import jakarta.servlet.http.Cookie;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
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

@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
class ExerciseAttemptApiIntegrationTests {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired Clock clock;
    @Autowired FindByIndexNameSessionRepository<? extends Session> sessions;

    UUID userA;
    UUID userB;
    UUID lesson;
    UUID choice;
    UUID text;

    @BeforeEach
    void fixtures() {
        userA = insertUser();
        userB = insertUser();
        lesson = UUID.randomUUID();
        jdbc.update("INSERT INTO lessons (id,content_key,version,status,resume_schema,published_at) "
                + "VALUES (?,'attempt.lesson',1,'PUBLISHED','{\"schemaVersion\":1,\"stepKey\":\"start\"}',CURRENT_TIMESTAMP)", lesson);
        choice = insertExercise("attempt.choice", "CHOICE",
                "{\"schemaVersion\":1,\"type\":\"CHOICE\"}",
                "{\"schemaVersion\":1,\"mode\":\"EXACT_CHOICE\",\"acceptedAnswers\":[\"a\"]}");
        text = insertExercise("attempt.text", "SHORT_TEXT",
                "{\"schemaVersion\":1,\"type\":\"SHORT_TEXT\"}",
                "{\"schemaVersion\":1,\"mode\":\"NORMALIZED_TEXT\",\"acceptedAnswers\":[\"Hello world\"]}");
    }

    @AfterEach
    void cleanup() {
        jdbc.update("DELETE FROM exercise_attempts WHERE user_id IN (?,?)", userA, userB);
        jdbc.update("DELETE FROM learning_progress WHERE user_id IN (?,?)", userA, userB);
        jdbc.update("DELETE FROM exercise_translations WHERE exercise_id IN (?,?)", choice, text);
        jdbc.update("DELETE FROM exercises WHERE id IN (?,?)", choice, text);
        jdbc.update("DELETE FROM lessons WHERE id=?", lesson);
        jdbc.update("DELETE FROM users WHERE id IN (?,?)", userA, userB);
    }

    @Test
    void gradesServerSideRetriesSafelyAndUpdatesProgressAtomically() throws Exception {
        String body = body(choice, "{\"schemaVersion\":1,\"type\":\"CHOICE\",\"choiceId\":\"a\",\"text\":null}");
        submit(userA, "one", body).andExpect(status().isOk()).andExpect(jsonPath("$.score").value(100))
                .andExpect(jsonPath("$.userId").doesNotExist()).andExpect(jsonPath("$.owner").doesNotExist());
        submit(userA, "one", body).andExpect(status().isOk()).andExpect(jsonPath("$.score").value(100));
        submit(userA, "one", body(text, "{\"schemaVersion\":1,\"type\":\"SHORT_TEXT\",\"choiceId\":null,\"text\":\"Hello world\"}"))
                .andExpect(status().isConflict());

        org.assertj.core.api.Assertions.assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM exercise_attempts WHERE user_id=?", Integer.class, userA)).isEqualTo(1);
        org.assertj.core.api.Assertions.assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM learning_progress WHERE user_id=? AND lesson_id=?", Integer.class, userA, lesson)).isEqualTo(1);
    }

    @Test
    void normalizedTextHistoryIsPrivateStableAndImmutable() throws Exception {
        String answer = "{\"schemaVersion\":1,\"type\":\"SHORT_TEXT\",\"choiceId\":null,\"text\":\"  HELLO   world \"}";
        String result = submit(userB, "b-one", body(text, answer)).andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(100)).andReturn().getResponse().getContentAsString();
        String id = tools.jackson.databind.json.JsonMapper.builder().build().readTree(result).path("id").asText();

        mvc.perform(get("/api/v1/me/exercise-attempts/" + id).with(asUser(userA)))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/me/exercise-attempts?page=0&size=1&locale=es").with(asUser(userB)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].prompt").value("Write it"));
        mvc.perform(put("/api/v1/me/exercise-attempts/" + id).with(asUser(userB)).with(csrf())
                .contentType("application/json").content("{\"score\":100}"))
                .andExpect(status().isMethodNotAllowed());
        mvc.perform(delete("/api/v1/me/exercise-attempts/" + id).with(asUser(userB)).with(csrf()))
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    void rejectsAuthenticationCsrfInjectionAndInvalidAnswers() throws Exception {
        String valid = body(choice, "{\"schemaVersion\":1,\"type\":\"CHOICE\",\"choiceId\":\"a\",\"text\":null}");
        mvc.perform(post("/api/v1/me/exercise-attempts").header("Idempotency-Key", "x").with(csrf())
                .contentType("application/json").content(valid)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/me/exercise-attempts").header("Idempotency-Key", "x").with(asUser(userA))
                .contentType("application/json").content(valid)).andExpect(status().isForbidden());
        submit(userA, "x", valid.substring(0, valid.length() - 1) + ",\"score\":100}")
                .andExpect(status().isBadRequest());
        submit(userA, "x", body(choice,
                "{\"schemaVersion\":1,\"type\":\"SHORT_TEXT\",\"choiceId\":null,\"text\":\"a\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/me/exercise-attempts?size=101").with(asUser(userA)))
                .andExpect(status().isBadRequest()).andExpect(header().string("Cache-Control", "no-store"));
    }

    private org.springframework.test.web.servlet.ResultActions submit(UUID user, String key, String body) throws Exception {
        return mvc.perform(post("/api/v1/me/exercise-attempts").with(asUser(user)).with(csrf())
                .header("Idempotency-Key", key).contentType("application/json").content(body));
    }

    private static String body(UUID exercise, String answer) {
        return "{\"exerciseId\":\"" + exercise + "\",\"answer\":" + answer + "}";
    }

    private UUID insertExercise(String key, String kind, String answerSchema, String gradingSchema) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO exercises (id,lesson_id,content_key,version,kind,status,answer_schema,grading_schema,published_at) "
                + "VALUES (?,?,?,1,?,'PUBLISHED',?,?,CURRENT_TIMESTAMP)", id, lesson, key, kind, answerSchema, gradingSchema);
        jdbc.update("INSERT INTO exercise_translations (exercise_id,locale,prompt) VALUES (?,'en','Write it')", id);
        return id;
    }

    private UUID insertUser() {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id,preferred_language,status,created_at,updated_at) "
                + "VALUES (?,'en','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)", id);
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
            cookies.add(new Cookie("SESSION", Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(session.getId().getBytes(StandardCharsets.UTF_8))));
            request.setCookies(cookies.toArray(Cookie[]::new));
            return request;
        };
    }

    @SuppressWarnings("unchecked")
    private SessionRepository<Session> sessionRepository() {
        return (SessionRepository<Session>) (SessionRepository<?>) sessions;
    }
}
