import "server-only";
import type { AuthContext } from "../auth/handlers";
import type { TransactionClient } from "../db";
import { badRequest, guardOwner, isPlainObject, jsonNoStore, lockActiveOwner, methodNotAllowed, ownerProblemFor, readJsonBody } from "../owner/http";

// VOCAB-012: words a learner marked as learned in a shipped word set. Only (set, word) pairs from the shipped data are
// accepted, so a client cannot store arbitrary text. Plan: docs/migrations/0019-vocab-012-learned-words.md.
const INVALID = "Invalid learned word request.";
const LEVELS = ["a1", "a2", "b1", "b2", "c1", "c2", "toeic"] as const;
type LevelId = typeof LEVELS[number];
type LevelData = { topics: { sets: { id: string; words: { word: string }[] }[] }[] };
type Tx = Pick<TransactionClient, "query">;

const loaders: Record<LevelId, () => Promise<{ default: unknown }>> = {
  a1: () => import("@/features/word-sets/data/a1.json"),
  a2: () => import("@/features/word-sets/data/a2.json"),
  b1: () => import("@/features/word-sets/data/b1.json"),
  b2: () => import("@/features/word-sets/data/b2.json"),
  c1: () => import("@/features/word-sets/data/c1.json"),
  c2: () => import("@/features/word-sets/data/c2.json"),
  toeic: () => import("@/features/word-sets/data/toeic.json"),
};
const cache = new Map<LevelId, Promise<Map<string, ReadonlySet<string>>>>();

const isLevel = (value: unknown): value is LevelId => typeof value === "string" && (LEVELS as readonly string[]).includes(value);

/** Sets of one level, keyed by set id, with their allowed words. Loaded once per level. */
function levelSets(level: LevelId): Promise<Map<string, ReadonlySet<string>>> {
  let pending = cache.get(level);
  if (!pending) {
    pending = loaders[level]().then(module => {
      const data = module.default as LevelData;
      return new Map(data.topics.flatMap(topic => topic.sets).map(set => [set.id, new Set(set.words.map(word => word.word))] as const));
    });
    cache.set(level, pending);
  }
  return pending;
}

/** The allowed words of a set id, or null when the id is not a shipped set. */
async function setWords(setId: unknown): Promise<ReadonlySet<string> | null> {
  if (typeof setId !== "string" || setId.length > 64) return null;
  const level = setId.slice(0, setId.indexOf("-"));
  if (!isLevel(level)) return null;
  return (await levelSets(level)).get(setId) ?? null;
}

async function wordsOf(db: Tx, owner: string, setId: string): Promise<string[]> {
  const rows = await db.query<{ word: string }>(
    `SELECT learned.word FROM word_set_learned_words learned JOIN users owner ON owner.id = learned.user_id
      WHERE learned.user_id=$1 AND learned.set_id=$2 AND owner.status='active' ORDER BY learned.word`, [owner, setId]);
  return rows.rows.map(row => row.word);
}

export async function handleLearnedWords(request: Request, ctx: AuthContext): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  try {
    if (request.method === "GET") {
      const query = new URL(request.url).searchParams;
      const keys = [...query.keys()];
      if (keys.length !== 1 || query.getAll(keys[0]).length !== 1) throw badRequest(INVALID);
      if (keys[0] === "set") {
        const setId = query.get("set");
        if (!(await setWords(setId))) throw badRequest(INVALID);
        return jsonNoStore({ setId, words: await wordsOf(ctx.db, owner, setId!) });
      }
      const level = query.get("level");
      if (keys[0] !== "level" || !isLevel(level)) throw badRequest(INVALID);
      const known = await levelSets(level);
      const rows = await ctx.db.query<{ set_id: string; learned: string }>(
        `SELECT learned.set_id, COUNT(*) AS learned FROM word_set_learned_words learned JOIN users owner ON owner.id = learned.user_id
          WHERE learned.user_id=$1 AND learned.set_id LIKE $2 AND owner.status='active' GROUP BY learned.set_id`, [owner, `${level}-%`]);
      const counts: Record<string, number> = {};
      for (const row of rows.rows) if (known.has(row.set_id)) counts[row.set_id] = Number(row.learned);
      return jsonNoStore({ level, counts });
    }
    if (request.method !== "PUT") return methodNotAllowed("GET", "PUT");
    const body = await readJsonBody(request, INVALID);
    if (!isPlainObject(body) || Object.keys(body).length !== 3 || typeof body.learned !== "boolean" || typeof body.word !== "string") throw badRequest(INVALID);
    const allowed = await setWords(body.setId);
    if (!allowed || !allowed.has(body.word)) throw badRequest(INVALID);
    const setId = body.setId as string, word = body.word, learned = body.learned;
    const words = await ctx.db.transaction(async tx => {
      await lockActiveOwner(tx, owner);
      if (learned) await tx.query("INSERT INTO word_set_learned_words(user_id,set_id,word,learned_at) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING", [owner, setId, word, ctx.clock.now()]);
      else await tx.query("DELETE FROM word_set_learned_words WHERE user_id=$1 AND set_id=$2 AND word=$3", [owner, setId, word]);
      return wordsOf(tx, owner, setId);
    });
    return jsonNoStore({ setId, words });
  } catch (error) { return ownerProblemFor(error); }
}
