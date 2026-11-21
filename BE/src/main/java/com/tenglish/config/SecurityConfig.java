package com.tenglish.config;

import java.io.IOException;
import java.net.URI;
import java.time.Duration;
import java.time.Clock;
import java.time.Instant;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

import com.tenglish.admin.service.AdminAccessDeniedException;
import com.tenglish.admin.service.AdminEnrollmentService;
import com.tenglish.admin.service.AdminLearnerPrincipal;
import com.tenglish.admin.service.AdminPrincipal;
import com.tenglish.admin.service.AdminAccountManagementService;
import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.account.service.LocalAccountUnavailableException;
import com.tenglish.account.service.UserIdentityResolver;
import com.tenglish.account.service.VerifiedExternalIdentity;

import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

@Configuration
public class SecurityConfig {
    static final String SESSION_CREATED_AT = "T_ENGLISH_AUTHENTICATED_AT";

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, ClientRegistrationRepository clients,
            OAuth2AuthorizedClientService authorizedClients, AdminEnrollmentService enrollment,
            UserIdentityResolver identities, AdminAccountManagementService accountManagement,
            Clock clock, ObjectMapper objectMapper,
            @Value("${app.public-origin}") String publicOrigin,
            @Value("${app.google-oauth-configured:false}") boolean googleOauthConfigured,
            @Value("${app.session.absolute-timeout:30d}") Duration absoluteTimeout) throws Exception {
        var csrfRepository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfRepository.setCookieCustomizer(cookie -> cookie.sameSite("Lax").path("/").httpOnly(false));
        var csrfHandler = new CsrfTokenRequestAttributeHandler();
        csrfHandler.setCsrfRequestAttributeName(null);

        var resolver = new DeletionAwareAuthorizationRequestResolver(clients, clock);

        http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/ipa/**", "/api/v1/dictionary", "/actuator/health", "/oauth2/**", "/login/**", "/api/v1/auth/csrf")
                .permitAll()
                .requestMatchers("/api/v1/dictionary/senses").hasAnyAuthority("ROLE_USER", "VOCABULARY_OWNER")
                .requestMatchers("/api/v1/me").authenticated()
                .requestMatchers("/api/v1/me/deletion/**").hasRole("USER")
                .requestMatchers("/api/v1/me/progress", "/api/v1/me/progress/**").hasRole("USER")
                .requestMatchers("/api/v1/me/exercise-attempts", "/api/v1/me/exercise-attempts/**").hasRole("USER")
                .requestMatchers("/api/v1/me/ipa-completions", "/api/v1/me/ipa-completions/**").hasRole("USER")
                .requestMatchers("/api/v1/me/word-notes", "/api/v1/me/word-notes/**")
                .hasAnyAuthority("ROLE_USER", "VOCABULARY_OWNER")
                .requestMatchers("/api/v1/me/streak").hasRole("USER")
                .requestMatchers("/api/v1/me/lesson-activities").hasRole("USER")
                .requestMatchers("/api/v1/me/daily-goal").hasRole("USER")
                .requestMatchers("/api/v1/me/saved-vocabulary", "/api/v1/me/saved-vocabulary/**").hasRole("USER")
                .requestMatchers("/api/v1/me/pronunciation-feedback", "/api/v1/me/pronunciation-feedback/**").hasRole("USER")
                .requestMatchers("/api/v1/admin/accounts", "/api/v1/admin/accounts/**").hasRole("ADMIN")
                .anyRequest().denyAll())
                .csrf(csrf -> csrf.csrfTokenRepository(csrfRepository).csrfTokenRequestHandler(csrfHandler))
                .oauth2Login(oauth -> oauth
                        .authorizationEndpoint(endpoint -> endpoint.authorizationRequestResolver(resolver))
                        .successHandler(successHandler(authorizedClients, enrollment, identities, accountManagement, clock, publicOrigin))
                        .failureHandler((request, response, exception) -> response.sendRedirect(
                                loginError(publicOrigin, exception instanceof OAuth2AuthenticationException failure
                                        && "access_denied".equals(failure.getError().getErrorCode())
                                                ? "canceled" : "oauth"))))
                .logout(logout -> logout.logoutUrl("/logout")
                        .logoutSuccessHandler((request, response, authentication) -> response
                                .setStatus(HttpServletResponse.SC_NO_CONTENT))
                        .invalidateHttpSession(true).clearAuthentication(true)
                        .deleteCookies("SESSION", "JSESSIONID", "tenglish-session", "__Host-tenglish-session"))
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, exception) -> problem(response, objectMapper,
                                HttpStatus.UNAUTHORIZED, "Authentication required"))
                        .accessDeniedHandler((request, response, exception) -> problem(response, objectMapper,
                                HttpStatus.FORBIDDEN, "Access denied")))
                .cors(Customizer.withDefaults())
                .addFilterBefore(new OAuthConfigurationGuardFilter(googleOauthConfigured, publicOrigin),
                        org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestRedirectFilter.class)
                .addFilterAfter(new SessionPolicyFilter(enrollment, identities, absoluteTimeout, clock, objectMapper),
                        org.springframework.security.web.authentication.AnonymousAuthenticationFilter.class);
        return http.build();
    }

    private AuthenticationSuccessHandler successHandler(OAuth2AuthorizedClientService authorizedClients,
            AdminEnrollmentService enrollment, UserIdentityResolver identities,
            AdminAccountManagementService accountManagement, Clock clock, String publicOrigin) {
        URI origin = URI.create(publicOrigin);
        if (!("http".equals(origin.getScheme()) || "https".equals(origin.getScheme())) || origin.getHost() == null
                || origin.getUserInfo() != null || origin.getQuery() != null || origin.getFragment() != null
                || !(origin.getPath().isEmpty() || "/".equals(origin.getPath())))
            throw new IllegalArgumentException("app.public-origin must be an absolute origin");
        String target = origin.toString().replaceAll("/$", "") + "/home";
        return (request, response, authentication) -> {
            var oauth = (OAuth2AuthenticationToken) authentication;
            try {
                OidcUser user = (OidcUser) authentication.getPrincipal();
                var session = request.getSession(false);
                Object pendingDeletionUser = session == null ? null
                        : session.getAttribute(DeletionAwareAuthorizationRequestResolver.PENDING_USER);
                Object principal;
                String redirectTarget = target;
                if (pendingDeletionUser instanceof String expectedUserId) {
                    Object started = session.getAttribute(DeletionAwareAuthorizationRequestResolver.PENDING_AT);
                    Instant authenticatedAt = user.getIdToken().getAuthenticatedAt();
                    Instant now = clock.instant();
                    if (!(started instanceof Long startedMillis) || authenticatedAt == null
                            || authenticatedAt.isBefore(Instant.ofEpochMilli(startedMillis).minusSeconds(30))
                            || authenticatedAt.isBefore(now.minus(Duration.ofMinutes(5)))
                            || authenticatedAt.isAfter(now.plusSeconds(30)))
                        throw new LocalAccountUnavailableException();
                    var expected = java.util.UUID.fromString(expectedUserId);
                    principal = identities.requireExistingForReauthentication(new VerifiedExternalIdentity("google",
                            "https://accounts.google.com", user.getSubject(), user.getEmail(), user.getFullName(),
                            user.getPicture(), user.getClaims()), expected);
                    session.removeAttribute(DeletionAwareAuthorizationRequestResolver.PENDING_USER);
                    session.removeAttribute(DeletionAwareAuthorizationRequestResolver.PENDING_AT);
                    session.setAttribute(DeletionAwareAuthorizationRequestResolver.VERIFIED_USER, expected.toString());
                    session.setAttribute(DeletionAwareAuthorizationRequestResolver.VERIFIED_AT,
                            authenticatedAt.toEpochMilli());
                    redirectTarget = target + "/profile?deletion=confirm";
                } else {
                    var external = new VerifiedExternalIdentity("google", "https://accounts.google.com",
                            user.getSubject(), user.getEmail(), user.getFullName(), user.getPicture(), user.getClaims());
                    var enrolledAdmin = enrollment.resolveForLogin(user.getIssuer().toString(), user.getSubject(),
                            user.getEmail(), Boolean.TRUE.equals(user.getEmailVerified()), user.getClaimAsString("hd"),
                            user.getFullName());
                    if (enrolledAdmin.isPresent()) {
                        var learner = identities.resolve(external);
                        accountManagement.ensureBootstrapAdmin(learner.userId());
                        principal = identities.requireActive(learner);
                    } else {
                        principal = identities.resolve(external);
                    }
                }
                var authorities = authoritiesFor(principal);
                var minimal = UsernamePasswordAuthenticationToken.authenticated(principal, null, authorities);
                minimal.setDetails(null);
                var context = org.springframework.security.core.context.SecurityContextHolder.createEmptyContext();
                context.setAuthentication(minimal);
                org.springframework.security.core.context.SecurityContextHolder.setContext(context);
                request.getSession().setAttribute(SESSION_CREATED_AT, clock.instant().toEpochMilli());
                new org.springframework.security.web.context.HttpSessionSecurityContextRepository()
                        .saveContext(context, request, response);
                response.sendRedirect(redirectTarget);
            } catch (AdminAccessDeniedException denied) {
                request.getSession().invalidate();
                response.sendRedirect(loginError(publicOrigin, "unauthorized"));
            } catch (LocalAccountUnavailableException unavailable) {
                request.getSession().invalidate();
                response.sendRedirect(loginError(publicOrigin, "unavailable"));
            } catch (RuntimeException persistenceFailure) {
                request.getSession().invalidate();
                response.sendRedirect(loginError(publicOrigin, "persistence"));
            } finally {
                authorizedClients.removeAuthorizedClient(oauth.getAuthorizedClientRegistrationId(),
                        authentication.getName());
            }
        };
    }

    static List<SimpleGrantedAuthority> authoritiesFor(Object principal) {
        return principal instanceof LocalUserPrincipal local
                ? local.roles().stream().map(role -> new SimpleGrantedAuthority("ROLE_" + role.name())).toList()
                : principal instanceof AdminLearnerPrincipal
                ? List.of(new SimpleGrantedAuthority("ROLE_ADMIN"), new SimpleGrantedAuthority("ROLE_USER"),
                        new SimpleGrantedAuthority("VOCABULARY_OWNER"))
                : principal instanceof AdminPrincipal
                        ? List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                        : List.of(new SimpleGrantedAuthority("ROLE_USER"));
    }

    private static String loginError(String publicOrigin, String code) {
        return publicOrigin.replaceAll("/$", "") + "/login?error=" + code;
    }

    static void problem(HttpServletResponse response, ObjectMapper mapper, HttpStatus status, String title)
            throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setHeader("Cache-Control", "no-store");
        var detail = ProblemDetail.forStatusAndDetail(status, title);
        detail.setTitle(title);
        mapper.writeValue(response.getOutputStream(), detail);
    }
}
