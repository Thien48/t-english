import "server-only";
import type { TransactionClient } from "./db";
import { AccountUnavailableError, type Role } from "./auth/identity";

// Minimal in-process port of AccountProfileService.get() for getAdminProfile and the /home and /admin guards.
// Updates (account/profile.ts), administration and deletion live under server/account (ARCH-006).
export type UserProfile = Readonly<{
  id: string; email: string | null; displayName: string | null; role: Role; roles: readonly Role[];
  avatarUrl: string | null; preferredLanguage: string; timezone: string | null;
}>;

export function safeAvatarUrl(candidate: string | null): string | null {
  if (!candidate || !candidate.trim() || /\s/.test(candidate)) return null;
  try {
    const url = new URL(candidate);
    const host = url.hostname;
    if (url.protocol === "https:" && !url.username && !url.password && url.port === "" && url.hash === ""
      && (host === "googleusercontent.com" || host.endsWith(".googleusercontent.com"))) return candidate;
  } catch { /* provider metadata is display-only; omit malformed URLs */ }
  return null;
}

export async function loadProfile(db: Pick<TransactionClient, "query">, userId: string): Promise<UserProfile> {
  const user = await db.query<{ contact_email: string | null; display_name: string | null; avatar_url: string | null; preferred_language: string; timezone: string | null; status: string }>(
    "SELECT contact_email,display_name,avatar_url,preferred_language,timezone,status FROM users WHERE id=$1", [userId]);
  const row = user.rows[0];
  if (!row || row.status !== "active") throw new AccountUnavailableError();
  const roles = (await db.query<{ role: Role }>("SELECT role FROM user_roles WHERE user_id=$1 ORDER BY role", [userId])).rows.map(r => r.role);
  return {
    id: userId, email: row.contact_email, displayName: row.display_name, role: roles.includes("ADMIN") ? "ADMIN" : "USER", roles,
    avatarUrl: safeAvatarUrl(row.avatar_url), preferredLanguage: row.preferred_language, timezone: row.timezone,
  };
}
