import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GuestProvider } from "@/features/guest/guest-context";
import { LocaleProvider } from "@/i18n/locale-provider";
import { TestsPractice } from "@/features/tests/tests-practice";

// TEST-001: checkpoint, mock, timers and error log as a learner uses them (Vietnamese interface).
const open = () => render(<LocaleProvider><GuestProvider><TestsPractice /></GuestProvider></LocaleProvider>);
const timerText = () => screen.getByText(/^\d+:\d{2}$/).textContent;

describe("tests page", () => {
  beforeEach(() => { window.history.replaceState(null, "", "/"); });

  it("runs a checkpoint, asks before finishing in practice, suggests next steps and fills the error log", async () => {
    const user = userEvent.setup();
    open();
    expect(screen.getAllByRole("button", { name: /^Làm checkpoint:/ })).toHaveLength(6);
    await user.click(screen.getByRole("button", { name: "Làm checkpoint: Checkpoint sau unit 4" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Câu 1/20" })).toBeVisible();
    expect(screen.queryByText(/Thời gian còn lại/)).toBeNull(); // checkpoints are not timed
    const radios = screen.queryAllByRole("radio");
    if (radios.length) await user.click(radios[0]); else await user.type(screen.getByRole("textbox"), "x");
    await user.click(screen.getByRole("button", { name: "Nộp bài" }));
    expect(screen.getByRole("heading", { name: "Nộp bài này?" })).toBeVisible();
    expect(screen.getByText("Còn 19 câu chưa trả lời.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Làm tiếp" }));
    expect(screen.queryByRole("heading", { name: "Nộp bài này?" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Nộp bài" }));
    await user.click(screen.getByRole("button", { name: "Có, nộp bài" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Kết quả" })).toHaveFocus();
    expect(screen.getByText(/^Đúng \d+\/20 câu$/)).toBeVisible();
    expect(screen.getByText("Gợi ý")).toBeVisible();
    expect(screen.getByText("Đây chỉ là gợi ý dựa trên một bài kiểm tra, không phải điểm số.")).toBeVisible();
    expect(screen.queryByText("Nhãn sẵn sàng")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Thêm tất cả câu sai vào sổ lỗi" }));
    expect(screen.getByRole("button", { name: "Mọi câu sai đã có trong sổ lỗi." })).toBeDisabled();
    await user.click(screen.getAllByRole("button", { name: "Về trang bài kiểm tra" })[0]);
    await user.click(screen.getByRole("button", { name: /^Sổ lỗi \(/ }));
    expect(screen.getByRole("heading", { name: "Sổ lỗi" })).toBeVisible();
    expect(screen.getByRole("radio", { name: "Dạng bài" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Điểm ngữ pháp" }));
    await user.click(screen.getByRole("button", { name: "Xóa sổ lỗi" }));
    expect(screen.getByText("Chưa có gì. Sau khi làm bài, hãy thêm các câu bạn làm sai.")).toBeVisible();
  });

  it("asks every checkpoint question in Vietnamese where the stem is not English content", async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole("button", { name: "Làm checkpoint: Checkpoint sau unit 4" }));
    let vocabulary = 0;
    for (let at = 1; at <= 20; at++) {
      expect(await screen.findByRole("heading", { level: 1, name: `Câu ${at}/20` })).toBeVisible();
      expect(screen.queryByText(/^What does “/)).toBeNull();
      const meaning = screen.queryByText(/^“.+” nghĩa là gì\?$/);
      if (meaning) { vocabulary++; expect(meaning).toHaveAttribute("lang", "vi"); }
      const bar = document.querySelector("[data-lesson-action-bar]")!;
      const primary = bar.querySelectorAll("button[data-action=primary]");
      expect(primary).toHaveLength(1);
      expect(primary[0]).toBeEnabled();
      expect(primary[0]).toBe(at < 20 ? bar.querySelector("button:last-child") : bar.querySelector("button:nth-child(2)"));
      if (at < 20) await user.click(screen.getByRole("button", { name: /^Tiếp/ }));
    }
    expect(vocabulary).toBe(8);
  });

  it("links the review lessons of a missed question", async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole("button", { name: "Làm checkpoint: Checkpoint sau unit 8" }));
    await screen.findByRole("heading", { level: 1, name: "Câu 1/20" });
    await user.click(screen.getByRole("button", { name: "Nộp bài" }));
    await user.click(screen.getByRole("button", { name: "Có, nộp bài" }));
    const review = await screen.findByRole("heading", { name: "Các câu cần xem lại" });
    const links = within(review.closest("section")!).getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link.getAttribute("href")).toMatch(/^\/guest\/(grammar\?point=grammar\.|unit-words\?unit=\d+)/);
  });
});

describe("mock test timers", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] }); });
  afterEach(() => { vi.useRealTimers(); });

  async function startMock(user: ReturnType<typeof userEvent.setup>, mode: "Luyện tập" | "Thi", section: "Chỉ phần Đọc" | "Chỉ phần Nghe") {
    open();
    await user.click(screen.getByRole("button", { name: "Thi thử" }));
    await user.click(screen.getByRole("radio", { name: mode }));
    await user.click(screen.getByRole("radio", { name: section }));
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
    await screen.findByText(/Thời gian còn lại/);
  }

  it("practice mode: the timer can be paused, warns in text and never submits by itself", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await startMock(user, "Luyện tập", "Chỉ phần Đọc");
    expect(timerText()).toBe("15:00");
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(timerText()).toBe("14:57");
    await user.click(screen.getByRole("button", { name: "Tạm dừng đồng hồ" }));
    expect(screen.getByText("Đồng hồ đang tạm dừng")).toBeVisible();
    await act(async () => { vi.advanceTimersByTime(20_000); });
    expect(timerText()).toBe("14:57");
    await user.click(screen.getByRole("button", { name: "Tiếp tục đồng hồ" }));
    await act(async () => { vi.advanceTimersByTime(7 * 60_000 + 30_000); });
    expect(screen.getByText("Đã qua một nửa thời gian.")).toBeVisible();
    await act(async () => { vi.advanceTimersByTime(6 * 60_000 + 27_000); });
    expect(timerText()).toBe("1:00");
    expect(screen.getByText("Còn một phút.")).toBeVisible();
    await act(async () => { vi.advanceTimersByTime(70_000); });
    expect(screen.getByText("Hết giờ. Bạn có thể làm tiếp không bấm giờ hoặc nộp bài.")).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Kết quả" })).toBeNull();
  });

  it("exam mode: no pause, finishing needs no confirmation, and time running out submits", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await startMock(user, "Thi", "Chỉ phần Đọc");
    expect(screen.queryByRole("button", { name: "Tạm dừng đồng hồ" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Nộp bài" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Kết quả" })).toBeVisible();
    expect(screen.queryByText("Hết giờ. Bài của bạn đã được nộp.")).toBeNull();
    expect(screen.getByText("Nhãn sẵn sàng")).toBeVisible();
    expect(screen.getByText("Chưa")).toBeVisible();
    expect(screen.getAllByText(/không phải dự đoán điểm|không phải điểm hay band dự đoán/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Làm bài khác" }));
    await screen.findByText(/Thời gian còn lại/);
    await act(async () => { vi.advanceTimersByTime(15 * 60_000 + 1000); });
    expect(await screen.findByRole("heading", { level: 1, name: "Kết quả" })).toBeVisible();
    expect(screen.getByText("Hết giờ. Bài của bạn đã được nộp.")).toBeVisible();
  });

  it("runs Listening then Reading in sequence with a result per part and a self-assessment", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    open();
    await user.click(screen.getByRole("button", { name: "Thi thử" }));
    await user.click(screen.getByRole("radio", { name: "Thi" }));
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(await screen.findByRole("heading", { level: 1, name: /Phần 1\/2: Nghe · Câu 1\/14/ })).toBeVisible();
    expect(screen.getByRole("button", { name: "Phát âm thanh" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Nộp bài" }));
    expect(await screen.findByRole("heading", { level: 1, name: /Phần 2\/2: Đọc · Câu 1\/\d+/ })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Nộp bài" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Kết quả" })).toBeVisible();
    for (const part of ["TOEIC Part 2", "TOEIC Part 3", "TOEIC Part 4", "TOEIC Part 5", "TOEIC Part 6", "TOEIC Part 7"]) expect(screen.getByText(part)).toBeVisible();
    expect(screen.getByText("Tự đánh giá Nói và Viết")).toBeVisible();
    await waitFor(() => expect(screen.getAllByRole("radio")).toHaveLength(6));
    expect(screen.getByText(/Kết quả chỉ gồm số câu đúng|Gợi ý học tập của biên tập viên/)).toBeVisible();
  });
});

// TEST-002: the full-length IELTS test, opened from the course with the learner's variant.
describe("full IELTS test", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] }); });
  afterEach(() => { vi.useRealTimers(); window.history.replaceState(null, "", "/"); });

  it("opens with the course's variant, runs Reading in exam mode for 60 minutes and reports three sections without a band", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    window.history.replaceState(null, "", "/guest/tests?full=general_training");
    open();
    expect(await screen.findByRole("heading", { name: "Đề IELTS đầy đủ" })).toBeVisible();
    expect(screen.getByRole("radio", { name: "General Training" })).toBeChecked();
    expect(screen.getByText(/Không hiển thị band IELTS/)).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "Thi" }));
    await user.click(screen.getByRole("radio", { name: "Chỉ phần Đọc" }));
    await user.click(screen.getByRole("button", { name: "Làm đề đầy đủ" }));
    expect(await screen.findByRole("heading", { level: 1, name: /Câu 1\/40/ })).toBeVisible();
    expect(timerText()).toBe("60:00");
    expect(screen.getByText(/Đề IELTS đầy đủ · General Training · Thi/)).toBeVisible();
    expect(screen.getByText(/Bike repair shops in Kingsford/)).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "B Pedal Doctor" }));
    await act(async () => { vi.advanceTimersByTime(60 * 60_000); });
    expect(await screen.findByRole("heading", { level: 1, name: "Kết quả" })).toBeVisible();
    expect(screen.getByText("Đúng 1/40 câu")).toBeVisible();
    for (const part of ["Reading Section 1", "Reading Section 2", "Reading Section 3"]) expect(screen.getByText(part)).toBeVisible();
    expect(screen.getByText("Nhãn sẵn sàng")).toBeVisible();
    expect(screen.queryByText("Tự đánh giá Nói và Viết")).toBeNull();
  });

  it("Listening has 40 questions over four parts", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    open();
    await user.click(screen.getByRole("button", { name: "Đề IELTS đầy đủ" }));
    await user.click(screen.getByRole("radio", { name: "Chỉ phần Nghe" }));
    await user.click(screen.getByRole("button", { name: "Làm đề đầy đủ" }));
    expect(await screen.findByRole("heading", { level: 1, name: /Câu 1\/40/ })).toBeVisible();
    expect(timerText()).toBe("32:00");
    expect(screen.getByText("1. Name: Daniel ____")).toBeVisible();
  });
});
