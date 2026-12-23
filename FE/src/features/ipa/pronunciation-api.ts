import { apiGet, apiWrite } from "@/lib/api-client";
export { ApiError as PronunciationApiError } from "@/lib/api-client";

const PATH = "/api/v1/me/pronunciation-feedback";
export type PronunciationFeedback = Readonly<{ pronunciationScore: number; accuracyScore: number; confidence: "high" | "medium" | "low"; phonemes: readonly Readonly<{ phoneme: string; accuracyScore: number }>[] }>;

const score = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;

/** Whether the server has a configured provider. Any failure means the control stays hidden. */
export async function getPronunciationAvailability(signal: AbortSignal): Promise<boolean> {
  const body = await apiGet<unknown>(PATH, signal);
  return !!body && typeof body === "object" && "available" in body && body.available === true;
}

export function parseFeedback(body: unknown): PronunciationFeedback {
  const value = (body ?? {}) as Record<string, unknown>;
  const phonemes = Array.isArray(value.phonemes) ? value.phonemes : null;
  if (!score(value.pronunciationScore) || !score(value.accuracyScore) || !["high", "medium", "low"].includes(value.confidence as string) || !phonemes || phonemes.length > 24
      || !phonemes.every(p => p && typeof p === "object" && typeof (p as Record<string, unknown>).phoneme === "string" && score((p as Record<string, unknown>).accuracyScore))) throw new Error("Invalid feedback");
  return value as PronunciationFeedback;
}

/** Sends one WAV recording with the learner's explicit consent; the server keeps nothing. */
export async function assessPronunciation(input: { audio: Blob; referenceText: string; symbol: string; durationMs: number }, signal: AbortSignal): Promise<PronunciationFeedback> {
  const form = new FormData();
  form.append("audio", input.audio, "recording.wav");
  form.append("referenceText", input.referenceText);
  form.append("symbol", input.symbol);
  form.append("durationMs", String(Math.round(input.durationMs)));
  form.append("consent", "true");
  return parseFeedback(await apiWrite<unknown>("POST", PATH, form, { signal }));
}
