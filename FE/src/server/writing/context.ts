import "server-only";
import type { AuthContext } from "../auth/handlers";
import { hmacHex } from "../auth/crypto";
import { createLedger } from "../ai/budget";
import { readAiConfig } from "../ai/config";
import { correctorModel } from "../ai/corrector";
import { cliRefusal, createClaudeCliProvider } from "../ai/providers/claude-cli";
import { orchestratorLimits, type RunWritingFeedback } from "../ai/orchestrator/types";
import { dictionaryConfig } from "../dictionary/config";
import { createLimiter } from "../rate-limit";
import type { WritingDeps } from "./handlers";
import { createWritingService } from "./service";

let deps: WritingDeps | undefined;

/** Process-wide limiter, provider and running total; every accepted run gets its own ledger that starts from that total. */
export function defaultWritingDeps(ctx: AuthContext, run: RunWritingFeedback): WritingDeps {
  if (!deps) {
    const config = dictionaryConfig();
    const provider = createClaudeCliProvider({ env: process.env });
    // AI_TOTAL_CAP_MICRO_USD covers all runs of this process. At most two runs overlap, so it can be passed by one run at most.
    let spentMicroUsd = 0;
    deps = Object.freeze({
      service: createWritingService({
        limiter: createLimiter(ctx.db, config.limiterKey, ctx.clock),
        run: async (runDeps, request) => {
          const result = await run(runDeps, request);
          spentMicroUsd += result.costMicroUsd;
          return result;
        },
        userLeaseScope: userId => `wf-user:${hmacHex(config.limiterKey, "writing-feedback-lease", userId).slice(0, 32)}`,
        prepareRun: signal => {
          const aiConfig = readAiConfig(process.env);
          if (!aiConfig.enabled || cliRefusal(process.env, process.platform) !== null) return null;
          if (spentMicroUsd >= aiConfig.totalCapMicroUsd) return null;
          const runCapMicroUsd = Math.min(aiConfig.runCapMicroUsd, aiConfig.totalCapMicroUsd, orchestratorLimits.maxCostMicroUsd);
          return {
            ai: {
              provider,
              ledger: createLedger({ runCapMicroUsd, totalCapMicroUsd: aiConfig.totalCapMicroUsd, totalSpentMicroUsd: spentMicroUsd }),
              tracer: { record: () => undefined },
              retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
              readConfig: () => readAiConfig(process.env),
              now: Date.now,
              allowedModels: new Set([correctorModel]),
              deadlineMs: orchestratorLimits.deadlineMs,
            },
            model: correctorModel,
            limits: orchestratorLimits,
            signal,
          };
        },
      }),
    });
  }
  return deps;
}
