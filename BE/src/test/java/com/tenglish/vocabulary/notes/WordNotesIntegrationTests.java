package com.tenglish.vocabulary.notes;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.Mockito.*;
import com.tenglish.account.service.*;
import com.tenglish.dictionary.HttpDictionaryProvider;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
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

@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@ActiveProfiles("test")
class WordNotesIntegrationTests {
    @Autowired MockMvc mvc; @Autowired JdbcTemplate jdbc; @Autowired Clock clock;
    @Autowired WordNotesService service; @Autowired AccountDeletionService deletion; @Autowired ObjectMapper mapper;
    @Autowired FindByIndexNameSessionRepository<? extends Session> sessions;
    @MockitoBean HttpDictionaryProvider provider;
    UUID a,b;
    static final String BODY="""
      {"term":"Journey","ipa":"/ˈdʒɜːni/","meaningEn":"a trip","meaningVi":"chuyến đi","meaningEs":"viaje","example":"A short journey.","sourceTitle":"Lesson","sourceUrl":"","licenseName":"","licenseUrl":"","translationSource":"authored"}
      """;
    @BeforeEach void fixtures(){a=createUser();b=createUser();}
    @AfterEach void cleanup(){jdbc.update("DELETE FROM users WHERE id IN (?,?)",a,b);}
    UUID createUser(){UUID id=UUID.randomUUID();jdbc.update("INSERT INTO users(id,preferred_language,status,created_at,updated_at) VALUES(?,'vi','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)",id);return id;}
    WordData.Input input(){return WordData.parse(mapper.readTree(BODY));}

    @Test void ownerPersistenceIdempotencyAndForeignDelete()throws Exception {
        var first=mvc.perform(post("/api/v1/me/word-notes").with(asUser(a)).with(csrf()).contentType("application/json").content(BODY)).andExpect(status().isCreated()).andExpect(header().string("Cache-Control","no-store")).andReturn();
        String id=mapper.readTree(first.getResponse().getContentAsString()).get("id").stringValue();
        mvc.perform(post("/api/v1/me/word-notes").with(asUser(a)).with(csrf()).contentType("application/json").content(BODY.replace("Journey","  journey  ").replace("a trip","changed"))).andExpect(status().isOk()).andExpect(jsonPath("$.id").value(id)).andExpect(jsonPath("$.meaningEn").value("a trip"));
        mvc.perform(get("/api/v1/me/word-notes").param("term","JOURNEY").with(asUser(a))).andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1)).andExpect(jsonPath("$.items[0].meaningVi").value("chuyến đi"));
        mvc.perform(get("/api/v1/me/word-notes").with(asUser(b))).andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());
        mvc.perform(delete("/api/v1/me/word-notes/"+id).with(asUser(a))).andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/me/word-notes/"+id).with(asUser(b)).with(csrf())).andExpect(status().isNoContent());
        assertThat(service.list(a,null,0,10).items()).hasSize(1);
        mvc.perform(delete("/api/v1/me/word-notes/"+id).with(asUser(a)).with(csrf())).andExpect(status().isNoContent());
        mvc.perform(delete("/api/v1/me/word-notes/"+id).with(asUser(a)).with(csrf())).andExpect(status().isNoContent());
        assertThat(service.list(a,null,0,10).items()).isEmpty();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=?",Integer.class,a)).isZero();
    }
    @Test void rejectsAnonymousAdminCsrfUnknownOwnersAndOversizeBodies()throws Exception {
        mvc.perform(get("/api/v1/me/word-notes")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/me/word-notes").with(user("admin").roles("ADMIN"))).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/me/word-notes").with(asUser(a)).contentType("application/json").content(BODY)).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/me/word-notes").with(asUser(a)).with(csrf().useInvalidToken()).contentType("application/json").content(BODY)).andExpect(status().isForbidden());
        for(String body:List.of("null","[]","{}",BODY.replace("Journey","http://localhost"),BODY.replace("Journey","a".repeat(81)),BODY.replace("a trip","x".repeat(2001)),BODY.replace("\"sourceUrl\":\"\"","\"sourceUrl\":\"http://127.0.0.1\""),BODY.replace("\"term\":","\"userId\":\""+b+"\",\"term\":"),"{\"term\":\"hello\",\"meaningEn\":2}"))
            mvc.perform(post("/api/v1/me/word-notes").with(asUser(a)).with(csrf()).contentType("application/json").content(body)).andExpect(status().isBadRequest()).andExpect(content().contentTypeCompatibleWith("application/problem+json"));
        mvc.perform(post("/api/v1/me/word-notes").with(asUser(a)).with(csrf()).contentType("application/json").content("x".repeat(65537))).andExpect(status().isPayloadTooLarge());
        mvc.perform(get("/api/v1/me/word-notes").with(asUser(a)).param("size","101")).andExpect(status().isBadRequest());
        mvc.perform(delete("/api/v1/me/word-notes/no-id").with(asUser(a)).with(csrf())).andExpect(status().isBadRequest());
        assertThat(service.list(a,null,0,10).items()).isEmpty();
    }
    @Test void rejectsStaleSessionsAndServiceWritesForUnavailableOwners()throws Exception {
        var old=mvc.perform(get("/api/v1/me/word-notes").with(asUser(a))).andReturn().getRequest().getCookies();
        jdbc.update("UPDATE users SET status='deleting' WHERE id=?",a);
        mvc.perform(get("/api/v1/me/word-notes").cookie(old)).andExpect(status().isUnauthorized());
        assertThatThrownBy(()->service.save(a,input())).isInstanceOf(LocalAccountUnavailableException.class);
        assertThatThrownBy(()->service.list(a,null,0,10)).isInstanceOf(LocalAccountUnavailableException.class);
    }
    @Test void concurrentSavesKeepOneNoteAndDeletionCannotReactivateOwner()throws Exception {
        try(var pool=Executors.newFixedThreadPool(4)){
            var futures=new ArrayList<Future<?>>();for(int i=0;i<12;i++)futures.add(pool.submit(()->service.save(a,input())));
            for(var f:futures)f.get(10,TimeUnit.SECONDS);
        }
        assertThat(service.list(a,null,0,10).items()).hasSize(1);
        var gate=new CountDownLatch(1);
        try(var pool=Executors.newFixedThreadPool(2)){
            var save=pool.submit(()->{gate.await();try{service.save(a,input());}catch(LocalAccountUnavailableException expected){}return null;});
            var remove=pool.submit(()->{gate.await();deletion.requestDeletion(a);return null;});
            gate.countDown();save.get(10,TimeUnit.SECONDS);remove.get(10,TimeUnit.SECONDS);
        }
        assertThat(jdbc.queryForObject("SELECT status FROM users WHERE id=?",String.class,a)).isEqualTo("deleting");
        assertThatThrownBy(()->service.save(a,input())).isInstanceOf(LocalAccountUnavailableException.class);
    }
    @Test void databaseConstraintsAndPurgeCascadeProtectOtherOwner(){
        var note=service.save(a,input()).note();service.save(b,input());
        assertThatThrownBy(()->jdbc.update("INSERT INTO word_notes(id,user_id,normalized_term,term,meaning_en) VALUES(?,?,'journey','Journey','trip')",UUID.randomUUID(),a)).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        assertThatThrownBy(()->jdbc.update("INSERT INTO word_notes(id,user_id,normalized_term,term,meaning_en) VALUES(?,?,'unknown','Unknown','trip')",UUID.randomUUID(),UUID.randomUUID())).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        assertThatThrownBy(()->jdbc.update("UPDATE word_notes SET meaning_en='',meaning_vi='',meaning_es='' WHERE id=?",note.id())).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        assertThatThrownBy(()->jdbc.update("UPDATE word_notes SET term=? WHERE id=?","x".repeat(81),note.id())).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        jdbc.update("DELETE FROM users WHERE id=?",a);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM word_notes WHERE user_id=?",Integer.class,a)).isZero();
        assertThat(service.list(b,null,0,10).items()).hasSize(1);
    }
    @Test void postgresRetentionPurgeCascadesWordNotes(){
        String database=jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<String>)c->c.getMetaData().getDatabaseProductName());
        Assumptions.assumeTrue("PostgreSQL".equals(database),"PostgreSQL-only retention purge");
        service.save(a,input());service.save(b,input());
        jdbc.update("UPDATE users SET status='deleting',deletion_requested_at=? WHERE id=?",java.sql.Timestamp.from(clock.instant().minus(java.time.Duration.ofDays(31))),a);
        deletion.purgeExpiredAccounts();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM word_notes WHERE user_id=?",Integer.class,a)).isZero();
        assertThat(service.list(b,null,0,10).items()).hasSize(1);
    }
    @Test void boundedPaginationAndExactFilter(){
        for(int i=0;i<3;i++)service.save(a,WordData.parse(mapper.readTree(BODY.replace("Journey",List.of("apple","book","camera").get(i)))));
        var page=service.list(a,null,0,2);assertThat(page.items()).hasSize(2);assertThat(page.hasMore()).isTrue();
        assertThat(service.list(a,null,1,2).items()).hasSize(1);assertThat(service.list(a," BOOK ",0,1).items().getFirst().term()).isEqualTo("book");
    }
    @Test void dictionaryUsesControlledProviderAndRejectsInvalidInputs()throws Exception {
        when(provider.definition("camera")).thenReturn(new HttpDictionaryProvider.Result(200,mapper.readTree("[{\"phonetic\":\"/camera/\",\"meanings\":[{\"definitions\":[{\"definition\":\"photo device\"}]}]}]")));
        when(provider.translate("camera","vi")).thenReturn(new HttpDictionaryProvider.Result(200,mapper.readTree("{\"responseStatus\":200,\"responseData\":{\"translatedText\":\"máy ảnh\"}}")));
        mvc.perform(get("/api/v1/dictionary").param("term","camera")).andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store"));
        mvc.perform(get("/api/v1/dictionary").with(user("admin").roles("ADMIN")).param("term","camera")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/dictionary").with(asUser(a)).param("term","camera").param("locale","vi")).andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store")).andExpect(jsonPath("$.meaningVi").value("máy ảnh"));
        mvc.perform(get("/api/v1/dictionary").with(asUser(a)).param("term","http://localhost")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/dictionary").with(asUser(a)).param("term","word").param("locale","invalid")).andExpect(status().isBadRequest());
        assertThat(service.list(a,null,0,10).items()).isEmpty();
    }
    @Test void partOfSpeechRoundtripValidationAndLegacyEnrichment() throws Exception {
        String withPart=BODY.replace("\"term\":", "\"partOfSpeech\":\"noun\",\"term\":");
        var saved=mvc.perform(post("/api/v1/me/word-notes").with(asUser(a)).with(csrf()).contentType("application/json").content(withPart))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.partOfSpeech").value("noun")).andReturn();
        String id=mapper.readTree(saved.getResponse().getContentAsString()).get("id").stringValue();
        mvc.perform(get("/api/v1/me/word-notes").with(asUser(a))).andExpect(jsonPath("$.items[0].partOfSpeech").value("noun"));
        mvc.perform(post("/api/v1/me/word-notes").with(asUser(a)).with(csrf()).contentType("application/json").content(withPart.replace("noun","<script>"))).andExpect(status().isBadRequest());
        jdbc.update("UPDATE word_notes SET part_of_speech='' WHERE id=?",UUID.fromString(id));
        when(provider.definition("journey")).thenReturn(new HttpDictionaryProvider.Result(200,mapper.readTree("[{\"meanings\":[{\"partOfSpeech\":\"noun\",\"definitions\":[{\"definition\":\"a trip\"}]}]}]")));
        String path="/api/v1/me/word-notes/"+id+"/part-of-speech";
        mvc.perform(post(path).with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(post(path).with(asUser(a))).andExpect(status().isForbidden());
        mvc.perform(post(path).with(asUser(a)).with(csrf().useInvalidToken())).andExpect(status().isForbidden());
        mvc.perform(post(path).with(asUser(b)).with(csrf())).andExpect(status().isNotFound());
        verifyNoInteractions(provider);
        mvc.perform(post(path).with(asUser(a)).with(csrf())).andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store")).andExpect(jsonPath("$.partOfSpeech").value("noun")).andExpect(jsonPath("$.meaningEn").value("a trip"));
        clearInvocations(provider);
        mvc.perform(post(path).with(asUser(a)).with(csrf())).andExpect(status().isOk());
        verifyNoInteractions(provider);
        assertThat(service.list(b,null,0,10).items()).isEmpty();
    }
    @Test void ambiguousAndFailedEnrichmentPreserveNotes() throws Exception {
        var note=service.save(a,input()).note(); String path="/api/v1/me/word-notes/"+note.id()+"/part-of-speech";
        when(provider.definition("journey")).thenReturn(new HttpDictionaryProvider.Result(503,null));
        mvc.perform(post(path).with(asUser(a)).with(csrf())).andExpect(status().isServiceUnavailable());
        assertThat(service.get(a,note.id()).partOfSpeech()).isEmpty();
        when(provider.definition("journey")).thenReturn(new HttpDictionaryProvider.Result(200,mapper.readTree("[{\"meanings\":[{\"partOfSpeech\":\"noun\",\"definitions\":[{\"definition\":\"a trip\"}]},{\"partOfSpeech\":\"verb\",\"definitions\":[{\"definition\":\"a trip\"}]}]}]")));
        mvc.perform(post(path).with(asUser(a)).with(csrf())).andExpect(status().isOk()).andExpect(jsonPath("$.partOfSpeech").value(""));
        assertThat(service.get(a,note.id()).meaningEn()).isEqualTo("a trip");
        jdbc.update("UPDATE users SET status='deleting' WHERE id=?",a);
        assertThatThrownBy(()->service.fillPartOfSpeech(a,note.id(),note.meaningEn(),"noun")).isInstanceOf(LocalAccountUnavailableException.class);
    }
    @Test void concurrentPartEnrichmentPreservesFirstWriteAndCannotResurrectDeletedWord() throws Exception {
        var note=service.save(a,input()).note();
        try(var pool=Executors.newFixedThreadPool(2)) {
            var first=pool.submit(()->service.fillPartOfSpeech(a,note.id(),note.meaningEn(),"noun"));
            var second=pool.submit(()->service.fillPartOfSpeech(a,note.id(),note.meaningEn(),"verb"));
            first.get(10,TimeUnit.SECONDS);second.get(10,TimeUnit.SECONDS);
        }
        assertThat(service.get(a,note.id()).partOfSpeech()).isIn("noun","verb");
        service.remove(a,note.id().toString());
        assertThatThrownBy(()->service.fillPartOfSpeech(a,note.id(),note.meaningEn(),"noun")).isInstanceOf(com.tenglish.dictionary.WordProblem.class);
        assertThat(service.list(a,null,0,10).items()).isEmpty();
    }
    private RequestPostProcessor asUser(UUID id) {
        var principal = new LocalUserPrincipal(id, Set.of(ApplicationRole.USER));
        var auth = UsernamePasswordAuthenticationToken.authenticated(principal, null,
                List.of(new SimpleGrantedAuthority("ROLE_USER")));
        return request -> {
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            var repository = sessionRepository();
            var session = repository.createSession();
            session.setAttribute("SPRING_SECURITY_CONTEXT", context);
            session.setAttribute("T_ENGLISH_AUTHENTICATED_AT", clock.instant().toEpochMilli());
            repository.save(session);
            var cookie = new Cookie("SESSION", Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(session.getId().getBytes(StandardCharsets.UTF_8)));
            var cookies = new ArrayList<Cookie>();
            if (request.getCookies() != null) cookies.addAll(Arrays.asList(request.getCookies()));
            cookies.add(cookie);
            request.setCookies(cookies.toArray(Cookie[]::new));
            return request;
        };
    }

    @SuppressWarnings("unchecked")
    private SessionRepository<Session> sessionRepository() {
        return (SessionRepository<Session>) (SessionRepository<?>) sessions;
    }
}
