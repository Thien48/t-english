import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { AiProviderError, type AiContentBlock, type AiErrorKind, type AiProvider, type AiRequest, type AiResponse, type AiStopReason } from "../provider";

// Messages API adapter for the tool loop (AI-010). No route constructs it yet. The key is passed in by the caller, the host is
// fixed (an ANTHROPIC_BASE_URL in the environment cannot redirect the key), and provider text never reaches an error or a log.
const baseURL = "https://api.anthropic.com";
const stopReasons: ReadonlySet<string> = new Set(["end_turn", "max_tokens", "refusal", "tool_use", "schema_enforcement_failed", "pause_turn", "stop_sequence", "model_context_window_exceeded"]);

const kindOf = (error: unknown): AiErrorKind => {
  if (error instanceof Anthropic.APIConnectionTimeoutError || error instanceof Anthropic.APIUserAbortError) return "timeout";
  if (!(error instanceof Anthropic.APIError) || error.status === undefined) return "unknown";
  const status = error.status;
  return status === 401 ? "authentication" : status === 403 ? "permission" : status === 429 ? "rate_limit" : status === 529 ? "overloaded"
    : status >= 500 ? "server_error" : status >= 400 ? "invalid_request" : "unknown";
};

export type AnthropicApiOptions = Readonly<{ apiKey: string; fetch?: typeof fetch }>;

export function createAnthropicApiProvider(options: AnthropicApiOptions): AiProvider {
  if (!options.apiKey.trim()) throw new AiProviderError("authentication");
  // The harness owns retries and counts each one against the budget, so the SDK makes exactly one attempt.
  const client = new Anthropic({ apiKey: options.apiKey, authToken: null, baseURL, maxRetries: 0, logLevel: "off", ...(options.fetch ? { fetch: options.fetch } : {}) });

  return {
    name: "anthropic-api",
    async complete(request: AiRequest, signal?: AbortSignal): Promise<AiResponse> {
      // Structured outputs are not wired here yet: refuse rather than silently drop the schema.
      if (request.jsonSchema !== undefined) throw new AiProviderError("invalid_request");
      const body: Anthropic.MessageCreateParamsNonStreaming = {
        model: request.model, max_tokens: request.maxOutputTokens,
        messages: request.messages as unknown as Anthropic.MessageParam[],
        ...(request.system === undefined ? {} : { system: request.system }),
        ...(request.effort === undefined ? {} : { output_config: { effort: request.effort } }),
        ...(request.tools === undefined ? {} : {
          tools: request.tools.map(tool => ({ name: tool.name, description: tool.description, strict: true, input_schema: tool.inputSchema as Anthropic.Tool.InputSchema })),
          tool_choice: { type: request.toolChoice ?? "auto" },
        }),
      };
      let message: Anthropic.Message;
      try { message = await client.messages.create(body, signal ? { signal } : {}); }
      catch (error) { throw new AiProviderError(kindOf(error)); }
      const stopReason = message.stop_reason as string | null;
      if (stopReason === null || !stopReasons.has(stopReason)) throw new AiProviderError("unknown");
      const { usage } = message;
      return {
        text: message.content.flatMap(block => (block.type === "text" ? [block.text] : [])).join("\n"),
        content: message.content as unknown as AiContentBlock[],
        stopReason: stopReason as AiStopReason,
        usage: { inputTokens: usage.input_tokens, outputTokens: usage.output_tokens, cacheReadTokens: usage.cache_read_input_tokens ?? 0, cacheWriteTokens: usage.cache_creation_input_tokens ?? 0 },
      };
    },
  };
}
