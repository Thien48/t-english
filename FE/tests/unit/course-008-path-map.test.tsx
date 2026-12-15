import { Layers } from "lucide-react";
import { render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PathMap, resetPathMapSeen, type PathMapItem } from "@/components/path-map";
import { markLessonFinished, resetFinishedLessons } from "@/components/use-finished-lessons";
import { CoursePath } from "@/features/course/course-path";
import { resetCoursePathStore } from "@/features/course/course-progress";
import { activityKey, lessonMark, phase1Units } from "@/features/course/phase1-units";
import { resetWordSetStore } from "@/features/word-sets/use-word-set-store";
import { coursePathCopy } from "@/i18n/course-path";
import { buildSchedule } from "@/features/toeic-path/schedule";
import { ToeicPath } from "@/features/toeic-path/toeic-path";
import { LocaleProvider } from "@/i18n/locale-provider";

const item = (id: string, over: Partial<PathMapItem> = {}): PathMapItem => ({ id, done: false, Icon: Layers, meta: ["Từ vựng"], title: `Bài ${id}`, href: `/home/word-sets?set=${id}`, ...over });
const show = (items: PathMapItem[]) => render(<LocaleProvider><PathMap mapId="w1" items={items} /></LocaleProvider>);
const row = (id: string) => document.querySelector<HTMLLIElement>(`[data-path-task="${id}"]`)!;

describe("COURSE-008 path map", () => {
  beforeEach(() => { resetPathMapSeen(); Element.prototype.scrollIntoView = vi.fn(); });

  it("names each state in text and keeps later tasks open", () => {
    show([item("a", { done: true }), item("b"), item("c")]);
    expect(["a", "b", "c"].map(id => row(id).dataset.state)).toEqual(["done", "next", "upcoming"]);
    expect(within(row("a")).getByText(/Đã xong/)).toBeInTheDocument();
    expect(within(row("b")).getByText("Làm tiếp")).toBeVisible();
    expect(within(row("c")).getByText("Nên học sau")).toBeVisible();
    expect(within(row("c")).getByRole("link")).toHaveAttribute("href", "/home/word-sets?set=c");
  });

  it("shows stars only for tasks that record practice modes", () => {
    show([item("a", { done: true, stars: 2 }), item("b", { done: true }), item("c", { stars: 0 })]);
    expect(within(row("a")).getByText(/2\/2 sao/)).toBeInTheDocument();
    expect(within(row("c")).getByText(/0\/2 sao/)).toBeInTheDocument();
    expect(within(row("b")).queryByText(/sao/)).toBeNull();
  });

  it("ticks a manual task and marks only that row as just finished", async () => {
    const onChange = vi.fn(); const tick = { label: "Đánh dấu b", onChange };
    const view = show([item("a", { done: true }), item("b", { tick })]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Đánh dấu b" }));
    expect(onChange).toHaveBeenCalledWith(true);
    view.rerender(<LocaleProvider><PathMap mapId="w1" items={[item("a", { done: true }), item("b", { done: true, tick })]} /></LocaleProvider>);
    expect(row("b").dataset.finished).toBe("ticked");
    expect(row("a").dataset.finished).toBeUndefined();
  });

  it("marks a lesson finished since the last visit once, and nothing on a first visit", () => {
    const first = show([item("a", { done: true }), item("b")]);
    expect(row("a").dataset.finished).toBeUndefined();
    first.unmount();
    const second = show([item("a", { done: true }), item("b", { done: true }), item("c")]);
    expect(row("b").dataset.finished).toBe("returned");
    expect(row("a").dataset.finished).toBeUndefined();
    second.unmount();
    show([item("a", { done: true }), item("b", { done: true }), item("c")]);
    expect(row("b").dataset.finished).toBeUndefined();
  });

  it("does not replay a later task's hand-over when an earlier one is ticked after it", async () => {
    const ui = (a: boolean, b: boolean, c: boolean) => <LocaleProvider><PathMap mapId="w1" items={[
      item("a", { done: a, tick: { label: "Tick a", onChange: vi.fn() } }), item("b", { done: b, tick: { label: "Tick b", onChange: vi.fn() } }), item("c", { done: c })]} /></LocaleProvider>;
    render(ui(false, false, false)).unmount();
    // c was passed elsewhere, b is ticked out of order, then a.
    const view = render(ui(false, false, true));
    expect(row("c").dataset.finished).toBe("returned");
    await userEvent.click(screen.getByRole("checkbox", { name: "Tick b" }));
    view.rerender(ui(false, true, true));
    await userEvent.click(screen.getByRole("checkbox", { name: "Tick a" }));
    view.rerender(ui(true, true, true));
    expect(row("a")).toHaveAttribute("data-was-next");
    expect(row("b")).not.toHaveAttribute("data-was-next");
    expect(row("c")).not.toHaveAttribute("data-was-next");
  });
});

it("COURSE-008 optional tasks carry no order labels", () => {
  render(<LocaleProvider><PathMap mapId="strand" ordered={false} items={[item("a"), item("b")]} /></LocaleProvider>);
  expect(screen.queryByText("Làm tiếp")).toBeNull();
  expect(screen.queryByText("Nên học sau")).toBeNull();
  // Without a custom label the link is named by its title alone.
  expect(screen.getByRole("link", { name: "Bài a" })).toBeInTheDocument();
});

it("COURSE-008 the last tick of a TOEIC week keeps that week and its finished row on screen", async () => {
  resetPathMapSeen();
  const week = buildSchedule()[0]; const manual = week.filter(task => task.kind !== "words"); const last = manual[manual.length - 1];
  localStorage.setItem("tenglish.toeicPath", JSON.stringify({ start: 1, done: Object.fromEntries(manual.slice(0, -1).map(task => [task.id, true])) }));
  localStorage.setItem("tenglish.wordSets", JSON.stringify({ version: 2, progress: Object.fromEntries(week.filter(task => task.kind === "words").map(task => [task.ref, { easy: true }])), learned: {} }));
  window.dispatchEvent(new Event("tenglish-word-sets-change"));
  render(<LocaleProvider><ToeicPath /></LocaleProvider>);
  await userEvent.click(within(row(last.id)).getByRole("checkbox"));
  expect(row(last.id).dataset.finished).toBe("ticked");
  expect(within(row(last.id)).getByRole("checkbox")).toHaveFocus();
  await userEvent.click(screen.getByRole("button", { name: "Sang tuần 2" }));
  expect(screen.getByRole("heading", { level: 2, name: "Tuần 2/52" })).toHaveFocus();
});

it("COURSE-008 the last tick of a course unit keeps the unit on screen and leads on to the next one", async () => {
  resetPathMapSeen(); resetCoursePathStore(); resetWordSetStore(); resetFinishedLessons(); localStorage.clear();
  const unit = phase1Units[0]; const manual = unit.lessons.filter(lesson => !activityKey(lesson) && lesson.slot !== "vocabulary"); const last = manual[manual.length - 1];
  localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 1, marks: Object.fromEntries(manual.slice(0, -1).map(lesson => [lessonMark(unit, lesson), true])) }));
  localStorage.setItem("tenglish.wordSets", JSON.stringify({ version: 2, progress: Object.fromEntries(unit.lessons.filter(lesson => lesson.slot === "vocabulary").map(lesson => [lesson.id, { easy: true }])), learned: {} }));
  for (const lesson of unit.lessons) if (activityKey(lesson)) markLessonFinished(lesson.section as "reading", lesson.id);
  render(<LocaleProvider><CoursePath /></LocaleProvider>);
  await userEvent.click(within(row(lessonMark(unit, last))).getByRole("checkbox"));
  expect(row(lessonMark(unit, last)).dataset.finished).toBe("ticked");
  // "Start from this unit" would send the learner back to the unit they just finished.
  expect(screen.queryByRole("button", { name: coursePathCopy.vi.startHere })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Sang unit 2" }));
  expect(screen.getByRole("heading", { level: 2, name: /^Unit 2:/ })).toHaveFocus();
});
