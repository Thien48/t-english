package com.tenglish.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

final class OAuthConfigurationGuardFilter extends OncePerRequestFilter {
    private final boolean configured;
    private final String loginErrorUrl;

    OAuthConfigurationGuardFilter(boolean configured, String publicOrigin) {
        this.configured = configured;
        this.loginErrorUrl = publicOrigin.replaceAll("/$", "") + "/login?error=configuration";
    }

    @Override protected boolean shouldNotFilter(HttpServletRequest request) {
        return configured || !"/oauth2/authorization/google".equals(request.getRequestURI());
    }

    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        response.sendRedirect(loginErrorUrl);
    }
}
