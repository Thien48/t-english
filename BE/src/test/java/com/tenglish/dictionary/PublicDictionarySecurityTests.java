package com.tenglish.dictionary;

import com.tenglish.config.SecurityConfig;
import com.tenglish.config.WebConfig;
import com.tenglish.vocabulary.notes.WordNotesExceptionHandler;
import com.tenglish.vocabulary.notes.WordNotesService;
import com.tenglish.admin.service.*;
import com.tenglish.account.service.*;
import java.time.Clock;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DictionaryController.class)
@Import({SecurityConfig.class, WebConfig.class, DictionaryService.class, WordNotesExceptionHandler.class,
        DictionarySensesSecurityTests.SecuritySetup.class})
@TestPropertySource(properties={"app.public-origin=http://localhost:3000", "app.cors.allowed-origins=http://localhost:3000"})
class PublicDictionarySecurityTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockitoBean HttpDictionaryProvider provider;
    @MockitoBean WordNotesService owners;
    @MockitoBean ClientRegistrationRepository clients;
    @MockitoBean OAuth2AuthorizedClientService authorizedClients;
    @MockitoBean AdminEnrollmentService enrollment;
    @MockitoBean UserIdentityResolver identities;
    @MockitoBean AdminAccountManagementService accounts;
    @MockitoBean Clock clock;
    private static long epoch = 1_000_000;

    @BeforeEach void fixtures() throws Exception {
        // Advance beyond the previous test's window; the real service may share its context/cache.
        epoch += 120_000;
        when(clock.millis()).thenReturn(epoch);
        when(clock.instant()).thenAnswer(ignored -> java.time.Instant.ofEpochMilli(clock.millis()));
        when(provider.definition("book")).thenReturn(new HttpDictionaryProvider.Result(200,
                mapper.readTree("[{\"meanings\":[{\"definitions\":[{\"definition\":\"written pages\"}]}]}]")));
    }

    @Test void configuredOriginAllowsEveryApiMethodButNeverGrantsAuthentication() throws Exception {
        for (String method : new String[]{"GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"})
            mvc.perform(options("/api/v1/me").header("Origin", "http://localhost:3000")
                    .header("Access-Control-Request-Method", method)
                    .header("Access-Control-Request-Headers", "Content-Type,X-XSRF-TOKEN"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
        mvc.perform(get("/api/v1/me").header("Origin", "http://localhost:3000"))
            .andExpect(status().isUnauthorized());
        mvc.perform(patch("/api/v1/me").header("Origin", "http://localhost:3000")
                .with(user("learner").roles("USER")).contentType("application/json").content("{}"))
            .andExpect(status().isForbidden());
    }

    @Test void rejectsForeignOriginAndUnapprovedHeadersAndMethods() throws Exception {
        for (String origin : new String[]{"https://evil.example", "http://localhost:3000.evil.example", "null"})
            mvc.perform(options("/api/v1/dictionary").header("Origin", origin)
                    .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden()).andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
        mvc.perform(options("/api/v1/dictionary").header("Origin", "http://localhost:3000")
                .header("Access-Control-Request-Method", "TRACE")).andExpect(status().isForbidden());
        mvc.perform(options("/api/v1/dictionary").header("Origin", "http://localhost:3000")
                .header("Access-Control-Request-Method", "GET").header("Access-Control-Request-Headers", "X-User-ID"))
            .andExpect(status().isForbidden());
    }

    @Test void exactOriginConfigurationRejectsWildcardsAndNonOrigins() {
        for (String origin : new String[]{"*", "https://*.example.com", "https://example.com/path",
                "https://user@example.com", "https://example.com?x=1", "https://example.com#x"})
            assertThatThrownBy(() -> new WebConfig(new String[]{origin})).isInstanceOf(IllegalArgumentException.class);
    }

    @Test void anonymousLimitIncludesCacheHitsIgnoresSpoofedHeadersAndResets() throws Exception {
        for (int i=0; i<20; i++) mvc.perform(lookup("192.0.2.10")).andExpect(status().isOk());
        mvc.perform(lookup("192.0.2.10").header("X-Forwarded-For", "192.0.2.99")
                .header("Forwarded", "for=192.0.2.99").header("X-User-ID", UUID.randomUUID()))
            .andExpect(status().isTooManyRequests()).andExpect(content().contentTypeCompatibleWith("application/problem+json"))
            .andExpect(jsonPath("$.status").value(429)).andExpect(header().string("Cache-Control", "no-store"));
        mvc.perform(lookup("192.0.2.11")).andExpect(status().isOk());
        when(clock.millis()).thenReturn(epoch + 60_000);
        mvc.perform(lookup("192.0.2.10")).andExpect(status().isOk());
        verify(provider, atMostOnce()).definition("book");
    }

    @Test void authenticatedOwnersHaveIndependentLimitsFromEachOtherAndGuests() throws Exception {
        var a = principal(); var b = principal();
        for (int i=0; i<20; i++) mvc.perform(lookup("192.0.2.20").with(authentication(a))
                .sessionAttr("T_ENGLISH_AUTHENTICATED_AT", epoch)).andExpect(status().isOk());
        mvc.perform(lookup("192.0.2.21").with(authentication(a)).sessionAttr("T_ENGLISH_AUTHENTICATED_AT", epoch))
            .andExpect(status().isTooManyRequests());
        mvc.perform(lookup("192.0.2.20").with(authentication(b)).sessionAttr("T_ENGLISH_AUTHENTICATED_AT", epoch))
            .andExpect(status().isOk());
        mvc.perform(lookup("192.0.2.20")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/dictionary/senses").param("term", "book")).andExpect(status().isUnauthorized());
    }

    private MockHttpServletRequestBuilder lookup(String ip) {
        return get("/api/v1/dictionary").param("term", "book")
            .with(request -> { request.setRemoteAddr(ip); return request; });
    }
    private UsernamePasswordAuthenticationToken principal() {
        var user = new LocalUserPrincipal(UUID.randomUUID(), Set.of(ApplicationRole.USER));
        return UsernamePasswordAuthenticationToken.authenticated(user, null,
                java.util.List.of(new SimpleGrantedAuthority("ROLE_USER")));
    }
}
