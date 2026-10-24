package com.tenglish.pronunciation;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tenglish.account.service.ApplicationRole;
import com.tenglish.account.service.LocalUserPrincipal;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.AfterEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.session.SessionRepository;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@SpringBootTest(classes = { com.tenglish.TEnglishApiApplication.class, PronunciationFeedbackApiIntegrationTests.Config.class })
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
class PronunciationFeedbackApiIntegrationTests {
    @Autowired MockMvc mvc;
    @Autowired Clock clock;
    @Autowired FindByIndexNameSessionRepository<? extends Session> sessions;
    @Autowired FakeProvider provider;
    @Autowired JdbcTemplate jdbc;
    private final Set<UUID> users = java.util.concurrent.ConcurrentHashMap.newKeySet();

    @AfterEach void cleanup() {
        for (UUID user : users) {
            jdbc.update("DELETE FROM user_identities WHERE user_id=?", user);
            jdbc.update("DELETE FROM users WHERE id=?", user);
        }
        users.clear();
    }

    @Test
    void assessesValidAudioWithNoStoreAndNoOwnerLeak() throws Exception {
        provider.failure = null;
        mvc.perform(validRequest(UUID.randomUUID()).with(csrf()).param("userId", UUID.randomUUID().toString()))
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.pronunciationScore").value(82))
                .andExpect(jsonPath("$.accuracyScore").value(78))
                .andExpect(jsonPath("$.confidence").value("high"))
                .andExpect(jsonPath("$.phonemes[0].phoneme").value("iː"))
                .andExpect(jsonPath("$.userId").doesNotExist());
        org.assertj.core.api.Assertions.assertThat(provider.lastReference).isEqualTo("see");
    }

    @Test
    void requiresAuthenticationCsrfConsentAndValidBoundedMedia() throws Exception {
        UUID user = UUID.randomUUID();
        mvc.perform(multipart("/api/v1/me/pronunciation-feedback").file(webm()).param("referenceText", "see")
                .param("symbol", "/iː/").param("durationMs", "1000").param("consent", "true").with(csrf()))
                .andExpect(status().isUnauthorized());
        mvc.perform(validRequest(user)).andExpect(status().isForbidden());
        mvc.perform(multipart("/api/v1/me/pronunciation-feedback").file(webm()).param("referenceText", "see")
                .param("symbol", "/iː/").param("durationMs", "1000").param("consent", "false")
                .with(asUser(user)).with(csrf())).andExpect(status().isBadRequest());
        mvc.perform(multipart("/api/v1/me/pronunciation-feedback").file(new MockMultipartFile("audio", "x.webm", "audio/webm", "fake".getBytes()))
                .param("referenceText", "see").param("symbol", "/iː/").param("durationMs", "1000").param("consent", "true")
                .with(asUser(user)).with(csrf())).andExpect(status().isBadRequest());
        mvc.perform(multipart("/api/v1/me/pronunciation-feedback").file(webm()).param("referenceText", "see")
                .param("symbol", "/iː/").param("durationMs", "10001").param("consent", "true")
                .with(asUser(user)).with(csrf())).andExpect(status().isBadRequest());
        byte[] oversized = new byte[(int) PronunciationFeedbackService.MAX_BYTES + 1];
        oversized[0] = 0x1a; oversized[1] = 0x45; oversized[2] = (byte) 0xdf; oversized[3] = (byte) 0xa3;
        mvc.perform(multipart("/api/v1/me/pronunciation-feedback")
                .file(new MockMultipartFile("audio", "large.webm", "audio/webm", oversized))
                .param("referenceText", "see").param("symbol", "/iː/").param("durationMs", "1000").param("consent", "true")
                .with(asUser(user)).with(csrf())).andExpect(status().isBadRequest());
        mvc.perform(delete("/api/v1/me/pronunciation-feedback").with(asUser(user)).with(csrf()))
                .andExpect(status().isNoContent()).andExpect(header().string("Cache-Control", "no-store"));
    }

    @Test
    void distinguishesProviderFailureAndEnforcesPerUserRateLimit() throws Exception {
        UUID failing = UUID.randomUUID();
        provider.failure = new PronunciationFeedbackException(HttpStatus.GATEWAY_TIMEOUT, "Pronunciation provider timed out");
        mvc.perform(validRequest(failing).with(csrf())).andExpect(status().isGatewayTimeout())
                .andExpect(jsonPath("$.detail").value("Pronunciation provider timed out"));
        provider.failure = null;
        mvc.perform(validRequest(failing).with(csrf())).andExpect(status().isOk());
        UUID limited = UUID.randomUUID();
        for (int index = 0; index < 5; index++) mvc.perform(validRequest(limited).with(csrf())).andExpect(status().isOk());
        mvc.perform(validRequest(limited).with(csrf())).andExpect(status().isTooManyRequests());
        mvc.perform(validRequest(UUID.randomUUID()).with(csrf())).andExpect(status().isOk());
    }

    private org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder validRequest(UUID user) {
        return multipart("/api/v1/me/pronunciation-feedback").file(webm()).param("referenceText", "see")
                .param("symbol", "/iː/").param("durationMs", "1000").param("consent", "true").with(asUser(user));
    }

    private MockMultipartFile webm() {
        byte[] bytes = new byte[] { 0x1a, 0x45, (byte) 0xdf, (byte) 0xa3, 1, 2, 3, 4, 5, 6, 7, 8 };
        return new MockMultipartFile("audio", "recording.webm", "audio/webm", bytes);
    }

    private RequestPostProcessor asUser(UUID id) {
        if (users.add(id)) {
            jdbc.update("INSERT INTO users (id, preferred_language, status, created_at, updated_at) VALUES (?, 'en', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", id);
            jdbc.update("INSERT INTO user_identities (id, user_id, provider, issuer, provider_subject, created_at) VALUES (?, ?, 'test', 'https://issuer.example.test', ?, CURRENT_TIMESTAMP)", UUID.randomUUID(), id, UUID.randomUUID().toString());
        }
        var principal = new LocalUserPrincipal(id, Set.of(ApplicationRole.USER));
        var auth = UsernamePasswordAuthenticationToken.authenticated(principal, null, List.of(new SimpleGrantedAuthority("ROLE_USER")));
        return request -> {
            var context = SecurityContextHolder.createEmptyContext(); context.setAuthentication(auth);
            var repository = sessionRepository(); var session = repository.createSession();
            session.setAttribute("SPRING_SECURITY_CONTEXT", context);
            session.setAttribute("T_ENGLISH_AUTHENTICATED_AT", clock.instant().toEpochMilli()); repository.save(session);
            var cookie = new Cookie("SESSION", Base64.getUrlEncoder().withoutPadding().encodeToString(session.getId().getBytes(StandardCharsets.UTF_8)));
            var cookies = new ArrayList<Cookie>(); if (request.getCookies() != null) cookies.addAll(Arrays.asList(request.getCookies()));
            cookies.add(cookie); request.setCookies(cookies.toArray(Cookie[]::new)); return request;
        };
    }

    @SuppressWarnings("unchecked") private SessionRepository<Session> sessionRepository() { return (SessionRepository<Session>) (SessionRepository<?>) sessions; }

    @TestConfiguration static class Config {
        @Bean @Primary FakeProvider fakeProvider() { return new FakeProvider(); }
    }
    static class FakeProvider implements PronunciationProvider {
        volatile PronunciationFeedbackException failure;
        volatile String lastReference;
        public PronunciationFeedback assess(byte[] audio, String contentType, String referenceText) {
            if (failure != null) throw failure;
            lastReference = referenceText;
            return new PronunciationFeedback(82, 78, "high", List.of(new PronunciationFeedback.PhonemeFeedback("iː", 78)));
        }
    }
}
