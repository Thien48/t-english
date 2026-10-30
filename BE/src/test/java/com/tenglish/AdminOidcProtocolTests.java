package com.tenglish;

import static org.assertj.core.api.Assertions.assertThat;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.HttpCookie;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.Clock;
import java.time.Duration;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.ConcurrentHashMap;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import com.tenglish.config.SessionRevocationService;

class AdminOidcProtocolTests {
    private static ControlledOidcProvider provider;
    private static final String WORD_NOTE = """
            {"term":"Journey","ipa":"/journey/","meaningEn":"a trip","meaningVi":"chuyến đi","meaningEs":"viaje","example":"A short journey.","sourceTitle":"Lesson","sourceUrl":"","licenseName":"","licenseUrl":"","translationSource":"authored"}
            """;

    @BeforeAll
    static void startProvider() throws Exception {
        provider = new ControlledOidcProvider();
        provider.start();
    }

    @AfterAll
    static void stopProvider() {
        provider.close();
    }

    @Test
    void verifiesOidcFailuresSessionRotationRestartExpiryAndLogoutReplay() throws Exception {
        provider.subject = "admin-subject";
        try (var app = startApp("restart", "10s", "30m")) {
            assertRejected(app, TokenMode.WRONG_NONCE);
            assertRejected(app, TokenMode.WRONG_AUDIENCE);
            assertRejected(app, TokenMode.WRONG_ISSUER);
            assertRejected(app, TokenMode.EXPIRED);
            assertRejected(app, TokenMode.BAD_SIGNATURE);

            var mismatchedState = begin(app);
            var badCallback = replaceQueryParameter(mismatchedState.callback(), "state", "attacker-state");
            assertThat(send(mismatchedState.client(), badCallback, "GET", null, Map.of()).statusCode()).isEqualTo(302);
            assertThat(profile(app, mismatchedState.client()).statusCode()).isEqualTo(401);

            provider.mode = TokenMode.VALID;
            var login = complete(app);
            assertThat(login.authenticatedSession().name()).isEqualTo("tenglish-session");
            assertThat(login.initialSession().value()).isNotEqualTo(login.authenticatedSession().value());
            assertThat(provider.pkceVerified).isTrue();
            var authorizedProfile = profile(app, login.client());
            assertThat(authorizedProfile.statusCode()).isEqualTo(200);
            assertThat(authorizedProfile.headers().firstValue("cache-control")).contains("no-store");
            assertThat(authorizedProfile.body()).contains("\"role\":\"ADMIN\"")
                    .contains("\"USER\"", "\"ADMIN\"")
                    .doesNotContain("ownerId", "userId", "access_token", "id_token");
            var adminProfileUpdate = patch(app, login.client(), "{\"preferredLanguage\":\"en\"}",
                    csrfToken(app, login.client()));
            assertThat(adminProfileUpdate.statusCode()).isEqualTo(200);
            assertThat(adminProfileUpdate.headers().firstValue("cache-control")).contains("no-store");
            assertProviderTokensAreNotPersisted(app);

            var replay = send(login.client(), login.callback(), "GET", null, Map.of());
            assertThat(replay.statusCode()).isEqualTo(302);
            assertThat(replay.headers().firstValue("location").orElseThrow()).contains("/login?error=oauth");

            SessionCookie durableSession = login.authenticatedSession();
            app.close();
            try (var restarted = startApp("restart", "10s", "30m")) {
                assertThat(profile(restarted, login.client()).statusCode()).isEqualTo(200);
                assertThat(send(login.client(), url(restarted, "/logout"), "POST", "", Map.of()).statusCode())
                        .isEqualTo(403);
                assertThat(send(login.client(), url(restarted, "/logout"), "POST", "",
                        Map.of("X-XSRF-TOKEN", "invalid-token")).statusCode()).isEqualTo(403);
                assertThat(profile(restarted, login.client()).statusCode()).isEqualTo(200);
                String csrf = csrfToken(restarted, login.client());
                var logout = send(login.client(), url(restarted, "/logout"), "POST", "",
                        Map.of("X-XSRF-TOKEN", csrf));
                assertThat(logout.statusCode()).isEqualTo(204);
                assertThat(logout.headers().allValues("set-cookie").stream().anyMatch(value ->
                        value.startsWith("tenglish-session=") && value.contains("Max-Age=0"))).isTrue();
                assertThat(csrfToken(restarted, login.client())).isNotEqualTo(csrf);
                assertThat(profile(restarted, staleClient(durableSession)).statusCode()).isEqualTo(401);
            }
        }

        try (var absoluteApp = startApp("absolute", "1s", "30m")) {
            var login = complete(absoluteApp);
            absoluteApp.clock().advance(Duration.ofSeconds(2));
            var expired = profile(absoluteApp, login.client());
            assertThat(expired.statusCode()).isEqualTo(401);
            assertThat(expired.headers().firstValue("content-type").orElse("")).contains("application/problem+json");
            assertThat(expired.headers().firstValue("cache-control")).contains("no-store");
            assertThat(expired.body()).contains("\"status\":401", "Session unavailable");
        }

        try (var idleApp = startApp("idle", "10s", "1s")) {
            var login = complete(idleApp);
            Thread.sleep(1200);
            assertThat(profile(idleApp, login.client()).statusCode()).isEqualTo(401);
        }
    }

    @Test
    void givesVerifiedAdminOwnerScopedLearnerVocabularyWithoutEmailLinking() throws Exception {
        provider.subject = "admin-subject";
        try (var app = startApp("admin-vocabulary", "10s", "30m")) {
            var jdbc = app.context().getBean(JdbcTemplate.class);
            var admin = complete(app);
            UUID adminUserId = jdbc.queryForObject(
                    "SELECT user_id FROM user_identities WHERE provider='google' AND provider_subject=?",
                    UUID.class, "admin-subject");
            assertThat(profile(app, admin.client()).body()).contains("\"id\":\"" + adminUserId + "\"",
                    "\"role\":\"ADMIN\"");

            var missingCsrf = send(admin.client(), url(app, "/api/v1/me/word-notes"), "POST", WORD_NOTE,
                    Map.of("Content-Type", "application/json"));
            assertThat(missingCsrf.statusCode()).isEqualTo(403);
            var saved = send(admin.client(), url(app, "/api/v1/me/word-notes"), "POST", WORD_NOTE,
                    Map.of("Content-Type", "application/json", "X-XSRF-TOKEN", csrfToken(app, admin.client())));
            assertThat(saved.statusCode()).isEqualTo(201);
            String noteId = jsonString(saved.body(), "id");
            assertThat(send(admin.client(), url(app, "/api/v1/me/word-notes"), "GET", null, Map.of()).body())
                    .contains("Journey", "chuyến đi");
            assertThat(send(admin.client(), url(app, "/api/v1/dictionary?term=http%3A%2F%2Flocalhost"),
                    "GET", null, Map.of()).statusCode()).isEqualTo(400);
            assertThat(send(admin.client(), url(app, "/api/v1/me/streak"), "GET", null, Map.of()).statusCode())
                    .isEqualTo(200);

            provider.subject = "other-learner-subject";
            var learner = complete(app);
            UUID learnerId = jdbc.queryForObject(
                    "SELECT user_id FROM user_identities WHERE provider='google' AND provider_subject=?",
                    UUID.class, "other-learner-subject");
            assertThat(learnerId).isNotEqualTo(adminUserId);
            assertThat(send(learner.client(), url(app, "/api/v1/me/word-notes"), "GET", null, Map.of()).body())
                    .contains("\"items\":[]").doesNotContain("Journey");
            assertThat(send(learner.client(), url(app, "/api/v1/me/word-notes/" + noteId), "DELETE", null,
                    Map.of("X-XSRF-TOKEN", csrfToken(app, learner.client()))).statusCode()).isEqualTo(204);
            assertThat(send(admin.client(), url(app, "/api/v1/me/word-notes"), "GET", null, Map.of()).body())
                    .contains("Journey");
        }
    }

    @Test
    void productionCookieIsSecureHostOnlyHttpOnlyLaxAndBounded() throws Exception {
        provider.subject = "cookie-subject";
        try (var app = startApp("production-cookie", "30d", "7d", false, true)) {
            var response = send(HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).build(),
                    url(app, "/oauth2/authorization/google"), "GET", null, Map.of());
            String cookie = response.headers().allValues("set-cookie").stream()
                    .filter(value -> value.startsWith("__Host-tenglish-session="))
                    .findFirst().orElseThrow();
            assertThat(cookie).contains("Secure", "HttpOnly", "SameSite=Lax", "Path=/", "Max-Age=2592000")
                    .doesNotContain("Domain=");
        }
    }

    @Test
    void registersOrdinaryUserAndRejectsCanceledFailedReplayedAndUnsafeReturnFlows() throws Exception {
        provider.subject = "ordinary-subject";
        try (var app = startApp("user-login", "10s", "30m", false)) {
            var jdbc = app.context().getBean(JdbcTemplate.class);
            long usersBefore = jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class);
            long identitiesBefore = jdbc.queryForObject("SELECT COUNT(*) FROM user_identities", Long.class);
            assertRejected(app, TokenMode.PROVIDER_OUTAGE);

            var canceled = begin(app);
            var canceledParams = query(canceled.callback().getRawQuery());
            URI canceledCallback = URI.create(canceled.callback().getScheme() + "://"
                    + canceled.callback().getAuthority() + canceled.callback().getPath()
                    + "?error=access_denied&state=" + encode(canceledParams.get("state")));
            var canceledResponse = send(canceled.client(), canceledCallback, "GET", null, Map.of());
            assertThat(canceledResponse.statusCode()).isEqualTo(302);
            assertThat(canceledResponse.headers().firstValue("location").orElseThrow())
                    .contains("/login?error=canceled");
            assertThat(profile(app, canceled.client()).statusCode()).isEqualTo(401);

            provider.mode = TokenMode.OVERSIZED_PROFILE;
            var failedPersistence = begin(app);
            var persistenceResponse = send(failedPersistence.client(), failedPersistence.callback(), "GET", null,
                    Map.of());
            assertThat(persistenceResponse.statusCode()).isEqualTo(302);
            assertThat(persistenceResponse.headers().firstValue("location").orElseThrow())
                    .contains("/login?error=persistence");
            assertThat(profile(app, failedPersistence.client()).statusCode()).isEqualTo(401);
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class)).isEqualTo(usersBefore);
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities", Long.class))
                    .isEqualTo(identitiesBefore);

            provider.mode = TokenMode.VALID;
            var login = complete(app, "/oauth2/authorization/google?returnTo=https://evil.example/steal");
            var profile = profile(app, login.client());
            assertThat(profile.statusCode()).isEqualTo(200);
            assertThat(profile.body()).contains("\"role\":\"USER\"").doesNotContain("access_token", "id_token");
            assertThat(profile.headers().firstValue("cache-control")).contains("no-store");
            var forgedIdentity = send(login.client(), url(app, "/api/v1/me"), "GET", null,
                    Map.of("X-User-ID", "attacker", "X-User-Role", "ADMIN"));
            assertThat(forgedIdentity.statusCode()).isEqualTo(200);
            assertThat(forgedIdentity.body()).contains("\"role\":\"USER\"")
                    .doesNotContain("attacker", "\"role\":\"ADMIN\"");
            var deniedRole = send(login.client(), url(app, "/api/v1/admin/protected"), "GET", null, Map.of());
            assertThat(deniedRole.statusCode()).isEqualTo(403);
            assertThat(deniedRole.headers().firstValue("content-type").orElse("")).contains("application/problem+json");
            assertThat(deniedRole.headers().firstValue("cache-control")).contains("no-store");
            assertThat(deniedRole.body()).contains("\"status\":403", "Access denied");
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class)).isEqualTo(usersBefore + 1);
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities", Long.class))
                    .isEqualTo(identitiesBefore + 1);
            assertProviderTokensAreNotPersisted(app);

            var replay = send(login.client(), login.callback(), "GET", null, Map.of());
            assertThat(replay.statusCode()).isEqualTo(302);
            assertThat(replay.headers().firstValue("location").orElseThrow()).contains("/login?error=oauth");

            var secondDevice = complete(app);
            UUID userId = jdbc.queryForObject("SELECT user_id FROM user_identities WHERE provider_subject = ?",
                    UUID.class, "ordinary-subject");
            app.context().getBean(SessionRevocationService.class).revokeAll(userId);
            assertThat(profile(app, login.client()).statusCode()).isEqualTo(401);
            assertThat(profile(app, secondDevice.client()).statusCode()).isEqualTo(401);

            var disabledSession = complete(app);
            jdbc.update("UPDATE users SET status = 'disabled' WHERE id = ?", userId);
            assertThat(profile(app, disabledSession.client()).statusCode()).isEqualTo(401);
            jdbc.update("UPDATE users SET status = 'active' WHERE id = ?", userId);
            var deletingSession = complete(app);
            jdbc.update("UPDATE users SET status = 'deleting' WHERE id = ?", userId);
            assertThat(profile(app, deletingSession.client()).statusCode()).isEqualTo(401);
        }
    }

    @Test
    void updatesOnlyAuthenticatedUsersPreferencesAndRejectsForgedProfileFields() throws Exception {
        try (var app = startApp("profile-preferences", "10s", "30m", false)) {
            var jdbc = app.context().getBean(JdbcTemplate.class);
            long usersBefore = jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class);
            long identitiesBefore = jdbc.queryForObject("SELECT COUNT(*) FROM user_identities", Long.class);
            provider.subject = "profile-user-a";
            var userA = complete(app);
            var profileA = profile(app, userA.client());
            assertThat(profileA.statusCode()).isEqualTo(200);
            assertThat(profileA.body()).contains("\"preferredLanguage\":\"vi\"", "\"role\":\"USER\"",
                    "https://lh3.googleusercontent.com/test-avatar");

            provider.subject = "profile-user-b";
            var userB = complete(app);
            var profileB = profile(app, userB.client());
            assertThat(profileB.statusCode()).isEqualTo(200);
            assertThat(profileB.body()).contains("\"preferredLanguage\":\"vi\"");
            assertThat(profileA.body()).contains("\"id\"");
            assertThat(profileB.body()).contains("\"id\"");
            String userAId = jsonString(profileA.body(), "id");
            String userBId = jsonString(profileB.body(), "id");
            assertThat(userAId).isNotEqualTo(userBId);

            var missingCsrf = patch(app, userA.client(), "{\"preferredLanguage\":\"en\"}", null);
            assertThat(missingCsrf.statusCode()).isEqualTo(403);

            String csrf = csrfToken(app, userA.client());
            var invalidLanguage = patch(app, userA.client(), "{\"preferredLanguage\":\"fr\"}", csrf);
            assertThat(invalidLanguage.statusCode()).isEqualTo(400);
            assertThat(invalidLanguage.headers().firstValue("content-type").orElse(""))
                    .contains("application/problem+json");
            var invalidTimezone = patch(app, userA.client(), "{\"timezone\":\"Not/A_Real_Zone\"}", csrf);
            assertThat(invalidTimezone.statusCode()).isEqualTo(400);
            var forged = patch(app, userA.client(), "{\"preferredLanguage\":\"en\",\"role\":\"ADMIN\","
                    + "\"userId\":\"" + userBId + "\",\"contactEmail\":\"victim@example.test\","
                    + "\"providerSubject\":\"profile-user-b\"}", csrf);
            assertThat(forged.statusCode()).isEqualTo(400);
            assertThat(forged.headers().firstValue("cache-control")).contains("no-store");

            var update = patch(app, userA.client(),
                    "{\"preferredLanguage\":\"en\",\"timezone\":\"America/Toronto\"}", csrf);
            assertThat(update.statusCode()).as(update.body()).isEqualTo(200);
            assertThat(update.headers().firstValue("cache-control")).contains("no-store");
            assertThat(update.body()).contains("\"preferredLanguage\":\"en\"", "\"timezone\":\"America/Toronto\"",
                    "\"role\":\"USER\"").doesNotContain("victim@example.test", "profile-user-b");
            var unchangedB = profile(app, userB.client());
            assertThat(unchangedB.body()).contains("\"preferredLanguage\":\"vi\"")
                    .doesNotContain("America/Toronto");

            var nested = send(userA.client(), url(app, "/api/v1/me/" + userBId), "GET", null, Map.of());
            assertThat(nested.statusCode()).isEqualTo(403);
            var foreignDelete = userA.client().send(HttpRequest.newBuilder(url(app, "/api/v1/me/" + userBId))
                    .DELETE().build(), HttpResponse.BodyHandlers.ofString());
            assertThat(foreignDelete.statusCode()).isEqualTo(403);
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class)).isEqualTo(usersBefore + 2);
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities", Long.class))
                    .isEqualTo(identitiesBefore + 2);
            assertThat(jdbc.queryForObject("SELECT preferred_language FROM users WHERE id = ?", String.class,
                    UUID.fromString(userAId))).isEqualTo("en");
            assertThat(jdbc.queryForObject("SELECT timezone FROM users WHERE id = ?", String.class,
                    UUID.fromString(userAId))).isEqualTo("America/Toronto");
            assertThat(jdbc.queryForObject("SELECT preferred_language FROM users WHERE id = ?", String.class,
                    UUID.fromString(userBId))).isEqualTo("vi");

            provider.subject = "untrusted-avatar-user";
            var unsafeAvatarUser = complete(app, TokenMode.UNTRUSTED_AVATAR);
            assertThat(profile(app, unsafeAvatarUser.client()).body()).contains("\"avatarUrl\":null");
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class)).isEqualTo(usersBefore + 3);
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities", Long.class))
                    .isEqualTo(identitiesBefore + 3);
        }
    }

    @Test
    void deletionRequiresCsrfAndFreshSameUserOidcThenRevokesEveryOwnerSession() throws Exception {
        provider.subject = "deletion-owner-a";
        try (var app = startApp("account-deletion-oidc", "10s", "30m", false)) {
            var jdbc = app.context().getBean(JdbcTemplate.class);
            var firstDevice = complete(app);
            var secondDevice = complete(app);
            UUID ownerId = jdbc.queryForObject("SELECT user_id FROM user_identities WHERE provider_subject = ?",
                    UUID.class, "deletion-owner-a");
            String withoutReauth = csrfToken(app, firstDevice.client());
            assertThat(send(firstDevice.client(), url(app, "/api/v1/me"), "DELETE", null,
                    Map.of("X-XSRF-TOKEN", withoutReauth)).statusCode()).isEqualTo(428);

            provider.subject = "deletion-owner-b";
            var otherUser = complete(app);
            provider.subject = "deletion-owner-a";

            assertThat(send(firstDevice.client(), url(app, "/api/v1/me/deletion/reauth"), "POST", "", Map.of())
                    .statusCode()).isEqualTo(403);
            String csrf = csrfToken(app, firstDevice.client());
            var started = send(firstDevice.client(), url(app, "/api/v1/me/deletion/reauth"), "POST", "",
                    Map.of("X-XSRF-TOKEN", csrf));
            assertThat(started.statusCode()).isEqualTo(200);
            assertThat(started.headers().firstValue("cache-control")).contains("no-store");
            String authorizationUrl = jsonString(started.body(), "authorizationUrl");
            provider.resetRequestEvidence();
            var authStart = send(firstDevice.client(), url(app, authorizationUrl), "GET", null, Map.of());
            assertThat(authStart.statusCode()).isEqualTo(302);
            var providerRedirect = send(firstDevice.client(),
                    URI.create(authStart.headers().firstValue("location").orElseThrow()), "GET", null, Map.of());
            assertThat(providerRedirect.statusCode()).isEqualTo(302);
            URI reauthenticationCallback = URI.create(providerRedirect.headers().firstValue("location").orElseThrow());
            assertThat(provider.lastPrompt).isEqualTo("login");
            assertThat(provider.lastMaxAge).isEqualTo("300");
            var callback = send(firstDevice.client(), reauthenticationCallback, "GET", null, Map.of());
            assertThat(callback.statusCode()).isEqualTo(302);
            assertThat(callback.headers().firstValue("location").orElseThrow())
                    .contains("/home/profile?deletion=confirm");
            assertThat(provider.pkceVerified).isTrue();

            var missingDeleteCsrf = send(firstDevice.client(), url(app, "/api/v1/me"), "DELETE", null, Map.of());
            assertThat(missingDeleteCsrf.statusCode()).isEqualTo(403);
            String deleteCsrf = csrfToken(app, firstDevice.client());
            var deleted = send(firstDevice.client(), url(app, "/api/v1/me"), "DELETE", null,
                    Map.of("X-XSRF-TOKEN", deleteCsrf));
            assertThat(deleted.statusCode()).isEqualTo(202);
            assertThat(deleted.headers().firstValue("cache-control")).contains("no-store");
            assertThat(jdbc.queryForObject("SELECT status FROM users WHERE id = ?", String.class, ownerId))
                    .isEqualTo("deleting");
            assertThat(jdbc.queryForObject("SELECT deletion_requested_at FROM users WHERE id = ?",
                    java.time.OffsetDateTime.class, ownerId)).isNotNull();
            assertThat(profile(app, firstDevice.client()).statusCode()).isEqualTo(401);
            assertThat(profile(app, secondDevice.client()).statusCode()).isEqualTo(401);
            assertThat(profile(app, otherUser.client()).statusCode()).isEqualTo(200);
        }
    }

    @Test
    void deletionReauthenticationRejectsStaleAuthTimeWithoutChangingAccountState() throws Exception {
        provider.subject = "deletion-stale-auth";
        try (var app = startApp("account-deletion-stale-auth", "10s", "30m", false)) {
            var jdbc = app.context().getBean(JdbcTemplate.class);
            var login = complete(app);
            UUID ownerId = jdbc.queryForObject("SELECT user_id FROM user_identities WHERE provider_subject = ?",
                    UUID.class, "deletion-stale-auth");
            String csrf = csrfToken(app, login.client());
            var started = send(login.client(), url(app, "/api/v1/me/deletion/reauth"), "POST", "",
                    Map.of("X-XSRF-TOKEN", csrf));
            String authorizationUrl = jsonString(started.body(), "authorizationUrl");
            provider.mode = TokenMode.STALE_AUTH_TIME;
            provider.resetRequestEvidence();
            var authStart = send(login.client(), url(app, authorizationUrl), "GET", null, Map.of());
            var providerRedirect = send(login.client(),
                    URI.create(authStart.headers().firstValue("location").orElseThrow()), "GET", null, Map.of());
            var callback = send(login.client(), URI.create(providerRedirect.headers()
                    .firstValue("location").orElseThrow()), "GET", null, Map.of());

            assertThat(callback.statusCode()).isEqualTo(302);
            assertThat(callback.headers().firstValue("location").orElseThrow())
                    .contains("/login?error=unavailable");
            assertThat(jdbc.queryForObject("SELECT status FROM users WHERE id = ?", String.class, ownerId))
                    .isEqualTo("active");
            assertThat(jdbc.queryForObject("SELECT deletion_requested_at FROM users WHERE id = ?",
                    java.time.OffsetDateTime.class, ownerId)).isNull();
        }
    }

    @Test
    void deletionReauthenticationCannotSwitchToAnotherExistingGoogleIdentity() throws Exception {
        provider.subject = "deletion-identity-a";
        try (var app = startApp("account-deletion-identity-mismatch", "10s", "30m", false)) {
            var jdbc = app.context().getBean(JdbcTemplate.class);
            var owner = complete(app);
            UUID ownerId = jdbc.queryForObject("SELECT user_id FROM user_identities WHERE provider_subject = ?",
                    UUID.class, "deletion-identity-a");
            provider.subject = "deletion-identity-b";
            var other = complete(app);
            UUID otherId = jdbc.queryForObject("SELECT user_id FROM user_identities WHERE provider_subject = ?",
                    UUID.class, "deletion-identity-b");
            String csrf = csrfToken(app, owner.client());
            var started = send(owner.client(), url(app, "/api/v1/me/deletion/reauth"), "POST", "",
                    Map.of("X-XSRF-TOKEN", csrf));
            provider.resetRequestEvidence();
            var authStart = send(owner.client(), url(app, jsonString(started.body(), "authorizationUrl")),
                    "GET", null, Map.of());
            var providerRedirect = send(owner.client(),
                    URI.create(authStart.headers().firstValue("location").orElseThrow()), "GET", null, Map.of());
            var callback = send(owner.client(), URI.create(providerRedirect.headers()
                    .firstValue("location").orElseThrow()), "GET", null, Map.of());

            assertThat(callback.headers().firstValue("location").orElseThrow()).contains("/login?error=unavailable");
            assertThat(jdbc.queryForObject("SELECT status FROM users WHERE id = ?", String.class, ownerId))
                    .isEqualTo("active");
            assertThat(jdbc.queryForObject("SELECT status FROM users WHERE id = ?", String.class, otherId))
                    .isEqualTo("active");
            assertThat(profile(app, other.client()).statusCode()).isEqualTo(200);
        }
    }

    private static void assertRejected(AppHandle app, TokenMode mode) throws Exception {
        provider.mode = mode;
        var attempt = begin(app);
        var response = send(attempt.client(), attempt.callback(), "GET", null, Map.of());
        assertThat(response.statusCode()).isEqualTo(302);
        assertThat(response.headers().firstValue("location").orElseThrow()).contains("/login?error=oauth");
        assertThat(profile(app, attempt.client()).statusCode()).isEqualTo(401);
    }

    private static LoginResult complete(AppHandle app) throws Exception {
        return complete(app, "/oauth2/authorization/google");
    }

    private static LoginResult complete(AppHandle app, String initiationPath) throws Exception {
        return complete(app, initiationPath, TokenMode.VALID);
    }

    private static LoginResult complete(AppHandle app, TokenMode mode) throws Exception {
        return complete(app, "/oauth2/authorization/google", mode);
    }

    private static LoginResult complete(AppHandle app, String initiationPath, TokenMode mode) throws Exception {
        provider.mode = mode;
        var attempt = begin(app, initiationPath);
        String csrfBeforeLogin = csrfToken(app, attempt.client());
        var response = send(attempt.client(), attempt.callback(), "GET", null, Map.of());
        assertThat(response.statusCode()).isEqualTo(302);
        assertThat(response.headers().firstValue("location")).contains("http://localhost:3000/home");
        assertThat(csrfToken(app, attempt.client())).isNotEqualTo(csrfBeforeLogin);
        return new LoginResult(attempt.client(), attempt.initialSession(), sessionCookie(attempt.cookies()),
                attempt.callback());
    }

    private static LoginAttempt begin(AppHandle app) throws Exception {
        return begin(app, "/oauth2/authorization/google");
    }

    private static LoginAttempt begin(AppHandle app, String initiationPath) throws Exception {
        provider.resetRequestEvidence();
        var cookies = new CookieManager(null, CookiePolicy.ACCEPT_ALL);
        var client = HttpClient.newBuilder().cookieHandler(cookies).followRedirects(HttpClient.Redirect.NEVER).build();
        var start = send(client, url(app, initiationPath), "GET", null, Map.of());
        assertThat(start.statusCode()).isEqualTo(302);
        SessionCookie initialSession = sessionCookie(cookies);
        var authorization = send(client, URI.create(start.headers().firstValue("location").orElseThrow()), "GET", null,
                Map.of());
        assertThat(authorization.statusCode()).isEqualTo(302);
        return new LoginAttempt(client, cookies, initialSession,
                URI.create(authorization.headers().firstValue("location").orElseThrow()));
    }

    private static HttpResponse<String> profile(AppHandle app, HttpClient client) throws Exception {
        return send(client, url(app, "/api/v1/me"), "GET", null, Map.of());
    }

    private static void assertProviderTokensAreNotPersisted(AppHandle app) {
        var jdbc = app.context().getBean(JdbcTemplate.class);
        var attributes = jdbc.query("SELECT ATTRIBUTE_BYTES FROM SPRING_SESSION_ATTRIBUTES",
                (resultSet, row) -> resultSet.getBytes(1));
        assertThat(attributes).allSatisfy(bytes -> {
            String serialized = new String(bytes, StandardCharsets.ISO_8859_1);
            assertThat(serialized).doesNotContain("discarded-test-token", provider.lastIdToken);
        });
        var clients = app.context().getBean(OAuth2AuthorizedClientService.class);
        Object authorizedClient = clients.loadAuthorizedClient("google", provider.subject);
        assertThat(authorizedClient).isNull();
    }

    private static String csrfToken(AppHandle app, HttpClient client) throws Exception {
        var response = send(client, url(app, "/api/v1/auth/csrf"), "GET", null, Map.of());
        assertThat(response.statusCode()).isEqualTo(200);
        var match = java.util.regex.Pattern.compile("\\\"token\\\":\\\"([^\\\"]+)\\\"").matcher(response.body());
        assertThat(match.find()).isTrue();
        return match.group(1);
    }

    private static HttpResponse<String> patch(AppHandle app, HttpClient client, String body, String csrf)
            throws Exception {
        var headers = new LinkedHashMap<String, String>();
        headers.put("Content-Type", "application/json");
        if (csrf != null) headers.put("X-XSRF-TOKEN", csrf);
        return send(client, url(app, "/api/v1/me"), "PATCH", body, headers);
    }

    private static String jsonString(String json, String field) {
        var match = java.util.regex.Pattern.compile("\\\"" + field + "\\\":\\\"([^\\\"]+)\\\"")
                .matcher(json);
        if (!match.find()) throw new AssertionError("Missing JSON string field " + field);
        return match.group(1);
    }

    private static HttpResponse<String> send(HttpClient client, URI uri, String method, String body,
            Map<String, String> headers) throws Exception {
        var builder = HttpRequest.newBuilder(uri);
        headers.forEach(builder::header);
        if ("POST".equals(method)) builder.POST(HttpRequest.BodyPublishers.ofString(body == null ? "" : body));
        else if ("PATCH".equals(method)) builder.method("PATCH", HttpRequest.BodyPublishers.ofString(body == null ? "" : body));
        else if ("DELETE".equals(method)) builder.DELETE();
        else builder.GET();
        return client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    private static HttpClient staleClient(SessionCookie session) {
        var manager = new CookieManager(null, CookiePolicy.ACCEPT_ALL);
        var cookie = new HttpCookie(session.name(), session.value());
        cookie.setPath("/");
        manager.getCookieStore().add(URI.create("http://localhost"), cookie);
        return HttpClient.newBuilder().cookieHandler(manager).followRedirects(HttpClient.Redirect.NEVER).build();
    }

    private static SessionCookie sessionCookie(CookieManager manager) {
        return manager.getCookieStore().getCookies().stream()
                .filter(cookie -> "tenglish-session".equals(cookie.getName())
                        || "__Host-tenglish-session".equals(cookie.getName())
                        || "SESSION".equals(cookie.getName()) || "JSESSIONID".equals(cookie.getName()))
                .map(cookie -> new SessionCookie(cookie.getName(), cookie.getValue()))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Expected a session cookie, found "
                        + manager.getCookieStore().getCookies()));
    }

    private static URI replaceQueryParameter(URI uri, String name, String value) {
        var params = query(uri.getRawQuery());
        params.put(name, value);
        return URI.create(uri.getScheme() + "://" + uri.getAuthority() + uri.getPath() + "?" + form(params));
    }

    private static URI url(AppHandle app, String path) {
        return URI.create("http://localhost:" + app.port() + path);
    }

    private static AppHandle startApp(String databaseName, String absoluteTimeout, String idleTimeout) {
        return startApp(databaseName, absoluteTimeout, idleTimeout, true);
    }

    private static AppHandle startApp(String databaseName, String absoluteTimeout, String idleTimeout,
            boolean adminEnrollment) {
        return startApp(databaseName, absoluteTimeout, idleTimeout, adminEnrollment, false);
    }

    private static AppHandle startApp(String databaseName, String absoluteTimeout, String idleTimeout,
            boolean adminEnrollment, boolean productionCookie) {
        var arguments = new ArrayList<>(List.of(
                "--server.port=0",
                "--spring.security.oauth2.client.provider.google.issuer-uri=" + provider.issuer(),
                "--spring.security.oauth2.client.registration.google.client-id=controlled-client",
                "--spring.security.oauth2.client.registration.google.client-secret=controlled-secret",
                "--spring.security.oauth2.client.registration.google.redirect-uri={baseUrl}/login/oauth2/code/{registrationId}",
                "--app.google-oauth-configured=true",
                "--app.admin.enrollment-enabled=" + adminEnrollment,
                "--app.admin.enrollment-subject=admin-subject",
                "--app.session.absolute-timeout=" + absoluteTimeout,
                "--spring.session.timeout=" + idleTimeout,
                "--server.servlet.session.cookie.name="
                        + (productionCookie ? "__Host-tenglish-session" : "tenglish-session"),
                "--server.servlet.session.cookie.secure=" + productionCookie,
                "--server.servlet.session.cookie.max-age=" + absoluteTimeout,
                "--app.public-origin=http://localhost:3000",
                "--debug=false",
                "--logging.level.root=WARN",
                "--spring.main.banner-mode=off"));
        if (System.getenv("TEST_DB_URL") == null) {
            arguments.add("--spring.datasource.url=jdbc:h2:mem:tenglish-" + databaseName
                    + ";MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DATABASE_TO_LOWER=TRUE");
        }
        ConfigurableApplicationContext context = new SpringApplicationBuilder(
                TEnglishApiApplication.class, ControlledClockConfiguration.class)
                .web(WebApplicationType.SERVLET).profiles("test")
                .run(arguments.toArray(String[]::new));
        int port = ((WebServerApplicationContext) context).getWebServer().getPort();
        return new AppHandle(context, port);
    }

    private record AppHandle(ConfigurableApplicationContext context, int port) implements AutoCloseable {
        MutableClock clock() { return context.getBean(MutableClock.class); }
        @Override public void close() { context.close(); }
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class ControlledClockConfiguration {
        @Bean @Primary MutableClock controlledClock() { return new MutableClock(Instant.now()); }
    }

    static final class MutableClock extends Clock {
        private final AtomicReference<Instant> instant;
        MutableClock(Instant instant) { this.instant = new AtomicReference<>(instant); }
        void advance(Duration duration) { instant.updateAndGet(value -> value.plus(duration)); }
        @Override public ZoneId getZone() { return ZoneId.of("UTC"); }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return instant.get(); }
    }

    private record SessionCookie(String name, String value) {}
    private record LoginAttempt(HttpClient client, CookieManager cookies, SessionCookie initialSession, URI callback) {}
    private record LoginResult(HttpClient client, SessionCookie initialSession, SessionCookie authenticatedSession,
            URI callback) {}
    private enum TokenMode {
        VALID, WRONG_NONCE, WRONG_AUDIENCE, WRONG_ISSUER, EXPIRED, BAD_SIGNATURE, PROVIDER_OUTAGE, OVERSIZED_PROFILE,
        UNTRUSTED_AVATAR, STALE_AUTH_TIME
    }

    private static final class ControlledOidcProvider implements AutoCloseable {
        private final RSAKey signingKey;
        private final RSAKey attackerKey;
        private final Map<String, AuthorizationRequest> codes = new ConcurrentHashMap<>();
        private HttpServer server;
        private volatile TokenMode mode = TokenMode.VALID;
        private volatile String subject = "admin-subject";
        private volatile boolean pkceVerified;
        private volatile String lastIdToken;
        private volatile String lastPrompt;
        private volatile String lastMaxAge;

        ControlledOidcProvider() throws Exception {
            signingKey = new RSAKeyGenerator(2048).keyID("controlled-key").generate();
            attackerKey = new RSAKeyGenerator(2048).keyID("attacker-key").generate();
        }

        void start() throws IOException {
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            server.createContext("/.well-known/openid-configuration", this::discovery);
            server.createContext("/jwks", this::jwks);
            server.createContext("/authorize", this::authorize);
            server.createContext("/token", this::token);
            server.start();
        }

        String issuer() { return "http://127.0.0.1:" + server.getAddress().getPort(); }
        void resetRequestEvidence() { pkceVerified = false; lastPrompt = null; lastMaxAge = null; }

        private void discovery(HttpExchange exchange) throws IOException {
            json(exchange, 200, "{\"issuer\":\"" + issuer() + "\",\"authorization_endpoint\":\"" + issuer()
                    + "/authorize\",\"token_endpoint\":\"" + issuer() + "/token\",\"jwks_uri\":\"" + issuer()
                    + "/jwks\",\"response_types_supported\":[\"code\"],\"subject_types_supported\":[\"public\"],"
                    + "\"id_token_signing_alg_values_supported\":[\"RS256\"],\"scopes_supported\":[\"openid\",\"profile\",\"email\"],"
                    + "\"token_endpoint_auth_methods_supported\":[\"client_secret_basic\"]}");
        }

        private void jwks(HttpExchange exchange) throws IOException {
            json(exchange, 200, "{\"keys\":[" + signingKey.toPublicJWK().toJSONString() + "]}");
        }

        private void authorize(HttpExchange exchange) throws IOException {
            var params = query(exchange.getRequestURI().getRawQuery());
            if (!"S256".equals(params.get("code_challenge_method")) || params.get("nonce") == null
                    || params.get("state") == null) {
                text(exchange, 400, "invalid authorization request");
                return;
            }
            lastPrompt = params.get("prompt");
            lastMaxAge = params.get("max_age");
            String code = UUID.randomUUID().toString();
            codes.put(code, new AuthorizationRequest(params.get("nonce"), params.get("code_challenge"),
                    params.get("redirect_uri")));
            String location = params.get("redirect_uri") + "?code=" + encode(code) + "&state=" + encode(params.get("state"));
            exchange.getResponseHeaders().add("Location", location);
            exchange.sendResponseHeaders(302, -1);
            exchange.close();
        }

        private void token(HttpExchange exchange) throws IOException {
            var params = query(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            var request = codes.remove(params.get("code"));
            if (request == null || !request.redirectUri().equals(params.get("redirect_uri"))
                    || !request.challenge().equals(s256(params.get("code_verifier")))) {
                json(exchange, 400, "{\"error\":\"invalid_grant\"}");
                return;
            }
            pkceVerified = true;
            if (mode == TokenMode.PROVIDER_OUTAGE) {
                json(exchange, 503, "{\"error\":\"temporarily_unavailable\"}");
                return;
            }
            try {
                String token = idToken(request.nonce());
                lastIdToken = token;
                json(exchange, 200, "{\"access_token\":\"discarded-test-token\",\"token_type\":\"Bearer\","
                        + "\"expires_in\":300,\"scope\":\"openid profile email\",\"id_token\":\"" + token + "\"}");
            } catch (Exception exception) {
                throw new IOException(exception);
            }
        }

        private String idToken(String expectedNonce) throws Exception {
            Instant now = Instant.now();
            String issuer = mode == TokenMode.WRONG_ISSUER ? issuer() + "/untrusted" : issuer();
            String audience = mode == TokenMode.WRONG_AUDIENCE ? "other-client" : "controlled-client";
            String nonce = mode == TokenMode.WRONG_NONCE ? "wrong-nonce" : expectedNonce;
            Instant expiry = mode == TokenMode.EXPIRED ? now.minusSeconds(300) : now.plusSeconds(300);
            var claims = new JWTClaimsSet.Builder().issuer(issuer).subject(subject).audience(audience)
                    .issueTime(Date.from(now.minusSeconds(1))).expirationTime(Date.from(expiry)).claim("nonce", nonce)
                    .claim("email", "admin@example.test").claim("email_verified", true)
                    .claim("name", mode == TokenMode.OVERSIZED_PROFILE ? "x".repeat(300) : "Controlled Admin")
                    .claim("picture", mode == TokenMode.UNTRUSTED_AVATAR
                            ? "https://attacker.example/avatar.svg" : "https://lh3.googleusercontent.com/test-avatar")
                    .claim("auth_time", Date.from(mode == TokenMode.STALE_AUTH_TIME ? now.minusSeconds(600) : now))
                    .build();
            RSAKey key = mode == TokenMode.BAD_SIGNATURE ? attackerKey : signingKey;
            var jwt = new SignedJWT(new com.nimbusds.jose.JWSHeader.Builder(JWSAlgorithm.RS256).keyID(key.getKeyID()).build(),
                    claims);
            jwt.sign(new RSASSASigner(key));
            return jwt.serialize();
        }

        @Override public void close() { if (server != null) server.stop(0); }
        private record AuthorizationRequest(String nonce, String challenge, String redirectUri) {}
    }

    private static Map<String, String> query(String encoded) {
        var result = new LinkedHashMap<String, String>();
        if (encoded == null || encoded.isBlank()) return result;
        for (String pair : encoded.split("&")) {
            String[] parts = pair.split("=", 2);
            result.put(decode(parts[0]), parts.length == 2 ? decode(parts[1]) : "");
        }
        return result;
    }

    private static String form(Map<String, String> values) {
        return values.entrySet().stream().map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue()))
                .collect(java.util.stream.Collectors.joining("&"));
    }

    private static String encode(String value) { return URLEncoder.encode(value, StandardCharsets.UTF_8); }
    private static String decode(String value) { return URLDecoder.decode(value, StandardCharsets.UTF_8); }
    private static String s256(String verifier) {
        try {
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII)));
        } catch (Exception exception) {
            throw new IllegalStateException(exception);
        }
    }

    private static void json(HttpExchange exchange, int status, String body) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        text(exchange, status, body);
    }

    private static void text(HttpExchange exchange, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
        exchange.close();
    }
}
