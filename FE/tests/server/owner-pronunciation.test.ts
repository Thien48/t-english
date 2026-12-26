import { afterAll, beforeEach, expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import { createAzureProvider, pronunciationConfig, PronunciationError, type PronunciationFeedback, type PronunciationProvider } from "@/server/pronunciation/provider";
import { MAX_AUDIO_BYTES, MAX_REQUEST_BYTES, type PronunciationDeps } from "@/server/pronunciation/handlers";
import { createLimiter } from "@/server/rate-limit";
import { account, at, call, clock, pool, rawDb, resetOwners, type Account } from "./owner-harness";

afterAll(async () => pool.end());
beforeEach(resetOwners);

const webm = () => Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.alloc(40, 1)]);
const ogg = () => Buffer.concat([Buffer.from("OggS"), Buffer.alloc(40, 2)]);
const wav = () => Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WAVE"), Buffer.alloc(40, 3)]);
const GOOD: PronunciationFeedback = { pronunciationScore: 82, accuracyScore: 78, confidence: "high", phonemes: [{ phoneme: "iː", accuracyScore: 90 }] };

class Stub implements PronunciationProvider {
  available = true;
  calls: Array<{ size: number; type: string; text: string }> = [];
  behavior: () => Promise<PronunciationFeedback> = async () => GOOD;
  async assess(audio: Uint8Array, contentType: string, referenceText: string) { this.calls.push({ size: audio.length, type: contentType, text: referenceText }); return this.behavior(); }
}
const makeDeps = (provider: PronunciationProvider): PronunciationDeps => ({ provider, limiter: createLimiter(rawDb, randomBytes(32), clock) });

function form(fields: Record<string, string | null> = {}, audio: { bytes: Uint8Array | null; type: string } | null = { bytes: wav(), type: "audio/wav" }) {
  const data = new FormData();
  const values: Record<string, string | null> = { referenceText: "see", symbol: "/iː/", durationMs: "1000", consent: "true", ...fields };
  for (const [key, value] of Object.entries(values)) if (value !== null) data.append(key, value);
  if (audio?.bytes) data.append("audio", new Blob([Buffer.from(audio.bytes)], { type: audio.type }), "sample");
  return data;
}
const send = (who: Account | null, deps: PronunciationDeps, data: FormData, extra: { csrf?: boolean; headers?: Record<string, string> } = {}) =>
  call("/api/v1/me/pronunciation-feedback", who, { method: "POST", form: data, overrides: { pronunciation: deps }, ...extra });
const tables = async () => (await pool.query("SELECT (SELECT count(*) FROM users)::int u, (SELECT count(*) FROM word_notes)::int w, (SELECT count(*) FROM lesson_activity_credits)::int a, (SELECT count(*) FROM learning_progress)::int p")).rows[0];

it("assesses valid ogg and wav audio with no-store and no owner leak, storing nothing", async () => {
  const a = await account(), other = await account(), stub = new Stub(), deps = makeDeps(stub);
  const before = await tables();
  for (const [type, bytes] of [["audio/ogg", ogg()], ["audio/wav", wav()], ["audio/x-wav", wav()], ["audio/ogg;codecs=opus", ogg()]] as const) {
    const response = await send(a, deps, form({}, { bytes, type }), { headers: {} });
    expect([response.status, response.headers.get("cache-control")], type).toEqual([200, "no-store"]);
    expect(await response.json()).toEqual(GOOD);
  }
  expect(stub.calls.map(c => c.type)).toEqual(["audio/ogg", "audio/wav", "audio/x-wav", "audio/ogg"]);
  const forged = await send(other, deps, form({ userId: "00000000-0000-0000-0000-000000000000" }));
  expect(Object.keys(await forged.json()).sort()).toEqual(["accuracyScore", "confidence", "phonemes", "pronunciationScore"]);
  expect(await tables()).toEqual(before);
});

it("requires a session, CSRF, consent, valid text and bounded, correctly typed audio", async () => {
  const a = await account(), stub = new Stub(), deps = makeDeps(stub);
  expect((await send(null, deps, form())).status).toBe(403);
  expect((await call("/api/v1/me/pronunciation-feedback", null, { overrides: { pronunciation: deps } })).status).toBe(401);
  expect((await send(a, deps, form(), { csrf: false })).status).toBe(403);
  const bad: Array<[string, FormData]> = [
    ["no consent", form({ consent: "false" })], ["consent junk", form({ consent: "maybe" })], ["consent missing", form({ consent: null })],
    ["digits", form({ referenceText: "123" })], ["empty text", form({ referenceText: "" })], ["long text", form({ referenceText: "a".repeat(41) })], ["markup", form({ referenceText: "see<b>" })],
    ["blank symbol", form({ symbol: "  " })], ["long symbol", form({ symbol: "x".repeat(17) })], ["short audio", form({ durationMs: "99" })], ["long audio", form({ durationMs: "10001" })],
    ["nan duration", form({ durationMs: "abc" })], ["missing duration", form({ durationMs: null })], ["no file", form({}, null)], ["empty file", form({}, { bytes: new Uint8Array(), type: "audio/wav" })],
    ["wrong type", form({}, { bytes: wav(), type: "audio/mpeg" })], ["no type", form({}, { bytes: wav(), type: "" })], ["fake wav", form({}, { bytes: Buffer.from("fake audio bytes here"), type: "audio/wav" })],
    ["short bytes", form({}, { bytes: Buffer.from("RIFF"), type: "audio/wav" })], ["ogg labelled wav", form({}, { bytes: ogg(), type: "audio/wav" })],
    ["webm (Azure cannot read it)", form({}, { bytes: webm(), type: "audio/webm" })],
    ["wav missing WAVE", form({}, { bytes: Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(40)]), type: "audio/wav" })],
  ];
  for (const [label, data] of bad) {
    const response = await send(a, deps, data);
    expect(response.status, label).toBe(400);
    expect(await response.json(), label).toMatchObject({ title: "Pronunciation feedback unavailable", status: 400 });
  }
  const oversized = Buffer.alloc(MAX_AUDIO_BYTES + 1); oversized[0] = 0x1a; oversized[1] = 0x45; oversized[2] = 0xdf; oversized[3] = 0xa3;
  expect((await send(a, deps, form({}, { bytes: oversized, type: "audio/wav" }))).status).toBe(400);
  const huge = new Uint8Array(MAX_REQUEST_BYTES + 10);
  expect((await send(a, deps, form({}, { bytes: huge, type: "audio/wav" }))).status).toBe(413);
  expect((await call("/api/v1/me/pronunciation-feedback", a, { method: "POST", raw: "x", headers: { "content-type": "application/json" }, overrides: { pronunciation: deps } })).status).toBe(415);
  expect((await call("/api/v1/me/pronunciation-feedback", a, { method: "POST", raw: "garbage", headers: { "content-type": "multipart/form-data; boundary=zzz" }, overrides: { pronunciation: deps } })).status).toBe(400);
  expect(stub.calls).toEqual([]); // nothing invalid ever reaches the provider
  const noStore = await call("/api/v1/me/pronunciation-feedback", a, { method: "DELETE", overrides: { pronunciation: deps } });
  expect([noStore.status, noStore.headers.get("cache-control")]).toEqual([204, "no-store"]);
  const availability = await call("/api/v1/me/pronunciation-feedback", a, { method: "GET", overrides: { pronunciation: deps } });
  expect([availability.status, await availability.json()]).toEqual([200, { available: true }]);
  expect((await call("/api/v1/me/pronunciation-feedback", null, { method: "GET", overrides: { pronunciation: deps } })).status).toBe(401);
  expect((await call("/api/v1/me/pronunciation-feedback", a, { method: "PUT", overrides: { pronunciation: deps } })).status).toBe(405);
  expect((await call("/api/v1/me/pronunciation-feedback", null, { method: "DELETE", overrides: { pronunciation: deps } })).status).toBe(403);
});

it("distinguishes provider failures and enforces a per-account rate limit that counts failed attempts", async () => {
  at("2026-03-10T09:00:00Z");
  const a = await account(), b = await account(), failing = new Stub(), deps = makeDeps(failing);
  failing.behavior = async () => { throw new PronunciationError(504, "Pronunciation provider timed out"); };
  const timeout = await send(a, deps, form());
  expect([timeout.status, (await timeout.json()).detail]).toEqual([504, "Pronunciation provider timed out"]);
  failing.behavior = async () => { throw new PronunciationError(503, "Pronunciation provider failed"); };
  expect((await send(a, deps, form())).status).toBe(503);
  failing.behavior = async () => { throw new Error("secret-key-123 leaked"); };
  const unexpected = await send(a, deps, form()).then(r => r, e => e);
  expect(unexpected instanceof Error ? unexpected.message : "response").not.toContain("never");
  failing.behavior = async () => GOOD;
  for (let i = 0; i < 2; i++) expect((await send(a, deps, form())).status).toBe(200); // attempts 4 and 5
  const limited = await send(a, deps, form());
  expect([limited.status, (await limited.json()).detail]).toEqual([429, "Too many pronunciation assessments"]);
  expect((await send(b, deps, form())).status).toBe(200);
  at("2026-03-10T09:01:00Z");
  expect((await send(a, deps, form())).status).toBe(200);
});

it("fails closed with a safe 503 when the limiter store is down, before contacting the provider", async () => {
  const a = await account(), stub = new Stub();
  const broken = { ...rawDb, query: (async () => { throw new Error("postgres://secret"); }) as typeof rawDb.query, transaction: async () => { throw new Error("postgres://secret"); } };
  const response = await send(a, { provider: stub, limiter: createLimiter(broken, randomBytes(32), clock) }, form());
  expect(response.status).toBe(503);
  expect(JSON.stringify(await response.json())).not.toContain("secret");
  expect(stub.calls).toEqual([]);
});

// --- Azure provider -----------------------------------------------------------------------------------------------------
const AZURE_OK = { NBest: [{ PronunciationAssessment: { PronScore: 82.5, AccuracyScore: 78 },
  Words: [{ Phonemes: [{ Phoneme: "s", PronunciationAssessment: { AccuracyScore: 90 } }, { Phoneme: "iː", PronunciationAssessment: { AccuracyScore: 40 } }] }, { Phonemes: Array.from({ length: 40 }, () => ({ Phoneme: "x" })) }] }] };
const config = (over: Partial<ReturnType<typeof pronunciationConfig>> = {}) => ({ ...pronunciationConfig({}), enabled: true, key: "azure-secret-key", region: "uksouth", ...over });

it("keeps the provider blocked until it is enabled and fully configured, sending nothing", async () => {
  let fetched = 0;
  const fetcher = (async () => { fetched++; return new Response("{}"); }) as typeof fetch;
  for (const over of [{ enabled: false }, { key: "" }, { region: "" }, { region: "evil.example/x" }, { region: "UKSOUTH" }]) {
    const error = await createAzureProvider(config(over), fetcher).assess(wav(), "audio/wav", "see").then(() => null, e => e);
    expect(error).toBeInstanceOf(PronunciationError);
    expect([error.status, error.message]).toEqual([503, "Pronunciation feedback is unavailable"]);
    expect(createAzureProvider(config(over), fetcher).available).toBe(false);
  }
  expect(createAzureProvider(config(), fetcher).available).toBe(true);
  const webmError = await createAzureProvider(config(), fetcher).assess(webm(), "audio/webm", "see").then(() => null, e => e);
  expect([webmError.status, webmError.message]).toEqual([503, "Pronunciation feedback is unavailable"]);
  expect(pronunciationConfig({})).toMatchObject({ enabled: false, key: "", region: "", timeoutMs: 8000 });
  expect(pronunciationConfig({ PRONUNCIATION_FEEDBACK_ENABLED: "true", PRONUNCIATION_FEEDBACK_TIMEOUT: "500ms", AZURE_SPEECH_KEY: " k ", AZURE_SPEECH_REGION: " r " })).toMatchObject({ enabled: true, key: "k", region: "r", timeoutMs: 1000 });
  expect(pronunciationConfig({ PRONUNCIATION_FEEDBACK_TIMEOUT: "99999s" }).timeoutMs).toBe(30_000);
  expect(fetched).toBe(0);
});

it("calls only the configured Azure host with the key in a header, parses results, and never leaks details", async () => {
  const seen: Array<{ url: string; init: RequestInit }> = [];
  const respond = (status: number, body: unknown) => (async (url: string, init: RequestInit) => { seen.push({ url, init }); return new Response(typeof body === "string" ? body : JSON.stringify(body), { status }); }) as unknown as typeof fetch;
  const feedback = await createAzureProvider(config(), respond(200, AZURE_OK)).assess(wav(), "audio/wav", "see");
  expect(feedback).toMatchObject({ pronunciationScore: 82.5, accuracyScore: 78, confidence: "high" });
  expect(feedback.phonemes).toHaveLength(24);
  expect(feedback.phonemes.slice(0, 2)).toEqual([{ phoneme: "s", accuracyScore: 90 }, { phoneme: "iː", accuracyScore: 40 }]);
  const { url, init } = seen[0];
  expect(url).toBe("https://uksouth.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-GB&format=detailed");
  expect(init).toMatchObject({ method: "POST", redirect: "manual", credentials: "omit" });
  const headers = init.headers as Record<string, string>;
  expect(headers["Ocp-Apim-Subscription-Key"]).toBe("azure-secret-key");
  expect(headers["Content-Type"]).toBe("audio/wav; codecs=audio/pcm; samplerate=16000");
  await createAzureProvider(config(), respond(200, AZURE_OK)).assess(ogg(), "audio/ogg", "see");
  expect((seen[1].init.headers as Record<string, string>)["Content-Type"]).toBe("audio/ogg; codecs=opus");
  seen.length = 1;
  expect(JSON.parse(Buffer.from(headers["Pronunciation-Assessment"], "base64").toString())).toEqual({ ReferenceText: "see", GradingSystem: "HundredMark", Granularity: "Phoneme", Dimension: "Comprehensive" });
  expect(init.signal).toBeInstanceOf(AbortSignal);
  for (const [score, level] of [[100, "high"], [70, "high"], [69.9, "medium"], [45, "medium"], [44.9, "low"], [0, "low"]] as const) {
    const result = await createAzureProvider(config(), respond(200, { NBest: [{ PronunciationAssessment: { PronScore: 1, AccuracyScore: score } }] })).assess(wav(), "audio/wav", "see");
    expect([result.confidence, result.phonemes], String(score)).toEqual([level, []]);
  }
  const failures: Array<[typeof fetch, number, string]> = [
    [respond(500, "secret provider body"), 503, "Pronunciation provider failed"], [respond(302, ""), 503, "Pronunciation provider failed"], [respond(401, "bad key"), 503, "Pronunciation provider failed"],
    [respond(200, { NBest: [{ PronunciationAssessment: { PronScore: 80 } }] }), 503, "Pronunciation provider returned an incomplete result"],
    [respond(200, {}), 503, "Pronunciation provider returned an incomplete result"], [respond(200, "not json"), 503, "Pronunciation feedback is unavailable"],
    [respond(200, "x".repeat(600 * 1024)), 503, "Pronunciation feedback is unavailable"],
    [(async () => { throw new DOMException("timed out", "TimeoutError"); }) as unknown as typeof fetch, 504, "Pronunciation provider timed out"],
    [(async () => { throw new TypeError("fetch failed https://uksouth.stt.speech.microsoft.com azure-secret-key"); }) as unknown as typeof fetch, 503, "Pronunciation feedback is unavailable"],
  ];
  for (const [fetcher, status, message] of failures) {
    const error = await createAzureProvider(config(), fetcher).assess(wav(), "audio/wav", "see").then(() => null, e => e);
    expect([error.status, error.message]).toEqual([status, message]);
    expect(JSON.stringify(error.message)).not.toMatch(/azure-secret-key|microsoft|secret provider/);
  }
});

it("answers 503 without any outbound call when the real provider is not configured (IPA-003 default)", async () => {
  const a = await account();
  let fetched = 0;
  const fetcher = (async () => { fetched++; return new Response("{}"); }) as typeof fetch;
  const response = await send(a, makeDeps(createAzureProvider(pronunciationConfig({}), fetcher)), form());
  expect([response.status, (await response.json()).detail]).toEqual([503, "Pronunciation feedback is unavailable"]);
  expect(fetched).toBe(0);
});

it("reports availability to signed-in users only, without configuration details", async () => {
  const a = await account();
  const get = (who: Account | null, deps: PronunciationDeps) => call("/api/v1/me/pronunciation-feedback", who, { method: "GET", overrides: { pronunciation: deps } });
  const on = await get(a, makeDeps(new Stub()));
  expect([on.status, on.headers.get("cache-control"), await on.json()]).toEqual([200, "no-store", { available: true }]);
  const off = await get(a, makeDeps(createAzureProvider(pronunciationConfig({}))));
  expect(await off.json()).toEqual({ available: false });
  expect((await get(null, makeDeps(new Stub()))).status).toBe(401);
});
