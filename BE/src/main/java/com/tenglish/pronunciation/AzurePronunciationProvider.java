package com.tenglish.pronunciation;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Component
public class AzurePronunciationProvider implements PronunciationProvider {
    private final HttpClient client;
    private final ObjectMapper mapper;
    private final String key;
    private final String region;
    private final boolean enabled;
    private final Duration timeout;

    public AzurePronunciationProvider(ObjectMapper mapper,
            @Value("${app.pronunciation.azure.key:}") String key,
            @Value("${app.pronunciation.azure.region:}") String region,
            @Value("${app.pronunciation.enabled:false}") boolean enabled,
            @Value("${app.pronunciation.timeout:8s}") Duration timeout) {
        this.mapper = mapper; this.key = key; this.region = region; this.enabled = enabled; this.timeout = timeout;
        this.client = HttpClient.newBuilder().connectTimeout(timeout).build();
    }

    @Override
    public PronunciationFeedback assess(byte[] audio, String contentType, String referenceText) {
        if (!enabled || key.isBlank() || region.isBlank())
            throw new PronunciationFeedbackException(HttpStatus.SERVICE_UNAVAILABLE, "Pronunciation feedback is unavailable");
        try {
            String config = mapper.writeValueAsString(java.util.Map.of("ReferenceText", referenceText,
                    "GradingSystem", "HundredMark", "Granularity", "Phoneme", "Dimension", "Comprehensive"));
            String encoded = Base64.getEncoder().encodeToString(config.getBytes(StandardCharsets.UTF_8));
            URI endpoint = URI.create("https://" + region + ".stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-GB&format=detailed");
            var request = HttpRequest.newBuilder(endpoint).timeout(timeout)
                    .header("Ocp-Apim-Subscription-Key", key).header("Pronunciation-Assessment", encoded)
                    .header("Content-Type", contentType).POST(HttpRequest.BodyPublishers.ofByteArray(audio)).build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() / 100 != 2)
                throw new PronunciationFeedbackException(HttpStatus.SERVICE_UNAVAILABLE, "Pronunciation provider failed");
            JsonNode best = mapper.readTree(response.body()).path("NBest").path(0);
            JsonNode assessment = best.path("PronunciationAssessment");
            double pronunciation = assessment.path("PronScore").asDouble(-1);
            double accuracy = assessment.path("AccuracyScore").asDouble(-1);
            if (pronunciation < 0 || accuracy < 0)
                throw new PronunciationFeedbackException(HttpStatus.SERVICE_UNAVAILABLE, "Pronunciation provider returned an incomplete result");
            List<PronunciationFeedback.PhonemeFeedback> phonemes = best.path("Words").isArray()
                    ? java.util.stream.StreamSupport.stream(best.path("Words").spliterator(), false)
                        .flatMap(word -> java.util.stream.StreamSupport.stream(word.path("Phonemes").spliterator(), false))
                        .limit(24).map(node -> new PronunciationFeedback.PhonemeFeedback(node.path("Phoneme").asText(),
                                node.path("PronunciationAssessment").path("AccuracyScore").asDouble())).toList()
                    : List.of();
            String confidence = accuracy >= 70 ? "high" : accuracy >= 45 ? "medium" : "low";
            return new PronunciationFeedback(pronunciation, accuracy, confidence, phonemes);
        } catch (PronunciationFeedbackException exception) {
            throw exception;
        } catch (java.net.http.HttpTimeoutException exception) {
            throw new PronunciationFeedbackException(HttpStatus.GATEWAY_TIMEOUT, "Pronunciation provider timed out");
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new PronunciationFeedbackException(HttpStatus.SERVICE_UNAVAILABLE, "Pronunciation assessment was interrupted");
        } catch (Exception exception) {
            throw new PronunciationFeedbackException(HttpStatus.SERVICE_UNAVAILABLE, "Pronunciation feedback is unavailable");
        }
    }
}
