import { ipaLessonGroups } from "./lab-catalog";
import type { CsrfResponse } from "@/features/auth/types";

const keys = new Set(ipaLessonGroups.flatMap(group => group.lessons.map(sound => sound.key)));
export class IpaCompletionError extends Error {
  constructor(public status: number) { super("IPA completion request failed"); }
}
const options = { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } } as const;
function check(response: Response) { if (!response.ok) throw new IpaCompletionError(response.status); }
export async function getIpaCompletions(signal: AbortSignal): Promise<Set<string>> {
  const response = await fetch("/api/v1/me/ipa-completions", { ...options, signal });
  check(response);
  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || !("completedSoundKeys" in body) || !Array.isArray(body.completedSoundKeys)
      || body.completedSoundKeys.length > 44 || !body.completedSoundKeys.every(key => typeof key === "string" && keys.has(key))) throw new Error("Invalid completion data");
  return new Set(body.completedSoundKeys as string[]);
}
export async function setIpaCompletion(key: string, completed: boolean, signal: AbortSignal): Promise<void> {
  if (!keys.has(key)) throw new Error("Unsupported sound key");
  const csrfResponse = await fetch("/api/v1/auth/csrf", { ...options, signal });
  check(csrfResponse);
  const csrf = await csrfResponse.json() as CsrfResponse;
  const response = await fetch(`/api/v1/me/ipa-completions/${encodeURIComponent(key)}`, {
    ...options, method: "PUT", signal,
    headers: { ...options.headers, "Content-Type": "application/json", [csrf.headerName]: csrf.token },
    body: JSON.stringify({ completed }),
  });
  check(response);
}
