package com.tenglish.progress;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tenglish.account.service.ApplicationRole;
import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.account.service.UserIdentityResolver;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.Base64;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.ArrayList;
import java.util.Arrays;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.session.SessionRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
class LearningProgressApiIntegrationTests {
    private static final String RESUME = "{\"schemaVersion\":1,\"stepKey\":\"practice.sound-1\",\"itemIndex\":1}";

    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private ObjectMapper mapper;
    @Autowired private UserIdentityResolver identities;
    @Autowired private Clock clock;
    @Autowired private FindByIndexNameSessionRepository<? extends Session> sessions;

    private UUID userA;
    private UUID userB;
    private UUID lessonA;
    private UUID lessonB;

    @BeforeEach
    void fixtures() {
        userA = insertUser();
        userB = insertUser();
        lessonA = insertLesson("progress.test.a");
        lessonB = insertLesson("progress.test.b");
    }

    @AfterEach
    void cleanup() {
        if (userA != null) jdbc.update("DELETE FROM learning_progress WHERE user_id IN (?, ?)", userA, userB);
        if (lessonA != null) {
            jdbc.update("DELETE FROM lesson_translations WHERE lesson_id IN (?, ?)", lessonA, lessonB);
            jdbc.update("DELETE FROM lessons WHERE id IN (?, ?)", lessonA, lessonB);
        }
        if (userA != null) jdbc.update("DELETE FROM users WHERE id IN (?, ?)", userA, userB);
    }

    @Test
    void progressIsPrivateAndOwnerFieldsAreRejected() throws Exception {
        identities.requireActive(new LocalUserPrincipal(userA, Set.of(ApplicationRole.USER)));
        mvc.perform(get("/api/v1/me/progress"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Cache-Control", "no-store"));

        mvc.perform(get("/api/v1/me/progress").with(asUser(userA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty())
                .andExpect(header().string("Cache-Control", "no-store"));

        save(userB, lessonB, 0, 20, RESUME).andExpect(status().isOk());
        mvc.perform(get("/api/v1/me/progress/" + lessonB).with(asUser(userA)))
                .andExpect(status().isNotFound()).andExpect(header().string("Cache-Control", "no-store"));

        mvc.perform(put("/api/v1/me/progress/" + lessonB).with(asUser(userA)).with(csrf())
                        .contentType("application/json")
                        .content("{\"expectedVersion\":0,\"percentage\":25,\"resumePosition\":" + RESUME
                                + ",\"userId\":\"" + userB + "\"}"))
                .andExpect(status().isBadRequest()).andExpect(header().string("Cache-Control", "no-store"));

        mvc.perform(delete("/api/v1/me/progress/" + lessonB).with(asUser(userA)).with(csrf()))
                .andExpect(status().isMethodNotAllowed());
        mvc.perform(get("/api/v1/me/progress/" + lessonB).with(asUser(userB)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.percentage").value(20));
        mvc.perform(get("/api/v1/me/progress").with(asUser(userA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());
    }

    @Test
    void duplicateUpdatesAreIdempotentAndStaleWritesRequireRefetch() throws Exception {
        String body = updateBody(0, 40, RESUME);
        saveRaw(userA, lessonA, body).andExpect(status().isOk())
                .andExpect(jsonPath("$.version").value(1)).andExpect(jsonPath("$.status").value("in_progress"));
        saveRaw(userA, lessonA, body).andExpect(status().isOk())
                .andExpect(jsonPath("$.version").value(1)).andExpect(jsonPath("$.percentage").value(40));

        mvc.perform(put("/api/v1/me/progress/" + lessonA).with(asUser(userA)).with(csrf())
                        .contentType("application/json").content(updateBody(0, 60, RESUME)))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.currentVersion").value(1))
                .andExpect(header().string("Cache-Control", "no-store"));

        saveRaw(userA, lessonA, updateBody(1, 70, "{\"schemaVersion\":1,\"stepKey\":\"practice.sound-1\",\"itemIndex\":2}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.version").value(2));
        saveRaw(userA, lessonA, updateBody(2, 100, "null"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.version").value(3))
                .andExpect(jsonPath("$.status").value("completed")).andExpect(jsonPath("$.percentage").value(100))
                .andExpect(jsonPath("$.completedAt").isNotEmpty()).andExpect(jsonPath("$.resumePosition").doesNotExist());

        mvc.perform(put("/api/v1/me/progress/" + lessonA).with(asUser(userA)).with(csrf())
                        .contentType("application/json").content(updateBody(2, 80, RESUME)))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.currentVersion").value(3));
        mvc.perform(get("/api/v1/me/progress/" + lessonA + "?locale=vi").with(asUser(userA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Âm i ngắn"))
                .andExpect(jsonPath("$.status").value("completed"));
    }

    @Test
    void invalidLessonResumeLocaleAndCsrfAreRejected() throws Exception {
        mvc.perform(put("/api/v1/me/progress/" + UUID.randomUUID()).with(asUser(userA)).with(csrf())
                        .contentType("application/json").content(updateBody(0, 30, RESUME)))
                .andExpect(status().isNotFound());

        String invalidStep = "{\"schemaVersion\":1,\"stepKey\":\"not-in-this-lesson\",\"itemIndex\":0}";
        saveRaw(userA, lessonA, updateBody(0, 20, invalidStep)).andExpect(status().isBadRequest());
        saveRaw(userA, lessonA, updateBody(0, 110, RESUME)).andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/me/progress?locale=fr").with(asUser(userA)))
                .andExpect(status().isBadRequest());
        mvc.perform(put("/api/v1/me/progress/" + lessonA).with(asUser(userA))
                        .contentType("application/json").content(updateBody(0, 20, RESUME)))
                .andExpect(status().isForbidden()).andExpect(header().string("Cache-Control", "no-store"));
        mvc.perform(get("/api/v1/me/progress?page=0&size=101").with(asUser(userA)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void responseSupportsBoundedPaginationAndDoesNotExposeOwner() throws Exception {
        save(userA, lessonA, 0, 20, RESUME).andExpect(status().isOk());
        save(userA, lessonB, 0, 30, RESUME).andExpect(status().isOk());
        mvc.perform(get("/api/v1/me/progress?page=0&size=1").with(asUser(userA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.hasMore").value(true)).andExpect(jsonPath("$.items[0].userId").doesNotExist())
                .andExpect(content().contentTypeCompatibleWith("application/json"));
    }

    private org.springframework.test.web.servlet.ResultActions save(UUID user, UUID lesson, long version,
            int percentage, String resume) throws Exception {
        return saveRaw(user, lesson, updateBody(version, percentage, resume));
    }

    private org.springframework.test.web.servlet.ResultActions saveRaw(UUID user, UUID lesson, String body)
            throws Exception {
        return mvc.perform(put("/api/v1/me/progress/" + lesson).with(asUser(user)).with(csrf())
                .contentType("application/json").content(body));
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
            var cookie = new Cookie("SESSION", Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(session.getId().getBytes(StandardCharsets.UTF_8)));
            var cookies = new ArrayList<Cookie>();
            if (request.getCookies() != null) cookies.addAll(Arrays.asList(request.getCookies()));
            cookies.add(cookie);
            request.setCookies(cookies.toArray(Cookie[]::new));
            return request;
        };
    }

    @SuppressWarnings("unchecked")
    private SessionRepository<Session> sessionRepository() {
        return (SessionRepository<Session>) (SessionRepository<?>) sessions;
    }

    private UUID insertUser() {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id, preferred_language, status, created_at, updated_at) "
                + "VALUES (?, 'en', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", id);
        jdbc.update("INSERT INTO user_identities (id, user_id, provider, issuer, provider_subject, created_at) "
                        + "VALUES (?, ?, 'test', 'https://issuer.example.test', ?, CURRENT_TIMESTAMP)",
                UUID.randomUUID(), id, UUID.randomUUID().toString());
        return id;
    }

    private UUID insertLesson(String key) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at) "
                        + "VALUES (?, ?, 1, 'PUBLISHED', '{\"schemaVersion\":1,\"stepKey\":\"practice.sound-1\",\"itemCount\":5}', CURRENT_TIMESTAMP)",
                id, key);
        jdbc.update("INSERT INTO lesson_translations (lesson_id, locale, title, content) VALUES (?, 'en', ?, 'Practice text')",
                id, key);
        jdbc.update("INSERT INTO lesson_translations (lesson_id, locale, title, content) VALUES (?, 'vi', 'Âm i ngắn', 'Luyện tập')",
                id);
        return id;
    }

    private String updateBody(long version, int percentage, String resume) {
        return "{\"expectedVersion\":" + version + ",\"percentage\":" + percentage
                + ",\"resumePosition\":" + resume + "}";
    }
}
