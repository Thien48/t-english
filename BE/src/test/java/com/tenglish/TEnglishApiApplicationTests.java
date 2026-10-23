package com.tenglish;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class TEnglishApiApplicationTests {
    @LocalServerPort
    private int port;

    private final HttpClient client = HttpClient.newHttpClient();

    private HttpResponse<String> get(String path) throws Exception {
        return client.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).GET().build(),
                HttpResponse.BodyHandlers.ofString());
    }

    @Test
    void returnsSeededSoundsWithAllThreeLanguages() throws Exception {
        var response = get("/api/v1/ipa/sounds");
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("/iː/", "/θ/", "instructions", "\"en\"", "\"vi\"", "\"es\"");
    }

    @Test
    void filtersByCategory() throws Exception {
        var response = get("/api/v1/ipa/sounds?category=CONSONANT");
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("/θ/", "CONSONANT").doesNotContain("VOWEL", "/iː/");
    }

    @Test
    void returnsSoundDetail() throws Exception {
        var response = get("/api/v1/ipa/sounds/1");
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("/iː/", "green");
    }

    @Test
    void returnsProblemDetailForMissingSound() throws Exception {
        var response = get("/api/v1/ipa/sounds/99999");
        assertThat(response.statusCode()).isEqualTo(404);
        assertThat(response.headers().firstValue("content-type").orElse("")).contains("application/problem+json");
        assertThat(response.body()).contains("IPA sound not found");
    }

    @Test
    void rejectsUnknownCategory() throws Exception {
        assertThat(get("/api/v1/ipa/sounds?category=UNKNOWN").statusCode()).isEqualTo(400);
    }

    @Test
    void exposesHealthEndpoint() throws Exception {
        var response = get("/actuator/health");
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("UP");
    }

    @Test
    void allowsConfiguredFrontendOrigin() throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/v1/ipa/sounds"))
                .header("Origin", "http://localhost:3000")
                .header("Access-Control-Request-Method", "GET")
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build();
        var response = client.send(request, HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.headers().firstValue("access-control-allow-origin")).contains("http://localhost:3000");
    }

    @Test
    void rejectsUnconfiguredOrigin() throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/v1/ipa/sounds"))
                .header("Origin", "https://untrusted.example").GET().build();
        var response = client.send(request, HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(403);
        assertThat(response.headers().firstValue("access-control-allow-origin")).isEmpty();
    }

    @Test
    void rejectsAnonymousPrivateProfileWithProblemDetails() throws Exception {
        var response = get("/api/v1/me");
        assertThat(response.statusCode()).isEqualTo(401);
        assertThat(response.headers().firstValue("content-type").orElse("")).contains("application/problem+json");
        assertThat(response.headers().firstValue("cache-control")).contains("no-store");
        assertThat(response.body()).contains("\"status\":401", "\"title\":\"Authentication required\"");
    }

    @Test
    void exposesCsrfBootstrapWithoutExposingAuthentication() throws Exception {
        var response = get("/api/v1/auth/csrf");
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("X-XSRF-TOKEN", "token");
        assertThat(response.headers().firstValue("cache-control")).contains("no-store");
    }

    @Test
    void rejectsLogoutWithoutCsrf() throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/logout"))
                .POST(HttpRequest.BodyPublishers.noBody()).build();
        var response = client.send(request, HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(403);
        assertThat(response.headers().firstValue("content-type").orElse("")).contains("application/problem+json");
        assertThat(response.headers().firstValue("cache-control")).contains("no-store");
        assertThat(response.body()).contains("\"status\":403", "\"title\":\"Access denied\"");
    }

    @Test
    void redirectsUnconfiguredGoogleLoginToSafeLocalError() throws Exception {
        var response = get("/oauth2/authorization/google");
        assertThat(response.statusCode()).isEqualTo(302);
        assertThat(response.headers().firstValue("location"))
                .contains("http://localhost:3000/login?error=configuration");
    }
}
