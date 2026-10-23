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
import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;

class AdminOidcProtocolTests {
    private static ControlledOidcProvider provider;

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
            assertThat(login.authenticatedSession().name()).isEqualTo("SESSION");
            assertThat(login.initialSession().value()).isNotEqualTo(login.authenticatedSession().value());
            assertThat(provider.pkceVerified).isTrue();
            assertThat(profile(app, login.client()).statusCode()).isEqualTo(200);
            assertThat(profile(app, login.client()).headers().firstValue("cache-control")).contains("no-store");
            assertProviderTokensAreNotPersisted(app);

            var replay = send(login.client(), login.callback(), "GET", null, Map.of());
            assertThat(replay.statusCode()).isEqualTo(302);
            assertThat(replay.headers().firstValue("location").orElseThrow()).contains("/login?error=oauth");

            SessionCookie durableSession = login.authenticatedSession();
            app.close();
            try (var restarted = startApp("restart", "10s", "30m")) {
                assertThat(profile(restarted, login.client()).statusCode()).isEqualTo(200);
                String csrf = csrfToken(restarted, login.client());
                var logout = send(login.client(), url(restarted, "/logout"), "POST", "",
                        Map.of("X-XSRF-TOKEN", csrf));
                assertThat(logout.statusCode()).isEqualTo(204);
                assertThat(profile(restarted, staleClient(durableSession)).statusCode()).isEqualTo(401);
            }
        }

        try (var absoluteApp = startApp("absolute", "1s", "30m")) {
            var login = complete(absoluteApp);
            Thread.sleep(1200);
            assertThat(profile(absoluteApp, login.client()).statusCode()).isEqualTo(401);
        }

        try (var idleApp = startApp("idle", "10s", "1s")) {
            var login = complete(idleApp);
            Thread.sleep(1200);
            assertThat(profile(idleApp, login.client()).statusCode()).isEqualTo(401);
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
        provider.mode = TokenMode.VALID;
        var attempt = begin(app);
        var response = send(attempt.client(), attempt.callback(), "GET", null, Map.of());
        assertThat(response.statusCode()).isEqualTo(302);
        assertThat(response.headers().firstValue("location")).contains("http://localhost:3000/home");
        return new LoginResult(attempt.client(), attempt.initialSession(), sessionCookie(attempt.cookies()),
                attempt.callback());
    }

    private static LoginAttempt begin(AppHandle app) throws Exception {
        provider.resetRequestEvidence();
        var cookies = new CookieManager(null, CookiePolicy.ACCEPT_ALL);
        var client = HttpClient.newBuilder().cookieHandler(cookies).followRedirects(HttpClient.Redirect.NEVER).build();
        var start = send(client, url(app, "/oauth2/authorization/google"), "GET", null, Map.of());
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
    }

    private static String csrfToken(AppHandle app, HttpClient client) throws Exception {
        var response = send(client, url(app, "/api/v1/auth/csrf"), "GET", null, Map.of());
        assertThat(response.statusCode()).isEqualTo(200);
        var match = java.util.regex.Pattern.compile("\\\"token\\\":\\\"([^\\\"]+)\\\"").matcher(response.body());
        assertThat(match.find()).isTrue();
        return match.group(1);
    }

    private static HttpResponse<String> send(HttpClient client, URI uri, String method, String body,
            Map<String, String> headers) throws Exception {
        var builder = HttpRequest.newBuilder(uri);
        headers.forEach(builder::header);
        if ("POST".equals(method)) builder.POST(HttpRequest.BodyPublishers.ofString(body == null ? "" : body));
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
                .filter(cookie -> "SESSION".equals(cookie.getName()) || "JSESSIONID".equals(cookie.getName()))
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
        var arguments = new ArrayList<>(List.of(
                "--server.port=0",
                "--spring.security.oauth2.client.provider.google.issuer-uri=" + provider.issuer(),
                "--spring.security.oauth2.client.registration.google.client-id=controlled-client",
                "--spring.security.oauth2.client.registration.google.client-secret=controlled-secret",
                "--spring.security.oauth2.client.registration.google.redirect-uri={baseUrl}/login/oauth2/code/{registrationId}",
                "--app.google-oauth-configured=true",
                "--app.admin.enrollment-enabled=true",
                "--app.admin.enrollment-subject=admin-subject",
                "--app.admin.absolute-timeout=" + absoluteTimeout,
                "--spring.session.timeout=" + idleTimeout,
                "--app.public-origin=http://localhost:3000",
                "--debug=false",
                "--logging.level.root=WARN",
                "--spring.main.banner-mode=off"));
        if (System.getenv("TEST_DB_URL") == null) {
            arguments.add("--spring.datasource.url=jdbc:h2:mem:tenglish-" + databaseName
                    + ";MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DATABASE_TO_LOWER=TRUE");
        }
        ConfigurableApplicationContext context = new SpringApplicationBuilder(TEnglishApiApplication.class)
                .web(WebApplicationType.SERVLET).profiles("test")
                .run(arguments.toArray(String[]::new));
        int port = ((WebServerApplicationContext) context).getWebServer().getPort();
        return new AppHandle(context, port);
    }

    private record AppHandle(ConfigurableApplicationContext context, int port) implements AutoCloseable {
        @Override public void close() { context.close(); }
    }

    private record SessionCookie(String name, String value) {}
    private record LoginAttempt(HttpClient client, CookieManager cookies, SessionCookie initialSession, URI callback) {}
    private record LoginResult(HttpClient client, SessionCookie initialSession, SessionCookie authenticatedSession,
            URI callback) {}
    private enum TokenMode { VALID, WRONG_NONCE, WRONG_AUDIENCE, WRONG_ISSUER, EXPIRED, BAD_SIGNATURE }

    private static final class ControlledOidcProvider implements AutoCloseable {
        private final RSAKey signingKey;
        private final RSAKey attackerKey;
        private final Map<String, AuthorizationRequest> codes = new ConcurrentHashMap<>();
        private HttpServer server;
        private volatile TokenMode mode = TokenMode.VALID;
        private volatile boolean pkceVerified;
        private volatile String lastIdToken;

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
        void resetRequestEvidence() { pkceVerified = false; }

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
            var claims = new JWTClaimsSet.Builder().issuer(issuer).subject("admin-subject").audience(audience)
                    .issueTime(Date.from(now.minusSeconds(1))).expirationTime(Date.from(expiry)).claim("nonce", nonce)
                    .claim("email", "admin@example.test").claim("email_verified", true).claim("name", "Controlled Admin")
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
