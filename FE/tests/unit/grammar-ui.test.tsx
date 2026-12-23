import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GrammarPractice } from "@/features/grammar/grammar-practice";
import { rememberPathTarget, resetPathReturn } from "@/components/path-return";
import { allGrammarPoints as grammarPoints, phase2GrammarPoints } from "@/features/grammar/points";
import { grammarCopy } from "@/i18n/grammar";

const renderGrammar = () => render(<LocaleProvider><GrammarPractice /></LocaleProvider>);

it("offers Easy and Advanced only for points with Advanced drills and keeps the chosen set through results and retry", async () => {
  const user = userEvent.setup();
  for (const locale of ["en", "vi", "es"] as const) {
    expect(grammarCopy[locale].difficulty.length).toBeGreaterThan(0);
    expect(grammarCopy[locale].easy.length).toBeGreaterThan(0);
    expect(grammarCopy[locale].advanced.length).toBeGreaterThan(0);
  }
  renderGrammar();
  await user.click(screen.getByRole("button", { name: "Mở: In / on / at chỉ thời gian" }));
  const picker = screen.getByRole("group", { name: "Chọn độ khó" });
  expect(within(picker).getByRole("button", { name: "Dễ 8 bài tập" })).toBeVisible();
  await user.click(within(picker).getByRole("button", { name: "Nâng cao 8 bài tập" }));
  await user.click(screen.getByRole("button", { name: "Luyện tập" }));
  expect(screen.getByText(/The train left/)).toBeVisible();
  await user.click(screen.getByRole("radio", { name: "in time / on time" }));
  await user.click(screen.getByRole("button", { name: "Kiểm tra" }));
  const feedback = screen.getByRole("heading", { name: "Chưa đúng" }).closest("section")!;
  expect(feedback).toHaveTextContent("In time là kịp cho một việc");
  expect(feedback).toHaveTextContent("Tàu chạy đúng lịch");
  await user.click(screen.getByRole("button", { name: /^Tiếp/ }));
  for (let index = 1; index < 8; index++) await user.click(screen.getByRole("button", { name: "Bỏ qua" }));
  expect(screen.getByRole("heading", { name: "Kết quả: Đúng 0/8 câu" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Làm lại các câu sai" }));
  expect(screen.getByText(/The train left/)).toBeVisible();
  for (let index = 0; index < 8; index++) await user.click(screen.getByRole("button", { name: "Bỏ qua" }));
  await user.click(screen.getByRole("button", { name: "Quay lại quy tắc" }));
  await user.click(screen.getByRole("group", { name: "Chọn độ khó" }).querySelector("button")!);
  await user.click(screen.getByRole("button", { name: "Luyện tập" }));
  expect(screen.getByText("The shop closes ___ 9 p.m.")).toBeVisible();
});

it("lists every point, filters by level and search, and opens a rule page", async () => {
  const user = userEvent.setup();
  renderGrammar();
  expect(screen.getByRole("heading", { level: 1, name: "Ngữ pháp A1–B2" })).toBeVisible();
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
  expect(within(feedback).getAllByText("is").length).toBeGreaterThan(0);
  expect(feedback).toHaveTextContent("My brother = he nên dùng is.");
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
  await user.click(screen.getByRole("radio", { name: "My parents is" })); await check();
  expect(screen.getByText("My parents are very kind to our neighbours.")).toBeVisible(); await next();
  await user.click(screen.getByRole("radio", { name: "My uncle" })); await check();
  await user.click(screen.getByRole("button", { name: "Xem kết quả" }));

  expect(screen.getByRole("heading", { name: "Kết quả: Đúng 5/8 câu" })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Làm lại các câu sai" }));
  expect(screen.getByText("Câu 1/3")).toBeVisible();
});

it("lists the reviewed B1–B2 points and checks a sentence-transformation drill locally (GRAMMAR-002)", async () => {
  const user = userEvent.setup();
  renderGrammar();
  await user.click(screen.getByRole("radio", { name: "B1" }));
  expect(screen.getAllByRole("button", { name: /^Mở:/ })).toHaveLength(phase2GrammarPoints.filter(point => point.cefr === "B1").length);
  await user.click(screen.getByRole("radio", { name: "B2" }));
  expect(screen.getAllByRole("button", { name: /^Mở:/ })).toHaveLength(phase2GrammarPoints.filter(point => point.cefr === "B2").length);
  await user.click(screen.getByRole("button", { name: "Mở: Câu điều kiện hỗn hợp" }));
  expect(screen.getByRole("heading", { level: 1, name: "Câu điều kiện hỗn hợp" })).toHaveFocus();
  expect(screen.queryByText("Bản nháp: đang chờ giáo viên duyệt")).toBeNull();
  await user.click(screen.getByRole("button", { name: /Luyện tập · 10 bài tập/ }));
  const point = phase2GrammarPoints.find(entry => entry.id === "grammar.b2.mixed-conditionals")!;
  const next = () => user.click(screen.getByRole("button", { name: /^Tiếp|Xem kết quả/ }));
  // Walk to the first transformation drill by answering the earlier ones correctly.
  const first = point.drills.findIndex(drill => drill.mode === "transform");
  for (const drill of point.drills.slice(0, first)) {
    const body = drill.item.body;
    if (body.kind === "choice") await user.click(screen.getAllByRole("radio")[body.answer]);
    else if (body.kind === "gap") await user.type(screen.getByRole("textbox"), body.accepted[0]);
    else if (body.kind === "order") for (const word of body.accepted[0]) { const used = new Set<HTMLElement>(); const tile = screen.getAllByRole("button", { name: `Thêm “${word}”` }).find(button => !used.has(button) && !(button as HTMLButtonElement).disabled); if (tile) await user.click(tile); }
    await user.click(screen.getByRole("button", { name: "Kiểm tra" })); await next();
  }
  expect(screen.getByRole("heading", { name: "Viết lại câu" })).toBeVisible();
  expect(screen.getByText("Hoàn thành câu thứ hai sao cho nghĩa giống câu thứ nhất.")).toBeVisible();
  await user.type(screen.getByRole("textbox"), "had studied");
  await user.click(screen.getByRole("button", { name: "Kiểm tra" }));
  expect(screen.getByRole("heading", { name: "Chính xác" })).toBeVisible();
});

// Drill explanations in Vietnamese carry glossary terms in bold (batch marking of the explanations).
import { allGrammarPoints } from "@/features/grammar/points";
import { viGrammarTerms } from "@/features/grammar/glossary";
describe("Vietnamese explanation glossary", () => {
  it("matches a grammar term in most drill explanations and never lists a term twice", () => {
    const whys = allGrammarPoints.flatMap(point => point.drills.map(drill => drill.item.explanation.vi));
    const hit = whys.filter(text => viGrammarTerms.some(term => text.toLowerCase().includes(term))).length;
    expect(whys.length).toBeGreaterThan(400);
    expect(hit / whys.length).toBeGreaterThan(0.6);
    expect(new Set(viGrammarTerms).size).toBe(viGrammarTerms.length);
  });
});

it("offers the way back to the learning path only for a point opened from it, in the lesson and on the results", async () => {
  const user = userEvent.setup();
  resetPathReturn();
  renderGrammar();
  await user.click(screen.getByRole("button", { name: "Mở: Động từ to be" }));
  expect(screen.queryByRole("link", { name: "Về lộ trình" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Tất cả ngữ pháp" }));
  rememberPathTarget("toeic", "grammar", "grammar.a1.to-be");
  await user.click(screen.getByRole("button", { name: "Mở: Động từ to be" }));
  expect(screen.getByRole("link", { name: "Về lộ trình" })).toHaveAttribute("href", "/home/toeic-path");
  await user.click(screen.getByRole("button", { name: /Luyện tập · 8 bài tập/ }));
  for (let step = 0; step < 8; step++) await user.click(screen.getByRole("button", { name: "Bỏ qua" }));
  expect(await screen.findByRole("heading", { name: "Tiếp theo trong lộ trình" })).toBeVisible();
  resetPathReturn();
});
