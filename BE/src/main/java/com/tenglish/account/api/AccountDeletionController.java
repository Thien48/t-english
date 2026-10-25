package com.tenglish.account.api;

import com.tenglish.account.service.AccountDeletionService;
import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.config.DeletionAwareAuthorizationRequestResolver;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me")
public class AccountDeletionController {
    private static final Duration RECENT_AUTHENTICATION = Duration.ofMinutes(5);
    private final AccountDeletionService deletion;
    private final Clock clock;

    public AccountDeletionController(AccountDeletionService deletion, Clock clock) {
        this.deletion = deletion;
        this.clock = clock;
    }

    @PostMapping("/deletion/reauth")
    ResponseEntity<Map<String, String>> beginReauthentication(Authentication authentication,
            HttpServletRequest request) {
        if (!(authentication.getPrincipal() instanceof LocalUserPrincipal user))
            return ResponseEntity.status(403).cacheControl(CacheControl.noStore()).build();
        var session = request.getSession(true);
        session.removeAttribute(DeletionAwareAuthorizationRequestResolver.VERIFIED_USER);
        session.removeAttribute(DeletionAwareAuthorizationRequestResolver.VERIFIED_AT);
        session.setAttribute(DeletionAwareAuthorizationRequestResolver.PENDING_USER, user.userId().toString());
        session.setAttribute(DeletionAwareAuthorizationRequestResolver.PENDING_AT, clock.instant().toEpochMilli());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(Map.of("authorizationUrl", "/oauth2/authorization/google?reauth=deletion"));
    }

    @DeleteMapping
    ResponseEntity<Void> delete(Authentication authentication, HttpServletRequest request) {
        if (!(authentication.getPrincipal() instanceof LocalUserPrincipal user))
            return ResponseEntity.status(403).cacheControl(CacheControl.noStore()).build();
        var session = request.getSession(false);
        if (session == null || !user.userId().toString().equals(
                session.getAttribute(DeletionAwareAuthorizationRequestResolver.VERIFIED_USER)))
            return ResponseEntity.status(428).cacheControl(CacheControl.noStore()).build();
        Object verifiedAt = session.getAttribute(DeletionAwareAuthorizationRequestResolver.VERIFIED_AT);
        if (!(verifiedAt instanceof Long timestamp)
                || !Instant.ofEpochMilli(timestamp).plus(RECENT_AUTHENTICATION).isAfter(clock.instant()))
            return ResponseEntity.status(428).cacheControl(CacheControl.noStore()).build();

        deletion.requestDeletion(user.userId());
        session.invalidate();
        return ResponseEntity.accepted().cacheControl(CacheControl.noStore()).build();
    }
}
