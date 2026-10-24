package com.tenglish.pronunciation;

import java.time.Clock;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PronunciationFeedbackService {
    static final long MAX_BYTES = 5L * 1024 * 1024;
    private static final Set<String> TYPES = Set.of("audio/webm", "audio/ogg", "audio/wav", "audio/x-wav");
    private final PronunciationProvider provider;
    private final Clock clock;
    private final ConcurrentHashMap<UUID, Window> limits = new ConcurrentHashMap<>();

    public PronunciationFeedbackService(PronunciationProvider provider, Clock clock) { this.provider = provider; this.clock = clock; }

    public PronunciationFeedback assess(UUID userId, MultipartFile audio, String referenceText, String symbol,
            long durationMs, boolean consent) {
        if (!consent) invalid("Consent is required");
        if (referenceText == null || !referenceText.matches("[A-Za-z][A-Za-z' -]{0,39}")) invalid("Invalid reference text");
        if (symbol == null || symbol.isBlank() || symbol.length() > 16) invalid("Invalid IPA symbol");
        if (durationMs < 100 || durationMs > 10_000) invalid("Audio duration must be between 0.1 and 10 seconds");
        String type = audio.getContentType() == null ? "" : audio.getContentType().split(";", 2)[0].toLowerCase();
        if (audio.isEmpty() || audio.getSize() > MAX_BYTES || !TYPES.contains(type)) invalid("Invalid audio file");
        byte[] bytes;
        try { bytes = audio.getBytes(); } catch (java.io.IOException exception) { invalid("Audio could not be read"); return null; }
        if (!hasExpectedHeader(bytes, type)) invalid("Audio content does not match its media type");
        enforceRate(userId);
        return provider.assess(bytes, type, referenceText);
    }

    private void enforceRate(UUID userId) {
        Instant now = clock.instant();
        if (limits.size() > 1_000) {
            limits.entrySet().removeIf(entry -> now.isAfter(entry.getValue().started.plusSeconds(60)));
        }
        Window next = limits.compute(userId, (ignored, current) -> current == null || now.isAfter(current.started.plusSeconds(60))
                ? new Window(now, 1) : new Window(current.started, current.count + 1));
        if (next.count > 5) throw new PronunciationFeedbackException(HttpStatus.TOO_MANY_REQUESTS, "Too many pronunciation assessments");
    }

    private boolean hasExpectedHeader(byte[] bytes, String type) {
        if (bytes.length < 12) return false;
        if (type.contains("webm")) return (bytes[0] & 0xff) == 0x1a && (bytes[1] & 0xff) == 0x45 && (bytes[2] & 0xff) == 0xdf && (bytes[3] & 0xff) == 0xa3;
        if (type.contains("ogg")) return new String(bytes, 0, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("OggS");
        return new String(bytes, 0, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("RIFF")
                && new String(bytes, 8, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("WAVE");
    }

    private void invalid(String message) { throw new PronunciationFeedbackException(HttpStatus.BAD_REQUEST, message); }
    private record Window(Instant started, int count) {}
}
