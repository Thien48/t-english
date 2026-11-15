import "server-only";
import { authenticate } from "./auth/handlers";
import { nextAuthContext } from "./auth/context";
import { loadProfile, type UserProfile } from "./profile";

/** In-process replacement for the Spring /api/v1/me call used by Server Components in Next mode. */
export async function readProfileFromCookie(cookieHeader: string): Promise<UserProfile | null> {
  const ctx = await nextAuthContext();
  const auth = await authenticate(new Request(`${ctx.config.origin}/api/v1/me`, { headers: { cookie: cookieHeader } }), ctx);
  return auth ? loadProfile(ctx.db, auth.principal.userId) : null;
}
