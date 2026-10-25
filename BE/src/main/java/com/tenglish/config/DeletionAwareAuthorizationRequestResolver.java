package com.tenglish.config;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import jakarta.servlet.http.HttpServletRequest;

public final class DeletionAwareAuthorizationRequestResolver implements OAuth2AuthorizationRequestResolver {
    public static final String PENDING_USER = "T_ENGLISH_DELETE_REAUTH_USER";
    public static final String PENDING_AT = "T_ENGLISH_DELETE_REAUTH_STARTED_AT";
    public static final String VERIFIED_USER = "T_ENGLISH_DELETE_REAUTH_VERIFIED_USER";
    public static final String VERIFIED_AT = "T_ENGLISH_DELETE_REAUTH_VERIFIED_AT";

    private static final Duration CHALLENGE_LIFETIME = Duration.ofMinutes(5);
    private final DefaultOAuth2AuthorizationRequestResolver delegate;
    private final Clock clock;

    public DeletionAwareAuthorizationRequestResolver(ClientRegistrationRepository clients, Clock clock) {
        this.clock = clock;
        delegate = new DefaultOAuth2AuthorizationRequestResolver(clients, "/oauth2/authorization");
        delegate.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce());
    }

    @Override
    public OAuth2AuthorizationRequest resolve(HttpServletRequest request) {
        if (!"deletion".equals(request.getParameter("reauth"))) return delegate.resolve(request);
        var session = request.getSession(false);
        if (session == null) return null;
        Object user = session.getAttribute(PENDING_USER);
        Object startedAt = session.getAttribute(PENDING_AT);
        if (!(user instanceof String) || !(startedAt instanceof Long timestamp)
                || !Instant.ofEpochMilli(timestamp).plus(CHALLENGE_LIFETIME).isAfter(clock.instant())) return null;
        var original = delegate.resolve(request);
        if (original == null) return null;
        Map<String, Object> parameters = new HashMap<>(original.getAdditionalParameters());
        parameters.put("prompt", "login");
        parameters.put("max_age", "300");
        return OAuth2AuthorizationRequest.from(original).additionalParameters(parameters).build();
    }

    @Override
    public OAuth2AuthorizationRequest resolve(HttpServletRequest request, String clientRegistrationId) {
        return delegate.resolve(request, clientRegistrationId);
    }
}
