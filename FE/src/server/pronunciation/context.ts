import "server-only";
import type { AuthContext } from "../auth/handlers";
import { dictionaryConfig } from "../dictionary/config";
import { createLimiter } from "../rate-limit";
import type { PronunciationDeps } from "./handlers";
import { createAzureProvider, pronunciationConfig } from "./provider";

let deps: PronunciationDeps | undefined;

/** Process-wide pronunciation dependencies, built lazily in Next mode only. Unconfigured providers answer 503. */
export function defaultPronunciationDeps(ctx: AuthContext): PronunciationDeps {
  deps ??= Object.freeze({ provider: createAzureProvider(pronunciationConfig()), limiter: createLimiter(ctx.db, dictionaryConfig().limiterKey, ctx.clock) });
  return deps;
}
