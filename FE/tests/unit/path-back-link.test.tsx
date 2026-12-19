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
