import "server-only";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";

export const text = (max: number) => z.string().trim().min(1).max(max);
export const idSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
const word = text(80);
const mistake = z.strictObject({ id: idSchema, quote: text(400), corrected: text(400), category: text(64) });
export const inputSchema = z.strictObject({
  goal: text(1000),
  mistakes: z.array(mistake).max(16).refine(items => new Set(items.map(item => item.id)).size === items.length, "Duplicate mistake ID"),
});
export type StudyInput = z.infer<typeof inputSchema>;

export const doneWhenSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("word_found"), word }),
  z.strictObject({ type: z.literal("words_listed"), prefix: word, cefr: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).optional() }),
  z.strictObject({ type: z.literal("sound_explained"), symbol: text(24) }),
  z.strictObject({ type: z.literal("word_saved"), word }),
  z.strictObject({ type: z.literal("weakness_remembered"), key: text(80) }),
  z.strictObject({ type: z.literal("summary_mentions"), words: z.array(word).min(1).max(12) }),
]);
export const proposedStep = z.strictObject({
  id: idSchema, goal: text(300), mistakeIds: z.array(idSchema).max(16), doneWhen: doneWhenSchema,
});
export const stepSchema = proposedStep.extend({
  status: z.enum(["pending", "done", "failed"]), attempts: z.int().min(0).max(2),
});
export type Step = z.infer<typeof stepSchema>;
type Proposal = z.infer<typeof proposedStep>;
export const toolRecordSchema = z.strictObject({
  stepId: idSchema, name: idSchema, signature: z.string().regex(/^[a-f0-9]{64}$/),
  isError: z.boolean(), text: z.string().max(16_384),
});
export type ToolRecord = z.infer<typeof toolRecordSchema>;

export function coversMistakes(input: StudyInput, plan: Step[]): boolean {
  const covered = new Set(plan.filter(step => step.doneWhen.type !== "summary_mentions").flatMap(step => step.mistakeIds));
  return input.mistakes.every(item => covered.has(item.id));
}

/** `accepted` steps stay whatever the model proposes: completed ones on a replan, every step when a result only adds work. */
export function makePlan(input: StudyInput, accepted: Step[], proposals: Proposal[]): Step[] | string {
  const known = new Set(input.mistakes.map(item => item.id));
  const ids = new Set<string>();
  const plan = [...accepted];
  for (const step of proposals) {
    if (ids.has(step.id)) return "Step IDs must be unique.";
    ids.add(step.id);
    if (step.mistakeIds.some(id => !known.has(id))) return "Use only mistake IDs from the input.";
    const kept = accepted.find(item => item.id === step.id);
    if (kept) {
      if (kept.goal !== step.goal || !isDeepStrictEqual(kept.mistakeIds, step.mistakeIds) || !isDeepStrictEqual(kept.doneWhen, step.doneWhen))
        return "A new plan must keep accepted steps unchanged.";
    } else {
      plan.push({ ...step, status: "pending", attempts: 0 });
    }
  }
  if (plan.length > 8) return "At most eight steps, including accepted steps.";
  if (!coversMistakes(input, plan)) return "The plan must cover every input mistake with a tool-evidence step.";
  return plan;
}

export const foldWord = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
const bareSound = (value: string) => value.replaceAll("/", "").replaceAll("ɡ", "g").trim();
const found = z.object({ words: z.array(z.object({ word: z.string(), cefr: z.string().optional() })), next_cursor: z.string().nullish() });
const sound = z.object({ symbol: z.string(), how_to_vi: text(16_384) });
const saved = z.object({ status: z.enum(["saved", "already_saved"]), word: z.string() });

const remembered = z.object({ status: z.literal("remembered"), key: z.string() });

export function satisfied(target: Step["doneWhen"], records: readonly Pick<ToolRecord, "name" | "isError" | "text">[], summary = ""): boolean {
  if (target.type === "summary_mentions") {
    const folded = foldWord(summary);
    return target.words.every(value => {
      const literal = foldWord(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?:^|[^\\p{L}\\p{N}])${literal}(?=$|[^\\p{L}\\p{N}])`, "u").test(folded);
    });
  }
  const tool = { word_found: "find_word", words_listed: "find_word", sound_explained: "get_ipa_sound", word_saved: "save_word", weakness_remembered: "memory_write" }[target.type];
  return records.some(record => {
    if (record.isError || record.name !== tool) return false;
    let result: unknown;
    try { result = JSON.parse(record.text); } catch { return false; }
    switch (target.type) {
      case "word_found":
        return found.safeParse(result).data?.words.some(entry => foldWord(entry.word) === foldWord(target.word)) === true;
      case "words_listed": {
        // The last page of a search inside this prefix and level. A narrower search also passes: records keep no arguments.
        const page = found.safeParse(result).data;
        return !!page?.words.length && !page.next_cursor && page.words.every(entry =>
          foldWord(entry.word).startsWith(foldWord(target.prefix)) && (!target.cefr || entry.cefr === target.cefr));
      }
      case "sound_explained":
        return sound.safeParse(result).data?.symbol.split(" or ").some(symbol => bareSound(symbol) === bareSound(target.symbol)) === true;
      case "weakness_remembered":
        return remembered.safeParse(result).data?.key === target.key;
      case "word_saved": {
        const entry = saved.safeParse(result).data;
        return !!entry && foldWord(entry.word) === foldWord(target.word);
      }
    }
  });
}
