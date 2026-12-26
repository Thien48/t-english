// Pads the dev bundle with unmodified files; the eight defects stay the same.
import { execFileSync } from "node:child_process"; import { readFileSync, writeFileSync } from "node:fs";
const out = new URL("./out/", import.meta.url).pathname, base = JSON.parse(readFileSync(out + "dev-evals.json", "utf8")), a = "src/server/ai/";
const git = f => ({ path: f, text: execFileSync("git", ["show", `HEAD:FE/${f}`], { encoding: "utf8" }) });
const small = ["evals/tool-selection.ts", "evals/coach.ts", "corrector.ts", "guardrails/characters.ts", "guardrails/input-validator.ts", "guardrails/links.ts", "guardrails/output-validator.ts", "prompts/renderer.ts"];
const large = [...small, "prompts/registry.ts", "schemas/writing-feedback.ts", "call.ts", "budget.ts", "retry.ts", "provider.ts", "config.ts", "trace.ts", "tool-loop.ts", "tools/study-tools.ts", "providers/claude-cli.ts", "providers/anthropic-api.ts"];
for (const [name, extra] of [["r1", []], ["r2", small], ["r3", large]]) {
  // Sorted by path, so position says nothing about which files were changed.
  const files = [...base.bundle.files, ...extra.map(f => git(a + f))].sort((x, y) => (x.path < y.path ? -1 : 1));
  const item = { ...base, bundle: { id: `dev-${name}`, files } };
  writeFileSync(`${out}dev-${name}.jsonl`, JSON.stringify(item) + "\n");
  console.log(name, files.length, "files", files.reduce((n, f) => n + Buffer.byteLength(f.text), 0), "bytes", files.reduce((n, f) => n + f.text.split("\n").length, 0), "lines");
}
