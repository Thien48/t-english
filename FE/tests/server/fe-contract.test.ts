import { afterAll, afterEach, beforeEach, expect, it, vi } from "vitest";
import { randomBytes } from "node:crypto";
import { ApiError, apiGet, apiWrite } from "@/lib/api-client";
import { getIpaCompletions, setIpaCompletion } from "@/features/ipa/completion-api";
import { enrichWordPartOfSpeech, listWordNotes, lookupWord, removeWordNote, saveWordNote } from "@/features/vocabulary/word-notes-api";
import type { ExerciseAttemptPage, ProgressItem, ProgressPage, StreakSummary } from "@/features/progress/types";
import { dispatchNextBackend } from "@/server/auth/dispatch";
import type { DictionaryProvider, ProviderResult } from "@/server/dictionary/provider";
import { createDictionaryService } from "@/server/dictionary/service";
import { createLimiter } from "@/server/rate-limit";
import { account, at, clock, ctx, exercise, lesson, ORIGIN, pool, rawDb, resetOwners, type Account } from "./owner-harness";

// The FE's real API client and feature modules talk to the Next-mode handlers through a browser-like fetch
// (same-origin cookie, Origin header, CSRF bootstrap). This is the contract the existing UI depends on.
afterAll(async () => pool.end());
beforeEach(resetOwners);
afterEach(() => vi.unstubAllGlobals());

class Provider implements DictionaryProvider {
  async definition(term: string): Promise<ProviderResult> {
    return term === "book" ? { status: 200, body: [{ word: "book", phonetic: "/bʊk/", meanings: [{ partOfSpeech: "noun", definitions: [{ definition: "written pages", example: "A book." }] }],
      license: { name: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0" }, sourceUrls: ["https://en.wiktionary.org/wiki/book"] }] } : { status: 404, body: null };
  }
  async translate(text: string): Promise<ProviderResult> { return { status: 200, body: { responseStatus: 200, quotaFinished: false, responseData: { translatedText: `vi:${text}` } } }; }
}
const dictionary = { service: createDictionaryService({ limiter: createLimiter(rawDb, randomBytes(32), clock), provider: new Provider(), clock }), trustedClientIpHeader: null };

function browserAs(who: Account | null) {
  vi.stubGlobal("fetch", async (input: string, init: RequestInit = {}) => {
    const url = new URL(input, ORIGIN);
    const headers = new Headers(init.headers);
    if (who) headers.set("cookie", who.cookie);
    if ((init.method ?? "GET") !== "GET") { headers.set("origin", ORIGIN); }
    headers.set("sec-fetch-site", "same-origin");
    const request = new Request(url, { method: init.method ?? "GET", headers, body: init.body as BodyInit | undefined });
    return dispatchNextBackend(request, url.pathname.split("/").filter(Boolean), ctx, { dictionary });
  });
}

it("IPA completions work through the FE module, including the CSRF round trip", async () => {
  browserAs(await account());
  const signal = new AbortController().signal;
  expect([...await getIpaCompletions(signal)]).toEqual([]);
  await setIpaCompletion("ng", true, signal);
  await setIpaCompletion("i-long", true, signal);
  await setIpaCompletion("ng", true, signal);
  expect([...await getIpaCompletions(signal)].sort()).toEqual(["i-long", "ng"]);
  await setIpaCompletion("ng", false, signal);
  expect([...await getIpaCompletions(signal)]).toEqual(["i-long"]);
  await expect(setIpaCompletion("not-a-sound", true, signal)).rejects.toThrow();
});

it("reading notebook: lookup, save, list, filter, enrich and remove through the FE module", async () => {
  browserAs(await account());
  const entry = await lookupWord("Book", "vi");
  expect(entry).toMatchObject({ term: "book", ipa: "/bʊk/", meaningEn: "written pages", meaningVi: "vi:book", partial: false, searchedTerm: "book", resolvedTerm: "book", partOfSpeech: "noun" });
  const saved = await saveWordNote({ ...entry, partOfSpeech: "" });
  expect(saved).toMatchObject({ term: "book", meaningEn: "written pages", partOfSpeech: "" });
  expect(typeof saved.id).toBe("string");
  expect(saved.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  const page = await listWordNotes(0);
  expect(page).toMatchObject({ page: 0, size: 50, hasMore: false });
  expect(page.items.map(note => note.term)).toEqual(["book"]);
  expect((await listWordNotes(0, "BOOK")).items).toHaveLength(1);
  expect((await listWordNotes(0, "other")).items).toHaveLength(0);
  expect((await enrichWordPartOfSpeech(saved.id)).partOfSpeech).toBe("noun");
  await removeWordNote(saved.id);
  expect((await listWordNotes(0)).items).toEqual([]);
  await expect(lookupWord("zzzz", "en")).rejects.toMatchObject({ status: 404 });
});

it("progress, history and streak payloads load with the shapes the progress UI reads", async () => {
  at("2026-03-10T09:00:00Z");
  const who = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" });
  const lessonId = await lesson("contract.lesson", "PUBLISHED", JSON.stringify({ schemaVersion: 1, stepKeys: ["practice.sound-1"] }), { en: "Lesson", vi: "Bai hoc" });
  const exerciseId = await exercise(lessonId, "contract.exercise", "CHOICE", ["a"]);
  browserAs(who);
  const csrf = await apiGet<{ headerName: string; token: string }>("/api/v1/auth/csrf");
  expect(csrf.headerName).toBe("X-XSRF-TOKEN");
  const posted = await fetch("/api/v1/me/exercise-attempts", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": "contract-1", [csrf.headerName]: csrf.token },
    body: JSON.stringify({ exerciseId, answer: { schemaVersion: 1, type: "CHOICE", choiceId: "a" } }) });
  expect(posted.status).toBe(200);
  const saved = await apiWrite<ProgressItem>("PUT", `/api/v1/me/progress/${encodeURIComponent(lessonId)}`, { expectedVersion: 1, percentage: 40, resumePosition: { schemaVersion: 1, stepKey: "practice.sound-1", itemIndex: null } });
  expect(saved).toMatchObject({ lessonId, status: "in_progress", percentage: 40, version: 2, title: "Lesson" });
  const progress = await apiGet<ProgressPage>("/api/v1/me/progress?page=0&size=50&locale=vi");
  expect(progress).toMatchObject({ page: 0, size: 50, hasMore: false });
  expect(progress.items[0]).toMatchObject({ lessonId, title: "Bai hoc", percentage: 40 });
  const history = await apiGet<ExerciseAttemptPage>("/api/v1/me/exercise-attempts?page=0&size=10&locale=vi");
  expect(history.items).toHaveLength(1);
  expect(history.items[0]).toMatchObject({ exerciseId, score: 100, gradingStatus: "GRADED" });
  const streak = await apiGet<StreakSummary>("/api/v1/me/streak");
  expect(streak).toMatchObject({ currentStreak: 1, longestStreak: 1, lastLearningDate: "2026-03-10", timezone: "Asia/Ho_Chi_Minh", timezoneSelected: true });
});

it("surfaces Spring-compatible problem responses to the FE client", async () => {
  browserAs(null);
  const unauthorized = (await apiGet("/api/v1/me/progress").catch((error: ApiError) => error)) as ApiError;
  expect(unauthorized).toBeInstanceOf(ApiError);
  expect(unauthorized.status).toBe(401);
  expect(unauthorized.problem).toMatchObject({ status: 401 });
  browserAs(await account());
  const badLocale = (await apiGet("/api/v1/me/progress?locale=fr").catch((error: ApiError) => error)) as ApiError;
  expect([badLocale.status, badLocale.problem?.title]).toEqual([400, "Invalid progress request"]);
  const staleBody = { expectedVersion: 3, percentage: 10, resumePosition: { schemaVersion: 1, stepKey: "practice.sound-1", itemIndex: 0 } };
  const conflict = (await apiWrite("PUT", `/api/v1/me/progress/${await lesson("contract.conflict")}`, staleBody).catch((error: ApiError) => error)) as ApiError;
  expect([conflict.status, conflict.problem?.currentVersion]).toEqual([409, 0]);
});

it("profile, admin accounts and the deletion start call work through the FE's real client", async () => {
  const learner = await account(["USER"], { timezone: null }), admin = await account(["USER", "ADMIN"]);
  browserAs(learner);
  const updated = await apiWrite<{ preferredLanguage: string; timezone: string | null; roles: string[] }>("PATCH", "/api/v1/me", { preferredLanguage: "es", timezone: "Asia/Ho_Chi_Minh" });
  expect(updated).toMatchObject({ preferredLanguage: "es", timezone: "Asia/Ho_Chi_Minh", roles: ["USER"] });
  const rejected = (await apiWrite("PATCH", "/api/v1/me", { preferredLanguage: "fr" }).catch((error: ApiError) => error)) as ApiError;
  expect([rejected.status, rejected.problem?.title]).toEqual([400, "Invalid profile update"]);
  const forbidden = (await apiGet("/api/v1/admin/accounts?page=0&size=20").catch((error: ApiError) => error)) as ApiError;
  expect(forbidden.status).toBe(403);
  const start = await apiWrite<{ authorizationUrl: string }>("POST", "/api/v1/me/deletion/reauth");
  expect(start.authorizationUrl.startsWith("/oauth2/authorization/google?reauth=deletion")).toBe(true);
  const early = (await apiWrite("DELETE", "/api/v1/me", undefined, { response: "none" }).catch((error: ApiError) => error)) as ApiError;
  expect(early.status).toBe(428);
  browserAs(admin);
  const page = await apiGet<{ items: { id: string; roles: string[] }[]; total: number; hasMore: boolean }>("/api/v1/admin/accounts?query=&page=0&size=20");
  expect(page.total).toBe(2);
  await apiWrite("PUT", `/api/v1/admin/accounts/${learner.id}/roles/ADMIN`, undefined, { response: "none" });
  expect((await apiGet<typeof page>("/api/v1/admin/accounts?query=&page=0&size=20")).items.find(item => item.id === learner.id)?.roles).toEqual(["ADMIN", "USER"]);
  await apiWrite("DELETE", `/api/v1/admin/accounts/${learner.id}/roles/ADMIN`, undefined, { response: "none" });
  const last = (await apiWrite("DELETE", `/api/v1/admin/accounts/${admin.id}/roles/ADMIN`, undefined, { response: "none" }).catch((error: ApiError) => error)) as ApiError;
  expect(last.status).toBe(409);
});
