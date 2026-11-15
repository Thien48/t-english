import "server-only";
import type { AuthContext } from "../auth/handlers";
import { badRequest, guardOwner, isPlainObject, jsonNoStore, lockActiveOwner, methodNotAllowed, noContent, ownerProblemFor, readJsonBody } from "../owner/http";

// Port of IpaCompletionController/IpaCompletionService (IPA-005): explicit manual marks, one row per (owner, sound key).
export const SOUND_KEYS: ReadonlySet<string> = new Set([
  "i-long", "i-short", "e", "ae", "uh", "a-long", "o-short", "o-long",
  "u-short", "u-long", "er-long", "schwa", "ei", "ai", "oi", "ou", "au", "ia", "ea", "ua",
  "f", "v", "th-voiceless", "th-voiced", "s", "z", "sh", "zh", "h",
  "p", "b", "t", "d", "k", "g", "ch", "jh", "r", "y", "w", "l", "m", "n", "ng"]);
const INVALID = "Invalid IPA completion request.";

export async function handleIpaCompletions(request: Request, ctx: AuthContext, soundKey: string | undefined): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  try {
    if (soundKey === undefined) {
      if (request.method !== "GET") return methodNotAllowed("GET");
      const rows = await ctx.db.query<{ sound_key: string }>(
        `SELECT done.sound_key FROM ipa_completions done JOIN users owner ON owner.id = done.user_id
          WHERE done.user_id=$1 AND owner.status='active' ORDER BY done.sound_key`, [owner]);
      return jsonNoStore({ completedSoundKeys: rows.rows.map(row => row.sound_key) });
    }
    if (request.method !== "PUT") return methodNotAllowed("PUT");
    const body = await readJsonBody(request, INVALID);
    if (!isPlainObject(body) || Object.keys(body).length !== 1 || typeof body.completed !== "boolean") throw badRequest(INVALID);
    if (!SOUND_KEYS.has(soundKey)) throw badRequest(INVALID);
    await ctx.db.transaction(async tx => {
      await lockActiveOwner(tx, owner);
      if (body.completed) await tx.query("INSERT INTO ipa_completions(user_id,sound_key) VALUES ($1,$2) ON CONFLICT DO NOTHING", [owner, soundKey]);
      else await tx.query("DELETE FROM ipa_completions WHERE user_id=$1 AND sound_key=$2", [owner, soundKey]);
    });
    return noContent();
  } catch (error) { return ownerProblemFor(error); }
}
