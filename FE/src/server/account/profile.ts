import "server-only";
import type { AuthContext } from "../auth/handlers";
import { guardOwner, isPlainObject, jsonNoStore, lockActiveOwner, NO_STORE, OwnerProblem, ownerProblemFor, readJsonBody } from "../owner/http";
import { loadProfile } from "../profile";

const TITLE = "Invalid profile update";
const LANGUAGES = new Set(["en", "vi", "es"]);
const EDITABLE = new Set(["preferredLanguage", "timezone"]);
// Java's ZoneId ids are case-sensitive region ids ("Asia/Ho_Chi_Minh", "UTC"); never numeric offsets or free text.
const ZONE_SHAPE = /^[A-Z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+)*$/;

function validTimezone(value: string): boolean {
  if (!value.trim() || value.length > 100 || !ZONE_SHAPE.test(value)) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; } catch { return false; }
}

const invalid = (detail: string) => new OwnerProblem(400, detail, TITLE);

/** GET/PATCH /api/v1/me. GET already existed (ARCH-003); PATCH ports AdminProfileController + AccountProfileService. */
export async function handleMe(request: Request, ctx: AuthContext): Promise<Response> {
  if (request.method !== "GET" && request.method !== "PATCH") return new Response(null, { status: 405, headers: { ...NO_STORE, Allow: "GET, PATCH, DELETE" } });
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const userId = guard.auth.principal.userId; // the owner is always the verified session, never the body
  try {
    if (request.method === "GET") return jsonNoStore(await loadProfile(ctx.db, userId));
    const body = await readJsonBody(request, "At least one editable profile preference is required.", 16 * 1024, TITLE, { detail: "Request body exceeds the limit.", title: TITLE });
    if (!isPlainObject(body) || Object.keys(body).length === 0) throw invalid("At least one editable profile preference is required.");
    if (!Object.keys(body).every(key => EDITABLE.has(key))) throw invalid("Only preferredLanguage and timezone can be updated.");
    const language = "preferredLanguage" in body ? body.preferredLanguage : undefined;
    const timezone = "timezone" in body ? body.timezone : undefined;
    if ("preferredLanguage" in body && (typeof language !== "string" || !LANGUAGES.has(language))) throw invalid("Preferred language must be en, vi, or es.");
    if ("timezone" in body && timezone !== null && (typeof timezone !== "string" || !validTimezone(timezone))) throw invalid("Timezone must be a valid IANA timezone.");
    return jsonNoStore(await ctx.db.transaction(async tx => {
      await lockActiveOwner(tx, userId);
      if (language !== undefined) await tx.query("UPDATE users SET preferred_language=$2 WHERE id=$1", [userId, language]);
      if (timezone !== undefined) await tx.query("UPDATE users SET timezone=$2 WHERE id=$1", [userId, timezone]);
      await tx.query("UPDATE users SET updated_at=GREATEST(created_at,$2) WHERE id=$1", [userId, ctx.clock.now()]);
      return loadProfile(tx, userId);
    }));
  } catch (error) {
    return ownerProblemFor(error);
  }
}
