import { render, screen, within } from "@testing-library/react";
import { expectOnlyLessonCredit } from "./lesson-credit-calls";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { WritingPractice } from "@/features/writing/writing-practice";
import { writingLessons } from "@/features/writing/lessons";
import { LocaleProvider } from "@/i18n/locale-provider";
import { writingCopy } from "@/i18n/writing";
import { lessonStepsCopy } from "@/i18n/lesson-steps";

const t = writingCopy.en;
const s = lessonStepsCopy.en;
const lesson = writingLessons[0];

function setup(locale = "en") {
  localStorage.setItem("tenglish-locale", locale);
  render(<LocaleProvider><WritingPractice /></LocaleProvider>);
  return userEvent.setup();
}
const tap = (user: ReturnType<typeof userEvent.setup>, word: string) => user.click(screen.getByRole("button", { name: t.addWord(word) }));
const actions = () => within(screen.getByRole("group", { name: s.actions }));

describe("writing practice", () => {
  beforeEach(() => { localStorage.clear(); });

  it("lists A0 to B1 lessons and filters by level", async () => {
    const user = setup();
    expect(screen.getByRole("heading", { level: 1, name: t.title })).toBeVisible();
    expect(screen.getAllByRole("button", { name: new RegExp(`^${t.start}:`) })).toHaveLength(4);
    await user.click(screen.getByRole("radio", { name: "B1" }));
    expect(screen.getAllByRole("button", { name: new RegExp(`^${t.start}:`) })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 2, name: "Work and study" })).toBeVisible();
  });

  it("builds a sentence from tiles, explains a word-order mistake and accepts the fix", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: `${t.start}: ${lesson.title.en}` }));
    expect(screen.getByRole("heading", { level: 1, name: lesson.title.en })).toBeVisible();
    expect(screen.getByText(s.step(1, 6))).toBeVisible();

    await user.click(actions().getByRole("button", { name: t.check }));
    expect(screen.getByRole("alert")).toHaveTextContent(t.empty);

    for (const word of ["name", "My", "is", "Lan"]) await tap(user, word);
    await user.click(actions().getByRole("button", { name: t.check }));
    const feedback = screen.getByRole("heading", { level: 2, name: t.incorrect });
    expect(feedback).toHaveFocus();
    const region = screen.getByRole("region", { name: t.incorrect });
    expect(within(region).getByText("name My is Lan")).toBeVisible();
    expect(within(region).getByText("My name is Lan.")).toBeVisible();
    expect(within(region).getByText(t.issue({ kind: "word-order" }))).toBeVisible();
    expect(screen.getByRole("button", { name: t.removeWord("name") })).toBeDisabled();

    await user.click(actions().getByRole("button", { name: t.tryAgain }));
    await user.click(screen.getByRole("button", { name: t.clear }));
    for (const word of ["My", "name", "is", "Lan"]) await tap(user, word);
    await user.click(actions().getByRole("button", { name: t.check }));
    expect(screen.getByRole("heading", { level: 2, name: t.correct })).toHaveFocus();
    await user.click(actions().getByRole("button", { name: t.next }));
    expect(screen.getByRole("heading", { level: 2, name: t.kinds.order })).toHaveFocus();
    expect(screen.getByRole("button", { name: `${s.question(1)}, ${s.answered}` })).toBeVisible();
  });

  it("checks translations with targeted hints, handles missing audio and summarizes the session", async () => {
    const user = setup("vi");
    const v = writingCopy.vi, vs = lessonStepsCopy.vi;
    await user.click(screen.getByRole("button", { name: `${v.start}: ${lesson.title.vi}` }));
    const bar = () => within(screen.getByRole("group", { name: vs.actions }));
    await user.click(bar().getByRole("button", { name: v.skip }));
    await user.click(bar().getByRole("button", { name: v.skip }));

    expect(screen.getByText("Tôi đến từ Việt Nam.")).toBeVisible();
    await user.type(screen.getByRole("textbox", { name: v.answer }), "I'm from Vietnam");
    await user.click(bar().getByRole("button", { name: v.check }));
    expect(screen.getByRole("heading", { level: 2, name: v.correct })).toBeVisible();
    await user.click(bar().getByRole("button", { name: v.next }));

    await user.type(screen.getByRole("textbox", { name: v.answer }), "This is friend of me");
    await user.click(bar().getByRole("button", { name: v.check }));
    expect(screen.getByRole("heading", { level: 2, name: v.incorrect })).toBeVisible();
    expect(screen.getByRole("textbox", { name: v.answer })).toHaveAttribute("readonly");
    await user.click(bar().getByRole("button", { name: v.next }));

    // jsdom has no speech synthesis: the dictation task says so and can be skipped.
    await user.click(screen.getByRole("button", { name: v.play }));
    expect(screen.getByRole("alert")).toHaveTextContent(v.speechUnavailable);
    await user.click(bar().getByRole("button", { name: v.skip }));
    await user.type(screen.getByRole("textbox", { name: v.answer }), "she is my teacher.");
    await user.click(bar().getByRole("button", { name: v.check }));
    await user.click(bar().getByRole("button", { name: v.finish }));

    const results = screen.getByRole("heading", { level: 2, name: `${v.summary}: ${v.score(2, 6)}` });
    expect(results).toHaveFocus();
    expect(screen.getAllByText(new RegExp(v.statuses.skipped))).toHaveLength(3);
    expect(screen.getByText(new RegExp(v.statuses.incorrect))).toBeVisible();
    await user.click(bar().getByRole("button", { name: v.retryMissed }));
    expect(screen.getByText(vs.step(1, 4))).toBeVisible();
    expectOnlyLessonCredit();
  });

  it("opens a lesson from ?lesson= and returns focus to the library", async () => {
    window.history.replaceState(null, "", "/guest/writing?lesson=work-and-study");
    const user = setup();
    expect(await screen.findByRole("heading", { level: 1, name: "Work and study" })).toBeVisible();
    expect(window.location.search).toBe("");
    await user.click(screen.getByRole("button", { name: t.back }));
    expect(screen.getByRole("heading", { level: 1, name: t.title })).toHaveFocus();
  });
});
