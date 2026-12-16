import { render, screen } from "./react-testing";
import { expectOnlyLessonCredit } from "./lesson-credit-calls";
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
    expect(screen.getAllByRole("button", { name: /Bắt đầu đọc:/ })).toHaveLength(readingLessons.length);
    await user.click(screen.getByRole("radio", { name: "A2" }));
    expect(screen.queryByText("A morning at the café")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A different/ }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Về danh sách bài đọc" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(screen.getAllByRole("button", { name: /Bắt đầu đọc:/ })).toHaveLength(readingLessons.filter(lesson => lesson.level === "A2").length);
  });
  it("steps through every question, grades mixed responses, locks them and resets without writes", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A morning/ }));
    // One question per step: only the first group is in the accessibility tree.
    expect(screen.getAllByRole("group", { name: /^\d\./ })).toHaveLength(1);
    expect(screen.getByText("Câu 1/3")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Kiểm tra đáp án" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Câu trước" })).toBeDisabled();
    await user.click(screen.getByLabelText("A cup of tea"));
    expect(screen.getByRole("button", { name: "Câu 1, đã trả lời" })).toHaveAttribute("aria-current", "step");
    await user.click(screen.getByRole("button", { name: "Câu tiếp" }));
    expect(screen.getByRole("group", { name: /^2\./ })).toHaveFocus();
    expect(screen.getByLabelText("A cup of tea")).not.toBeVisible();
    await user.click(screen.getByLabelText("At nine o’clock"));
    await user.click(screen.getByRole("button", { name: "Câu tiếp" }));
    const check = screen.getByRole("button", { name: "Kiểm tra đáp án" });
    expect(check).toBeDisabled();
    // Navigating back keeps earlier answers.
    await user.click(screen.getByRole("button", { name: "Câu 1, đã trả lời" }));
    expect(screen.getByLabelText("A cup of tea")).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Câu 3" }));
    await user.click(screen.getByLabelText("To look for birds"));
    await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
    expect(screen.getByRole("heading", { name: "Kết quả lượt luyện: 2/3" })).toHaveFocus();
    // Graded answers can no longer change; the full review list replaces the stepper.
    expect(screen.queryAllByRole("radio")).toHaveLength(0);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    expect(screen.getByText(/Ben thường đến sau mười phút/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Luyện lại" }));
    expect(screen.queryByRole("heading", { name: /Kết quả lượt luyện/ })).not.toBeInTheDocument();
    expect(screen.getByText("Câu 1/3")).toBeInTheDocument();
    expect(screen.getAllByRole("radio").every(input => !(input as HTMLInputElement).checked)).toBe(true);
    expect(screen.getByRole("button", { name: "Câu tiếp" })).toBeEnabled();
    expectOnlyLessonCredit();
  });
  it("keeps answers on locale change and clears them when changing lessons", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A morning/ }));
    await user.click(screen.getByLabelText("A cup of tea"));
    await user.click(screen.getByRole("button", { name: "English UI" }));
    expect(screen.getByLabelText("A cup of tea")).toBeChecked();
    expect(screen.getByText("View summary")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Spanish UI" }));
    // Spanish and Vietnamese translations are inline: one paragraph on demand, or the whole passage by sentence.
    expect(screen.queryByText("Ver traducción de referencia")).not.toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Traducir párrafo" })[0]);
    expect(screen.getByText(/^Todos los sábados, Mia camina/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Por frase" }));
    expect(screen.getByRole("button", { name: "Por frase" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Llega a las nueve y pide una taza de té.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "No" }));
    await user.click(screen.getByRole("button", { name: "Volver a las lecturas" }));
    await user.click(screen.getByRole("button", { name: /Empezar a leer: A different/ }));
    expect(screen.getAllByRole("radio").every(input => !(input as HTMLInputElement).checked)).toBe(true);
    expect(screen.getByText("Pregunta 1 de 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Comprobar respuestas" })).not.toBeInTheDocument();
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
