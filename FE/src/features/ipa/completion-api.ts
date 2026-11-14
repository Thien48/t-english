import { ipaLessonGroups } from "./lab-catalog";
import { apiGet, apiWrite } from "@/lib/api-client";
export { ApiError as IpaCompletionError } from "@/lib/api-client";

const keys = new Set(ipaLessonGroups.flatMap(group => group.lessons.map(sound => sound.key)));
export async function getIpaCompletions(signal: AbortSignal): Promise<Set<string>> {
  const body = await apiGet<unknown>("/api/v1/me/ipa-completions", signal);
  if (!body || typeof body !== "object" || !("completedSoundKeys" in body) || !Array.isArray(body.completedSoundKeys)
      || body.completedSoundKeys.length > 44 || !body.completedSoundKeys.every(key => typeof key === "string" && keys.has(key))) throw new Error("Invalid completion data");
  return new Set(body.completedSoundKeys as string[]);
}
export async function setIpaCompletion(key: string, completed: boolean, signal: AbortSignal): Promise<void> {
  if (!keys.has(key)) throw new Error("Unsupported sound key");
  await apiWrite("PUT", `/api/v1/me/ipa-completions/${encodeURIComponent(key)}`, { completed }, { signal, response: "none" });
}
