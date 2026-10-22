package com.tenglish.config;

import tools.jackson.databind.ObjectMapper;
import com.tenglish.admin.service.AdminAccessDeniedException;
import com.tenglish.admin.service.AdminEnrollmentService;
import com.tenglish.admin.service.AdminPrincipal;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

final class SessionPolicyFilter extends OncePerRequestFilter {
    private final AdminEnrollmentService enrollment; private final Duration lifetime; private final ObjectMapper mapper;
    SessionPolicyFilter(AdminEnrollmentService enrollment, Duration lifetime, ObjectMapper mapper) {
        this.enrollment = enrollment; this.lifetime = lifetime; this.mapper = mapper;
    }
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && authentication.getPrincipal() instanceof AdminPrincipal principal) {
            var session = request.getSession(false);
            Object created = session == null ? null : session.getAttribute(SecurityConfig.SESSION_CREATED_AT);
            try {
                if (!(created instanceof Long timestamp) || Instant.ofEpochMilli(timestamp).plus(lifetime).isBefore(Instant.now()))
                    throw new AdminAccessDeniedException("Administrator session expired.");
                enrollment.requireActive(principal);
            } catch (AdminAccessDeniedException denied) {
                if (session != null) session.invalidate();
                SecurityContextHolder.clearContext();
                SecurityConfig.problem(response, mapper, HttpStatus.UNAUTHORIZED, "Session unavailable");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
