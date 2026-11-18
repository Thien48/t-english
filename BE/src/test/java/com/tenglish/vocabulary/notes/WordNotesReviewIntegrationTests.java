package com.tenglish.vocabulary.notes;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import com.tenglish.account.service.*;
import com.tenglish.dictionary.HttpDictionaryProvider;
import com.tenglish.dictionary.WordProblem;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.*;
import java.util.concurrent.*;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.session.*;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import tools.jackson.databind.ObjectMapper;

/** VOCAB-008: due count, due-only queue and SM-2 rating, scoped to the owner (docs/migrations/0015). */
@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
class WordNotesReviewIntegrationTests {
    @Autowired MockMvc mvc; @Autowired JdbcTemplate jdbc; @Autowired Clock clock;
    @Autowired WordNotesService service; @Autowired AccountDeletionService deletion; @Autowired ObjectMapper mapper;
    @Autowired FindByIndexNameSessionRepository<? extends Session> sessions;
    @MockitoBean HttpDictionaryProvider provider;
    UUID a, b;
    static final String BODY = """
      {"term":"Journey","ipa":"","meaningEn":"a trip","meaningVi":"chuyến đi","meaningEs":"viaje","example":"","sourceTitle":"","sourceUrl":"","licenseName":"","licenseUrl":"","translationSource":"authored"}
      """;
    @BeforeEach void fixtures() { a = createUser(); b = createUser(); }
    @AfterEach void cleanup() { jdbc.update("DELETE FROM users WHERE id IN (?,?)", a, b); }
    UUID createUser() { UUID id = UUID.randomUUID(); jdbc.update("INSERT INTO users(id,preferred_language,status,created_at,updated_at) VALUES(?,'vi','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)", id); return id; }
    WordNotesService.Note save(UUID owner, String term) { return service.save(owner, WordData.parse(mapper.readTree(BODY.replace("Journey", term)))).note(); }
    LocalDate today() { return clock.instant().atZone(ZoneOffset.UTC).toLocalDate(); }
    String rating(String value) { return "{\"rating\":\"" + value + "\"}"; }

    @Test void newWordsAreDueAndRatingMovesThemForward() throws Exception {
        var note = save(a, "journey");
        assertThat(note.reviewDueOn()).isEqualTo(today());
        mvc.perform(get("/api/v1/me/word-notes/review/summary").with(asUser(a))).andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
            .andExpect(jsonPath("$.dueToday").value(1)).andExpect(jsonPath("$.total").value(1)).andExpect(jsonPath("$.today").value(today().toString()));
        mvc.perform(get("/api/v1/me/word-notes/review").with(asUser(a))).andExpect(status().isOk())
            .andExpect(jsonPath("$.items.length()").value(1)).andExpect(jsonPath("$.items[0].note.id").value(note.id().toString()))
            .andExpect(jsonPath("$.items[0].reviewPreview.again").value(1)).andExpect(jsonPath("$.items[0].reviewPreview.good").value(1));
        String path = "/api/v1/me/word-notes/" + note.id() + "/review";
        mvc.perform(post(path).with(asUser(a)).with(csrf()).contentType("application/json").content(rating("good"))).andExpect(status().isOk())
            .andExpect(header().string("Cache-Control", "no-store")).andExpect(jsonPath("$.reviewIntervalDays").value(1))
            .andExpect(jsonPath("$.reviewRepetitions").value(1)).andExpect(jsonPath("$.reviewDueOn").value(today().plusDays(1).toString()));
        // A second submit for the same card (double click, stale tab) is refused and changes nothing.
        mvc.perform(post(path).with(asUser(a)).with(csrf()).contentType("application/json").content(rating("again"))).andExpect(status().isConflict())
            .andExpect(content().contentTypeCompatibleWith("application/problem+json"));
        mvc.perform(get("/api/v1/me/word-notes/review/summary").with(asUser(a))).andExpect(jsonPath("$.dueToday").value(0)).andExpect(jsonPath("$.total").value(1));
        mvc.perform(get("/api/v1/me/word-notes/review").with(asUser(a))).andExpect(jsonPath("$.items").isEmpty());
        assertThat(jdbc.queryForObject("SELECT review_lapses FROM word_notes WHERE id=?", Integer.class, note.id())).isZero();
        assertThat(jdbc.queryForObject("SELECT last_reviewed_at IS NOT NULL FROM word_notes WHERE id=?", Boolean.class, note.id())).isTrue();

        // A word due in the past with two repetitions moves by interval x ease: 6 x 2.5 = 15 days.
        jdbc.update("UPDATE word_notes SET review_due_on=?,review_repetitions=2,review_interval_days=6 WHERE id=?", java.sql.Date.valueOf(today().minusDays(3)), note.id());
        mvc.perform(post(path).with(asUser(a)).with(csrf()).contentType("application/json").content(rating("good"))).andExpect(status().isOk())
            .andExpect(jsonPath("$.reviewIntervalDays").value(15)).andExpect(jsonPath("$.reviewDueOn").value(today().plusDays(15).toString()));
    }

    @Test void queueServesOnlyDueWordsOldestFirstWithinBounds() throws Exception {
        var first = save(a, "apple"); var second = save(a, "book"); var later = save(a, "camera");
        jdbc.update("UPDATE word_notes SET review_due_on=? WHERE id=?", java.sql.Date.valueOf(today().minusDays(2)), second.id());
        jdbc.update("UPDATE word_notes SET review_due_on=? WHERE id=?", java.sql.Date.valueOf(today().plusDays(1)), later.id());
        mvc.perform(get("/api/v1/me/word-notes/review").with(asUser(a))).andExpect(jsonPath("$.items.length()").value(2))
            .andExpect(jsonPath("$.items[0].note.id").value(second.id().toString())).andExpect(jsonPath("$.items[1].note.id").value(first.id().toString()))
            .andExpect(jsonPath("$.dueToday").value(2));
        mvc.perform(get("/api/v1/me/word-notes/review").param("size", "1").with(asUser(a))).andExpect(jsonPath("$.items.length()").value(1)).andExpect(jsonPath("$.dueToday").value(2));
        for (String size : List.of("0", "51", "-1"))
            mvc.perform(get("/api/v1/me/word-notes/review").param("size", size).with(asUser(a))).andExpect(status().isBadRequest());
    }

    @Test void ownershipAuthenticationCsrfAndStrictRatings() throws Exception {
        var note = save(a, "journey"); String path = "/api/v1/me/word-notes/" + note.id() + "/review";
        mvc.perform(get("/api/v1/me/word-notes/review/summary")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/me/word-notes/review")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/me/word-notes/review/summary").with(user("admin").roles("ADMIN"))).andExpect(status().isForbidden());
        mvc.perform(post(path).with(csrf()).contentType("application/json").content(rating("good"))).andExpect(status().isUnauthorized());
        mvc.perform(post(path).with(asUser(a)).contentType("application/json").content(rating("good"))).andExpect(status().isForbidden());
        mvc.perform(post(path).with(asUser(a)).with(csrf().useInvalidToken()).contentType("application/json").content(rating("good"))).andExpect(status().isForbidden());
        // User B sees nothing of User A's words and cannot rate them.
        mvc.perform(get("/api/v1/me/word-notes/review/summary").with(asUser(b))).andExpect(jsonPath("$.dueToday").value(0)).andExpect(jsonPath("$.total").value(0));
        mvc.perform(get("/api/v1/me/word-notes/review").with(asUser(b))).andExpect(jsonPath("$.items").isEmpty());
        mvc.perform(post(path).with(asUser(b)).with(csrf()).contentType("application/json").content(rating("good"))).andExpect(status().isNotFound());
        mvc.perform(post("/api/v1/me/word-notes/" + UUID.randomUUID() + "/review").with(asUser(a)).with(csrf()).contentType("application/json").content(rating("good"))).andExpect(status().isNotFound());
        for (String body : List.of("null", "[]", "{}", "{\"rating\":\"perfect\"}", "{\"rating\":\"Good\"}", "{\"rating\":3}", "{\"rating\":\"good\",\"dueOn\":\"2099-01-01\"}", "{\"rating\":null}"))
            mvc.perform(post(path).with(asUser(a)).with(csrf()).contentType("application/json").content(body)).andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"));
        mvc.perform(post("/api/v1/me/word-notes/not-a-uuid/review").with(asUser(a)).with(csrf()).contentType("application/json").content(rating("good"))).andExpect(status().isBadRequest());
        mvc.perform(post(path).with(asUser(a)).with(csrf()).contentType("application/json").content("x".repeat(65537))).andExpect(status().isPayloadTooLarge());
        var untouched = service.get(a, note.id());
        assertThat(untouched.reviewRepetitions()).isZero(); assertThat(untouched.reviewDueOn()).isEqualTo(today());
    }

    @Test void concurrentRatingsApplyOnceAndDeletionStopsReviews() throws Exception {
        var note = save(a, "journey");
        var outcomes = new ArrayList<String>();
        try (var pool = Executors.newFixedThreadPool(4)) {
            var futures = new ArrayList<Future<String>>();
            for (int i = 0; i < 4; i++) futures.add(pool.submit(() -> {
                try { service.review(a, note.id().toString(), ReviewSchedule.Rating.GOOD); return "ok"; }
                catch (WordProblem conflict) { return String.valueOf(conflict.status().value()); }
            }));
            for (var future : futures) outcomes.add(future.get(10, TimeUnit.SECONDS));
        }
        assertThat(outcomes).containsOnlyOnce("ok").contains("409");
        assertThat(service.get(a, note.id()).reviewRepetitions()).isEqualTo(1);
        jdbc.update("UPDATE word_notes SET review_due_on=? WHERE id=?", java.sql.Date.valueOf(today()), note.id());
        deletion.requestDeletion(a);
        assertThatThrownBy(() -> service.review(a, note.id().toString(), ReviewSchedule.Rating.GOOD)).isInstanceOf(LocalAccountUnavailableException.class);
        assertThatThrownBy(() -> service.reviewSummary(a)).isInstanceOf(LocalAccountUnavailableException.class);
        jdbc.update("DELETE FROM users WHERE id=?", a);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM word_notes WHERE id=?", Integer.class, note.id())).isZero();
    }

    @Test void todayFollowsTheProfileTimeZoneAndFallsBackToUtc() {
        jdbc.update("UPDATE users SET timezone='Pacific/Kiritimati' WHERE id=?", a);
        assertThat(service.today(a)).isEqualTo(clock.instant().atZone(ZoneId.of("Pacific/Kiritimati")).toLocalDate());
        jdbc.update("UPDATE users SET timezone='Not/AZone' WHERE id=?", a);
        assertThat(service.today(a)).isEqualTo(today());
        // A word due "tomorrow" in UTC+14 can already be due there while it is not yet due in UTC.
        var note = save(b, "harbor");
        jdbc.update("UPDATE word_notes SET review_due_on=? WHERE id=?", java.sql.Date.valueOf(clock.instant().atZone(ZoneId.of("Pacific/Kiritimati")).toLocalDate()), note.id());
        jdbc.update("UPDATE users SET timezone='Pacific/Kiritimati' WHERE id=?", b);
        assertThat(service.reviewSummary(b).dueToday()).isEqualTo(1);
    }

    private RequestPostProcessor asUser(UUID id) {
        var principal = new LocalUserPrincipal(id, Set.of(ApplicationRole.USER));
        var auth = UsernamePasswordAuthenticationToken.authenticated(principal, null, List.of(new SimpleGrantedAuthority("ROLE_USER")));
        return request -> {
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            var repository = sessionRepository();
            var session = repository.createSession();
            session.setAttribute("SPRING_SECURITY_CONTEXT", context);
            session.setAttribute("T_ENGLISH_AUTHENTICATED_AT", clock.instant().toEpochMilli());
            repository.save(session);
            var cookie = new Cookie("SESSION", Base64.getUrlEncoder().withoutPadding().encodeToString(session.getId().getBytes(StandardCharsets.UTF_8)));
            var cookies = new ArrayList<Cookie>();
            if (request.getCookies() != null) cookies.addAll(Arrays.asList(request.getCookies()));
            cookies.add(cookie);
            request.setCookies(cookies.toArray(Cookie[]::new));
            return request;
        };
    }

    @SuppressWarnings("unchecked")
    private SessionRepository<Session> sessionRepository() { return (SessionRepository<Session>) (SessionRepository<?>) sessions; }
}
