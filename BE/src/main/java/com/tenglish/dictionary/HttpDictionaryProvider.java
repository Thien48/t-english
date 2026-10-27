package com.tenglish.dictionary;

import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.Flow;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Component
public class HttpDictionaryProvider {
    private static final int MAX_BYTES=128*1024;
    private final ObjectMapper mapper; private final HttpClient client;
    private final URI dictionary; private final URI translation;
    public record Result(int status,JsonNode body) {}
    @org.springframework.beans.factory.annotation.Autowired
    public HttpDictionaryProvider(ObjectMapper mapper) {
        this(mapper,HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).connectTimeout(Duration.ofSeconds(3)).build(),
                URI.create("https://api.dictionaryapi.dev/api/v2/entries/en/"),URI.create("https://api.mymemory.translated.net/get"));
    }
    // Package-private fixture constructor; production hosts are not configuration or caller input.
    HttpDictionaryProvider(ObjectMapper mapper,HttpClient client,URI dictionary,URI translation) {
        this.mapper=mapper;this.client=client;this.dictionary=dictionary;this.translation=translation;
    }
    public Result definition(String term) { return fetch(URI.create(dictionary.toString()+encode(term))); }
    public Result translate(String term,String locale) { return fetch(URI.create(translation+"?q="+encode(term)+"&langpair="+encode("en|"+locale))); }
    private static String encode(String value) { return URLEncoder.encode(value,StandardCharsets.UTF_8).replace("+","%20"); }
    private Result fetch(URI uri) {
        var request=HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(4)).header("Accept","application/json")
                .header("User-Agent","T-English/1.0 Dictionary Lookup").GET().build();
        CompletableFuture<HttpResponse<byte[]>> future=client.sendAsync(request,info -> new LimitedBody());
        try {
            var response=future.get(4,TimeUnit.SECONDS);
            if (response.statusCode()!=200) return new Result(response.statusCode(),null);
            return new Result(200,mapper.readTree(response.body()));
        } catch (InterruptedException interrupted) {
            future.cancel(true);Thread.currentThread().interrupt();return new Result(503,null);
        } catch (Exception unavailable) {
            future.cancel(true);return new Result(503,null); // Never log provider URLs/selected terms or raw payloads.
        }
    }
    private static final class LimitedBody implements HttpResponse.BodySubscriber<byte[]> {
        private final CompletableFuture<byte[]> body=new CompletableFuture<>();
        private final ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        private Flow.Subscription subscription;
        @Override public CompletionStage<byte[]> getBody() { return body; }
        @Override public void onSubscribe(Flow.Subscription value) { subscription=value;value.request(1); }
        @Override public void onNext(List<ByteBuffer> chunks) {
            for(var chunk:chunks) {
                if (chunk.remaining()>MAX_BYTES-bytes.size()) { subscription.cancel();body.completeExceptionally(new IllegalArgumentException("Provider response exceeds limit."));return; }
                byte[] piece=new byte[chunk.remaining()];chunk.get(piece);bytes.writeBytes(piece);
            }
            subscription.request(1);
        }
        @Override public void onError(Throwable failure) { body.completeExceptionally(failure); }
        @Override public void onComplete() { body.complete(bytes.toByteArray()); }
    }
}
