package com.tenglish.config;

import java.io.IOException;
import java.net.URI;
import java.time.Duration;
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
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

import com.tenglish.admin.service.AdminAccessDeniedException;
import com.tenglish.admin.service.AdminEnrollmentService;
import com.tenglish.admin.service.AdminPrincipal;

import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

@Configuration
public class SecurityConfig {
    static final String SESSION_CREATED_AT = "T_ENGLISH_AUTHENTICATED_AT";

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, ClientRegistrationRepository clients,
            AdminEnrollmentService enrollment, ObjectMapper objectMapper,
            @Value("${app.public-origin}") String publicOrigin,
            @Value("${app.google-oauth-configured:false}") boolean googleOauthConfigured,
            @Value("${app.admin.absolute-timeout:8h}") Duration absoluteTimeout) throws Exception {
        var csrfRepository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfRepository.setCookieCustomizer(cookie -> cookie.sameSite("Lax").path("/").httpOnly(false));
        var csrfHandler = new CsrfTokenRequestAttributeHandler();
        csrfHandler.setCsrfRequestAttributeName(null);

        var resolver = new DefaultOAuth2AuthorizationRequestResolver(clients, "/oauth2/authorization");
        resolver.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce());

        http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/ipa/**", "/actuator/health", "/oauth2/**", "/login/**", "/api/v1/auth/csrf")
                .permitAll()
                .requestMatchers("/api/v1/me").hasRole("ADMIN")
                .anyRequest().denyAll())
                .csrf(csrf -> csrf.csrfTokenRepository(csrfRepository).csrfTokenRequestHandler(csrfHandler))
                .oauth2Login(oauth -> oauth
                        .authorizationEndpoint(endpoint -> endpoint.authorizationRequestResolver(resolver))
                        .successHandler(successHandler(enrollment, publicOrigin))
                        .failureHandler((request, response, exception) -> response
                                .sendRedirect(publicOrigin + "/login?error=oauth")))
                .logout(logout -> logout.logoutUrl("/logout")
                        .logoutSuccessHandler((request, response, authentication) -> response
                                .setStatus(HttpServletResponse.SC_NO_CONTENT))
                        .invalidateHttpSession(true).clearAuthentication(true).deleteCookies("SESSION", "JSESSIONID"))
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, exception) -> problem(response, objectMapper,
                                HttpStatus.UNAUTHORIZED, "Authentication required"))
                        .accessDeniedHandler((request, response, exception) -> problem(response, objectMapper,
                                HttpStatus.FORBIDDEN, "Access denied")))
                .cors(Customizer.withDefaults())
                .addFilterBefore(new OAuthConfigurationGuardFilter(googleOauthConfigured, publicOrigin),
                        org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestRedirectFilter.class)
                .addFilterAfter(new SessionPolicyFilter(enrollment, absoluteTimeout, objectMapper),
                        org.springframework.security.web.authentication.AnonymousAuthenticationFilter.class);
        return http.build();
    }

    private AuthenticationSuccessHandler successHandler(AdminEnrollmentService enrollment, String publicOrigin) {
        URI origin = URI.create(publicOrigin);
        if (origin.getScheme() == null || origin.getHost() == null || origin.getQuery() != null
                || origin.getFragment() != null)
            throw new IllegalArgumentException("app.public-origin must be an absolute origin");
        String target = origin.toString().replaceAll("/$", "") + "/home";
        return (request, response, authentication) -> {
            try {
                OidcUser user = (OidcUser) authentication.getPrincipal();
                AdminPrincipal principal = enrollment.resolve(user.getIssuer().toString(), user.getSubject(),
                        user.getEmail(),
                        Boolean.TRUE.equals(user.getEmailVerified()), user.getClaimAsString("hd"), user.getFullName());
                var minimal = UsernamePasswordAuthenticationToken.authenticated(principal, null,
                        List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
                minimal.setDetails(null);
                var context = org.springframework.security.core.context.SecurityContextHolder.createEmptyContext();
                context.setAuthentication(minimal);
                org.springframework.security.core.context.SecurityContextHolder.setContext(context);
                request.getSession().setAttribute(SESSION_CREATED_AT, Instant.now().toEpochMilli());
                new org.springframework.security.web.context.HttpSessionSecurityContextRepository()
                        .saveContext(context, request, response);
                response.sendRedirect(target);
            } catch (AdminAccessDeniedException denied) {
                request.getSession().invalidate();
                response.sendRedirect(origin.toString().replaceAll("/$", "") + "/login?error=unauthorized");
            }
        };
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
