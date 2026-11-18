import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { listeningLessons } from "@/features/listening/catalog";
import { gapFillExercises, gapParts, matchesGapFill } from "@/features/listening/gap-fill";
import { mockListeningMedia } from "../fixtures/listening-media";
let media: ReturnType<typeof mockListeningMedia>;
beforeEach(() => { media = mockListeningMedia(); });
it("has exactly ten grounded questions and masks exactly one word in each gap", () => {
 for (const lesson of listeningLessons) {
  expect(lesson.questions).toHaveLength(5); const gaps=gapFillExercises[lesson.id]; expect(gaps).toHaveLength(5);
  for (const q of lesson.questions) { expect(lesson.script).toContain(q.evidence); expect(q.options).toHaveLength(3); }
  for (const item of gaps) { expect(lesson.script).toContain(item.clip); const parts=gapParts(item); expect(parts.before+item.answer+parts.after).toBe(item.sentence); expect(item.sentence.toLowerCase().split(item.answer.toLowerCase())).toHaveLength(2); expect(matchesGapFill(item.answer.toUpperCase()+"!",item)).toBe(true); expect(matchesGapFill("a".repeat(81),item)).toBe(false); }
 }
});
it("replays gaps in one shared recording, switches clips and grades/retries without persistence", async () => {
 const user=userEvent.setup(), lesson=listeningLessons[0]; render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
 await user.click(screen.getByRole("button",{name:`Nghe điền từ: ${lesson.title}`}));
 await user.click(screen.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ }));
 const gap=screen.getByRole("region",{name:"Điền từ còn thiếu · 5"}); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
 // One gap per step (UI-010): the navigator numbers continue after the five choice questions.
 const goTo=(n:number)=>user.click(within(gap).getByRole("button",{name:new RegExp(`^Câu ${n}(,|$)`)}));
 expect(within(gap).getAllByRole("textbox")).toHaveLength(1); expect(within(gap).getByText("Câu 6 (1/5)")).toBeInTheDocument();
 await goTo(8); await user.click(within(gap).getByRole("button",{name:"Nghe lại đoạn này 8"})); expect(media.audio().currentTime).toBe(lesson.audio.cues[2].start);
 expect(within(gap).getByRole("button",{name:"Nghe lại đoạn này 8"})).toBeDisabled();
 await goTo(10); await user.click(within(gap).getByRole("button",{name:"Nghe lại đoạn này 10"})); expect(media.audio().currentTime).toBe(lesson.audio.cues[4].start);
 for(const [i,item] of gapFillExercises[lesson.id].entries()) { await goTo(6+i); await user.type(within(gap).getByRole("textbox"),i===1 ? "wrong" : item.answer.toUpperCase()); }
 expect(within(gap).getByRole("button",{name:"Câu 7, đã trả lời"})).toBeInTheDocument();
 await user.click(within(gap).getByRole("button",{name:"Kiểm tra phần điền từ"})); expect(within(gap).getByRole("heading",{name:"Đã xong lượt nghe điền từ: 4/5"})).toHaveFocus();
 const inputs=within(gap).getAllByRole("textbox"); expect(inputs).toHaveLength(5); for (const input of inputs) expect(input).toHaveAttribute("readonly");
 await user.click(within(gap).getByRole("button",{name:"Luyện lại"})); const first=within(gap).getByRole("textbox"); expect(first).toHaveValue("");
 fireEvent.change(first,{target:{value:"a".repeat(100)}});expect(first).toHaveValue("a".repeat(80));expect(fetch).not.toHaveBeenCalled(); expect(localStorage.length).toBe(0);
});
