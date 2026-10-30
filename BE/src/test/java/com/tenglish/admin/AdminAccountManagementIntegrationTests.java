package com.tenglish.admin;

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
import com.tenglish.admin.service.AdminAccountManagementException;
import com.tenglish.admin.service.AdminAccountManagementService;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.AfterEach;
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
class AdminAccountManagementIntegrationTests {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired Clock clock;
    @Autowired FindByIndexNameSessionRepository<? extends Session> sessions;
    @Autowired AdminAccountManagementService service;
    private final Set<UUID> users = new java.util.HashSet<>();

    @AfterEach void cleanup() {
        for (UUID user : users) {
            sessions.findByPrincipalName(user.toString()).keySet().forEach(sessions::deleteById);
            jdbc.update("DELETE FROM users WHERE id=?", user);
        }
        users.clear();
    }

    @Test
    void onlyAdminsListBoundedSafeSummariesAndProfileRemainsOwnerScoped() throws Exception {
        UUID admin = createUser("admin@example.test", "Admin", "active", true);
        UUID learner = createUser("learner@example.test", "Learner", "active", false);

        mvc.perform(get("/api/v1/admin/accounts")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/admin/accounts").with(asUser(learner, false))).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/admin/accounts").param("query", "learner").param("role", "USER")
                .with(asUser(admin, true))).andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.items[0].id").value(learner.toString()))
                .andExpect(jsonPath("$.items[0].roles[0]").exists())
                .andExpect(jsonPath("$.items[0].providerSubject").doesNotExist());
        mvc.perform(get("/api/v1/me").param("userId", learner.toString()).with(asUser(admin, true)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(admin.toString()))
                .andExpect(jsonPath("$.roles").isArray());
        mvc.perform(get("/api/v1/admin/accounts").param("size", "51").with(asUser(admin, true)))
                .andExpect(status().isBadRequest()).andExpect(header().string("Cache-Control", "no-store"));
    }

    @Test
    void roleMutationRequiresCsrfIsIdempotentAndRevokesEveryTargetSession() throws Exception {
        UUID admin = createUser("admin@example.test", "Admin", "active", true);
        UUID target = createUser("target@example.test", "Target", "active", false);
        asUser(target, false).postProcessRequest(new org.springframework.mock.web.MockHttpServletRequest());
        assertThat(sessions.findByPrincipalName(target.toString())).isNotEmpty();

        mvc.perform(put("/api/v1/admin/accounts/{id}/roles/ADMIN", target).with(asUser(admin, true)))
                .andExpect(status().isForbidden());
        mvc.perform(put("/api/v1/admin/accounts/{id}/roles/ADMIN", target).with(asUser(admin, true)).with(csrf()))
                .andExpect(status().isNoContent()).andExpect(header().string("Cache-Control", "no-store"));
        assertThat(roleCount(target, "ADMIN")).isOne();
        assertThat(sessions.findByPrincipalName(target.toString())).isEmpty();
        mvc.perform(put("/api/v1/admin/accounts/{id}/roles/ADMIN", target).with(asUser(admin, true)).with(csrf()))
                .andExpect(status().isNoContent());
        assertThat(roleCount(target, "ADMIN")).isOne();

        mvc.perform(delete("/api/v1/admin/accounts/{id}/roles/ADMIN", admin).with(asUser(admin, true)).with(csrf()))
                .andExpect(status().isNoContent());
        assertThat(roleCount(admin, "USER")).isOne();
        mvc.perform(delete("/api/v1/admin/accounts/{id}/roles/ADMIN", target).with(asUser(target, true)).with(csrf()))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.detail").value(org.hamcrest.Matchers.containsString("one active administrator")));
    }

    @Test
    void rejectsInactiveAndUnknownTargetsAndNeverAcceptsForgedRoleHeaders() throws Exception {
        UUID admin = createUser("admin@example.test", "Admin", "active", true);
        UUID disabled = createUser("disabled@example.test", "Disabled", "disabled", false);
        UUID learner = createUser("learner@example.test", "Learner", "active", false);
        mvc.perform(put("/api/v1/admin/accounts/{id}/roles/ADMIN", disabled).with(asUser(admin, true)).with(csrf()))
                .andExpect(status().isConflict());
        mvc.perform(put("/api/v1/admin/accounts/{id}/roles/ADMIN", UUID.randomUUID()).with(asUser(admin, true)).with(csrf()))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/admin/accounts").header("X-User-Role", "ADMIN").with(asUser(learner, false)))
                .andExpect(status().isForbidden());
    }

    @Test
    void concurrentRevocationsPreserveOneActiveAdministrator() throws Exception {
        UUID first = createUser("first@example.test", "First", "active", true);
        UUID second = createUser("second@example.test", "Second", "active", true);
        var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
        var start = new java.util.concurrent.CountDownLatch(1);
        try {
            var outcomes = List.of(first, second).stream().map(id -> pool.submit(() -> {
                start.await();
                try { service.revokeAdmin(id); return "revoked"; }
                catch (AdminAccountManagementException conflict) { return "conflict"; }
            })).toList();
            start.countDown();
            assertThat(outcomes).extracting(future -> future.get(10, java.util.concurrent.TimeUnit.SECONDS))
                    .containsExactlyInAnyOrder("revoked", "conflict");
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users u JOIN user_roles r ON r.user_id=u.id "
                    + "WHERE u.status='active' AND r.role='ADMIN'", Integer.class)).isOne();
        } finally { pool.shutdownNow(); }
    }

    private UUID createUser(String email, String name, String status, boolean admin) {
        UUID id = UUID.randomUUID(); users.add(id);
        jdbc.update("INSERT INTO users (id,contact_email,display_name,preferred_language,status,created_at,updated_at) "
                + "VALUES (?,?,?,'en',?,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)", id, email, name, status);
        jdbc.update("INSERT INTO user_roles (user_id,role,granted_at) VALUES (?,'USER',CURRENT_TIMESTAMP)", id);
        if (admin) jdbc.update("INSERT INTO user_roles (user_id,role,granted_at) VALUES (?,'ADMIN',CURRENT_TIMESTAMP)", id);
        return id;
    }

    private int roleCount(UUID id, String role) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM user_roles WHERE user_id=? AND role=?", Integer.class, id, role);
    }

    private RequestPostProcessor asUser(UUID id, boolean admin) {
        var assigned = admin ? Set.of(ApplicationRole.USER, ApplicationRole.ADMIN) : Set.of(ApplicationRole.USER);
        var principal = new LocalUserPrincipal(id, assigned);
        var authorities = assigned.stream().map(role -> new SimpleGrantedAuthority("ROLE_" + role.name())).toList();
        var auth = UsernamePasswordAuthenticationToken.authenticated(principal, null, authorities);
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
}
