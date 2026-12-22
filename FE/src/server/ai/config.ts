import "server-only";

// AI features are off unless the server is explicitly configured (AI-001). Every problem disables the feature and reports a
// reason code; nothing here throws, so a bad value can never take the whole server down, and no value is ever echoed back.
export type AiDisabledReason = "not_enabled" | "kill_switch" | "invalid_configuration" | "public_setting";
export type AiConfig =
  | Readonly<{ enabled: true; runCapMicroUsd: number; totalCapMicroUsd: number }>
  | Readonly<{ enabled: false; reason: AiDisabledReason }>;

type Environment = Readonly<Record<string, string | undefined>>;

// Hard ceilings so a typo cannot become a large cap: 10 USD per run and 50 USD in total. Raise them in code, deliberately.
export const maxRunCapMicroUsd = 10_000_000;
export const maxTotalCapMicroUsd = 50_000_000;

const positiveInteger = (value: string | undefined): number | null => {
  if (value === undefined || !/^\d{1,12}$/.test(value.trim())) return null;
  const parsed = Number(value.trim());
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

// A browser-exposed name would put a setting or key into the client bundle. Match AI and vendor words anywhere in the name.
const aiWord = /(?:^|_)AI(?:_|$)/;
const vendorOrSecretWord = /ANTHROPIC|CLAUDE|OPENAI|GEMINI|GROQ|MISTRAL|COHERE|OPENROUTER|LLM|API_KEY|SECRET|TOKEN/;
const publicAiSetting = { test: (name: string): boolean => name.startsWith("NEXT_PUBLIC_") && (aiWord.test(name) || vendorOrSecretWord.test(name)) };

// Fail closed: anything other than an explicit "off" value trips the switch, so `1`, `yes` or `on` also work during an incident.
const killSwitchOn = (value: string | undefined): boolean => {
  const normalized = value?.trim().toLowerCase() ?? "";
  return normalized !== "" && !["false", "0", "no", "off"].includes(normalized);
};

export function readAiConfig(env: Environment): AiConfig {
  if (Object.keys(env).some((name) => publicAiSetting.test(name))) return { enabled: false, reason: "public_setting" };
  if (killSwitchOn(env.AI_KILL_SWITCH)) return { enabled: false, reason: "kill_switch" };
  if (env.AI_FEATURES_ENABLED?.trim().toLowerCase() !== "true") return { enabled: false, reason: "not_enabled" };
  const runCapMicroUsd = positiveInteger(env.AI_RUN_CAP_MICRO_USD);
  const totalCapMicroUsd = positiveInteger(env.AI_TOTAL_CAP_MICRO_USD);
  if (runCapMicroUsd === null || totalCapMicroUsd === null || runCapMicroUsd > totalCapMicroUsd || runCapMicroUsd > maxRunCapMicroUsd || totalCapMicroUsd > maxTotalCapMicroUsd) {
    return { enabled: false, reason: "invalid_configuration" };
  }
  return { enabled: true, runCapMicroUsd, totalCapMicroUsd };
}
