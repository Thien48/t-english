package com.tenglish.vocabulary;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tenglish.account.service.ApplicationRole;
import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.vocabulary.service.SavedVocabularyService;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Executors;
import jakarta.servlet.http.Cookie;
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
class SavedVocabularyApiIntegrationTests {
    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private Clock clock;
    @Autowired private FindByIndexNameSessionRepository<? extends Session> sessions;
    @Autowired private SavedVocabularyService service;

    private UUID userA;
    private UUID userB;
    private UUID vocabularyA;
    private UUID vocabularyB;

    @BeforeEach
    void fixtures() {
        userA = insertUser();
        userB = insertUser();
        vocabularyA = insertVocabulary("saved.alpha", "alpha", "Alpha definition", "Definición alfa");
        vocabularyB = insertVocabulary("saved.beta", "beta", "Beta definition", "Definición beta");
    }

    @AfterEach
    void cleanup() {
        jdbc.update("DELETE FROM saved_vocabulary WHERE user_id IN (?, ?)", userA, userB);
        jdbc.update("DELETE FROM vocabulary_translations WHERE vocabulary_id IN (?, ?)", vocabularyA, vocabularyB);
        jdbc.update("DELETE FROM vocabulary WHERE id IN (?, ?)", vocabularyA, vocabularyB);
        jdbc.update("DELETE FROM users WHERE id IN (?, ?)", userA, userB);
    }

    @Test
    void savesListsAndRemovesIdempotentlyWithTranslationsAndPagination() throws Exception {
        save(userA, vocabularyA).andExpect(status().isCreated());
        save(userA, vocabularyA).andExpect(status().isNoContent());
        save(userA, vocabularyB).andExpect(status().isCreated());

        mvc.perform(get("/api/v1/me/saved-vocabulary?locale=es&page=0&size=1").with(asUser(userA)))
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.items.length()").value(1)).andExpect(jsonPath("$.hasMore").value(true))
                .andExpect(jsonPath("$.items[0].definition").value("Definición beta"))
                .andExpect(jsonPath("$.items[0].userId").doesNotExist());

        remove(userA, vocabularyA).andExpect(status().isNoContent());
        remove(userA, vocabularyA).andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/me/saved-vocabulary").with(asUser(userA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1));
    }

    @Test
    void enforcesAuthenticationOwnershipCsrfAndInputBounds() throws Exception {
        save(userB, vocabularyA).andExpect(status().isCreated());
        mvc.perform(get("/api/v1/me/saved-vocabulary"))
                .andExpect(status().isUnauthorized()).andExpect(header().string("Cache-Control", "no-store"));
        mvc.perform(get("/api/v1/me/saved-vocabulary?userId=" + userB).with(asUser(userA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());
        mvc.perform(put("/api/v1/me/saved-vocabulary/" + vocabularyB + "?userId=" + userB)
                        .with(asUser(userA)).with(csrf()))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/v1/me/saved-vocabulary").with(asUser(userB)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1));
        mvc.perform(delete("/api/v1/me/saved-vocabulary/" + vocabularyA).with(asUser(userA)).with(csrf()))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/me/saved-vocabulary").with(asUser(userB)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1));

        mvc.perform(put("/api/v1/me/saved-vocabulary/" + vocabularyB).with(asUser(userA)))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/me/saved-vocabulary/" + vocabularyB).with(asUser(userA)))
                .andExpect(status().isForbidden());
        mvc.perform(put("/api/v1/me/saved-vocabulary/" + UUID.randomUUID()).with(asUser(userA)).with(csrf()))
                .andExpect(status().isNotFound());
        mvc.perform(put("/api/v1/me/saved-vocabulary/not-a-uuid").with(asUser(userA)).with(csrf()))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/me/saved-vocabulary?locale=fr").with(asUser(userA)))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/me/saved-vocabulary?size=101").with(asUser(userA)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void concurrentSavesCreateOneOwnerVocabularyPair() throws Exception {
        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> service.save(userA, vocabularyA.toString()));
            var second = executor.submit(() -> service.save(userA, vocabularyA.toString()));
            assertThat(first.get() || second.get()).isTrue();
        }
        org.assertj.core.api.Assertions.assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM saved_vocabulary WHERE user_id=? AND vocabulary_id=?",
                Integer.class, userA, vocabularyA)).isEqualTo(1);
    }

    private org.springframework.test.web.servlet.ResultActions save(UUID user, UUID vocabulary) throws Exception {
        return mvc.perform(put("/api/v1/me/saved-vocabulary/" + vocabulary).with(asUser(user)).with(csrf()));
    }

    private org.springframework.test.web.servlet.ResultActions remove(UUID user, UUID vocabulary) throws Exception {
        return mvc.perform(delete("/api/v1/me/saved-vocabulary/" + vocabulary).with(asUser(user)).with(csrf()));
    }

    private UUID insertUser() {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id, preferred_language, status, created_at, updated_at) VALUES (?, 'en', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", id);
        jdbc.update("INSERT INTO user_identities (id, user_id, provider, issuer, provider_subject, created_at) VALUES (?, ?, 'test', 'https://issuer.example.test', ?, CURRENT_TIMESTAMP)",
                UUID.randomUUID(), id, UUID.randomUUID().toString());
        return id;
    }

    private UUID insertVocabulary(String key, String headword, String english, String spanish) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO vocabulary (id, content_key, sense_key, version, headword, status, published_at) VALUES (?, ?, 'primary', 1, ?, 'PUBLISHED', CURRENT_TIMESTAMP)", id, key, headword);
        jdbc.update("INSERT INTO vocabulary_translations (vocabulary_id, locale, definition, examples) VALUES (?, 'en', ?, 'Example')", id, english);
        jdbc.update("INSERT INTO vocabulary_translations (vocabulary_id, locale, definition, examples) VALUES (?, 'es', ?, 'Ejemplo')", id, spanish);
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
}
