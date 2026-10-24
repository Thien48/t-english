import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { ipaLessonGroups, ipaVideoBySymbol } from "@/features/ipa/lab-catalog";
import { buildQuizQuestions } from "@/features/ipa/quiz";

describe("authenticated IPA course", () => {
  it("contains the requested eight groups and all 44 sounds", () => {
    expect(ipaLessonGroups.map(group => [group.title, group.lessons.length])).toEqual([
      ["Monophthongs", 12], ["Diphthongs", 8], ["Fricatives", 9], ["Plosives", 6],
      ["Affricates", 2], ["Approximants", 3], ["Lateral", 1], ["Nasals", 3],
    ]);
    expect(ipaLessonGroups.flatMap(group => group.lessons)).toHaveLength(44);
  });

  it("maps every sound to one distinct BBC video and opens the selected sound in a privacy-enhanced dialog", async () => {
    const lessons = ipaLessonGroups.flatMap(group => group.lessons);
    expect(Object.keys(ipaVideoBySymbol)).toHaveLength(44);
    expect(new Set(Object.values(ipaVideoBySymbol).map(video => video.id)).size).toBe(44);
    expect(lessons.every(lesson => ipaVideoBySymbol[lesson.symbol]?.source === "BBC Learning English")).toBe(true);
    const user = userEvent.setup();
    render(<IpaLab />);
    await user.click(screen.getByRole("tab", { name: /Fricatives/ }));
    expect(screen.getByRole("heading", { name: "Fricatives" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Xem video cho âm /θ/" }));
    const dialog = screen.getByRole("dialog", { name: "Luyện âm /θ/" });
    const video = ipaVideoBySymbol["/θ/"];
    expect(within(dialog).getByTitle(`${video.title} — ${video.source}`)).toHaveAttribute("src", `https://www.youtube-nocookie.com/embed/${video.id}?rel=0`);
    expect(within(dialog).getByText("Video riêng cho âm /θ/ · BBC Learning English")).toBeVisible();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("tracks completion in the current session", async () => {
    const user = userEvent.setup();
    render(<IpaLab />);
    const card = screen.getByText("/iː/", { selector: "strong" }).closest("article");
    expect(card).not.toBeNull();
    await user.click(within(card!).getByRole("button", { name: "Đánh dấu hoàn thành" }));
    expect(screen.getByRole("tab", { name: /Monophthongs.*1\/12 done/ })).toBeVisible();
  });

  it("offers 10 or 20 questions and reports weak skills before returning to the same group", async () => {
    const user = userEvent.setup();
    const speak = vi.fn();
    vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak });
    vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
    render(<IpaLab />);
    await user.click(screen.getByRole("tab", { name: /Fricatives/ }));
    await user.click(screen.getByRole("button", { name: "Quiz nhóm" }));
    expect(screen.getByRole("checkbox", { name: /Minimal Pair/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Odd One Out/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: "10" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "20" })).not.toBeChecked();
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));

    const questions = buildQuizQuestions("fricatives", 10);
    for (const [index, question] of questions.entries()) {
      const answer = index < 4 ? question.options.find(option => option.word !== question.correctAnswer)!.word : question.correctAnswer;
      const answerOption = question.options.find(option => option.word === answer)!;
      const answerButton = screen.getByRole("button", { name: `Chọn ${answerOption.word}` });
      expect(within(answerButton).queryByText(answerOption.symbol)).not.toBeInTheDocument();
      await user.click(answerButton);
      if (index === 0) {
        await user.click(screen.getByRole("button", { name: `Nghe phát âm từ ${question.answerWord}` }));
        expect(speak.mock.calls[0][0].text).toBe(question.answerWord);
      }
      await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
      expect(screen.getByRole("button", { name: `Chọn ${answerOption.word} ${answerOption.symbol}` })).toBeVisible();
      if (index === 0) expect(within(screen.getByRole("status")).getByText(/Đáp án đúng/)).toBeVisible();
      await user.click(screen.getByRole("button", { name: index === 9 ? "Xem kết quả" : "Câu tiếp theo" }));
    }

    expect(screen.getByRole("heading", { name: "Bạn đang tiến bộ" })).toBeVisible();
    expect(screen.getByText(/Nên luyện thêm: Fricatives/)).toBeVisible();
    expect(screen.getByText("6/10 đúng")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Quay lại IPA Lab" }));
    expect(screen.getByRole("tab", { name: /Fricatives/ })).toHaveAttribute("aria-selected", "true");
  });

  it("builds deterministic 10 and 20 question sets with one valid answer each", () => {
    for (const count of [10, 20] as const) {
      const questions = buildQuizQuestions("all", count);
      expect(questions).toHaveLength(count);
      for (const question of questions) {
        expect(new Set(question.options.map(option => option.word)).size).toBe(question.options.length);
        expect(question.options.map(option => option.word)).toContain(question.correctAnswer);
      }
    }
    expect(buildQuizQuestions("all", 10, ["minimal-pair"]).every(question => question.type === "minimal-pair")).toBe(true);
    expect(buildQuizQuestions("all", 10, ["odd-one-out"]).every(question => question.type === "odd-one-out")).toBe(true);
    expect(buildQuizQuestions("all", 10).map(question => question.type)).toEqual([
      "minimal-pair", "odd-one-out", "minimal-pair", "odd-one-out", "minimal-pair",
      "odd-one-out", "minimal-pair", "odd-one-out", "minimal-pair", "odd-one-out",
    ]);
  });

  it("allows one or both question types and prevents an empty selection", async () => {
    const user = userEvent.setup();
    render(<IpaLab />);
    await user.click(screen.getByRole("button", { name: "Làm bài quiz" }));
    const minimalPair = screen.getByRole("checkbox", { name: /Minimal Pair/ });
    const oddOneOut = screen.getByRole("checkbox", { name: /Odd One Out/ });
    await user.click(minimalPair);
    expect(oddOneOut).toBeChecked();
    expect(screen.getByRole("button", { name: "Bắt đầu" })).toBeEnabled();
    await user.click(oddOneOut);
    expect(screen.getByRole("button", { name: "Bắt đầu" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Chọn ít nhất một loại câu hỏi.");
    await user.click(minimalPair);
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(screen.getByRole("heading", { name: /Từ nào chứa âm/ })).toBeVisible();
  });

  it("reads the three examples with browser speech synthesis", async () => {
    const speak = vi.fn();
    vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak });
    vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
    const user = userEvent.setup();
    render(<IpaLab />);
    const card = screen.getByText("/iː/", { selector: "strong" }).closest("article");
    await user.click(within(card!).getByRole("button", { name: "Nghe từ mẫu" }));
    expect(speak).toHaveBeenCalledOnce();
    expect(speak.mock.calls[0][0].text).toBe("see, green, tea");
  });
});
