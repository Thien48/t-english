import "server-only";
import type { AuthContext } from "../auth/handlers";
import { dictionaryConfig } from "../dictionary/config";
import { createTranslationProvider } from "../dictionary/provider";
import { createLimiter } from "../rate-limit";
import type { TranslateDeps } from "./handlers";
import { readingOf } from "./reading";
import { createTranslateService } from "./service";

let deps: TranslateDeps | undefined;

/** Process-wide translator (its cache is per process). Shares the dictionary's limiter key and trusted IP header. */
export function defaultTranslateDeps(ctx: AuthContext): TranslateDeps {
  if (!deps) {
    const config = dictionaryConfig();
    deps = Object.freeze({
      service: createTranslateService({ limiter: createLimiter(ctx.db, config.limiterKey, ctx.clock), provider: createTranslationProvider(), clock: ctx.clock, reader: readingOf }),
      trustedClientIpHeader: config.trustedClientIpHeader,
    });
  }
  return deps;
}
