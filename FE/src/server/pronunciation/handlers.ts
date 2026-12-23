import "server-only";
import type { AuthContext } from "../auth/handlers";
import { guardOwner, jsonNoStore, methodNotAllowed, noContent, ownerFail, ownerProblemFor } from "../owner/http";
import { LimiterUnavailableError, type Limiter } from "../rate-limit";
import { PronunciationError, type PronunciationProvider } from "./provider";

// Port of PronunciationFeedbackController/Service (IPA-003). With no provider
// configuration the endpoint validates input and answers 503 without sending anything anywhere. Audio is processed in
// memory only: it is never persisted, cached or logged.
export type PronunciationDeps = Readonly<{ provider: PronunciationProvider; limiter: Limiter }>;
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024;
export const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const TITLE = "Pronunciation feedback unavailable";
// The browser converts recordings to 16 kHz mono WAV; Azure cannot read WebM.
const TYPES = new Set(["audio/ogg", "audio/wav", "audio/x-wav"]);

const fail = (status: number, detail: string) => ownerFail(status, detail, TITLE);
class Invalid extends Error { constructor(message: string) { super(message); } }

const ascii = (bytes: Uint8Array, start: number, length: number) => String.fromCharCode(...bytes.subarray(start, start + length));
function hasExpectedHeader(bytes: Uint8Array, type: string): boolean {
  if (bytes.length < 12) return false;
  if (type.includes("ogg")) return ascii(bytes, 0, 4) === "OggS";
  return ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WAVE";
}

// Spring's String -> boolean conversion for @RequestParam boolean.
function parseBoolean(value: FormDataEntryValue | null): boolean {
  if (typeof value !== "string") throw new Invalid("Invalid pronunciation request");
  const normalized = value.trim().toLowerCase();
  if (["true", "on", "yes", "1"].includes(normalized)) return true;
  if (["false", "off", "no", "0"].includes(normalized)) return false;
  throw new Invalid("Invalid pronunciation request");
}

async function readCapped(request: Request): Promise<Uint8Array | null> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_REQUEST_BYTES) return null;
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_REQUEST_BYTES) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export async function handlePronunciation(request: Request, ctx: AuthContext, deps: PronunciationDeps): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  if (request.method === "DELETE") return noContent(); // nothing is stored, so there is nothing to delete
  // Lets the IPA lab show the feedback control only when the provider is configured; reveals no configuration detail.
  if (request.method === "GET") return jsonNoStore({ available: deps.provider.available });
  if (request.method !== "POST") return methodNotAllowed("GET", "POST", "DELETE");
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!/^multipart\/form-data\s*;/i.test(contentType)) return fail(415, "Content type must be multipart/form-data.");
    const bytes = await readCapped(request);
    if (!bytes) return fail(413, "Request body exceeds the limit.");
    let form: FormData;
    try { form = await new Response(Buffer.from(bytes), { headers: { "content-type": contentType } }).formData(); } catch { throw new Invalid("Invalid pronunciation request"); }
    const audio = form.get("audio"), referenceText = form.get("referenceText"), symbol = form.get("symbol"), durationText = form.get("durationMs");
    if (typeof audio === "string" || audio === null || typeof referenceText !== "string" || typeof symbol !== "string" || typeof durationText !== "string" || !/^[+-]?\d{1,18}$/.test(durationText.trim())) {
      throw new Invalid("Invalid pronunciation request");
    }
    const consent = parseBoolean(form.get("consent"));
    const durationMs = Number(durationText.trim());
    if (!consent) throw new Invalid("Consent is required");
    if (!/^[A-Za-z][A-Za-z' -]{0,39}$/.test(referenceText)) throw new Invalid("Invalid reference text");
    if (!symbol.trim() || symbol.length > 16) throw new Invalid("Invalid IPA symbol");
    if (durationMs < 100 || durationMs > 10_000) throw new Invalid("Audio duration must be between 0.1 and 10 seconds");
    const type = (audio.type ?? "").split(";", 2)[0].toLowerCase();
    if (audio.size === 0 || audio.size > MAX_AUDIO_BYTES || !TYPES.has(type)) throw new Invalid("Invalid audio file");
    const audioBytes = new Uint8Array(await audio.arrayBuffer());
    if (!hasExpectedHeader(audioBytes, type)) throw new Invalid("Audio content does not match its media type");
    // Counted per account (5 per minute) before the provider is contacted, so failed provider calls still count.
    if (!await deps.limiter.consume("pronunciation-user", owner, 5, 60_000)) throw new PronunciationError(429, "Too many pronunciation assessments");
    return jsonNoStore(await deps.provider.assess(audioBytes, type, referenceText));
  } catch (error) {
    if (error instanceof Invalid) return fail(400, error.message);
    if (error instanceof PronunciationError) return fail(error.status, error.message);
    if (error instanceof LimiterUnavailableError) return fail(503, "Pronunciation feedback is unavailable");
    return ownerProblemFor(error);
  }
}
