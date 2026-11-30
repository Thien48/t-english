import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GrammarPractice } from "@/features/grammar/grammar-practice";
import { grammarPoints } from "@/features/grammar/points";

const renderGrammar = () => render(<LocaleProvider><GrammarPractice /></LocaleProvider>);

it("lists every point, filters by level and search, and opens a rule page", async () => {
  const user = userEvent.setup();
  renderGrammar();
  expect(screen.getByRole("heading", { level: 1, name: "Ngữ pháp A1–A2" })).toBeVisible();
  expect(screen.getAllByRole("button", { name: /^Mở:/ })).toHaveLength(grammarPoints.length);
  await user.click(screen.getByRole("radio", { name: "A2" }));
  expect(screen.getAllByRole("button", { name: /^Mở:/ })).toHaveLength(grammarPoints.filter(point => point.cefr === "A2").length);
  await user.click(screen.getByRole("radio", { name: "Tất cả" }));
  await user.type(screen.getByRole("searchbox", { name: "Tìm ngữ pháp" }), "zzzz");
  expect(screen.getByText("Không có điểm ngữ pháp phù hợp.")).toBeVisible();
  await user.clear(screen.getByRole("searchbox", { name: "Tìm ngữ pháp" }));
  await user.type(screen.getByRole("searchbox", { name: "Tìm ngữ pháp" }), "present perfect");
  await user.click(screen.getByRole("button", { name: "Mở: Thì hiện tại hoàn thành" }));
  expect(screen.getByRole("heading", { level: 1, name: "Thì hiện tại hoàn thành" })).toHaveFocus();
  expect(screen.queryByText("Bản nháp: đang chờ giáo viên duyệt")).toBeNull(); // reviewed content has no draft badge
  expect(screen.getByRole("heading", { name: "Lỗi thường gặp" })).toBeVisible();
  expect(screen.getByText("I have seen him yesterday.")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Tất cả ngữ pháp" }));
  expect(screen.getByRole("button", { name: "Mở: Thì hiện tại hoàn thành" })).toHaveFocus();
});

it("checks all four drill types locally, explains answers and retries only the missed ones", async () => {
  const user = userEvent.setup();
  renderGrammar();
  await user.click(screen.getByRole("button", { name: "Mở: Động từ to be" }));
  await user.click(screen.getByRole("button", { name: /Luyện tập · 8 bài tập/ }));
  const check = () => user.click(screen.getByRole("button", { name: "Kiểm tra" }));
  const next = () => user.click(screen.getByRole("button", { name: /^Tiếp/ }));

  // 1 choice, answered wrongly: icon + text feedback, the right answer and the explanation.
  await check();
  expect(screen.getByRole("alert")).toHaveTextContent("Hãy trả lời hoặc bỏ qua câu này.");
  await user.click(screen.getByRole("radio", { name: "am" }));
  await check();
  const feedback = screen.getByRole("heading", { name: "Chưa đúng" }).closest("section")!;
  expect(within(feedback).getByText("is")).toBeVisible();
  expect(within(feedback).getByText("My brother = he nên dùng is.")).toBeVisible();
  await next();
  // 2–3 choice, answered correctly.
  await user.click(screen.getByRole("radio", { name: "Are" })); await check();
  expect(screen.getByRole("heading", { name: "Chính xác" })).toBeVisible(); await next();
  await user.click(screen.getByRole("radio", { name: "are" })); await check(); await next();
  // 4 gap fill ignores case and spacing.
  await user.type(screen.getByRole("textbox", { name: "Câu trả lời" }), "  AM ");
  await check();
  expect(screen.getByRole("heading", { name: "Chính xác" })).toBeVisible(); await next();
  // 5 skipped.
  await user.click(screen.getByRole("button", { name: "Bỏ qua" }));
  // 6 reorder with tiles.
  for (const word of ["Is", "your", "teacher", "from", "London?"]) await user.click(screen.getByRole("button", { name: `Thêm “${word}”` }));
  await check();
  expect(screen.getByRole("heading", { name: "Chính xác" })).toBeVisible(); await next();
  // 7 error correction shows the corrected sentence.
  await user.click(screen.getByRole("radio", { name: "is" })); await check();
  expect(screen.getByText("My parents are very kind.")).toBeVisible(); await next();
  await user.click(screen.getByRole("radio", { name: "He" })); await check();
  await user.click(screen.getByRole("button", { name: "Xem kết quả" }));

  expect(screen.getByRole("heading", { name: "Kết quả: Đúng 5/8 câu" })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Làm lại các câu sai" }));
  expect(screen.getByText("Câu 1/3")).toBeVisible();
});
