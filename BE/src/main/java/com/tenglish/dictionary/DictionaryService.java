package com.tenglish.dictionary;

import com.tenglish.vocabulary.notes.WordData;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;
import java.util.concurrent.Semaphore;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

@Service
public class DictionaryService {
    private record Cached(DictionaryEntry entry,long until) {}
    private record TranslatedSense(String text, long until) {}
    private final LinkedHashMap<String, TranslatedSense> senseTranslations = new LinkedHashMap<>();
    private record Window(long start,int count) {}
    private final HttpDictionaryProvider provider; private final Clock clock;
    private final LinkedHashMap<String,Cached> cache=new LinkedHashMap<>();
    private final LinkedHashMap<String,Window> clients=new LinkedHashMap<>();
    private final Semaphore permits=new Semaphore(4);
    private Window global=new Window(0,0);
    private LocalDate budgetDay; private int translatedCharacters;
    public DictionaryService(HttpDictionaryProvider provider,Clock clock) { this.provider=provider;this.clock=clock; }

    public DictionaryEntry lookup(UUID owner,String raw,String locale) { return lookup("user:"+owner,raw,locale); }

    public DictionaryEntry lookup(String client,String raw,String locale) {
        String term=WordData.normalized(raw);
        if (!Set.of("en","vi","es").contains(locale)) throw new IllegalArgumentException("Unsupported locale.");
        String key=locale+":"+term;
        synchronized(this) {
            long now=clock.millis();
            Window own=clients.getOrDefault(client,new Window(now,0));
            if (now-own.start()>=60_000) own=new Window(now,0);
            if (own.count()>=20) throw limited();
            clients.put(client,new Window(own.start(),own.count()+1));
            if(clients.size()>1024) clients.remove(clients.keySet().iterator().next());
            Cached hit=cache.get(key);if(hit!=null && hit.until()>now) return hit.entry();
            if(now-global.start()>=60_000) global=new Window(now,0);
            if(global.count()>=60) throw limited();
            global=new Window(global.start(),global.count()+1);
        }
        if(!permits.tryAcquire()) throw limited();
        try {
            String resolved=term;
            var definition=provider.definition(term);
            if(definition.status()==404) {
                String base=inflectionBase(term);
                if(!base.equals(term)) {
                    var baseDefinition=provider.definition(base);
                    if(baseDefinition.status()==200) { definition=baseDefinition;resolved=base; }
                }
            }
            JsonNode entry=definition.status()==200 && definition.body()!=null && definition.body().isArray() && !definition.body().isEmpty() ? definition.body().get(0) : null;
            String ipa=field(entry,"phonetic",160),meaningEn="",example="",partOfSpeech="",licenseName="",licenseUrl="";
            if (ipa.isEmpty() && entry!=null) for(var phonetic:entry.path("phonetics")) { ipa=field(phonetic,"text",160);if(!ipa.isEmpty())break; }
            if(entry!=null) {
                outer: for(var meaning:entry.path("meanings")) for(var item:meaning.path("definitions")) {
                    meaningEn=field(item,"definition",2000);example=field(item,"example",600);if(!meaningEn.isEmpty()){partOfSpeech=providerPart(meaning);break outer;}
                }
                licenseName=field(entry.path("license"),"name",120);licenseUrl=safe(field(entry.path("license"),"url",500));
            }
            String translated="";
            if(!"en".equals(locale) && reserveTranslation(resolved.length())) {
                var translation=provider.translate(resolved,locale);
                JsonNode data=translation.body();
                if(translation.status()==200 && data!=null && data.path("responseStatus").asInt()==200 && !data.path("quotaFinished").asBoolean())
                    translated=field(data.path("responseData"),"translatedText",2000);
            }
            String exampleTranslation="";
            if(!"en".equals(locale) && !example.isBlank() && reserveTranslation(example.length())) {
                var translation=provider.translate(example,locale);
                JsonNode data=translation.body();
                if(translation.status()==200 && data!=null && data.path("responseStatus").asInt()==200 && !data.path("quotaFinished").asBoolean())
                    exampleTranslation=field(data.path("responseData"),"translatedText",600);
            }
            if(meaningEn.isBlank() && translated.isBlank()) {
                if(definition.status()==404 && "en".equals(locale)) throw new WordProblem(HttpStatus.NOT_FOUND,"Word not found.");
                throw new WordProblem(HttpStatus.SERVICE_UNAVAILABLE,"Word lookup is unavailable.");
            }
            String source=entry==null ? "https://mymemory.translated.net/" : "https://dictionaryapi.dev/";
            if(entry!=null && entry.path("sourceUrls").isArray()) for(var url:entry.path("sourceUrls")) { String allowed=url.isString()?safe(url.stringValue()):"";if(!allowed.isBlank()){source=allowed;break;} }
            var result=new DictionaryEntry(resolved,ipa,meaningEn,"vi".equals(locale)?translated:"","es".equals(locale)?translated:"",example,
                    entry==null?"MyMemory":"Dictionary API",source,licenseName,licenseUrl,translated.isBlank()?"Dictionary API":"MyMemory",
                    meaningEn.isBlank() || ipa.isBlank() || (!"en".equals(locale) && translated.isBlank()),term,resolved,exampleTranslation,partOfSpeech);
            synchronized(this) {
                cache.put(key,new Cached(result,clock.millis()+15*60_000));
                if(cache.size()>512) cache.remove(cache.keySet().iterator().next());
            }
            return result;
        } finally { permits.release(); }
    }
    private static String providerPart(JsonNode meaning) {
        try { return WordData.partOfSpeech(field(meaning,"partOfSpeech",80)); }
        catch (IllegalArgumentException invalid) { return ""; }
    }
    public String matchPartOfSpeech(UUID owner, String term, String savedDefinition) {
        if (savedDefinition == null || savedDefinition.isBlank()) return "";
        var primary = lookup(owner, term, "en"); // Applies the existing per-owner/global request bounds.
        synchronized (this) {
            long now=clock.millis();
            if(now-global.start()>=60_000) global=new Window(now,0);
            if(global.count()>=60) throw limited();
            global=new Window(global.start(),global.count()+1);
        }
        if (!permits.tryAcquire()) throw limited();
        try {
            var response = provider.definition(primary.resolvedTerm());
            if (response.status() == 404) return "";
            if (response.status() != 200 || response.body() == null || !response.body().isArray())
                throw new WordProblem(HttpStatus.SERVICE_UNAVAILABLE,"Dictionary unavailable.");
            var matches = new HashSet<String>();
            for (var entry : response.body()) for (var meaning : entry.path("meanings"))
                for (var definition : meaning.path("definitions"))
                    if (normalizeDefinition(field(definition,"definition",2000)).equals(normalizeDefinition(savedDefinition)))
                        matches.add(providerPart(meaning));
            return matches.size() == 1 ? matches.iterator().next() : "";
        } finally { permits.release(); }
    }
    private static String normalizeDefinition(String value) { return value.strip().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT); }
    public record Sense(String id, String entryId, String partOfSpeech, String definition, String example, String sourceUrl, String licenseName, String licenseUrl, String translation, String translationSource) {}
    public record Senses(String term, List<Sense> senses, String sourceUrl, String licenseName, String licenseUrl) {}
    public Senses senses(String client, String raw, String locale) {
        if (!Set.of("en", "vi", "es").contains(locale)) throw new IllegalArgumentException("Unsupported locale.");
        var primary = lookup(client, raw, "en");
        if (!permits.tryAcquire()) throw limited();
        try {
            var response = provider.definition(primary.resolvedTerm());
            if (response.status() == 404) return new Senses(primary.term(), List.of(), primary.sourceUrl(), primary.licenseName(), primary.licenseUrl());
            if (response.status() != 200 || response.body() == null || !response.body().isArray())
                throw new WordProblem(HttpStatus.SERVICE_UNAVAILABLE, "Dictionary unavailable.");
            var senses = new LinkedHashMap<String, Sense>();
            String primaryEntryId = null;
            for (var entry : response.body()) {
                var signatures = new TreeSet<String>();
                for (var meaning : entry.path("meanings")) for (var definition : meaning.path("definitions"))
                    signatures.add(field(meaning, "partOfSpeech", 100) + "\n" + field(definition, "definition", 2000));
                String entryIdentity = primary.resolvedTerm() + "\n" + field(entry, "phonetic", 160) + "\n" + signatures;
                String entryId = UUID.nameUUIDFromBytes(entryIdentity.getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString();
                for (var meaning : entry.path("meanings")) for (var definition : meaning.path("definitions")) {
                String text = field(definition, "definition", 2000);
                String part = field(meaning, "partOfSpeech", 100);
                if (text.isBlank()) continue;
                if (text.equals(primary.meaningEn())) {
                    if (primaryEntryId == null) primaryEntryId = entryId;
                    if (primaryEntryId.equals(entryId)) continue;
                }
                String identity = entryId + "\n" + part + "\n" + text;
                String id = UUID.nameUUIDFromBytes(identity.getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString();
                senses.putIfAbsent(identity, new Sense(id, entryId, part, text, field(definition, "example", 600), "https://dictionaryapi.dev/", field(entry.path("license"), "name", 120), safe(field(entry.path("license"), "url", 500)), "", ""));
            }
            }
            long deadline = System.nanoTime() + java.util.concurrent.TimeUnit.SECONDS.toNanos(8);
            var translated = new ArrayList<Sense>();
            for (var sense : senses.values()) {
                String vietnamese = translateSense(sense.definition(), deadline);
                translated.add(new Sense(sense.id(), sense.entryId(), sense.partOfSpeech(), sense.definition(), sense.example(),
                        sense.sourceUrl(), sense.licenseName(), sense.licenseUrl(), vietnamese, vietnamese.isBlank() ? "" : "MyMemory"));
            }
            return new Senses(primary.term(), List.copyOf(translated), primary.sourceUrl(), primary.licenseName(), primary.licenseUrl());
        } finally { permits.release(); }
    }
    private String translateSense(String definition, long deadline) {
        synchronized (this) {
            var cached = senseTranslations.get(definition);
            if (cached != null && cached.until() > clock.millis()) return cached.text();
        }
        if (definition.length() > 500 || System.nanoTime() >= deadline || !reserveTranslation(definition.length())) return "";
        var response = provider.translate(definition, "vi");
        if (response == null || response.status() != 200 || response.body() == null) return "";
        var body = response.body();
        if (body.path("responseStatus").asInt() != 200 || body.path("quotaFinished").asBoolean()) return "";
        String translated = field(body.path("responseData"), "translatedText", 2000);
        if (translated.isBlank() || translated.equalsIgnoreCase(definition)) return "";
        synchronized (this) {
            senseTranslations.put(definition, new TranslatedSense(translated, clock.millis() + 30 * 60_000));
            if (senseTranslations.size() > 512) senseTranslations.remove(senseTranslations.keySet().iterator().next());
        }
        return translated;
    }
    private synchronized boolean reserveTranslation(int count) {
        LocalDate today=LocalDate.ofInstant(clock.instant(),ZoneOffset.UTC);
        if(!today.equals(budgetDay)){budgetDay=today;translatedCharacters=0;}
        if(translatedCharacters+count>4500)return false;
        translatedCharacters+=count;return true;
    }
    static String inflectionBase(String term) {
        if(term.indexOf(' ')>=0 || term.indexOf('-')>=0 || term.indexOf('\'')>=0)return term;
        if(term.length()>4 && term.endsWith("ies"))return term.substring(0,term.length()-3)+"y";
        if(term.length()>4 && (term.endsWith("ches") || term.endsWith("shes") || term.endsWith("sses") || term.endsWith("xes") || term.endsWith("zes") || term.endsWith("oes")))return term.substring(0,term.length()-2);
        if(term.length()>3 && term.endsWith("s") && !term.endsWith("ss") && !term.endsWith("us") && !term.endsWith("is"))return term.substring(0,term.length()-1);
        return term;
    }
    private static WordProblem limited() { return new WordProblem(HttpStatus.TOO_MANY_REQUESTS,"Word lookup rate limit reached."); }
    private static String safe(String url) { try{return WordData.source(url);}catch(IllegalArgumentException invalid){return "";} }
    private static String field(JsonNode node,String key,int max) {
        if(node==null)return "";var value=node.get(key);if(value==null || !value.isString())return "";
        String text=value.stringValue().strip().replaceAll("[\\p{Cntrl}&&[^\\n\\r\\t]]","");return text.substring(0,Math.min(max,text.length()));
    }
}
