package com.tenglish.dictionary;
import static org.assertj.core.api.Assertions.*;
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import org.junit.jupiter.api.*;
import tools.jackson.databind.json.JsonMapper;

class HttpDictionaryProviderTests {
    HttpServer server;HttpDictionaryProvider provider;AtomicReference<String> mode;AtomicReference<String> query;AtomicBoolean redirected;
    @BeforeEach void setup()throws Exception{
        mode=new AtomicReference<>("ok");query=new AtomicReference<>();redirected=new AtomicBoolean();
        server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        server.setExecutor(Executors.newCachedThreadPool(Thread.ofPlatform().daemon().factory()));
        server.createContext("/",exchange->{
            assertThat(exchange.getRequestHeaders().getFirst("Cookie")).isNull();assertThat(exchange.getRequestHeaders().getFirst("Authorization")).isNull();
            query.set(exchange.getRequestURI().toASCIIString());
            if(exchange.getRequestURI().getPath().equals("/target"))redirected.set(true);
            if(mode.get().equals("redirect")){exchange.getResponseHeaders().add("Location","/target");exchange.sendResponseHeaders(302,-1);exchange.close();return;}
            if(mode.get().equals("slow"))try{Thread.sleep(5000);}catch(InterruptedException ignored){Thread.currentThread().interrupt();}
            byte[] bytes=(mode.get().equals("large")?"x".repeat(140000):mode.get().equals("invalid")?"not json":"{\"value\":\"ok\"}").getBytes(StandardCharsets.UTF_8);
            try{exchange.sendResponseHeaders(200,bytes.length);exchange.getResponseBody().write(bytes);}catch(java.io.IOException ignored){}finally{exchange.close();}
        });server.start();
        String origin="http://127.0.0.1:"+server.getAddress().getPort();
        provider=new HttpDictionaryProvider(JsonMapper.builder().build(),HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).build(),URI.create(origin+"/dict/"),URI.create(origin+"/translate"));
    }
    @AfterEach void cleanup(){server.stop(0);}
    @Test void encodesTermAndTransfersOnlyTermAndLocale(){
        assertThat(provider.definition("look for").status()).isEqualTo(200);assertThat(query.get()).isEqualTo("/dict/look%20for");
        provider.translate("look for","vi");assertThat(query.get()).isEqualTo("/translate?q=look%20for&langpair=en%7Cvi");
    }
    @Test void rejectsOversizedAndMalformedResponsesAndDoesNotFollowRedirect(){
        mode.set("large");assertThat(provider.definition("word").status()).isEqualTo(503);
        mode.set("invalid");assertThat(provider.definition("word").status()).isEqualTo(503);
        mode.set("redirect");assertThat(provider.definition("word").status()).isEqualTo(302);assertThat(redirected).isFalse();
    }
    @Test void boundsSlowResponseTime(){mode.set("slow");long start=System.nanoTime();assertThat(provider.definition("word").status()).isEqualTo(503);assertThat(TimeUnit.NANOSECONDS.toMillis(System.nanoTime()-start)).isLessThan(4900);}
}
