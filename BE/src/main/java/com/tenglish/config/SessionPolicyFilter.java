package com.tenglish.config;

import tools.jackson.databind.ObjectMapper;
import com.tenglish.admin.service.AdminAccessDeniedException;
import com.tenglish.admin.service.AdminEnrollmentService;
import com.tenglish.admin.service.AdminLearnerPrincipal;
import com.tenglish.admin.service.AdminPrincipal;
import com.tenglish.account.service.LocalAccountUnavailableException;
import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.account.service.UserIdentityResolver;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.time.Clock;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

final class SessionPolicyFilter extends OncePerRequestFilter {
    private final AdminEnrollmentService enrollment; private final UserIdentityResolver identities;
    private final Duration lifetime; private final Clock clock; private final ObjectMapper mapper;
    SessionPolicyFilter(AdminEnrollmentService enrollment, UserIdentityResolver identities,
            Duration lifetime, Clock clock, ObjectMapper mapper) {
        this.enrollment = enrollment; this.identities = identities; this.lifetime = lifetime;
        this.clock = clock; this.mapper = mapper;
    }
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()
                && (authentication.getPrincipal() instanceof AdminPrincipal
                        || authentication.getPrincipal() instanceof AdminLearnerPrincipal
                        || authentication.getPrincipal() instanceof LocalUserPrincipal)) {
            var session = request.getSession(false);
            Object created = session == null ? null : session.getAttribute(SecurityConfig.SESSION_CREATED_AT);
            try {
                if (!(created instanceof Long timestamp)
                        || !Instant.ofEpochMilli(timestamp).plus(lifetime).isAfter(clock.instant()))
                    throw new AdminAccessDeniedException("Administrator session expired.");
                if (authentication.getPrincipal() instanceof AdminLearnerPrincipal admin) {
                    enrollment.requireActive(admin.adminPrincipal());
                    identities.requireActive(new LocalUserPrincipal(admin.userId(),
                            java.util.Set.of(com.tenglish.account.service.ApplicationRole.USER)));
                } else if (authentication.getPrincipal() instanceof AdminPrincipal admin) {
                    enrollment.requireActive(admin);
                } else {
                    identities.requireActive((LocalUserPrincipal) authentication.getPrincipal());
                }
            } catch (AdminAccessDeniedException | LocalAccountUnavailableException denied) {
                if (session != null) session.invalidate();
                SecurityContextHolder.clearContext();
                SecurityConfig.problem(response, mapper, HttpStatus.UNAUTHORIZED, "Session unavailable");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
