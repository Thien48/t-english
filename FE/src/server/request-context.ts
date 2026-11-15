import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import pino, { type Logger } from "pino";

const REQUEST_ID = "X-Request-ID";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const context = new AsyncLocalStorage<Readonly<{ requestId: string }>>();

export function requestId(headers: Headers): string {
  const values = headers.get(REQUEST_ID)?.split(",").map(value => value.trim()) ?? [];
  return values.length === 1 && uuid.test(values[0]) ? values[0].toLowerCase() : randomUUID();
}

export function withRequestContext<T>(headers: Headers, work: () => T): T {
  return context.run(Object.freeze({ requestId: requestId(headers) }), work);
}

export function currentRequestId(): string | undefined {
  return context.getStore()?.requestId;
}

export function requestLogger(base: Logger = pino({ level: process.env.LOG_LEVEL ?? "info", base: undefined })): Logger {
  const id = currentRequestId();
  return id ? base.child({ request_id: id }) : base;
}

export function completed(logger: Logger, route: string, status: number) {
  logger.info({ event: "request_completed", route, status }, "Request completed");
}

export function failed(logger: Logger, route: string, error: unknown) {
  const exceptionType = error instanceof TypeError ? "TypeError" : error instanceof RangeError ? "RangeError" : error instanceof Error ? "Error" : "UnknownError";
  logger.error({ event: "request_failed", route, exception_type: exceptionType }, "Unhandled server error");
}
