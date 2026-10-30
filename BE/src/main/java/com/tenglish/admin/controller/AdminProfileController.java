package com.tenglish.admin.controller;

import com.tenglish.account.api.UserProfileResponse;
import com.tenglish.account.service.AccountProfileService;
import com.tenglish.account.service.ProfileUpdateException;
import com.tenglish.admin.service.AdminPrincipal;
import com.tenglish.admin.service.AdminLearnerPrincipal;
import com.tenglish.account.service.LocalUserPrincipal;
import java.util.Map;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.http.CacheControl;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/v1")
public class AdminProfileController {
    private static final Set<String> EDITABLE_FIELDS = Set.of("preferredLanguage", "timezone");
    private final AccountProfileService profiles;

    AdminProfileController(AccountProfileService profiles) {
        this.profiles = profiles;
    }

    @GetMapping("/me")
    ResponseEntity<UserProfileResponse> me(Authentication authentication) {
        Object principal = authentication.getPrincipal();
        if (principal instanceof AdminLearnerPrincipal admin) {
            var learner = profiles.get(admin.userId());
            return profile(new UserProfileResponse(admin.userId(), admin.email(), admin.displayName(), "ADMIN",
                    Set.of("USER", "ADMIN"), learner.avatarUrl(), learner.preferredLanguage(), learner.timezone()));
        }
        if (principal instanceof AdminPrincipal admin) {
            return profile(new UserProfileResponse(admin.id(), admin.email(), admin.displayName(), "ADMIN",
                    Set.of("ADMIN"), null, null, null));
        }
        if (principal instanceof LocalUserPrincipal local) {
            return profile(profiles.get(local.userId()));
        }
        throw new IllegalStateException("Unsupported authenticated principal");
    }

    @PatchMapping("/me")
    ResponseEntity<?> update(Authentication authentication, @RequestBody JsonNode body) {
        if (!(authentication.getPrincipal() instanceof LocalUserPrincipal local)) {
            return problem(HttpStatus.FORBIDDEN, "Profile updates are not permitted.");
        }
        if (body == null || !body.isObject() || body.isEmpty()) {
            throw new ProfileUpdateException("At least one editable profile preference is required.");
        }
        var fields = new java.util.HashSet<String>();
        fields.addAll(body.propertyNames());
        if (!EDITABLE_FIELDS.containsAll(fields)) {
            throw new ProfileUpdateException("Only preferredLanguage and timezone can be updated.");
        }

        boolean updateLanguage = body.has("preferredLanguage");
        String preferredLanguage = null;
        if (updateLanguage) {
            var value = body.get("preferredLanguage");
            if (!value.isTextual()) throw new ProfileUpdateException("Preferred language must be en, vi, or es.");
            preferredLanguage = value.asString();
        }

        boolean updateTimezone = body.has("timezone");
        String timezone = null;
        if (updateTimezone && !body.get("timezone").isNull()) {
            var value = body.get("timezone");
            if (!value.isTextual()) throw new ProfileUpdateException("Timezone must be a valid IANA timezone.");
            timezone = value.asString();
        }
        return profile(profiles.update(local.userId(), preferredLanguage, updateLanguage, timezone, updateTimezone));
    }

    private ResponseEntity<UserProfileResponse> profile(UserProfileResponse profile) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(profile);
    }

    private ResponseEntity<ProblemDetail> problem(HttpStatus status, String detail) {
        var problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setTitle(status.getReasonPhrase());
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(problem);
    }

    @GetMapping("/auth/csrf")
    ResponseEntity<Map<String, String>> csrf(CsrfToken token) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Map.of(
                "token", token.getToken(), "headerName", token.getHeaderName(), "parameterName", token.getParameterName()));
    }
}
