import { act, render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ReadingPassage } from "@/features/reading/components/reading-passage";
import { readingLessons } from "@/features/reading/catalog";
import { toeicReadingLessons } from "@/features/reading/toeic-lessons";
import { ieltsReadingLessons } from "@/features/reading/ielts-lessons";
import { exampleTranslations } from "@/features/reading/example-translations";
import { readingLessonFixture } from "./reading-lesson-fixture";
import { authoredWord, splitSentences } from "@/features/reading/word-entries";
import { readingWordCopy } from "@/i18n/reading-words";

const t = readingWordCopy.vi;
let release: (() => void) | undefined;
beforeEach(() => {
  release = undefined;
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak: vi.fn() });
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.startsWith("/api/v1/dictionary")) {
      await new Promise<void>(resolve => { release = resolve; });
      return Response.json({ term: "announced", ipa: "/əˈnaʊnst/", meaningEn: "made known", meaningVi: "đã thông báo", meaningEs: "anunciado", example: "", sourceTitle: "Dictionary API", sourceUrl: "https://dictionaryapi.dev/", licenseName: "", licenseUrl: "", translationSource: "MyMemory", partial: false, searchedTerm: "announced", resolvedTerm: "announced", exampleTranslation: "", partOfSpeech: "verb" });
    }
    return Response.json({ items: [], page: 0, size: 1, hasMore: false });
  }));
});
const all = [...readingLessons, ...toeicReadingLessons, ...ieltsReadingLessons];

it("splits sentences without breaking at titles or a.m./p.m.", () => {
  expect(splitSentences("The movers arrive at 8:00 A.M. Please pack. Last spring, Ms. Ito began.")).toEqual(["The movers arrive at 8:00 A.M.", "Please pack.", "Last spring, Ms. Ito began."]);
  expect(authoredWord("scheme", toeicReadingLessons[3])?.example).toBe("Last spring, Ms. Ito introduced a simple scheme.");
  expect(authoredWord("movers", toeicReadingLessons[0])?.example).toBe("The movers will arrive on Thursday, 21 March, at 8:00 A.M.");
});
it("has a Vietnamese and Spanish translation for every lesson-vocabulary example sentence", () => {
  for (const lesson of all) for (const word of lesson.vocabulary) {
    const example = authoredWord(word.word, lesson)!.example;
    expect(exampleTranslations[example], `${lesson.id}: ${word.word}`).toBeDefined();
    expect(exampleTranslations[example].vi.length).toBeGreaterThan(10); expect(exampleTranslations[example].es.length).toBeGreaterThan(10);
  }
});
it("toggles the example sentence's meaning in a bubble and closes it with Escape", async () => {
  const user = userEvent.setup(); const lesson = readingLessonFixture(ieltsReadingLessons[1].id);
  render(<LocaleProvider><ReadingPassage lesson={lesson} /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "arrogance" }));
  const sentence = screen.getByRole("button", { name: "The line between confidence and arrogance is often very thin." });
  expect(sentence).toHaveAttribute("aria-expanded", "false"); expect(screen.queryByText("Ranh giới giữa sự tự tin và sự kiêu ngạo thường rất mong manh.")).not.toBeVisible();
  await user.click(sentence); expect(sentence).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Ranh giới giữa sự tự tin và sự kiêu ngạo thường rất mong manh.")).toBeVisible();
  sentence.focus(); await user.keyboard("{Escape}"); expect(sentence).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});
it("shows a tooltip by the selection that translates with a loading state, then opens full details", async () => {
  const user = userEvent.setup(); const lesson = toeicReadingLessons[0];
  render(<LocaleProvider><ReadingPassage lesson={lesson} /></LocaleProvider>);
  const text = document.querySelector("[data-reading-passage] > div p")!.firstChild!;
  act(() => { const range = document.createRange(); range.setStart(text, 3); range.setEnd(text, 12); window.getSelection()?.removeAllRanges(); window.getSelection()?.addRange(range); document.dispatchEvent(new Event("selectionchange")); });
  const tip = screen.getByRole("group", { name: /announced/ });
  await user.click(within(tip).getByRole("button", { name: t.translate }));
  const busy = within(tip).getByRole("button", { name: t.loading }); expect(busy).toBeDisabled(); expect(busy).toHaveAttribute("aria-busy", "true");
  expect(busy.querySelector("[data-busy-icon]")).not.toBeNull();
  await act(async () => { release?.(); });
  expect(await within(tip).findByText("đã thông báo", { selector: "p:not([role=status])" })).toBeVisible();
  expect(within(tip).getByRole("status")).toHaveTextContent("đã thông báo"); expect(within(tip).getByText("/əˈnaʊnst/")).toBeVisible();
  await user.click(within(tip).getByRole("button", { name: `${t.lookup} “announced”` }));
  expect(screen.getByRole("dialog")).toBeInTheDocument(); expect(screen.queryByRole("group", { name: /announced/ })).toBeNull();
});
