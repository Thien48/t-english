import "server-only";
import { systemClock } from "../clock";
import { appDatabase } from "../db";
import { initializeServer } from "../initialize";
import { authConfig } from "./config";
import type { AuthContext } from "./handlers";

let context: AuthContext | undefined;
let ready: Promise<void> | undefined;

/**
 * Next-mode entry point: validates configuration and the PostgreSQL schema catalog before any request is served.
 * A failure is not cached, so the next request retries once the dependency recovers. Spring mode never calls this.
 */
export async function nextAuthContext(): Promise<AuthContext> {
  context ??= Object.freeze({ config: authConfig(), db: appDatabase, clock: systemClock });
  ready ??= initializeServer().catch(error => { ready = undefined; throw error; });
  await ready;
  return context;
}
