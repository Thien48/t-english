// Study tools (AI-009): schemas and behaviour shared by the local MCP server and the tool loop (AI-010). Plain Node runs this
// file directly, so it imports only packages and Node built-ins (no alias, no `server-only`, no database) and takes its data
// from the caller. Tool arguments come from a model: treat them as untrusted.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

export type StudyWord = Readonly<{
  word: string; ipa?: string; pos?: string; cefr?: string; vi?: string; definition?: string; example?: Readonly<{ en?: string; vi?: string }>;
}>;
export type StudySound = Readonly<{ symbol: string; examples: readonly string[]; guide: string }>;
export type StudyToolOptions = Readonly<{
  words: readonly StudyWord[]; sounds: readonly StudySound[];
  /** Set by whoever starts the process, never by a tool argument. */
  storeFile: string; allowWrite: boolean;
}>;
export type ToolOutcome = Readonly<{ isError: boolean; text: string }>;

export const maxSavedWords = 200;
export const maxStoredKeys = 500;
const cefrLevels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

const inputs = {
  find_word: z.strictObject({
    query: z.string().trim().min(1).max(80).describe("English word or the start of one, for example \"resil\"."),
    cefr: z.enum(cefrLevels).optional().describe("Only words at this CEFR level."),
    cursor: z.string().regex(/^\d{1,5}$/).optional().describe("The next_cursor of the previous page."),
    limit: z.number().int().min(1).max(10).optional().describe("Words per page, 5 by default."),
  }),
  get_ipa_sound: z.strictObject({
    symbol: z.string().trim().min(1).max(12).describe("One IPA sound, for example /iː/ or θ."),
  }),
  save_word: z.strictObject({
    word: z.string().trim().min(1).max(80).describe("An English word exactly as find_word returned it."),
    idempotency_key: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).describe("A new random id for each new save; reuse it only to retry that save."),
  }),
} as const;

export type ToolName = keyof typeof inputs;

const descriptions: Readonly<Record<ToolName, string>> = {
  find_word: "Look up English words in the T-English word lists: IPA, part of speech, CEFR level, Vietnamese meaning, definition and an example. Use for the meaning, level or example of a word. Do not use for how to articulate a sound.",
  get_ipa_sound: "Explain how to pronounce one English IPA sound, with example words. Use when the question is about a sound or symbol. Do not use for the meaning of a word; find_word also returns a word's IPA.",
  save_word: "Save one word to the learner's local practice list. Use only when the user asks to save or remember a word. This writes data and may be refused.",
};

export const studyToolDefinitions = (Object.keys(inputs) as ToolName[]).map(name => {
  const inputSchema = Object.fromEntries(Object.entries(z.toJSONSchema(inputs[name])).filter(([key]) => key !== "$schema"));
  return { name, description: descriptions[name], inputSchema: inputSchema as { type: "object" } & Record<string, unknown> };
});

class ToolError extends Error {}
const fold = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
// The IPA letter ɡ (U+0261) and the keyboard g are the same sound.
const bare = (symbol: string) => symbol.replaceAll("/", "").replaceAll("ɡ", "g").trim();
// "/e/ or /ɛ/" is one lesson with two spellings.
const spellings = (symbol: string) => symbol.split(" or ").map(bare);

type Saved = { words: string[]; keys: [string, string][] };
const savedShape = z.strictObject({ words: z.array(z.string()), keys: z.array(z.tuple([z.string(), z.string()])) });

export function createStudyTools(options: StudyToolOptions) {
  const byWord = new Map<string, StudyWord[]>();
  for (const word of options.words) {
    const key = fold(word.word);
    const entries = byWord.get(key) ?? [];
    if (!entries.some(entry => entry.pos === word.pos)) byWord.set(key, [...entries, word]);
  }
  const headwords = [...byWord.keys()].sort();

  const findWord = ({ query, cefr, cursor, limit = 5 }: z.infer<typeof inputs.find_word>) => {
    const wanted = fold(query);
    // The exact word sorts before the longer words that start with it.
    const matches = headwords.filter(word => word.startsWith(wanted)).flatMap(word => byWord.get(word)!).filter(entry => !cefr || entry.cefr === cefr);
    const start = Number(cursor ?? 0);
    const page = matches.slice(start, start + limit).map(entry => ({
      word: entry.word, ipa: entry.ipa, part_of_speech: entry.pos, cefr: entry.cefr, meaning_vi: entry.vi, definition: entry.definition,
      example: entry.example && { en: entry.example.en, vi: entry.example.vi },
    }));
    if (matches.length === 0) throw new ToolError("No word starts with that query at that level. Check the spelling, shorten the query or drop cefr.");
    return { total: matches.length, words: page, next_cursor: start + limit < matches.length ? String(start + limit) : null };
  };

  const getIpaSound = ({ symbol }: z.infer<typeof inputs.get_ipa_sound>) => {
    const sound = options.sounds.find(candidate => spellings(candidate.symbol).includes(bare(symbol)));
    if (!sound) throw new ToolError(`Unknown sound. Call get_ipa_sound with one of: ${options.sounds.map(candidate => candidate.symbol).join(", ")}.`);
    return { symbol: sound.symbol, examples: sound.examples, how_to_vi: sound.guide };
  };

  const readSaved = (): Saved => {
    let text: string;
    try { text = readFileSync(options.storeFile, "utf8"); } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { words: [], keys: [] };
      throw new ToolError("The saved-word file cannot be read. Ask the user to check it; nothing was changed.");
    }
    try { return savedShape.parse(JSON.parse(text)); } catch {
      // Never overwrite a file we do not understand.
      throw new ToolError("The saved-word file is damaged. Ask the user to fix or delete it; nothing was changed.");
    }
  };

  const saveWord = ({ word, idempotency_key: key }: z.infer<typeof inputs.save_word>) => {
    if (!options.allowWrite) throw new ToolError("Saving is turned off. Only the user can turn it on by starting the server with STUDY_MCP_ALLOW_WRITE=1. Do not retry.");
    const wanted = fold(word);
    if (!byWord.has(wanted)) throw new ToolError("That word is not in the word lists. Call find_word and save a word it returns.");
    const saved = readSaved();
    const used = new Map(saved.keys).get(key);
    if (used !== undefined) {
      if (used !== wanted) throw new ToolError("This idempotency_key was already used for another word. Use a new key.");
      return { status: "saved", word: wanted, repeated: true };
    }
    const exists = saved.words.includes(wanted);
    if (!exists && saved.words.length >= maxSavedWords) throw new ToolError(`The practice list is full (${maxSavedWords} words). Ask the user to remove some.`);
    const next: Saved = { words: exists ? saved.words : [...saved.words, wanted], keys: [...saved.keys, [key, wanted] as [string, string]].slice(-maxStoredKeys) };
    try {
      mkdirSync(path.dirname(options.storeFile), { recursive: true });
      const temporary = `${options.storeFile}.${process.pid}.tmp`;
      writeFileSync(temporary, JSON.stringify(next), { mode: 0o600 });
      renameSync(temporary, options.storeFile);
    } catch { throw new ToolError("The word could not be written. Ask the user to check the folder permissions."); }
    return { status: exists ? "already_saved" : "saved", word: wanted, repeated: false };
  };

  const handlers = { find_word: findWord, get_ipa_sound: getIpaSound, save_word: saveWord };

  return {
    definitions: studyToolDefinitions,
    /** Never throws: every failure is a result the model can act on, without paths or stack traces. */
    call(name: string, args: unknown): ToolOutcome {
      const fail = (text: string) => ({ isError: true, text });
      if (!Object.hasOwn(inputs, name)) return fail(`Unknown tool. Available tools: ${Object.keys(inputs).join(", ")}.`);
      const tool = name as ToolName;
      const parsed = inputs[tool].safeParse(args ?? {});
      if (!parsed.success) {
        const issues = parsed.error.issues.map(issue => (issue.code === "unrecognized_keys"
          ? `remove the unknown argument(s), allowed: ${Object.keys(inputs[tool].shape).join(", ")}`
          : `${issue.path.join(".") || "arguments"}: ${issue.message}`));
        return fail(`Invalid arguments for ${tool}: ${issues.join("; ")}.`);
      }
      try { return { isError: false, text: JSON.stringify((handlers[tool] as (input: unknown) => unknown)(parsed.data)) }; }
      catch (error) { return fail(error instanceof ToolError ? error.message : "The tool failed. Do not retry; tell the user."); }
    },
  };
}
