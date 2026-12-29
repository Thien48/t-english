import "server-only";
import { z } from "zod";
import type { ToolSet } from "../tool-loop";
import { strictSchema } from "../tool-loop";
import { idSchema, proposedStep, text } from "./plan";

const steps = z.array(proposedStep).min(1).max(8);
const args = z.record(z.string(), z.json());
const summary = text(2400);
const reason = text(600);
export const actionSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("plan"), steps }),
  z.strictObject({ type: z.literal("tool"), name: idSchema, args }),
  z.strictObject({ type: z.literal("finish"), summary }),
  z.strictObject({ type: z.literal("escalate"), reason }),
]);
export type Action = z.infer<typeof actionSchema>;

/** Only the runtime can supply a save key. Show the same argument contract in both prompts and schemas. */
export function modelToolDefinitions(tools: ToolSet) {
  return tools.definitions.map(tool => {
    if (tool.name !== "save_word") return tool;
    const properties = Object.fromEntries(Object.entries(tool.inputSchema.properties ?? {}).filter(([key]) => key !== "idempotency_key"));
    return { ...tool, inputSchema: { ...tool.inputSchema, properties, required: ["word"] } };
  });
}

// The CLI requires a top-level object. The runtime union further restricts fields by action type.
export function actionJsonSchema(tools: ToolSet) {
  const flat = z.strictObject({
    type: z.enum(["plan", "tool", "finish", "escalate"]), steps: steps.optional(),
    name: idSchema.optional(), args: z.strictObject({}).optional(), summary: summary.optional(), reason: reason.optional(),
  });
  const schema = z.toJSONSchema(flat);
  delete schema.$schema;
  // Use the installed tools' actual shapes. An open-ended dictionary cannot be enforced by the CLI.
  const shapes = modelToolDefinitions(tools).map(tool => tool.inputSchema);
  schema.properties!.args = shapes.length ? { anyOf: shapes } : { type: "object", additionalProperties: false };
  return strictSchema(schema);
}

export function parseAction(raw: string): Action | undefined {
  if (raw.length > 24_000) return undefined;
  try {
    const value: unknown = JSON.parse(raw);
    // The CLI schema is one flat object, so the model sometimes adds an empty `args` to a non-tool action, or explains
    // another action in `reason`. Neither changes what the action does. Every other extra field is still refused.
    if (value && typeof value === "object" && "type" in value) {
      if (value.type !== "tool" && "args" in value && JSON.stringify(value.args) === "{}") delete value.args;
      if (value.type !== "escalate" && "reason" in value && typeof value.reason === "string") delete value.reason;
    }
    return actionSchema.safeParse(value).data;
  } catch { return undefined; }
}
