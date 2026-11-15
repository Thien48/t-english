import "server-only";
import { cookies } from "next/headers";
import { appBackend } from "@/server/backend";
import type { AdminAccountPage } from "./types";

const backend = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/$/, "");
export async function getAdminAccounts(): Promise<AdminAccountPage> {
  const cookieStore = await cookies();
  // Next mode reads PostgreSQL in-process; the session cookie is never forwarded to Spring.
  if (appBackend() === "next") return (await import("@/server/account/reader")).readAdminAccountsFromCookie(cookieStore.toString()) as Promise<AdminAccountPage>;
  const response = await fetch(`${backend}/api/v1/admin/accounts?page=0&size=20`, { headers: { Accept: "application/json", Cookie: cookieStore.toString() }, cache: "no-store", redirect: "manual" });
  if (!response.ok) throw new Error(`Admin accounts request failed: ${response.status}`);
  return response.json() as Promise<AdminAccountPage>;
}
