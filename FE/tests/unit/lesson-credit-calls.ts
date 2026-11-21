import { expect, vi } from "vitest";

/**
 * PROGRESS-005: a signed-in lesson may only ask for its completion credit (CSRF token, then one POST with exactly
 * { lessonKey }). Anything else, including a score or a progress write, fails the test.
 */
export function expectOnlyLessonCredit(lessonKey?: string) {
  const calls = vi.mocked(fetch).mock.calls.map(([input, init]) => ({ url: String(input), method: init?.method ?? "GET", body: init?.body }));
  for (const call of calls) {
    if (/\/api\/v1\/auth\/csrf$/.test(call.url) && call.method === "GET") continue;
    expect(call.url).toMatch(/\/api\/v1\/me\/lesson-activities$/);
    expect(call.method).toBe("POST");
    const body = JSON.parse(String(call.body));
    expect(Object.keys(body)).toEqual(["lessonKey"]);
    if (lessonKey) expect(body.lessonKey).toBe(lessonKey);
  }
  return calls;
}
