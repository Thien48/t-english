import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSubmission, snippets } from "./aim-submit.mjs";

const url = target => "https://x.test/" + target;

test("turns paths into links and keeps the ticked criteria", () => {
  assert.deepEqual(parseSubmission("link: docs/a.md\nchecks: 1, 2\n---\nSee {{commit}} and {{b.ts}}\n", url),
    { link: "https://x.test/docs/a.md", checks: [1, 2], note: "See https://x.test/commit and https://x.test/b.ts" });
  assert.deepEqual(parseSubmission("link: a\nchecks: \n---\nx", url).checks, []);
});

test("refuses a malformed file and a note the form would cut", () => {
  assert.throws(() => parseSubmission("just text", url), /Expected/);
  assert.throws(() => parseSubmission("link: a\nchecks: 1\n---\n" + "x".repeat(4001), url), /4000/);
});

test("prints valid JavaScript that never submits", () => {
  const items = [{ code: "A04", link: "l", checks: [1], note: 'quote " and `tick`\n${x}' }];
  for (const code of [snippets.todo(), snippets.fill(items), snippets.status(["A04"])]) {
    assert.doesNotThrow(() => new Function("return " + code));
    assert.doesNotMatch(code, /submit/i);
  }
});
