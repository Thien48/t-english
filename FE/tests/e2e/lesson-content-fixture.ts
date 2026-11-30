import { runnerImport } from "vite";
import { resolve } from "node:path";

type FixtureDocument = { key: string; section: string; cefr: string; format: string; body: Record<string, unknown>; resumeSchema: unknown };
let documentsPromise: Promise<FixtureDocument[]> | undefined;
export async function getLessonContentDocuments(): Promise<FixtureDocument[]> {
  documentsPromise ??= (async () => {
    const { module } = await runnerImport("/src/server/content/lesson-documents.ts", {
      root: process.cwd(), configFile: false, logLevel: "error",
      resolve: { alias: { "@": resolve(process.cwd(), "src"), "server-only": resolve(process.cwd(), "tests/server-only.ts") } },
    });
    return (module as { collectLessonDocuments(): FixtureDocument[] }).collectLessonDocuments();
  })();
  return documentsPromise;
}
const locales = ["en", "vi", "es"] as const;
export function localizeLessonContent(value: unknown, locale: typeof locales[number]): unknown {
  if (Array.isArray(value)) return value.map(item => localizeLessonContent(item, locale));
  if (!value || typeof value !== "object") return value;
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length > 0 && entries.some(([key]) => key === "en")
      && entries.every(([key, item]) => locales.includes(key as typeof locales[number]) && typeof item === "string")) {
    const values = value as Partial<Record<typeof locales[number], string>>;
    return values[locale] ?? values.en ?? value;
  }
  return Object.fromEntries(entries.map(([key, item]) => [key, localizeLessonContent(item, locale)]));
}
