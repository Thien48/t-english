// @vitest-environment node
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../../..");
const hook = path.join(root, ".claude/hooks/guard.mjs");
const applied = readdirSync(path.join(root, "FE/db/migration")).find(name => name.startsWith("V"))!;
const run = (input: unknown, ...flags: string[]): { permissionDecision?: string } => {
  const out = execFileSync(process.execPath, [hook, ...flags], { input: typeof input === "string" ? input : JSON.stringify(input), encoding: "utf8" });
  return out ? JSON.parse(out).hookSpecificOutput : {};
};
const bash = (command: string) => run({ tool_name: "Bash", tool_input: { command }, cwd: root }).permissionDecision;
const edit = (file: string) => run({ tool_name: "Edit", tool_input: { file_path: file }, cwd: root }).permissionDecision;

describe("guard hook", () => {
  it("denies editing an applied migration and allows a new one", () => {
    expect(edit(`FE/db/migration/${applied}`)).toBe("deny");
    expect(edit(path.join(root, "FE/db/migration", applied))).toBe("deny");
    expect(edit("FE/db/migration/V999__new.sql")).toBeUndefined();
    expect(edit("FE/src/server/ai/agent/loop.ts")).toBeUndefined();
  });
  it.each(["git commit -m x", "git push", "git \"commit\" -m x", `git commit -m "add ${applied}"`, "cd FE && git push origin main", "git -C /tmp/repo commit --amend", "git -c a.b=c push"])("asks before %s", command => {
    expect(bash(command)).toBe("ask");
  });
  it.each(["git status", "git diff --check", "git log --oneline", "git commit-graph write", "echo digit push"])("leaves %s alone", command => {
    expect(bash(command)).toBeUndefined();
  });
  const file = `FE/db/migration/${applied}`;
  it.each([
    `sed -i '' s/a/b/ ${file}`, `sed -e s/a/b/ -i ${file}`, `perl -pi -e s/a/b/ ${file}`, `echo x > ${file}`, `echo x >> "${file}"`, `cat a.sql >| ${file}`,
    `cat a.sql | tee ${file}`, `cp a.sql ${file}`, `mv ${file} /tmp/x.sql`, `rm ${file}`, `rm -rf FE/db/migration`, "sed -i s/a/b/ FE/db/migration/*.sql",
    `cd FE/db/migration && sed -i s/a/b/ ${applied}`, "cd FE/db/migration && rm *.sql", "find FE/db/migration -name 'V*' -delete",
    `git checkout main -- ${file}`, `git restore ${file}`, `python3 -c "open('${file}','w')"`, `truncate -s 0 ${file}`, `git status; rm ${file}`,
    `cat $(rm ${file})`,
    // Found by the subagent review (docs/reviews/ai-016-subagent).
    `git status # don't edit\nrm ${file}`, `perl -pi -e 's/a > b/c/' ${file}`, `rm 2>/dev/null ${file}`, `sed -I '' s/a/b/ ${file}`,
    "ls FE/db/migration/*.sql | xargs sed -i '' s/a/b/", "cd FE/db/migration && ls | xargs rm", "rm FE/db/migration/*.sql FE/db/migration/V999__new.sql",
    "cd FE/db/migration && git checkout main -- .", `"rm" 'FE/db/migration/'"${applied}"`, `python3 - <<'E'\nopen("${file}", "w")\nE`, `echo x &> ${file}`,
    `echo 'a; rm ${file}`, "rm -rf FE/db", `sed -n 'w ${file}' a.sql`, `for f in FE/db/migration/*.sql; do rm "$f"; done`,
  ])("denies the shell write %s", command => {
    expect(bash(command)).toBe("deny");
  });
  it.each([
    `cat ${file}`, `cat ${file} 2>/dev/null | head -5`, `rg "a > b" ${file}`, `git diff main -- ${file}`, `sed -n 1,5p ${file}`, "ls FE/db/migration", `cat ${file} > /tmp/copy.sql`,
    "cat /tmp/a.sql > FE/db/migration/V999__new.sql", "git add FE/db/migration/V999__new.sql", "docker compose --profile migrate run --rm flyway migrate",
    `cat ${file} | grep -c "it's"`, "ls FE/db/migration/*.sql | xargs shasum", "sed -n '/a/,/b/p' FE/db/migration/*.sql # don't stop", "rm -rf FE/.next", "npm --prefix FE test",
    `cat > notes.md <<'E'\nrm ${file}\nE`,
    "cd FE/db/migration && ls && cd .. && rm notes.txt",
  ])("allows %s", command => {
    expect(bash(command)).toBeUndefined();
  });
  it("limits the verifier to checks", () => {
    const check = (command: string) => run({ tool_name: "Bash", tool_input: { command }, cwd: root }, "--checks-only").permissionDecision;
    for (const command of ["cd FE && npm run lint", "npm test -- tests/unit/a.test.ts 2>&1 | tail -20", "npx --no-install playwright test tests/e2e/a.spec.ts --project=desktop --workers=1",
      "node harness/feature-context.mjs AI-016", "node harness/verify.mjs", "git rev-parse HEAD", "git diff --check"]) expect(check(command), command).toBeUndefined();
    for (const command of ["rm -rf FE", "echo x > a.txt", "npm install left-pad", "node -e 1", "npm run lint -- --fix", "npx --no-install vitest run -u", "git diff --output=a.txt", "git commit -m x",
      "git status && touch a", "cat a > b", "ls $(touch a)", "node harness/dispatch.mjs run", "git status # don't edit\nrm -rf FE", 'node harness/evidence-manifest.mjs "--write"', 'npx --no-install eslint . "--fix"',
      "npx --no-install eslint . --f\\ix", "npx --no-install eslint . {--fix,}", "X=--fix; npx --no-install eslint . $X", "git diff --outp=a.txt", "node harness/verify.mjs --server-integration --allow-test-migrations"]) expect(check(command), command).toBe("deny");
  });
  it("asks when it cannot read the call", () => {
    expect(run("not json").permissionDecision).toBe("ask");
  });
});
