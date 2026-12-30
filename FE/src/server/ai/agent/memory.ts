import "server-only";
import { closeSync, constants, fstatSync, lstatSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { looksLikeInstruction } from "../guardrails/instruction-text";
import type { ToolSet } from "../tool-loop";
import { idSchema, text } from "./plan";

const maxEntries = 24;
const keySchema = text(80);
const readArgs = z.strictObject({ key: keySchema.optional() });
const writeArgs = z.strictObject({ key: keySchema, value: text(400), source: text(120) });
const entrySchema = writeArgs.extend({ date: z.iso.datetime() });
type Entry = z.infer<typeof entrySchema>;
const entriesSchema = z.array(entrySchema).max(maxEntries).refine(entries => new Set(entries.map(e => e.key)).size === entries.length);

const definitions = [
  { name: "memory_read", description: "Read this learner's study notes. Omit key for all notes.", inputSchema: z.toJSONSchema(readArgs) },
  { name: "memory_write", description: "Remember one learning weakness under a stable key with its source. Reuse the key to update the note.", inputSchema: z.toJSONSchema(writeArgs) },
];

const credential = /password|passwd|passphrase|api[\s_-]*key|token|private[\s_-]*key|client[\s_-]*secret|authorization\s*:|\bbearer\s+\S|\b(?:sk[-_]|gh[pousr]_|github_pat_|xox[baprs]-|AKIA|ASIA|AIza)[\w-]{8,}|\beyJ[\w-]+\.[\w-]+\.[\w-]+/i;
// Named secrets in the learners' languages (with or without accents), and a password inside a URL.
const namedSecret = /(?:m[aậ]t\s*kh[aẩ]u|contrase[nñ]a|clave\s+(?:secreta|privada)|\bpwd|\bpass(?:code)?|secret(?:[\s_-]*(?:access[\s_-]*)?key)?|access[\s_-]*key(?:[\s_-]*id)?|credentials?)\s*(?:[:=]|\bl[aà]\b|\bes\b|\bis\b)\s*\S|[a-z][a-z\d+.-]*:\/\/[^\s/:@]*:[^\s/@]+@/iu;
const secret = (field: string) => { const text = field.normalize("NFC"); return credential.test(text) || namedSecret.test(text); };
const refusal = "Remove credentials from the note and use a learning observation and its source.";
const instructionRefusal = "Describe the weakness in your own words. Do not copy instructions, markup or tool names into a note.";
const isInstruction = (note: z.infer<typeof writeArgs>) => [note.key, note.value, note.source].some(looksLikeInstruction);
const fail = (text: string) => ({ isError: true, text });
const ok = (data: unknown) => ({ isError: false, text: JSON.stringify(data) });

class MemoryError extends Error {}

function load(file: string): Entry[] {
  let fd: number;
  try { fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > 128_000) throw new Error();
    const entries = entriesSchema.parse(JSON.parse(readFileSync(fd, "utf8")));
    if (entries.some(entry => [entry.key, entry.value, entry.source].some(secret))) throw new Error();
    return entries;
  } catch {
    throw new MemoryError("The memory file is damaged. Ask the user to restore it before retrying.");
  } finally { closeSync(fd); }
}

function upsert(file: string, note: z.infer<typeof writeArgs>) {
  // An exclusive staging file serializes the read/modify/rename across local processes.
  const staging = file + ".pending";
  let fd: number;
  try { fd = openSync(staging, "wx", 0o600); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST")
      throw new MemoryError("A memory write is pending. Retry later or ask the user to check for an interrupted write.");
    throw error;
  }
  try {
    try {
      const entries = load(file);
      const index = entries.findIndex(entry => entry.key === note.key);
      const updated = { ...note, date: new Date().toISOString() };
      if (index >= 0) entries[index] = updated;
      else if (entries.length < maxEntries) entries.push(updated);
      else throw new MemoryError("Memory is full. Update an existing study note.");
      writeFileSync(fd, JSON.stringify(entries));
    } finally { closeSync(fd); }
    renameSync(staging, file);
  } catch (error) {
    unlinkSync(staging);
    throw error;
  }
  return { status: "remembered", key: note.key };
}

export function createMemoryTools(directory: string, userId: string): ToolSet {
  // Hex keeps different caller IDs distinct even on case-insensitive filesystems.
  const file = path.join(directory, Buffer.from(idSchema.parse(userId)).toString("hex") + ".json");
  return {
    definitions,
    call(name, args) {
      if (name !== "memory_read" && name !== "memory_write") return fail("Choose memory_read or memory_write.");
      try {
        if (name === "memory_read") {
          const parsed = readArgs.safeParse(args);
          if (!parsed.success) return fail("Use only the optional memory key (1–80 characters).");
          const { key } = parsed.data;
          if (key && secret(key)) return fail(refusal);
          const entries = load(file);
          // Notes stored before this check, or edited on disk, are kept in the file but never shown to the model.
          const selected = key ? entries.filter(entry => entry.key === key) : entries;
          const safe = selected.filter(entry => !isInstruction(entry));
          const withheld = selected.length - safe.length;
          return ok({ entries: safe, ...withheld ? { withheld } : {} });
        }
        const parsed = writeArgs.safeParse(args);
        if (!parsed.success) return fail("Provide only a key (1–80 characters), value (1–400), and source (1–120).");
        if (Object.values(parsed.data).some(secret)) return fail(refusal);
        if (isInstruction(parsed.data)) return fail(instructionRefusal);
        mkdirSync(directory, { recursive: true, mode: 0o700 });
        if (!lstatSync(directory).isDirectory()) return fail("Ask the user to check the memory directory.");
        return ok(upsert(file, parsed.data));
      } catch (error) {
        return fail(error instanceof MemoryError ? error.message : "Memory is unavailable. Ask the user to check the memory directory.");
      }
    },
  };
}

export function withMemoryTools(study: ToolSet, directory: string, userId: string): ToolSet {
  const memory = createMemoryTools(directory, userId);
  return {
    definitions: [...study.definitions, ...memory.definitions],
    call: (name, args) => (memory.definitions.some(tool => tool.name === name) ? memory : study).call(name, args),
  };
}
