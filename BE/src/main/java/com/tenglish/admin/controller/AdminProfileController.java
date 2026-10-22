package com.tenglish.admin.controller;

import com.tenglish.admin.service.AdminPrincipal;
import java.util.Map;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class AdminProfileController {
    @GetMapping("/me")
    ResponseEntity<Map<String, Object>> me(@AuthenticationPrincipal AdminPrincipal principal) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Map.of(
                "id", principal.id(), "email", principal.email() == null ? "" : principal.email(),
                "displayName", principal.displayName() == null ? "" : principal.displayName(), "role", "ADMIN"));
    }

    @GetMapping("/auth/csrf")
    ResponseEntity<Map<String, String>> csrf(CsrfToken token) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Map.of(
                "token", token.getToken(), "headerName", token.getHeaderName(), "parameterName", token.getParameterName()));
    }
}
