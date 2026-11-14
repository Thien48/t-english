package com.tenglish.common;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.tenglish.config.SecurityConfig;
import com.tenglish.admin.service.*;
import com.tenglish.account.service.UserIdentityResolver;
import com.tenglish.ipa.service.SoundNotFoundException;
import jakarta.servlet.http.Cookie;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.*;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.boot.logging.logback.StructuredLogEncoder;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(RequestLoggingTests.Probe.class)
@Import({SecurityConfig.class, RequestErrorConfiguration.class, RequestCorrelationFilter.class,
        ApiExceptionHandler.class, RequestLoggingTests.Probe.class, RequestLoggingTests.SecuritySetup.class})
@TestPropertySource(properties="app.public-origin=http://localhost:3000")
class RequestLoggingTests {
    @org.springframework.boot.test.context.TestConfiguration
    @org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
    static class SecuritySetup {}
    @RestController
    static class Probe {
        @GetMapping("/api/v1/ipa/ops/ok") String ok() { return "ok"; }
        @GetMapping("/api/v1/ipa/ops/fail/{value}") String fail(@PathVariable String value) {
            throw new IllegalStateException("private@example.test csrf-secret oauth-secret session-secret " + value);
        }
        @GetMapping("/api/v1/ipa/ops/missing") String missing() { throw new SoundNotFoundException(999L); }
        @GetMapping("/api/v1/ipa/ops/number") String number(@RequestParam int value) { return "" + value; }
    }
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockitoBean ClientRegistrationRepository clients;
    @MockitoBean OAuth2AuthorizedClientService authorizedClients;
    @MockitoBean AdminEnrollmentService enrollment;
    @MockitoBean UserIdentityResolver identities;
    @MockitoBean AdminAccountManagementService accounts;
    @MockitoBean Clock clock;
    private Logger logger;
    private ListAppender<ILoggingEvent> captured;

    @BeforeEach void capture() {
        MDC.clear();
        logger = (Logger) LoggerFactory.getLogger(RequestLog.class);
        captured = new ListAppender<>() {
            @Override protected void append(ILoggingEvent event) {
                event.prepareForDeferredProcessing();
                super.append(event);
            }
        };
        captured.start();
        logger.addAppender(captured);
    }
    @AfterEach void cleanup() { logger.detachAppender(captured); captured.stop(); MDC.clear(); }

    @Test void acceptsSafeUuidAndReturnsItOnSuccessAndSecurityFailures() throws Exception {
        String id = UUID.randomUUID().toString();
        mvc.perform(get("/api/v1/ipa/ops/ok").header("X-Request-ID", id.toUpperCase()))
            .andExpect(status().isOk()).andExpect(header().string("X-Request-ID", id));
        mvc.perform(get("/api/v1/me").header("X-Request-ID", id))
            .andExpect(status().isUnauthorized()).andExpect(header().string("X-Request-ID", id));
        mvc.perform(post("/api/v1/me").with(user("learner")).header("X-Request-ID", id))
            .andExpect(status().isForbidden()).andExpect(header().string("X-Request-ID", id));
        assertThat(captured.list).hasSize(3).allSatisfy(event -> {
            assertThat(event.getMDCPropertyMap()).containsEntry("request_id", id);
            assertThat(event.getThrowableProxy()).isNull();
        });
        assertThat(MDC.get("request_id")).isNull();
    }

    @Test void rejectsUnsafeOversizedAndRepeatedIdsAndDoesNotLeakAcrossRequests() throws Exception {
        var generated = new java.util.HashSet<String>();
        for (String value : List.of("private@example.test", "token\r\nforged", "a".repeat(1000), "")) {
            var response = mvc.perform(get("/api/v1/ipa/ops/ok").header("X-Request-ID", value))
                .andExpect(status().isOk()).andReturn().getResponse();
            String id = response.getHeader("X-Request-ID");
            assertThat(UUID.fromString(id).toString()).isEqualTo(id);
            assertThat(generated.add(id)).isTrue();
        }
        String supplied = UUID.randomUUID().toString();
        var response = mvc.perform(get("/api/v1/ipa/ops/ok").header("X-Request-ID", supplied, supplied))
            .andReturn().getResponse();
        assertThat(response.getHeader("X-Request-ID")).isNotEqualTo(supplied);
        assertThat(MDC.get("request_id")).isNull();
    }

    @Test void unhandledMvcFailureIsLoggedOnceWithoutSensitiveValuesOrStackTrace() throws Exception {
        String id = UUID.randomUUID().toString();
        var response = mvc.perform(get("/api/v1/ipa/ops/fail/private-path").queryParam("email", "private@example.test")
                .header("X-Request-ID", id).header("Authorization", "Bearer oauth-secret")
                .header("X-XSRF-TOKEN", "csrf-secret").cookie(new Cookie("tenglish-session", "session-secret"))
                .content("private-body"))
            .andExpect(status().isInternalServerError()).andExpect(header().string("X-Request-ID", id))
            .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
            .andExpect(header().string("Cache-Control", "no-store"))
            .andExpect(jsonPath("$.status").value(500)).andReturn().getResponse();
        assertThat(captured.list.stream().filter(e -> e.getLevel() == ch.qos.logback.classic.Level.ERROR)).hasSize(1);
        assertThat(captured.list).allSatisfy(event -> assertThat(event.getThrowableProxy()).isNull());
        String json = encodeCaptured();
        assertThat(json).contains(id, "java.lang.IllegalStateException", "/api/v1/ipa/ops/fail/{value}");
        assertThat(json + response.getContentAsString()).doesNotContain("private-path", "private@example.test",
                "csrf-secret", "oauth-secret", "session-secret", "private-body", "stack_trace");
        assertThat(MDC.get("request_id")).isNull();
    }

    @Test void existingDomainAndFrameworkErrorsKeepTheirStatus() throws Exception {
        mvc.perform(get("/api/v1/ipa/ops/missing")).andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/ipa/ops/number").param("value", "bad")).andExpect(status().isBadRequest());
        mvc.perform(put("/api/v1/ipa/ops/ok").with(csrf())).andExpect(status().isMethodNotAllowed());
        assertThat(captured.list).noneSatisfy(event -> assertThat(event.getLevel()).isEqualTo(ch.qos.logback.classic.Level.ERROR));
    }

    @Test void failuresOutsideMvcAreSafeAndRestoreMdc() throws Exception {
        var request = new MockHttpServletRequest("GET", "/unknown/private@example.test");
        var response = new MockHttpServletResponse();
        MDC.put("request_id", "parent-context");
        new RequestCorrelationFilter().doFilter(request, response, (req, res) -> {
            throw new jakarta.servlet.ServletException("oauth-secret");
        });
        assertThat(response.getStatus()).isEqualTo(500);
        assertThat(MDC.get("request_id")).isEqualTo("parent-context");
        assertThat(encodeCaptured()).contains("[unmapped]", "jakarta.servlet.ServletException")
            .doesNotContain("private@example.test", "oauth-secret", "parent-context");
    }

    @Test void separateUsersNeverAppearInLogs() throws Exception {
        for (String user : List.of("user-a@example.test", "user-b@example.test"))
            mvc.perform(get("/api/v1/ipa/ops/ok").with(user(user))).andExpect(status().isOk());
        assertThat(encodeCaptured()).doesNotContain("user-a@example.test", "user-b@example.test");
        assertThat(captured.list.get(0).getMDCPropertyMap().get("request_id"))
            .isNotEqualTo(captured.list.get(1).getMDCPropertyMap().get("request_id"));
    }

    @Test void productionJsonAllowlistAlsoRemovesForeignMessagesStackTracesAndExtraFields() throws Exception {
        MDC.put("request_id", UUID.randomUUID().toString());
        MDC.put("cookie", "session-secret");
        logger.atError().addKeyValue("event", "request_fixture").addKeyValue("email", "private@example.test")
            .setCause(new IllegalStateException("csrf-secret")).log("oauth-secret");
        String json = encodeCaptured();
        assertThat(json).contains("request_fixture").doesNotContain("session-secret", "private@example.test",
                "csrf-secret", "oauth-secret", "stack_trace", "message", "cookie", "email");
    }

    @Test void developmentConsoleRendersCorrelationAndSafeErrorFields() throws Exception {
        mvc.perform(get("/api/v1/ipa/ops/fail/private-path")).andExpect(status().isInternalServerError());
        var environment = new org.springframework.mock.env.MockEnvironment();
        for (var source : new org.springframework.boot.env.YamlPropertySourceLoader().load("base",
                new org.springframework.core.io.ClassPathResource("application.yml")))
            environment.getPropertySources().addLast(source);
        var layout = new ch.qos.logback.classic.PatternLayout();
        layout.setContext(logger.getLoggerContext());
        layout.setPattern(environment.getRequiredProperty("logging.pattern.level") + " %m%n");
        layout.start();
        try {
            var error = captured.list.stream().filter(e -> e.getLevel() == ch.qos.logback.classic.Level.ERROR).findFirst().orElseThrow();
            assertThat(layout.doLayout(error)).contains(error.getMDCPropertyMap().get("request_id"),
                    "/api/v1/ipa/ops/fail/{value}", "java.lang.IllegalStateException")
                .doesNotContain("private-path", "private@example.test", "csrf-secret", "oauth-secret", "session-secret");
        } finally { layout.stop(); }
    }

    private String encodeCaptured() throws Exception {
        var encoder = new StructuredLogEncoder();
        var environment = new org.springframework.mock.env.MockEnvironment();
        var properties = new org.springframework.boot.env.YamlPropertySourceLoader().load("production-logging",
                new org.springframework.core.io.ClassPathResource("application-prod.yml"));
        for (var source : properties) environment.getPropertySources().addLast(source);
        var context = new ch.qos.logback.classic.LoggerContext();
        context.putObject(org.springframework.core.env.Environment.class.getName(), environment);
        encoder.setContext(context);
        encoder.setFormat("ecs");
        encoder.start();
        try {
            var out = new StringBuilder();
            for (var event : captured.list) {
                String json = new String(encoder.encode(event), StandardCharsets.UTF_8);
                var parsed = mapper.readTree(json);
                assertThat(parsed.path("request_id").asString()).isNotBlank();
                assertThat(parsed.path("event").asString()).startsWith("request_");
                out.append(json);
            }
            return out.toString();
        } finally { encoder.stop(); context.stop(); }
    }
}
