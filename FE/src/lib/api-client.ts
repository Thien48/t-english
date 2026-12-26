export const API_TIMEOUT_MS = 15_000;
export type ApiProblem = { type?: string; title?: string; status?: number; detail?: string; instance?: string; [key: string]: unknown };
export class ApiError extends Error {
  constructor(public status: number, public problem?: ApiProblem) {
    super(`API request failed: ${status}`);
    this.name = "ApiError";
  }
}
function checkPath(path: string) {
  if (!path.startsWith("/api/") || /[\\#\u0000-\u0020]/.test(path)
      || !new URL(path, "https://same-origin.invalid").pathname.startsWith("/api/")) throw new Error("Expected a same-origin /api/ path");
}
function deadline(signal?: AbortSignal, timeoutMs = API_TIMEOUT_MS) {
  const timeout = AbortSignal.timeout(timeoutMs);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}
async function request<T>(path: string, signal: AbortSignal, init: RequestInit = {}, ignoreBody = false): Promise<T> {
  checkPath(path);
  signal.throwIfAborted();
  const response = await fetch(path, {
    ...init, credentials: "same-origin", cache: "no-store", redirect: "error", signal,
    headers: { Accept: "application/json", ...init.headers },
  });
  signal.throwIfAborted();
  if (!response.ok) {
    let problem: ApiProblem | undefined;
    if (response.headers?.get("content-type")?.split(";")[0].trim() === "application/problem+json") {
      try {
        const value: unknown = await response.json();
        if (value && typeof value === "object" && !Array.isArray(value)) problem = value as ApiProblem;
      } catch { /* Preserve the HTTP status when an error body is malformed. */ }
    }
    signal.throwIfAborted();
    throw new ApiError(response.status, problem);
  }
  if (ignoreBody || response.status === 204) return undefined as T;
  const body: unknown = await response.json();
  signal.throwIfAborted();
  return body as T;
}
export function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, deadline(signal));
}
export async function apiWrite<T = void>(method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown,
  /** `timeoutMs` is only for calls that are known to be slow, such as AI feedback. */
  options: { signal?: AbortSignal; response?: "none"; timeoutMs?: number } = {}): Promise<T> {
  checkPath(path);
  const signal = deadline(options.signal, options.timeoutMs);
  // Refresh per write rather than retaining tokens across sessions/accounts.
  const csrf = await request<{ headerName: string; token: string }>("/api/v1/auth/csrf", signal);
  if (!csrf || !/^X-(?:XSRF|CSRF)-TOKEN$/i.test(csrf.headerName) || typeof csrf.token !== "string" || !csrf.token || /[\r\n]/.test(csrf.token)) {
    throw new Error("Invalid CSRF response");
  }
  // FormData bodies are sent as multipart; the browser sets the boundary in Content-Type.
  const form = body instanceof FormData;
  return request<T>(path, signal, {
    method, headers: { ...(body !== undefined && !form ? { "Content-Type": "application/json" } : {}), [csrf.headerName]: csrf.token },
    body: form ? body : body !== undefined ? JSON.stringify(body) : undefined,
  }, options.response === "none");
}
