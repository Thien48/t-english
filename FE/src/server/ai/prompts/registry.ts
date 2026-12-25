import "server-only";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseTemplate, PromptRenderError, type ParsedTemplate } from "./renderer";

// Every prompt a feature may send is listed here with the SHA-256 of its file. Once a version is in use its text is frozen:
// changing the file without a new version and a new hash fails at load, so "which prompt produced this answer" always has one
// answer (id, version, hash), and a silent edit cannot change behaviour or the evals that were run against it.
export type PromptRef = Readonly<{ id: string; version: number; sha256: string }>;
export type PromptTemplate = PromptRef & ParsedTemplate;
type RegistryEntry = PromptRef & Readonly<{ file: string }>;

export const registeredTemplates: readonly RegistryEntry[] = [
  { id: "corrector", version: 1, file: "corrector.v1.xml", sha256: "ad756952299d2a06f5c8571cb94fe84b84b054551ec129afe281fb38da38d190" },
  // v2 is v1 plus five examples. It is a candidate: corrector.ts keeps v1 until a live holdout run shows v2 is better.
  { id: "corrector", version: 2, file: "corrector.v2.xml", sha256: "52c7b5381008ee2c41c28e9afdaadd0f652028ee8add4346c8b1f9c74c308f62" },
  // v3 is v1 with a reason on every line of the output contract (AI-012). Not compared on the eval, so not the default.
  { id: "corrector", version: 3, file: "corrector.v3.xml", sha256: "f02d6c8b7d7c34ade17d681cbe6410c01fdef370a348fe550ef8d1a83532566c" },
  // Four-part writing coach (AI-015), an experiment with no route or UI. v1 is the short request, v2 is v1 plus written guidance,
  // v3 is v1 plus three worked examples, so v2 and v3 each differ from v1 by one block.
  { id: "coach", version: 1, file: "coach.v1.xml", sha256: "fdba8e4422dd61b04010d878c61ddf11405cc47eb5d19f40dfc3432aad99407c" },
  { id: "coach", version: 2, file: "coach.v2.xml", sha256: "65d3ea8eace8d5789b02310a6a4914989b1306ceaec2abb70612b8155cfb6b58" },
  { id: "coach", version: 3, file: "coach.v3.xml", sha256: "6bfdca7cb0a44d1c06ef21161292939d103cb6da5ef1bb8dd75b7377e02613a7" },
  // v4 is v3 plus a C1 and a C2 example. Written after the v1-v3 results were seen, so a run on the same cases is tuning, not a holdout.
  { id: "coach", version: 4, file: "coach.v4.xml", sha256: "3f2179dc1f55a9adfb2da5ac169ea9dc067fc22a747db80b3877501ec90d7133" },
];

// Local, developer-machine use (see docs/AI-Feedback-Coach-15-Day-Plan.md, section 0): files are read from the source tree,
// relative to the FE directory that Next and Vitest run in. AI features are refused in production by the AI-001 configuration.
const promptDirectory = path.join(process.cwd(), "src", "server", "ai", "prompts");

/** SHA-256 of the file text with line endings normalised, so a Windows and a macOS checkout give the same hash. */
export const hashSource = (source: string): string => createHash("sha256").update(source.replace(/\r\n/g, "\n"), "utf8").digest("hex");

/** Parses a template and checks it against its registered hash. Exported so tests can prove a changed text is refused. */
export const buildTemplate = (entry: PromptRef, source: string): PromptTemplate => {
  if (hashSource(source) !== entry.sha256) {
    throw new PromptRenderError(`Template ${entry.id} v${entry.version} changed without a new version: its hash is now ${hashSource(source)}.`);
  }
  return { id: entry.id, version: entry.version, sha256: entry.sha256, ...parseTemplate(source) };
};

const cache = new Map<string, PromptTemplate>();

export const getTemplate = (id: string, version: number): PromptTemplate => {
  const key = `${id}@${version}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const entry = registeredTemplates.find(candidate => candidate.id === id && candidate.version === version);
  if (!entry) throw new PromptRenderError(`Unknown prompt template: ${key}`);
  const template = buildTemplate(entry, readFileSync(path.join(promptDirectory, entry.file), "utf8"));
  cache.set(key, template);
  return template;
};

/** The fields a trace event may carry about a prompt: no text, only which one it was. */
export const promptRef = (template: PromptTemplate): PromptRef => ({ id: template.id, version: template.version, sha256: template.sha256 });
