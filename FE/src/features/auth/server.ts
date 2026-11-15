import "server-only";
import { cookies } from "next/headers";
import { appBackend } from "@/server/backend";
import type { AdminProfile } from "./types";

const backend = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function getAdminProfile(): Promise<AdminProfile | null> {
  const cookieStore = await cookies();
  if (appBackend() === "next") {
    // Lazy import keeps Spring mode from loading Next-owned configuration. Verified session, no Spring call.
    const { readProfileFromCookie } = await import("@/server/profile-reader");
    return (await readProfileFromCookie(cookieStore.toString())) as AdminProfile | null;
  }
  let response: Response;
  try {
    response = await fetch(`${backend}/api/v1/me`, {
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
    // Public entry routes stay usable while the backend is starting or unavailable.
    return null;
  }
}
