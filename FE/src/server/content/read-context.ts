import "server-only";
import type { AuthContext } from "../auth/handlers";
import { createLimiter } from "../rate-limit";
import { dictionaryConfig } from "../dictionary/config";
import type { LessonContentDeps } from "./read-api";

let deps: LessonContentDeps | undefined;

/** Shares the validated trusted-proxy identity and HMAC key used by the other public Next APIs. */
export function defaultLessonContentDeps(ctx: AuthContext): LessonContentDeps {
  if (!deps) {
    const config = dictionaryConfig();
    deps = Object.freeze({ db: ctx.db, limiter: createLimiter(ctx.db, config.limiterKey, ctx.clock), trustedClientIpHeader: config.trustedClientIpHeader });
  }
  return deps;
}
