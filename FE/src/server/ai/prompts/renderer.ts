// Strict prompt rendering (AI-005, step 3). A template file holds exactly two sections, <system> and <user>. Variables written
// {{name}} may appear only in <user>, so the <system> text is identical on every call and a provider can cache it as a prefix.
// Rendering fails loudly instead of sending a half-filled prompt: a missing, unknown or non-string variable throws, and every
// value is XML-escaped so text from outside (a learner's writing) cannot close its own tag and forge instructions.
// Errors name the variable, never its value.

export class PromptRenderError extends Error {
  constructor(message: string) { super(message); this.name = "PromptRenderError"; }
}

export type ParsedTemplate = Readonly<{ system: string; user: string; variables: readonly string[] }>;
export type RenderedPrompt = Readonly<{ system: string; user: string }>;

const placeholder = /\{\{([a-z][a-z0-9_]*)\}\}/g;
const layout = /^<system>\n([\s\S]*?)\n<\/system>\n\n<user>\n([\s\S]*?)\n<\/user>$/;

const entities: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
const characters: Readonly<Record<string, string>> = { "&amp;": "&", "&lt;": "<", "&gt;": ">" };

/** Escapes & < > so a value is data inside a tag. The model is told how the characters appear (see the output contract). */
export const escapeForPrompt = (value: string): string => value.replace(/[&<>]/g, character => entities[character] ?? character);
/** Reverses escapeForPrompt in one pass, so "&amp;lt;" becomes "&lt;" and not "<". Use it on text the model copied back. */
export const unescapeFromPrompt = (value: string): string => value.replace(/&(?:amp|lt|gt);/g, entity => characters[entity] ?? entity);

/** Splits a template file into its two sections and checks its placeholders. Throws PromptRenderError on any irregularity. */
export const parseTemplate = (source: string): ParsedTemplate => {
  const match = layout.exec(source.replace(/\r\n/g, "\n").trim());
  if (!match) throw new PromptRenderError("Template must be exactly one <system> section followed by one <user> section.");
  const system = match[1] ?? "";
  const user = match[2] ?? "";
  // A second or nested section would otherwise be swallowed into the first one's body.
  if (/<\/?(?:system|user)>/.test(system) || /<\/?(?:system|user)>/.test(user)) throw new PromptRenderError("Template sections must not contain another <system> or <user> tag.");
  if (system.match(placeholder)) throw new PromptRenderError("Variables are allowed only in the <user> section, to keep the <system> prefix stable.");
  // Anything that still looks like a brace pair after the valid placeholders are removed is a typo, for example {{Level}} or {{ level }}.
  if (/\{\{\{|\}\}\}/.test(user) || /\{\{|\}\}/.test(user.replace(placeholder, ""))) throw new PromptRenderError("Template has a malformed placeholder.");
  const variables = [...new Set([...user.matchAll(placeholder)].map(found => found[1] ?? ""))];
  return { system, user, variables };
};

/** Fills the <user> section. Every template variable must be given, no other keys are allowed, and each value is escaped. */
export const renderPrompt = (template: ParsedTemplate, values: Readonly<Record<string, string>>): RenderedPrompt => {
  for (const name of Object.keys(values)) {
    if (!template.variables.includes(name)) throw new PromptRenderError(`Unknown variable: ${name}`);
  }
  for (const name of template.variables) {
    if (typeof values[name] !== "string") throw new PromptRenderError(`Missing or non-string variable: ${name}`);
  }
  // One pass with a function replacer: a value that contains "{{learner_text}}" is never expanded a second time.
  const user = template.user.replace(placeholder, (_found, name: string) => escapeForPrompt(values[name] ?? ""));
  return { system: template.system, user };
};
