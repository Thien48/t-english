package com.tenglish.ipa;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import com.tenglish.account.service.*;
import com.tenglish.ipa.service.IpaCompletionService;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.*;
import java.util.concurrent.*;
import jakarta.servlet.http.Cookie;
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

@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
class IpaCompletionIntegrationTests {
    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private Clock clock;
    @Autowired private FindByIndexNameSessionRepository<? extends Session> sessions;
    @Autowired private IpaCompletionService service;
    @Autowired private AccountDeletionService deletion;
    private UUID userA, userB;
    @BeforeEach void fixtures() { userA = user(); userB = user(); }
    @AfterEach void cleanup() { jdbc.update("DELETE FROM users WHERE id IN (?, ?)", userA, userB); }
    private UUID user() {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id,preferred_language,status,created_at,updated_at) VALUES (?, 'vi','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)", id);
        return id;
    }
    @Test void explicitMarksPersistAcrossIndependentSessionsWithoutQuizOrRecording() throws Exception {
        mvc.perform(get("/api/v1/me/ipa-completions").with(asUser(userA))).andExpect(status().isOk()).andExpect(jsonPath("$.completedSoundKeys").isEmpty());
        for (int i=0;i<2;i++) mvc.perform(put("/api/v1/me/ipa-completions/i-long").with(asUser(userA)).with(csrf()).contentType("application/json").content("{\"completed\":true}"))
            .andExpect(status().isNoContent()).andExpect(header().string("Cache-Control", "no-store"));
        mvc.perform(get("/api/v1/me/ipa-completions").with(asUser(userA))).andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store")).andExpect(jsonPath("$.completedSoundKeys[0]").value("i-long"));
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM ipa_completions WHERE user_id=?",Integer.class,userA)).isEqualTo(1);
        for (int i=0;i<2;i++) mvc.perform(put("/api/v1/me/ipa-completions/i-long").with(asUser(userA)).with(csrf()).contentType("application/json").content("{\"completed\":false}")).andExpect(status().isNoContent());
        assertThat(service.list(userA)).isEmpty();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=?",Integer.class,userA)).isZero();
    }
    @Test void usersCannotReadOrRemoveEachOthersCompletionAndForgedOwnerIsRejected() throws Exception {
        service.setCompleted(userA,"ng",true);
        mvc.perform(get("/api/v1/me/ipa-completions").with(asUser(userB))).andExpect(jsonPath("$.completedSoundKeys").isEmpty());
        mvc.perform(put("/api/v1/me/ipa-completions/ng").with(asUser(userB)).with(csrf()).contentType("application/json").content("{\"completed\":false}")).andExpect(status().isNoContent());
        mvc.perform(put("/api/v1/me/ipa-completions/ng").with(asUser(userB)).with(csrf()).contentType("application/json").content("{\"completed\":false,\"userId\":\""+userA+"\"}")).andExpect(status().isBadRequest());
        assertThat(service.list(userA)).containsExactly("ng");
    }
    @Test void requiresAuthenticationCsrfAndExactInput() throws Exception {
        mvc.perform(get("/api/v1/me/ipa-completions")).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/v1/me/ipa-completions/e").with(asUser(userA)).contentType("application/json").content("{\"completed\":true}")).andExpect(status().isForbidden());
        mvc.perform(put("/api/v1/me/ipa-completions/e").with(asUser(userA)).with(csrf().useInvalidToken()).contentType("application/json").content("{\"completed\":true}")).andExpect(status().isForbidden());
        for (String body : List.of("{}","null","[]","{\"completed\":null}","{\"completed\":1}","{\"completed\":\"true\"}","{\"completed\":true,\"score\":100}"))
            mvc.perform(put("/api/v1/me/ipa-completions/e").with(asUser(userA)).with(csrf()).contentType("application/json").content(body)).andExpect(status().isBadRequest()).andExpect(content().contentTypeCompatibleWith("application/problem+json"));
        mvc.perform(put("/api/v1/me/ipa-completions/not-a-sound").with(asUser(userA)).with(csrf()).contentType("application/json").content("{\"completed\":true}")).andExpect(status().isBadRequest());
        assertThat(service.list(userA)).isEmpty();
    }
    @Test void unavailableAccountsCannotReadOrWriteEvenWithAnOldSession() throws Exception {
        var old = mvc.perform(get("/api/v1/me/ipa-completions").with(asUser(userA))).andReturn().getRequest().getCookies();
        jdbc.update("UPDATE users SET status='deleting' WHERE id=?",userA);
        mvc.perform(get("/api/v1/me/ipa-completions").cookie(old)).andExpect(status().isUnauthorized());
        assertThatThrownBy(() -> service.setCompleted(userA,"e",true)).isInstanceOf(LocalAccountUnavailableException.class);
        assertThatThrownBy(() -> service.list(userA)).isInstanceOf(LocalAccountUnavailableException.class);
    }
    @Test void constraintsAndOwnerCascadePreserveAnotherUsersRows() {
        service.setCompleted(userA,"ng",true); service.setCompleted(userB,"ng",true);
        assertThatThrownBy(() -> jdbc.update("INSERT INTO ipa_completions (user_id,sound_key) VALUES (?, 'ng')",userA)).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        assertThatThrownBy(() -> jdbc.update("INSERT INTO ipa_completions (user_id,sound_key) VALUES (?, 'unknown')",userA)).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        assertThatThrownBy(() -> jdbc.update("INSERT INTO ipa_completions (user_id,sound_key) VALUES (?, 'e')",UUID.randomUUID())).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        jdbc.update("DELETE FROM users WHERE id=?",userA);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM ipa_completions WHERE user_id=?",Integer.class,userA)).isZero();
        assertThat(service.list(userB)).containsExactly("ng");
    }
    @Test void concurrentRepeatedWritesRemainIdempotent() throws Exception {
        try (var executor = Executors.newFixedThreadPool(4)) {
            var futures = new ArrayList<Future<?>>();
            for (int i=0;i<16;i++) futures.add(executor.submit(() -> service.setCompleted(userA,"i-long",true)));
            for (var future:futures) future.get(10,TimeUnit.SECONDS);
            assertThat(service.list(userA)).containsExactly("i-long");
            futures.clear();
            for (int i=0;i<16;i++) futures.add(executor.submit(() -> service.setCompleted(userA,"i-long",false)));
            for (var future:futures) future.get(10,TimeUnit.SECONDS);
            assertThat(service.list(userA)).isEmpty();
        }
    }
    @Test void completionWriteRacingDeletionCannotRestoreAccess() throws Exception {
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var write = executor.submit(() -> { start.await(); try { service.setCompleted(userA,"ng",true); } catch (LocalAccountUnavailableException expected) {} return null; });
            var remove = executor.submit(() -> { start.await(); deletion.requestDeletion(userA); return null; });
            start.countDown(); write.get(10,TimeUnit.SECONDS); remove.get(10,TimeUnit.SECONDS);
        }
        assertThat(jdbc.queryForObject("SELECT status FROM users WHERE id=?",String.class,userA)).isEqualTo("deleting");
        assertThatThrownBy(() -> service.setCompleted(userA,"ng",true)).isInstanceOf(LocalAccountUnavailableException.class);
        assertThatThrownBy(() -> service.list(userA)).isInstanceOf(LocalAccountUnavailableException.class);
    }
    @Test void allFortyFourFrontendKeysMatchServerAndMigrationConstraint() throws Exception {
        String frontend = java.nio.file.Files.readString(java.nio.file.Path.of("../FE/src/features/ipa/lab-catalog.ts"));
        var matcher = java.util.regex.Pattern.compile("lesson\\(\"([a-z-]+)\"").matcher(frontend);
        var keys = new HashSet<String>();
        while (matcher.find()) keys.add(matcher.group(1));
        assertThat(keys).hasSize(44).containsExactlyInAnyOrderElementsOf(IpaCompletionService.SOUND_KEYS);
        String migration = new String(getClass().getResourceAsStream("/db/migration/V12__create_ipa_completions.sql").readAllBytes(),StandardCharsets.UTF_8);
        var sqlKeys = new HashSet<String>();
        var sql = java.util.regex.Pattern.compile("'([a-z-]+)'").matcher(migration);
        while (sql.find()) sqlKeys.add(sql.group(1));
        assertThat(sqlKeys).containsExactlyInAnyOrderElementsOf(keys);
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
