import "server-only";
import { authenticate } from "../auth/handlers";
import { nextAuthContext } from "../auth/context";
import { adminAccountPage } from "./admin";

/** In-process replacement for the Spring admin list call used by the /admin Server Component in Next mode. */
export async function readAdminAccountsFromCookie(cookieHeader: string) {
  const ctx = await nextAuthContext();
  const auth = await authenticate(new Request(`${ctx.config.origin}/api/v1/admin/accounts`, { headers: { cookie: cookieHeader } }), ctx);
  if (!auth || !auth.principal.roles.includes("ADMIN")) throw new Error("Admin access is required."); // roles come from PostgreSQL on this request
  return adminAccountPage(ctx, new URLSearchParams({ page: "0", size: "20" }));
}
