package com.tenglish.dictionary;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.time.*;
import java.util.UUID;
import org.junit.jupiter.api.*;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.json.JsonMapper;

class DictionaryServiceTests {
    HttpDictionaryProvider provider;Clock clock;DictionaryService service;final JsonMapper mapper=JsonMapper.builder().build();
    @BeforeEach void setup(){provider=mock(HttpDictionaryProvider.class);clock=mock(Clock.class);when(clock.millis()).thenReturn(100_000L);when(clock.instant()).thenReturn(Instant.parse("2026-10-25T00:00:00Z"));service=new DictionaryService(provider,clock);}
    HttpDictionaryProvider.Result data(String text){return new HttpDictionaryProvider.Result(200,mapper.readTree(text));}
    @Test void handlesMissingPhoneticAndTranslationWithoutInventingData(){
        when(provider.definition("camera")).thenReturn(data("[{\"meanings\":[{\"definitions\":[{\"definition\":\"a photo device\"}]}],\"sourceUrls\":[\"javascript:bad\",\"https://en.wiktionary.org/wiki/camera\"],\"license\":{\"name\":\"CC BY-SA\",\"url\":\"https://creativecommons.org/licenses/by-sa/4.0/\"}}]"));
        when(provider.translate("camera","vi")).thenReturn(new HttpDictionaryProvider.Result(503,null));
        var result=service.lookup(UUID.randomUUID(),"CAMERA","vi");
        assertThat(result.ipa()).isEmpty();assertThat(result.meaningVi()).isEmpty();assertThat(result.meaningEn()).isEqualTo("a photo device");assertThat(result.partial()).isTrue();
        assertThat(result.sourceUrl()).isEqualTo("https://en.wiktionary.org/wiki/camera");assertThat(result.licenseName()).isEqualTo("CC BY-SA");
    }
    @Test void translatesWhenDictionaryUnavailableAndHonorsQuotaFailure(){
        when(provider.definition(anyString())).thenReturn(new HttpDictionaryProvider.Result(403,null));
        when(provider.translate("camera","vi")).thenReturn(data("{\"responseStatus\":200,\"responseData\":{\"translatedText\":\"máy ảnh\"}}"));
        var result=service.lookup(UUID.randomUUID(),"camera","vi");assertThat(result.meaningVi()).isEqualTo("máy ảnh");assertThat(result.meaningEn()).isEmpty();assertThat(result.partial()).isTrue();
        when(provider.translate("book","vi")).thenReturn(data("{\"responseStatus\":200,\"quotaFinished\":true,\"responseData\":{\"translatedText\":\"quota message\"}}"));
        assertThatThrownBy(()->service.lookup(UUID.randomUUID(),"book","vi")).isInstanceOfSatisfying(WordProblem.class,e->assertThat(e.status()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));
    }
    @Test void distinguishesNotFoundAndBoundsRequestsWithoutCallingProvidersForInvalidTerms(){
        when(provider.definition("unknown")).thenReturn(new HttpDictionaryProvider.Result(404,null));
        assertThatThrownBy(()->service.lookup(UUID.randomUUID(),"unknown","en")).isInstanceOfSatisfying(WordProblem.class,e->assertThat(e.status()).isEqualTo(HttpStatus.NOT_FOUND));
        reset(provider);
        for(String term:java.util.List.of("http://localhost","a".repeat(81),"one two three four five six"))assertThatThrownBy(()->service.lookup(UUID.randomUUID(),term,"en")).isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(provider);
    }
    @Test void publicCacheExpiresAndRateLimitAppliesEvenOnHits(){
        when(provider.definition("book")).thenReturn(data("[{\"phonetics\":[{\"text\":\"/bʊk/\"}],\"meanings\":[{\"definitions\":[{\"definition\":\"written pages\"}]}]}]"));
        UUID owner=UUID.randomUUID();for(int i=0;i<20;i++)service.lookup(owner,"book","en");verify(provider,times(1)).definition("book");
        assertThatThrownBy(()->service.lookup(owner,"book","en")).isInstanceOfSatisfying(WordProblem.class,e->assertThat(e.status()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS));
        when(clock.millis()).thenReturn(1_100_001L);service.lookup(owner,"book","en");verify(provider,times(2)).definition("book");
    }
    @Test void publicClientsHaveTheSameBoundedRateLimit(){
        when(provider.definition("book")).thenReturn(data("[{\"meanings\":[{\"definitions\":[{\"definition\":\"written pages\"}]}]}]"));
        for(int i=0;i<20;i++)service.lookup("ip:127.0.0.1","book","en");
        assertThatThrownBy(()->service.lookup("ip:127.0.0.1","book","en")).isInstanceOfSatisfying(WordProblem.class,e->assertThat(e.status()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS));
    }
    @Test void translationBudgetStopsBeforeAnonymousDailyQuota(){
        when(provider.definition(anyString())).thenReturn(data("[{\"meanings\":[{\"definitions\":[{\"definition\":\"a word\"}]}]}]"));
        when(provider.translate(anyString(),eq("vi"))).thenReturn(data("{\"responseStatus\":200,\"responseData\":{\"translatedText\":\"từ\"}}"));
        DictionaryEntry last=null;
        for(int i=0;i<57;i++)last=service.lookup(UUID.randomUUID(),("word"+(char)('a'+i/26)+(char)('a'+i%26)+"a".repeat(74)),"vi");
        verify(provider,times(56)).translate(anyString(),eq("vi"));assertThat(last.meaningVi()).isEmpty();assertThat(last.partial()).isTrue();
    }
    @Test void triesExactWordBeforeValidatedPluralBaseAndTranslatesTheExample(){
        when(provider.definition("stories")).thenReturn(new HttpDictionaryProvider.Result(404,null));
        when(provider.definition("story")).thenReturn(data("[{\"phonetic\":\"/stɔːri/\",\"meanings\":[{\"definitions\":[{\"definition\":\"an account of events\",\"example\":\"She told a complete story.\"}]}]}]"));
        when(provider.translate("story","vi")).thenReturn(data("{\"responseStatus\":200,\"responseData\":{\"translatedText\":\"câu chuyện\"}}"));
        when(provider.translate("She told a complete story.","vi")).thenReturn(data("{\"responseStatus\":200,\"responseData\":{\"translatedText\":\"Cô ấy kể một câu chuyện hoàn chỉnh.\"}}"));
        var result=service.lookup(UUID.randomUUID(),"Stories","vi");
        assertThat(result.searchedTerm()).isEqualTo("stories");assertThat(result.resolvedTerm()).isEqualTo("story");assertThat(result.term()).isEqualTo("story");
        assertThat(result.exampleTranslation()).isEqualTo("Cô ấy kể một câu chuyện hoàn chỉnh.");
        var inOrder=inOrder(provider);inOrder.verify(provider).definition("stories");inOrder.verify(provider).definition("story");
    }
    @Test void doesNotRewriteAmbiguousOrNonWordInputs(){
        assertThat(DictionaryService.inflectionBase("analysis")).isEqualTo("analysis");
        assertThat(DictionaryService.inflectionBase("glass")).isEqualTo("glass");
        assertThat(DictionaryService.inflectionBase("look for")).isEqualTo("look for");
        assertThat(DictionaryService.inflectionBase("boxes")).isEqualTo("box");
    }

    @Test void additionalSensesDeduplicateAndRetainPartsAndLicense() {
        when(provider.definition("run")).thenReturn(data("[{\"meanings\":[{\"partOfSpeech\":\"verb\",\"definitions\":[{\"definition\":\"move quickly\"},{\"definition\":\"operate\"},{\"definition\":\"operate\"}]},{\"partOfSpeech\":\"noun\",\"definitions\":[{\"definition\":\"a turn\"}]}],\"license\":{\"name\":\"CC BY-SA\",\"url\":\"https://creativecommons.org/licenses/by-sa/4.0/\"}}]"));
        var result = service.senses("fixture", "run", "en");
        assertThat(result.senses()).hasSize(2);
        assertThat(result.senses().get(0).definition()).isEqualTo("operate");
        assertThat(result.senses().get(0).licenseName()).isEqualTo("CC BY-SA");
        assertThat(result.senses().get(1).partOfSpeech()).isEqualTo("noun");
    }

    @Test void homographsRetainSeparateStableEntryIdentities() {
        when(provider.definition("lead")).thenReturn(data("[{\"phonetic\":\"/li:d/\",\"meanings\":[{\"partOfSpeech\":\"verb\",\"definitions\":[{\"definition\":\"guide\"},{\"definition\":\"a shared label\"}]}]},{\"phonetic\":\"/led/\",\"meanings\":[{\"partOfSpeech\":\"verb\",\"definitions\":[{\"definition\":\"a shared label\"}]}]}]"));
        var first = service.senses("fixture", "lead", "en");
        var second = service.senses("fixture", "lead", "en");
        assertThat(first.senses()).hasSize(2);
        assertThat(first.senses().get(0).entryId()).isNotEqualTo(first.senses().get(1).entryId());
        assertThat(first.senses()).extracting(DictionaryService.Sense::id)
            .containsExactlyElementsOf(second.senses().stream().map(DictionaryService.Sense::id).toList());
    }

    @Test void translatesEachSenseDefinitionAndCachesTheVietnameseResult() {
        when(provider.definition("run")).thenReturn(data("[{\"meanings\":[{\"definitions\":[{\"definition\":\"move quickly\"},{\"definition\":\"operate a business\"}]}]}]"));
        when(provider.translate("operate a business", "vi")).thenReturn(data("{\"responseStatus\":200,\"responseData\":{\"translatedText\":\"vận hành doanh nghiệp\"}}"));
        var first = service.senses("fixture", "run", "vi");
        assertThat(first.senses().get(0).translation()).isEqualTo("vận hành doanh nghiệp");
        assertThat(first.senses().get(0).translationSource()).isEqualTo("MyMemory");
        service.senses("fixture", "run", "en");
        verify(provider, times(1)).translate("operate a business", "vi");
        verify(provider, never()).translate("run", "vi");
    }
    @Test void translationFailureKeepsTheOriginalSenseWithoutInventingVietnamese() {
        when(provider.definition("run")).thenReturn(data("[{\"meanings\":[{\"definitions\":[{\"definition\":\"move quickly\"},{\"definition\":\"operate a business\"}]}]}]"));
        when(provider.translate("operate a business", "vi")).thenReturn(new HttpDictionaryProvider.Result(503, null));
        var sense = service.senses("fixture", "run", "vi").senses().get(0);
        assertThat(sense.definition()).isEqualTo("operate a business");
        assertThat(sense.translation()).isEmpty();
        assertThat(sense.translationSource()).isEmpty();
    }
    @Test void primaryPartBelongsToChosenDefinitionAndExactMatchEnrichment() {
        when(provider.definition("trip")).thenReturn(data("[{\"meanings\":[{\"partOfSpeech\":\"verb\",\"definitions\":[{\"definition\":\"stumble\"}]},{\"partOfSpeech\":\"noun\",\"definitions\":[{\"definition\":\"a journey\"}]}]}]"));
        UUID owner=UUID.randomUUID();
        assertThat(service.lookup(owner,"trip","en").partOfSpeech()).isEqualTo("verb");
        assertThat(service.matchPartOfSpeech(owner,"trip","a journey")).isEqualTo("noun");
        assertThat(service.matchPartOfSpeech(owner,"trip","unrelated meaning")).isEmpty();
    }
}
