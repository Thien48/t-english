import "server-only";

// Port of AzurePronunciationProvider. The subscription key leaves the process only in a request header to the
// configured Azure host; redirects are never followed; audio is held in memory for this call and never stored or logged.
export type PhonemeFeedback = Readonly<{ phoneme: string; accuracyScore: number }>;
export type PronunciationFeedback = Readonly<{ pronunciationScore: number; accuracyScore: number; confidence: "high" | "medium" | "low"; phonemes: readonly PhonemeFeedback[] }>;

export class PronunciationError extends Error { constructor(readonly status: number, message: string) { super(message); this.name = "PronunciationError"; } }
export type PronunciationProvider = Readonly<{ available: boolean; assess(audio: Uint8Array, contentType: string, referenceText: string): Promise<PronunciationFeedback> }>;

export type PronunciationConfig = Readonly<{ enabled: boolean; key: string; region: string; timeoutMs: number }>;
const MAX_RESPONSE_BYTES = 512 * 1024;

/** `PRONUNCIATION_FEEDBACK_TIMEOUT` accepts Spring-style durations such as `8s` or `1500ms`; default 8 s, bounded to 1-30 s. */
function parseTimeout(value: string | undefined): number {
  const match = /^(\d{1,5})(ms|s)?$/.exec(value?.trim() ?? "");
  const ms = match ? Number(match[1]) * (match[2] === "ms" ? 1 : 1000) : 8000;
  return Math.min(30_000, Math.max(1_000, ms));
}

export function pronunciationConfig(env: Readonly<Record<string, string | undefined>> = process.env): PronunciationConfig {
  return Object.freeze({ enabled: env.PRONUNCIATION_FEEDBACK_ENABLED === "true", key: env.AZURE_SPEECH_KEY?.trim() ?? "", region: env.AZURE_SPEECH_REGION?.trim() ?? "",
    timeoutMs: parseTimeout(env.PRONUNCIATION_FEEDBACK_TIMEOUT) });
}

const record = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {});
const num = (value: unknown, fallback: number) => (typeof value === "number" && Number.isFinite(value) ? value : fallback);

/** Azure short-audio recognition accepts 16 kHz mono PCM WAV or Ogg Opus, named with these content types. */
const AZURE_TYPES: Readonly<Record<string, string>> = { "audio/wav": "audio/wav; codecs=audio/pcm; samplerate=16000", "audio/x-wav": "audio/wav; codecs=audio/pcm; samplerate=16000", "audio/ogg": "audio/ogg; codecs=opus" };

export function createAzureProvider(config: PronunciationConfig, fetcher: typeof fetch = fetch): PronunciationProvider {
  // Configuration guard: nothing leaves the process unless explicitly enabled and fully configured.
  const available = config.enabled && !!config.key && /^[a-z0-9-]{2,40}$/.test(config.region);
  return Object.freeze({
    available,
    async assess(audio: Uint8Array, contentType: string, referenceText: string): Promise<PronunciationFeedback> {
      const azureType = AZURE_TYPES[contentType];
      if (!available || !azureType) throw new PronunciationError(503, "Pronunciation feedback is unavailable");
      try {
        const settings = JSON.stringify({ ReferenceText: referenceText, GradingSystem: "HundredMark", Granularity: "Phoneme", Dimension: "Comprehensive" });
        const response = await fetcher(`https://${config.region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-GB&format=detailed`, {
          method: "POST", redirect: "manual", cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(config.timeoutMs), body: Buffer.from(audio),
          headers: { "Ocp-Apim-Subscription-Key": config.key, "Pronunciation-Assessment": Buffer.from(settings, "utf8").toString("base64"), "Content-Type": azureType },
        });
        if (response.status < 200 || response.status > 299) throw new PronunciationError(503, "Pronunciation provider failed");
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes.byteLength > MAX_RESPONSE_BYTES) throw new PronunciationError(503, "Pronunciation feedback is unavailable");
        const parsed = record(JSON.parse(Buffer.from(bytes).toString("utf8")));
        const best = record(Array.isArray(parsed.NBest) ? parsed.NBest[0] : undefined);
        const assessment = record(best.PronunciationAssessment);
        const pronunciation = num(assessment.PronScore, -1), accuracy = num(assessment.AccuracyScore, -1);
        if (pronunciation < 0 || accuracy < 0) throw new PronunciationError(503, "Pronunciation provider returned an incomplete result");
        const words = Array.isArray(best.Words) ? best.Words : [];
        const phonemes = words.flatMap(word => (Array.isArray(record(word).Phonemes) ? record(word).Phonemes as unknown[] : [])).slice(0, 24)
          .map(node => ({ phoneme: typeof record(node).Phoneme === "string" ? record(node).Phoneme as string : "", accuracyScore: num(record(record(node).PronunciationAssessment).AccuracyScore, 0) }));
        return { pronunciationScore: pronunciation, accuracyScore: accuracy, confidence: accuracy >= 70 ? "high" : accuracy >= 45 ? "medium" : "low", phonemes };
      } catch (error) {
        if (error instanceof PronunciationError) throw error;
        // Never include the provider URL, key or audio in the failure.
        if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) throw new PronunciationError(504, "Pronunciation provider timed out");
        throw new PronunciationError(503, "Pronunciation feedback is unavailable");
      }
    },
  });
}
