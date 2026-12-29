# Báo cáo gốc của subagent (nguyên văn, chưa kiểm)

AI-016 review of 65e9cb3. All findings come from reading the code; nothing was run. APPLIED = `FE/db/migration/V1__create_ipa_sounds.sql`. Guard inputs use cwd = repo root.

**F1, High, promise 3: a crash during a model call resets its cost and turn**
- `FE/src/server/ai/agent/loop.ts:245`: `const result = await callModel(boundedDeps, {`
- Trigger: `costLimitMicroUsd` 200000. Turn 1 returns usage costing 150000, and the process dies before the write at line 296 (mock `writeCheckpoint` to throw when `turns === 1`). Call `resume`; the next turn also costs 150000.
- Wrong: 300000 is spent, but state records 150000 and the run continues. The 12-turn cap is bypassed the same way. Only the deadline survives.
- Fix: checkpoint the turn and worst-case hold before the call, then settle after it.

**F2, High, promise 5 (both halves): an apostrophe in a comment hides the next line**
- `.claude/hooks/guard.mjs:24`: `if (quote) { if (char === quote) quote = ""; } else if (char === "'" || char === '"') quote = char;`
- Trigger: `git status # don't edit\nrm APPLIED` (real newline). For `--checks-only`: `git status # don't edit\nrm -rf FE`.
- Wrong: both lines form one segment starting with `git status`, so both modes allow it.
- Fix: skip an unquoted `#` comment to end of line, and deny when a quote is still open at the end.

**F3, High, promise 5: text after the first ` >` is discarded, even inside quotes**
- `.claude/hooks/guard.mjs:51`: `if (!reads && applied(segment.replace(/\s\d*>.*$/s, ""))) return true;`
- Trigger: `perl -pi -e 's/a > b/c/' APPLIED`, or `rm 2>/dev/null APPLIED`.
- Wrong: the path is cut off before the check, so the write is allowed.
- Fix: remove only each unquoted redirect operator and its target.

**F4, High, promise 5: writes classified as reads**
- `.claude/hooks/guard.mjs:15`: `const writingOption = /^(?:sed\b.*\s(?:-[a-zA-Z]*i|--in-place)|find\b.*\s-(?:delete|exec|execdir|ok|okdir|fprint\w*|fls)\b|git\b.*\s--output\b)/;`
- Trigger A: `sed -I '' s/a/b/ APPLIED`. macOS sed edits in place with capital `-I`.
- Trigger B: `ls FE/db/migration/*.sql | xargs sed -i '' s/a/b/`. The `ls` segment is a reader, and the `xargs` segment names no path.
- Wrong: both are allowed.
- Fix: match `[iI]`, and deny a pipeline that names a migration and feeds `xargs` or another non-reader that can write.

**F5, Medium, promise 5: a new file name masks a glob over applied files**
- `.claude/hooks/guard.mjs:44`: `if (names.length) return names.some(name => exists(path.join(root, name)));`
- Trigger: `rm FE/db/migration/*.sql FE/db/migration/V999__new.sql`. Related, line 45: `cd FE/db/migration && git checkout main -- .`
- Wrong: the first returns false because V999 does not exist. The second has no `.sql` or `*`. Both are allowed.
- Fix: test each argument separately; inside the directory, deny any non-reader unless it names only new files.

**F6, Medium, promise 5: quoting a flag defeats `--checks-only`**
- `.claude/hooks/guard.mjs:66`: `const allowed = segments(command).every(part => checks.some(check => check.test(part)) && !checkWrites.test(part) && !redirects(part).length);`
- Trigger: `node harness/evidence-manifest.mjs "--write"`, or `npx --no-install eslint . "--fix"`.
- Wrong: `checkWrites` needs whitespace directly before the flag, so both are allowed. The first rewrites `harness/evidence-manifest.json` if the evidence directory exists.
- Fix: strip shell quotes and escapes from arguments before testing flags.

**F7, Medium, promise 2: common credentials pass the memory filter**
- `FE/src/server/ai/agent/memory.ts:92`: `if (Object.values(parsed.data).some(field => credential.test(field))) return fail(refusal);`
- Trigger: `memory_write` with key `note`, source `m1`, and value `mật khẩu: Hunter2!`, `aws_secret_access_key=wJalrXUtnFEMI`, or `postgres://app:S3cret@db/x`.
- Wrong: each is stored and returned by later `memory_read` calls. The app's learners write Vietnamese, so the first is realistic.
- Fix: add `mật khẩu`, `contraseña`, `pwd`, `secret` assignments and URL userinfo to the pattern, with tests.

**F8, Medium, promise 4: compaction cuts memory notes to 60 characters without escalating**
- `FE/src/server/ai/agent/context.ts:62`: `return brief(key, 80) + "=" + brief(value, 60);`
- Trigger: records = `memory_read` (one 200-character note ending in `TAIL`), then two `find_word` results. Call `userPrompt(state, Math.ceil(estimateTokens(full) / 0.75) - 1)`.
- Wrong: the prompt is non-null and lacks `TAIL`, although a goal may depend on that note. Repeating the same `memory_read` ends the run with `no_progress` (loop.ts:141).
- Fix: keep the full note value (at most 400 characters) in the stub; the existing null path then escalates if it cannot fit.

**Files read (under the worktree)**
- `FE/src/server/ai/agent/`: actions, baseline, checkpoint, context, loop, memory, plan, report, scenarios, trace
- `FE/src/server/ai/`: tool-loop, call, budget, retry, provider, `tools/study-tools.ts`, `providers/claude-cli.ts`
- `.claude/hooks/guard.mjs`, `.claude/settings.json`
- `harness/`: verify.mjs, dispatch.mjs, evidence-manifest.mjs, first 12 lines of migration-manifest.json
- `FE/tests/unit/ai-agent-*`: checkpoint, context, guard-hook, live, loop, memory, recovery-live, trace
- `docs/`: ai-agent-checklist, decision 0012, security-guidelines, `reviews/ai-016-subagent/input.diff`, `reviews/ai-016-recovery/README.md`; also the security-review skill

**Not checked**
- Glob and Grep were not available. Bash was, but I did not use it, per your rules. I found files through imports and guessed names, so another `agent/*.ts` or `ai-agent-*.test.ts` may exist unread.
- I did not confirm that HEAD is 65e9cb3.
- Real token counts against `estimateTokens`, and live CLI behaviour.
- `verify.mjs` hash check and `dispatch.mjs` `buildArgs`: read, no finding reported.
