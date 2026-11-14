import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { readingLessons } from "@/features/reading/catalog";
import { LocaleProvider, useLocale } from "@/i18n/locale-provider";

function LocaleControls() {
  const { setLocale } = useLocale();
  return <><button onClick={() => setLocale("en")}>English UI</button><button onClick={() => setLocale("es")}>Spanish UI</button></>;
}
function setup() {
  render(<LocaleProvider><LocaleControls /><ReadingPractice /></LocaleProvider>);
  return userEvent.setup();
}

describe("reading practice", () => {
  beforeEach(() => { localStorage.clear(); vi.stubGlobal("fetch", vi.fn()); });
  it("filters levels, opens English content and restores library focus", async () => {
    const user = setup();
    expect(screen.getAllByRole("button", { name: /Bắt đầu đọc:/ })).toHaveLength(6);
    await user.click(screen.getByRole("radio", { name: "A2" }));
    expect(screen.queryByText("A morning at the café")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A different/ }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Về danh sách bài đọc" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(screen.getAllByRole("button", { name: /Bắt đầu đọc:/ })).toHaveLength(2);
  });
  it("requires every answer, grades mixed responses, locks them and resets without writes", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A morning/ }));
    const check = screen.getByRole("button", { name: "Kiểm tra đáp án" });
    expect(check).toBeDisabled();
    await user.click(screen.getByLabelText("A cup of tea"));
    await user.click(screen.getByLabelText("At nine o’clock"));
    expect(check).toBeDisabled();
    await user.click(screen.getByLabelText("To look for birds"));
    await user.click(check);
    expect(screen.getByRole("heading", { name: "Kết quả lượt luyện: 2/3" })).toHaveFocus();
    for (const input of screen.getAllByRole("radio")) expect(input).toBeDisabled();
    expect(screen.getByText(/Ben thường đến sau mười phút/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Luyện lại" }));
    expect(screen.queryByRole("heading", { name: /Kết quả lượt luyện/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("radio").every(input => !(input as HTMLInputElement).checked)).toBe(true);
    expect(screen.getByRole("button", { name: "Kiểm tra đáp án" })).toBeDisabled();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("keeps answers on locale change and clears them when changing lessons", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A morning/ }));
    await user.click(screen.getByLabelText("A cup of tea"));
    await user.click(screen.getByRole("button", { name: "English UI" }));
    expect(screen.getByLabelText("A cup of tea")).toBeChecked();
    expect(screen.getByText("View summary")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Spanish UI" }));
    expect(screen.getByText("Ver traducción de referencia")).toBeInTheDocument();
    const summary = screen.getByText("llega").closest("details")?.querySelector("summary");
    expect(summary).toBeTruthy();
    await user.click(summary!);
    expect(screen.getByText("llega")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Volver a las lecturas" }));
    await user.click(screen.getByRole("button", { name: /Empezar a leer: A different/ }));
    expect(screen.getAllByRole("radio").every(input => !(input as HTMLInputElement).checked)).toBe(true);
    expect(screen.getByRole("button", { name: "Comprobar respuestas" })).toBeDisabled();
  });
  it("has valid unique choices and complete translated support for every question", () => {
    expect(new Set(readingLessons.map(lesson => lesson.id)).size).toBe(readingLessons.length);
    for (const lesson of readingLessons) {
      expect(new Set(lesson.questions.map(question => question.id)).size).toBe(lesson.questions.length);
      for (const question of lesson.questions) {
        expect(question.options[question.correctIndex]).toBeTruthy();
        expect(new Set(question.options).size).toBe(question.options.length);
        for (const locale of ["vi", "en", "es"] as const) {
          expect(question.explanation[locale]).toBeTruthy();
          expect(lesson.translation[locale]).toBeTruthy();
        }
      }
    }
  });
});
