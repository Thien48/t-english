import "server-only";
import type { AuthContext } from "../auth/handlers";
import { createLimiter } from "../rate-limit";
import { dictionaryConfig } from "./config";
import type { DictionaryDeps } from "./handlers";
import { createHttpProvider } from "./provider";
import { createDictionaryService } from "./service";

let deps: DictionaryDeps | undefined;

/** Process-wide dictionary service (its caches are per process, like Spring's). Built lazily, Next mode only. */
export function defaultDictionaryDeps(ctx: AuthContext): DictionaryDeps {
  if (!deps) {
    const config = dictionaryConfig();
    deps = Object.freeze({
      service: createDictionaryService({ limiter: createLimiter(ctx.db, config.limiterKey, ctx.clock), provider: createHttpProvider(), clock: ctx.clock }),
      trustedClientIpHeader: config.trustedClientIpHeader,
    });
  }
  return deps;
}
