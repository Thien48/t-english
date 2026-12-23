import type { BrowserContext } from "@playwright/test";
import { test as base, expect } from "@playwright/test";
import { sounds } from "../fixtures/ipa";
import type { ProgressItem, ProgressPage, StreakSummary } from "@/features/progress/types";
import type { SavedVocabulary, SavedVocabularyPage } from "@/features/vocabulary/types";
import { getLessonContentDocuments, localizeLessonContent } from "./lesson-content-fixture";

type CatalogFixture = {
  mode: "success" | "empty" | "unavailable";
  requests: string[];
  /** IPA-003: the pronunciation check is off unless a test turns it on; POSTs answer `assess` (status + JSON). */
  pronunciation: { available: boolean; assess: { status: number; json: unknown }; posts: string[] };
};

type ProgressFixture = {
  mode: "success" | "empty" | "unavailable" | "unauthenticated";
  items: ProgressItem[];
  vocabulary: SavedVocabulary[];
  requests: Array<{ method: string; path: string; body?: unknown }>;
  /** PROGRESS-005: bodies of POST /api/v1/me/lesson-activities (completion-only streak credit). */
  lessonCredits: unknown[];
  /** PROGRESS-006: the signed-in daily goal served by GET/PUT /api/v1/me/daily-goal. */
  dailyGoal: { goal: 1 | 2 | 3 | null; completedToday: number; learningDate: string };
  dailyGoalWrites: unknown[];
  /**
   * REVIEW-001: missed-question review. `due` keys are served by GET /api/v1/me/missed-items/review (and counted by
   * /api/v1/me/review/summary); `kept` is the total the learner keeps. Reports, ratings and removals are recorded.
   */
  missed: { due: string[]; kept: number; reports: string[]; ratings: Array<{ itemKey: string; rating: string }>; removed: string[] };
};

type IpaCompletionFixture = {
  mode: "success" | "unavailable" | "unauthenticated";
  saveError: boolean;
  byAccount: Record<string, Set<string>>;
  requests: { method: string; body?: unknown; csrf?: string }[];
  install: (context: BrowserContext) => Promise<void>;
};

export const test = base.extend<{ catalog: CatalogFixture; progress: ProgressFixture; completions: IpaCompletionFixture }>({
  completions: [async ({ context, catalog, progress }, provide) => {
    void catalog; void progress;
    const fixture: IpaCompletionFixture = {
      mode: "success", saveError: false, byAccount: { "2": new Set(), "3": new Set() }, requests: [],
      async install(target) {
        await target.route("**/api/v1/auth/csrf", route => route.fulfill({ status: 200, json: { token: "fixture-csrf", headerName: "X-XSRF-TOKEN" }, headers: { "Cache-Control": "no-store" } }));
        await target.route("**/api/v1/me/ipa-completions**", async route => {
          const request = route.request();
          const headers = await request.allHeaders();
          const account = /(?:^|;\s*)e2e_admin=([123])(?:;|$)/.exec(headers.cookie ?? "")?.[1];
          const body = request.method() === "PUT" ? request.postDataJSON() as { completed: boolean } : undefined;
          fixture.requests.push({ method: request.method(), body, csrf: headers["x-xsrf-token"] });
          if (!account || fixture.mode === "unauthenticated") return route.fulfill({ status: 401, json: { title: "Unauthorized" } });
          if (account === "1") return route.fulfill({ status: 403, json: { title: "Forbidden" } });
          if (fixture.mode === "unavailable" || (body && fixture.saveError)) return route.fulfill({ status: 503, json: { title: "Unavailable" } });
          const saved = fixture.byAccount[account];
          if (request.method() === "GET") return route.fulfill({ status: 200, json: { completedSoundKeys: [...saved] }, headers: { "Cache-Control": "no-store" } });
          if (!body || typeof body.completed !== "boolean" || Object.keys(body).length !== 1 || headers["x-xsrf-token"] !== "fixture-csrf") return route.fulfill({ status: 400, json: { title: "Invalid completion update" } });
          const key = new URL(request.url()).pathname.split("/").at(-1)!;
          if (body.completed) saved.add(key); else saved.delete(key);
          return route.fulfill({ status: 204, headers: { "Cache-Control": "no-store" } });
        });
      },
    };
    await fixture.install(context);
    await provide(fixture);
  }, { auto: true }],
  catalog: [async ({ context, baseURL }, provide) => {
    const catalog: CatalogFixture = { mode: "success", requests: [], pronunciation: { available: false, assess: { status: 503, json: { status: 503 } }, posts: [] } };
    const unexpected: string[] = [];
    // All data requests are handled here. Unrecognized APIs and external origins fail closed.
    await context.route("**/*", async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== baseURL) {
        unexpected.push(`${request.method()} ${url.origin}${url.pathname}`);
        await route.abort("blockedbyclient");
      } else if (url.pathname === "/api/v1/ipa/sounds" && request.method() === "GET") {
        catalog.requests.push(url.pathname + url.search);
        const category = url.searchParams.get("category");
        await route.fulfill({
          status: catalog.mode === "unavailable" ? 503 : 200,
          json: catalog.mode === "success" ? sounds.filter(sound => !category || sound.category === category) : [],
        });
      } else if (url.pathname === "/api/v1/me/pronunciation-feedback" && request.method() === "GET") {
        await route.fulfill({ status: 200, headers: { "cache-control": "no-store" }, json: { available: catalog.pronunciation.available } });
      } else if (url.pathname === "/api/v1/me/pronunciation-feedback" && request.method() === "POST" && catalog.pronunciation.available) {
        catalog.pronunciation.posts.push(request.headers()["content-type"] ?? "");
        const { status, json } = catalog.pronunciation.assess;
        await route.fulfill({ status, headers: { "cache-control": "no-store", "content-type": status < 300 ? "application/json" : "application/problem+json" }, body: JSON.stringify(json) });
      } else if (url.pathname === "/api/v1/lessons" && request.method() === "GET") {
        const documents = await getLessonContentDocuments();
        const section = url.searchParams.get("section");
        const locale = url.searchParams.get("locale") ?? "en";
        const size = Number(url.searchParams.get("size") ?? 20);
        const cursor = url.searchParams.get("cursor") ?? "";
        const rows = documents.filter(document => document.section === section && document.key > cursor).toSorted((a, b) => a.key.localeCompare(b.key)).slice(0, size);
        const hasMore = documents.some(document => document.section === section && document.key > (rows.at(-1)?.key ?? cursor));
        await route.fulfill({ status: 200, json: {
          items: rows.map(document => ({ key: document.key, version: 1, section: document.section, cefr: document.cefr,
            format: document.format, bodySchemaVersion: 1, locale, title: document.key,
            body: localizeLessonContent(document.body, locale as "en" | "vi" | "es"), resumeSchema: document.resumeSchema })),
          nextCursor: hasMore ? rows.at(-1)?.key ?? null : null, locale,
        } });
      } else if (/^\/(?:api|oauth2)(?:\/|$)/.test(url.pathname) || /^\/login\/oauth2(?:\/|$)/.test(url.pathname) || url.pathname === "/logout") {
        unexpected.push(`${request.method()} ${url.pathname}`);
        await route.abort("blockedbyclient");
      } else {
        await route.fallback();
      }
    });
    await provide(catalog);
    expect(unexpected, "Unexpected external or unmocked API traffic").toEqual([]);
  }, { auto: true }],
  progress: [async ({ context, baseURL }, provide) => {
    const progress: ProgressFixture = {
      mode: "success",
      items: [{
        id: "progress-fixture-1",
        lessonId: "00000000-0000-0000-0000-000000000123",
        contentKey: "lesson.short-i",
        title: "Short i",
        status: "in_progress",
        percentage: 45,
        resumePosition: { schemaVersion: 1, stepKey: "practice.sound-2", itemIndex: 1 },
        version: 3,
        lastAccessedAt: "2026-10-23T12:00:00Z",
        completedAt: null,
      }],
      vocabulary: [{ id: "saved-fixture-1", vocabularyId: "00000000-0000-0000-0000-000000000789",
        contentKey: "word.clear", version: 1, headword: "clear", definition: "easy to understand",
        examples: "a clear explanation", createdAt: "2026-10-24T01:00:00Z" }],
      requests: [],
      lessonCredits: [],
      dailyGoal: { goal: null, completedToday: 0, learningDate: "2026-11-21" },
      dailyGoalWrites: [],
      missed: { due: [], kept: 0, reports: [], ratings: [], removed: [] },
    };
    const unexpected: string[] = [];
    await context.route("**/*", async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== baseURL) {
        unexpected.push(`${request.method()} ${url.origin}${url.pathname}`);
        await route.abort("blockedbyclient");
      } else if (url.pathname === "/api/v1/me/word-notes/review/summary" && request.method() === "GET") {
        // VOCAB-008 default: no saved words, nothing due. Specs that test review install their own routes.
        await route.fulfill({ status: 200, json: { dueToday: 0, total: 0, today: "2026-11-18" }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/word-notes/review" && request.method() === "GET") {
        await route.fulfill({ status: 200, json: { items: [], dueToday: 0, today: "2026-11-18" }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/word-notes" && request.method() === "GET") {
        await route.fulfill({ status: 200, json: { items: [], page: 0, size: 50, hasMore: false }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/review/summary" && request.method() === "GET") {
        // REVIEW-001 combined overview: no saved words unless a spec routes them itself, missed questions from `progress.missed`.
        const { due, kept } = progress.missed;
        await route.fulfill({ status: 200, json: { words: { dueToday: 0, total: 0 }, missed: { dueToday: due.length, total: Math.max(kept, due.length) }, dueToday: due.length, today: "2026-11-18" }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/missed-items/review" && request.method() === "GET") {
        const items = progress.missed.due.map(itemKey => ({ itemKey, reviewPreview: { again: 1, hard: 3, good: 6, easy: 10 } }));
        await route.fulfill({ status: 200, json: { items, dueToday: items.length, today: "2026-11-18" }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/missed-items/review" && request.method() === "POST") {
        const body = request.postDataJSON() as { itemKey: string; rating: string };
        progress.missed.ratings.push(body);
        progress.missed.due = progress.missed.due.filter(key => key !== body.itemKey);
        await route.fulfill({ status: 200, json: { itemKey: body.itemKey, reviewDueOn: "2026-11-19", reviewIntervalDays: 1 }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/missed-items" && request.method() === "POST") {
        const body = request.postDataJSON() as { itemKey: string };
        progress.missed.reports.push(body.itemKey);
        await route.fulfill({ status: 201, json: { created: true, reviewDueOn: "2026-11-18" }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/missed-items" && request.method() === "DELETE") {
        progress.missed.removed.push(url.searchParams.get("itemKey") ?? "");
        await route.fulfill({ status: 204, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/progress" && request.method() === "GET") {
        progress.requests.push({ method: request.method(), path: url.pathname + url.search });
        if (progress.mode === "unauthenticated") {
          await route.fulfill({ status: 401, json: { title: "Authentication required", status: 401 }, headers: { "Cache-Control": "no-store" } });
        } else if (progress.mode === "unavailable") {
          await route.fulfill({ status: 503, json: { title: "Unavailable" }, headers: { "Cache-Control": "no-store" } });
        } else {
          const title = url.searchParams.get("locale") === "vi" ? "Âm i ngắn"
            : url.searchParams.get("locale") === "es" ? "i corta" : "Short i";
          const items = progress.mode === "empty" ? [] : progress.items.map(item => ({ ...item, title }));
          const response: ProgressPage = { items, page: 0, size: 50, hasMore: false };
          await route.fulfill({ status: 200, json: response, headers: { "Cache-Control": "no-store" } });
        }
      } else if (url.pathname === "/api/v1/me/streak" && request.method() === "GET") {
        progress.requests.push({ method: request.method(), path: url.pathname });
        if (progress.mode === "unauthenticated") {
          await route.fulfill({ status: 401, json: { title: "Authentication required" }, headers: { "Cache-Control": "no-store" } });
        } else if (progress.mode === "unavailable") {
          await route.fulfill({ status: 503, json: { title: "Unavailable" }, headers: { "Cache-Control": "no-store" } });
        } else {
          const response: StreakSummary = {
            currentStreak: 0,
            longestStreak: progress.mode === "empty" ? 0 : 3,
            lastLearningDate: progress.mode === "empty" ? null : "2026-03-09",
            timezone: "America/New_York",
            timezoneSelected: true,
          };
          await route.fulfill({ status: 200, json: response, headers: { "Cache-Control": "no-store" } });
        }
      } else if (url.pathname === "/api/v1/me/daily-goal" && (request.method() === "GET" || request.method() === "PUT")) {
        if (request.method() === "PUT") {
          const body = request.postDataJSON() as { goal: 1 | 2 | 3 | null };
          progress.dailyGoalWrites.push(body);
          progress.dailyGoal = { ...progress.dailyGoal, goal: body.goal };
        }
        await route.fulfill({ status: 200, json: progress.dailyGoal, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/lesson-activities" && request.method() === "GET") {
        // COURSE-001: lessons credited on any device (the keys posted in this test, plus any a spec preloads).
        await route.fulfill({ status: 200, json: { lessonKeys: [...new Set(progress.lessonCredits.flatMap(body => typeof (body as { lessonKey?: unknown }).lessonKey === "string" ? [(body as { lessonKey: string }).lessonKey] : []))].sort() }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/lesson-activities" && request.method() === "POST") {
        const body = request.postDataJSON() as { lessonKey?: unknown };
        progress.lessonCredits.push(body);
        await route.fulfill({ status: 201, json: { lessonKey: body.lessonKey, learningDate: "2026-11-21", alreadyRecorded: false }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/auth/csrf" && request.method() === "GET") {
        await route.fulfill({ status: 200, json: { token: "fixture-csrf", headerName: "X-XSRF-TOKEN" }, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname === "/api/v1/me/saved-vocabulary" && request.method() === "GET") {
        progress.requests.push({ method: request.method(), path: url.pathname + url.search });
        if (progress.mode === "unauthenticated") await route.fulfill({ status: 401, json: { title: "Authentication required" }, headers: { "Cache-Control": "no-store" } });
        else if (progress.mode === "unavailable") await route.fulfill({ status: 503, json: { title: "Unavailable" }, headers: { "Cache-Control": "no-store" } });
        else {
          const locale = url.searchParams.get("locale");
          const items = progress.mode === "empty" ? [] : progress.vocabulary.map(item => ({ ...item,
            definition: locale === "vi" ? "dễ hiểu" : locale === "es" ? "fácil de entender" : "easy to understand" }));
          const response: SavedVocabularyPage = { items, page: 0, size: 50, hasMore: false };
          await route.fulfill({ status: 200, json: response, headers: { "Cache-Control": "no-store" } });
        }
      } else if (url.pathname.startsWith("/api/v1/me/saved-vocabulary/") && request.method() === "PUT") {
        progress.requests.push({ method: request.method(), path: url.pathname });
        await route.fulfill({ status: 204, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname.startsWith("/api/v1/me/saved-vocabulary/") && request.method() === "DELETE") {
        progress.requests.push({ method: request.method(), path: url.pathname });
        const vocabularyId = url.pathname.split("/").at(-1);
        progress.vocabulary = progress.vocabulary.filter(item => item.vocabularyId !== vocabularyId);
        await route.fulfill({ status: 204, headers: { "Cache-Control": "no-store" } });
      } else if (url.pathname.startsWith("/api/v1/me/progress/") && request.method() === "PUT") {
        const body = request.postDataJSON() as { expectedVersion?: number; percentage?: number; resumePosition?: unknown };
        progress.requests.push({ method: request.method(), path: url.pathname, body });
        const existing = progress.items.find(item => item.lessonId === url.pathname.split("/").at(-1));
        if (!existing || body.expectedVersion !== existing.version) {
          await route.fulfill({ status: 409, json: { title: "Learning progress conflict", currentVersion: existing?.version ?? 0 }, headers: { "Cache-Control": "no-store" } });
        } else {
          const updated: ProgressItem = {
            ...existing,
            status: "completed",
            percentage: 100,
            resumePosition: null,
            version: existing.version + 1,
            completedAt: "2026-10-23T12:01:00Z",
          };
          progress.items = progress.items.map(item => item.id === existing.id ? updated : item);
          await route.fulfill({ status: 200, json: { ...updated, title: "Short i" }, headers: { "Cache-Control": "no-store" } });
        }
      } else {
        await route.fallback();
      }
    });
    await provide(progress);
    expect(unexpected, "Unexpected external or unmocked API traffic").toEqual([]);
  }, { auto: true }],
});

export { expect };
