import "server-only";
import { cookies } from "next/headers";
import { e2eFixtureOrigin } from "@/server/e2e-fixture";
import type { AdminProfile } from "./types";

export async function getAdminProfile(): Promise<AdminProfile | null> {
  const cookieStore = await cookies();
  const fixture = e2eFixtureOrigin();
  if (!fixture) {
    // Verified session read in-process from PostgreSQL.
    const { readProfileFromCookie } = await import("@/server/profile-reader");
    return (await readProfileFromCookie(cookieStore.toString())) as AdminProfile | null;
  }
  // Browser-test fixture only (see src/server/e2e-fixture.ts).
  let response: Response;
  try {
    response = await fetch(`${fixture}/api/v1/me`, {
      headers: { Accept: "application/json", Cookie: cookieStore.toString() },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
  } catch (error) {
    if (error instanceof TypeError || (error instanceof DOMException && error.name === "TimeoutError")) return null;
    throw error;
  }
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error(`Profile request failed: ${response.status}`);
  return response.json() as Promise<AdminProfile>;
}

export async function getOptionalAdminProfile(): Promise<AdminProfile | null> {
  try {
    return await getAdminProfile();
  } catch {
    // Public entry routes stay usable while the database is starting or unavailable.
    return null;
  }
}
