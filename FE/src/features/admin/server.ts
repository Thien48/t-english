import "server-only";
import { cookies } from "next/headers";
import { appBackend } from "@/server/backend";
import type { AdminAccountPage } from "./types";

const backend = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/$/, "");
export async function getAdminAccounts(): Promise<AdminAccountPage> {
  // Admin account management is ARCH-006. Never forward a Next-mode session cookie to Spring.
  if (appBackend() === "next") throw new Error("Admin accounts are not available in the Next.js backend yet.");
  const cookieStore = await cookies();
  const response = await fetch(`${backend}/api/v1/admin/accounts?page=0&size=20`, { headers: { Accept: "application/json", Cookie: cookieStore.toString() }, cache: "no-store", redirect: "manual" });
  if (!response.ok) throw new Error(`Admin accounts request failed: ${response.status}`);
  return response.json() as Promise<AdminAccountPage>;
}
