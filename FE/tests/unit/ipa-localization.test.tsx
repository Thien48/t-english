import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { LocaleProvider, useLocale } from "@/i18n/locale-provider";
import { ipaText, quizPrompt, quizExplanation } from "@/i18n/ipa";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { airflowDescriptions, lipDescriptions, tongueShapes } from "@/features/ipa/articulation";
import { buildQuizQuestions, allQuizQuestionTypes } from "@/features/ipa/quiz";

const vietnamese = /[đĐăĂơƠưƯ\u1ea0-\u1ef9]/;
function LanguageControls() {
  const { setLocale } = useLocale();
  return <><button onClick={() => setLocale("en")}>English</button><button onClick={() => setLocale("es")}>Español</button><button onClick={() => setLocale("ja")}>日本語</button><button onClick={() => setLocale("vi")}>Tiếng Việt</button></>;
}
beforeEach(() => {
  localStorage.clear();
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
  vi.stubGlobal("fetch", vi.fn(async (url: string) => url.includes("csrf") ? new Response(JSON.stringify({ token: "t", headerName: "X-XSRF-TOKEN" })) : url.endsWith("ipa-completions") ? new Response(JSON.stringify({ completedSoundKeys: [] })) : new Response(null, { status: 204 })));
});
afterEach(() => vi.unstubAllGlobals());

it("uses Japanese labels for IPA controls and never falls through to Spanish", () => {
  expect(ipaText("ja", "Video")).toBe("動画");
  expect(ipaText("ja", "Quiz âm {sound}", { sound: "/iː/" })).toBe("/iː/のクイズ");
  expect(ipaText("ja", "Nguyên âm đơn")).not.toBe("Vocales simples");
});

it.each(["en", "es"] as const)("translates all 44 guides, eight groups, articulation descriptions and both quiz types into %s", locale => {
  const teaching = ipaLessonGroups.flatMap(group => [group.vietnamese, group.description, ...group.lessons.map(sound => sound.guide)]);
  teaching.push(...Object.values(tongueShapes).map(shape => shape.description), ...Object.values(lipDescriptions), ...Object.values(airflowDescriptions));
  for (const source of teaching) {
    const translated = ipaText(locale, source);
    expect(translated, source).not.toBe(source);
    expect(translated, source).not.toMatch(vietnamese);
  }
  for (const question of buildQuizQuestions("all", 20, allQuizQuestionTypes)) {
    expect(quizPrompt(locale, question)).not.toMatch(vietnamese);
    expect(quizExplanation(locale, question)).not.toMatch(vietnamese);
    expect(quizExplanation(locale, question)).toContain(question.answerWord);
    expect(quizExplanation(locale, question)).toContain(question.answerSymbol);
  }
});

it("switches existing cards and open dialogs live, retains completion and translates quiz feedback/results", async () => {
  const user = userEvent.setup();
  const view = render(<LocaleProvider><LanguageControls /><IpaLab /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "English" }));
  const card = within(view.container.querySelector(".ipa-lesson-card")! as HTMLElement);
  const mark = card.getByRole("button", { name: "Mark complete" });
  await waitFor(() => expect(mark).toBeEnabled());
  expect(mark.closest(".ipa-lesson-top")).not.toBeNull();
  expect(mark).not.toHaveTextContent("Mark complete");
  expect(mark.querySelector("svg")).toBeInTheDocument();
  await user.click(mark);
  await waitFor(() => expect(card.getByRole("button", { name: "Mark incomplete" })).toHaveAttribute("aria-pressed", "true"));
  expect(card.getByRole("button", { name: "Mark incomplete" })).not.toHaveTextContent("Mark incomplete");
  expect(screen.getByRole("tab", { name: /Monophthongs.*1\/12 done/ })).toBeVisible();
  expect(view.container.querySelector(".ipa-course")!.textContent).not.toMatch(vietnamese);
  await user.click(card.getByRole("button", { name: "Guide for /iː/" }));
  expect(screen.getByRole("dialog")).toHaveAccessibleName("Guide to /iː/");
  expect(screen.getByRole("dialog").textContent).not.toMatch(vietnamese);
  await user.click(screen.getByRole("button", { name: "Español" }));
  expect(screen.getByRole("dialog")).toHaveAccessibleName("Guía del sonido /iː/");
  expect(screen.getByRole("dialog")).toHaveAttribute("lang", "es");
  await user.click(screen.getByRole("button", { name: "Cerrar guía" }));
  await user.click(card.getByRole("button", { name: "Practicar" }));
  expect(screen.getByRole("dialog").textContent).not.toMatch(vietnamese);
  await user.click(screen.getByRole("button", { name: "English" }));
  expect(screen.getByRole("dialog")).toHaveAccessibleName("Practice /iː/");
  expect(screen.getByRole("button", { name: "Start recording" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Close practice" }));
  await user.click(card.getByRole("button", { name: "Watch video for /iː/" }));
  expect(screen.getByRole("button", { name: "Reload video" })).toBeVisible();
  expect(screen.getByRole("dialog").textContent).not.toMatch(vietnamese);
  await user.click(screen.getByRole("button", { name: "Close video" }));
  await user.click(screen.getByRole("button", { name: "Take a quiz" }));
  await user.click(screen.getByRole("button", { name: "Start" }));
  for (let index = 0; index < 10; index++) {
    await user.click(screen.getAllByRole("radio")[0]);
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(view.container.querySelector(".ipa-quiz-shell")!.textContent).not.toMatch(vietnamese);
    await user.click(screen.getByRole("button", { name: index === 9 ? "See results" : "Next" }));
  }
  expect(screen.getByText("QUIZ RESULTS")).toBeVisible();
  expect(view.container.querySelector(".ipa-quiz-shell")!.textContent).not.toMatch(vietnamese);
  await user.click(screen.getByRole("button", { name: "Tiếng Việt" }));
  expect(screen.getByText("KẾT QUẢ KIỂM TRA")).toBeVisible();
}, 10_000);
