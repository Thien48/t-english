import "server-only";
import { cookies } from "next/headers";
import type { AdminProfile } from "./types";

const backend = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function getAdminProfile(): Promise<AdminProfile | null> {
  const cookieStore = await cookies();
  const response = await fetch(`${backend}/api/v1/me`, {
    headers: { Accept: "application/json", Cookie: cookieStore.toString() },
    cache: "no-store",
    redirect: "manual",
  });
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
