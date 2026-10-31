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
            String ipa=field(entry,"phonetic",160),meaningEn="",example="",licenseName="",licenseUrl="";
            if (ipa.isEmpty() && entry!=null) for(var phonetic:entry.path("phonetics")) { ipa=field(phonetic,"text",160);if(!ipa.isEmpty())break; }
            if(entry!=null) {
                outer: for(var meaning:entry.path("meanings")) for(var item:meaning.path("definitions")) {
                    meaningEn=field(item,"definition",2000);example=field(item,"example",600);if(!meaningEn.isEmpty())break outer;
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
                    meaningEn.isBlank() || ipa.isBlank() || (!"en".equals(locale) && translated.isBlank()),term,resolved,exampleTranslation);
            synchronized(this) {
                cache.put(key,new Cached(result,clock.millis()+15*60_000));
                if(cache.size()>512) cache.remove(cache.keySet().iterator().next());
            }
            return result;
        } finally { permits.release(); }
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
