import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { render, screen } from "./react-testing";
import { beforeEach, describe, expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { rememberPathTarget, resetPathReturn } from "@/components/path-return";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { readingLessons } from "@/features/reading/catalog";
import { listeningLessons } from "@/features/listening/catalog";

// COURSE-007 follow-up: a reading or listening lesson opened from a learning path has a way back to that path while it is open.
const cases = [
  { section: "reading", id: readingLessons[0].id, view: () => <ReadingPractice /> },
  { section: "listening", id: listeningLessons[0].id, view: () => <ListeningPractice /> },
] as const;

beforeEach(() => { resetPathReturn(); window.history.replaceState(null, "", "/"); });

describe.each(cases)("$section lesson", ({ section, id, view }) => {
  it("links back to the path it was opened from, and only then", async () => {
    window.history.replaceState(null, "", `/?lesson=${id}`);
    const { unmount } = render(<LocaleProvider>{view()}</LocaleProvider>);
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("link", { name: "Về lộ trình" })).toBeNull();
    unmount();

    rememberPathTarget("toeic", section, id);
    window.history.replaceState(null, "", `/?lesson=${id}`);
    render(<LocaleProvider>{view()}</LocaleProvider>);
    expect(await screen.findByRole("link", { name: "Về lộ trình" })).toHaveAttribute("href", "/home/toeic-path");
  });
});

// Every lesson or session that marks itself finished (and so can be opened from a path) offers the way back, or is listed here with the reason.
describe("path back link rollout", () => {
  const deferred: Record<string, string> = {
    "features/writing/writing-practice.tsx": "writing lessons: not yet requested",
    "features/speaking/speaking-lab.tsx": "speaking lessons: not yet requested",
    "features/tests/tests-practice.tsx": "placement and unit tests are not path tasks",
    "features/unit-words/unit-words.tsx": "unit words are not path tasks",
  };
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name.endsWith(".tsx") ? [join(dir, entry.name)] : []);
  it("covers every renderer with a lesson back bar and finish tracking", () => {
    const root = join(process.cwd(), "src");
    const missing: string[] = [];
    for (const file of walk(join(root, "features"))) {
      const source = readFileSync(file, "utf8");
      if (!source.includes("<LessonBackBar>") || !/useLessonCompletion\(/.test(source)) continue;
      const rel = relative(root, file);
      if (!source.includes("<PathBackLink") && !(rel in deferred)) missing.push(rel);
    }
    expect(missing).toEqual([]);
    for (const rel of Object.keys(deferred)) expect(readFileSync(join(root, rel), "utf8")).not.toContain("<PathBackLink");
  });
});
