import { act, render, screen, waitFor, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { LESSON_PARAM_EVENT, rememberPathTarget, resetPathReturn } from "@/components/path-return";
import { PathNext } from "@/components/path-next";
import { useLessonParam } from "@/components/use-lesson-param";
import { isSetPassed } from "@/features/word-sets/set-passed";
import { resetWordSetStore } from "@/features/word-sets/use-word-set-store";
import { buildSchedule, isTaskDone, taskHref } from "@/features/toeic-path/schedule";
import { nextToeicTask } from "@/features/toeic-path/toeic-path-next";
import { ToeicPath } from "@/features/toeic-path/toeic-path";
import { resetToeicPathStore } from "@/features/toeic-path/use-toeic-path-store";
import { nextCourseLesson } from "@/features/course/course-path-next";
import { isLessonDone, resetCoursePathStore, type ProgressSources } from "@/features/course/course-progress";
import { courseUnits } from "@/features/course/phase1-units";

// COURSE-007: word sets count from Easy or Hard, a lesson opened from a path offers the path's next task, and the path
// week/unit is drawn as a map with done, up-next and upcoming nodes.
const weeks = buildSchedule();
const none: ProgressSources = { finished: {}, recorded: new Set(), wordProgress: {}, marks: {} };

beforeEach(() => {
  resetToeicPathStore(); resetWordSetStore(); resetCoursePathStore(); resetPathReturn();
  window.history.replaceState(null, "", "/");
});

describe("completion from either practice mode", () => {
  it("counts a word set passed in Easy or Hard, in both paths", () => {
    expect([isSetPassed(undefined), isSetPassed({}), isSetPassed({ easy: true }), isSetPassed({ hard: true })]).toEqual([false, false, true, true]);
    const wordTask = weeks[0].find(task => task.kind === "words")!;
    expect(isTaskDone(wordTask, {}, { [wordTask.ref]: { hard: true } })).toBe(true);
    const unit = courseUnits("toeic", "academic").find(item => item.lessons.some(lesson => lesson.slot === "vocabulary"))!;
    const vocabulary = unit.lessons.find(lesson => lesson.slot === "vocabulary")!;
    expect(isLessonDone(unit, vocabulary, { ...none, wordProgress: { [vocabulary.id]: { hard: true } } })).toBe(true);
  });
});

describe("next task of a path", () => {
  it("takes the first unfinished task after the one just finished, then any earlier one", () => {
    const [first, second, third] = weeks[0];
    expect(nextToeicTask(1, () => false, second.link!.section, second.link!.value)).toBe(third);
    expect(nextToeicTask(1, task => task === third, second.link!.section, second.link!.value)).toBe(weeks[0][3]);
    const all = weeks.flat();
    const last = all.filter(task => task.link).at(-1)!;
    expect(nextToeicTask(1, task => task !== first, last.link!.section, last.link!.value)).toBe(first);
    // Weeks before the start are not offered.
    expect(nextToeicTask(9, () => false, "none", "none")).toBe(weeks[8][0]);
    const units = courseUnits("toeic", "academic");
    const [a, b] = units[0].lessons;
    expect(nextCourseLesson(units, 1, none, a.section, a.id)?.lesson).toBe(b);
    expect(nextCourseLesson(units, 2, none, "none", "none")?.unit.number).toBe(2);
  });
});

describe("next-step block", () => {
  const [first, second] = weeks[0];

  it("shows nothing for a lesson that was not opened from a path", async () => {
    rememberPathTarget("toeic", "word-sets", "another-set");
    render(<LocaleProvider><PathNext section={first.link!.section} id={first.link!.value} /></LocaleProvider>);
    await new Promise(resolve => setTimeout(resolve, 50));
    expect(screen.queryByRole("heading", { name: "Tiếp theo trong lộ trình" })).toBeNull();
  });

  it("offers the next TOEIC task and the way back, and carries the path to the next task", async () => {
    rememberPathTarget("toeic", first.link!.section, first.link!.value);
    render(<LocaleProvider><PathNext section={first.link!.section} id={first.link!.value} /></LocaleProvider>);
    const block = (await screen.findByRole("heading", { name: "Tiếp theo trong lộ trình" })).closest("section")!;
    const next = within(block).getAllByRole("link")[0];
    expect(next).toHaveAttribute("href", taskHref("/home", second));
    expect(within(block).getByRole("link", { name: "Về lộ trình" })).toHaveAttribute("href", "/home/toeic-path");
    // A next lesson on another page navigates normally; the path context moves to it.
    next.addEventListener("click", event => event.preventDefault());
    await userEvent.setup().click(next);
    render(<LocaleProvider><PathNext section={second.link!.section} id={second.link!.value} /></LocaleProvider>);
    // The first block no longer belongs to the path context; the next task's block does.
    expect(await screen.findAllByRole("heading", { name: "Tiếp theo trong lộ trình" })).toHaveLength(1);
  });

  it("opens a next lesson on the same page by updating the URL and asking the page to read it", async () => {
    const sets = weeks[0].filter(task => task.kind === "words");
    rememberPathTarget("toeic", "word-sets", sets[0].ref);
    window.history.replaceState(null, "", "/home/word-sets");
    const opened = vi.fn((id: string) => Boolean(id));
    function Page() { const [, rerender] = useState(0); useLessonParam(id => { opened(id); rerender(n => n + 1); return true; }, "set"); return <PathNext section="word-sets" id={sets[0].ref} />; }
    render(<LocaleProvider><Page /></LocaleProvider>);
    const block = (await screen.findByRole("heading", { name: "Tiếp theo trong lộ trình" })).closest("section")!;
    await userEvent.setup().click(within(block).getAllByRole("link")[0]);
    await waitFor(() => expect(opened).toHaveBeenCalledWith(sets[1].ref));
    expect(window.location.pathname + window.location.search).toBe("/home/word-sets");
  });

  it("reads a lesson parameter handed over by a same-page next link", () => {
    const opened = vi.fn((id: string) => Boolean(id));
    function Page() { useLessonParam(opened); return null; }
    render(<Page />);
    act(() => { window.dispatchEvent(new CustomEvent(LESSON_PARAM_EVENT, { detail: "/home/listening?lesson=fox-grapes" })); });
    expect(opened).toHaveBeenCalledWith("fox-grapes");
    act(() => { window.dispatchEvent(new CustomEvent(LESSON_PARAM_EVENT, { detail: "/home/listening" })); });
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it("offers the next course lesson in English", async () => {
    const units = courseUnits("toeic", "academic");
    const [a] = units[0].lessons;
    rememberPathTarget("course", a.section, a.id);
    localStorage.setItem("tenglish-locale", "en");
    render(<LocaleProvider initialLocale="en"><GuestProvider><PathNext section={a.section} id={a.id} /></GuestProvider></LocaleProvider>);
    const block = (await screen.findByRole("heading", { name: "Next on your path" })).closest("section")!;
    expect(within(block).getByRole("link", { name: "Back to the path" })).toHaveAttribute("href", "/guest/course");
  });
});

describe("path map", () => {
  it("marks the next task with a tag and done tasks as done", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><ToeicPath /></LocaleProvider>);
    await user.click(screen.getByRole("button", { name: /Biết cơ bản/ }));
    const rows = [...document.querySelectorAll<HTMLLIElement>("[data-path-task]")];
    expect(rows[0].dataset.state).toBe("next");
    expect(within(rows[0]).getByText("Làm tiếp")).toBeVisible();
    expect(rows.slice(1).every(row => row.dataset.state === "upcoming")).toBe(true);
    const grammar = rows.find(row => row.dataset.pathTask?.endsWith("-grammar"))!;
    await user.click(within(grammar).getByRole("checkbox"));
    expect(grammar.dataset.state).toBe("done");
    expect(within(grammar).getByRole("checkbox")).toBeChecked();
  });
});
