import "server-only";
import { cookies } from "next/headers";
import { e2eFixtureOrigin } from "@/server/e2e-fixture";
import type { AdminAccountPage } from "./types";

export async function getAdminAccounts(): Promise<AdminAccountPage> {
  const cookieStore = await cookies();
  const fixture = e2eFixtureOrigin();
  // PostgreSQL in-process; the browser-test fixture (src/server/e2e-fixture.ts) stands in only during the UI suite.
  if (!fixture) return (await import("@/server/account/reader")).readAdminAccountsFromCookie(cookieStore.toString()) as Promise<AdminAccountPage>;
  const response = await fetch(`${fixture}/api/v1/admin/accounts?page=0&size=20`, { headers: { Accept: "application/json", Cookie: cookieStore.toString() }, cache: "no-store", redirect: "manual" });
  if (!response.ok) throw new Error(`Admin accounts request failed: ${response.status}`);
  return response.json() as Promise<AdminAccountPage>;
}
