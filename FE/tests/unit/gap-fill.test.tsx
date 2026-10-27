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
 await user.click(within(gap).getByRole("button",{name:"Nghe lại đoạn này 8"})); expect(media.audio().currentTime).toBe(lesson.audio.cues[2].start);
 expect(within(gap).getByRole("button",{name:"Nghe lại đoạn này 8"})).toBeDisabled();
 await user.click(within(gap).getByRole("button",{name:"Nghe lại đoạn này 10"})); expect(media.audio().currentTime).toBe(lesson.audio.cues[4].start);
 const inputs=within(gap).getAllByRole("textbox"); for(const [i,item] of gapFillExercises[lesson.id].entries()) await user.type(inputs[i],i===1 ? "wrong" : item.answer.toUpperCase());
 await user.click(within(gap).getByRole("button",{name:"Kiểm tra phần điền từ"})); expect(within(gap).getByRole("heading",{name:"Đã xong lượt nghe điền từ: 4/5"})).toHaveFocus();
 expect(inputs[0]).toHaveAttribute("readonly"); await user.click(within(gap).getByRole("button",{name:"Luyện lại"})); expect(inputs[0]).toHaveValue("");
 fireEvent.change(inputs[0],{target:{value:"a".repeat(100)}});expect(inputs[0]).toHaveValue("a".repeat(80));expect(fetch).not.toHaveBeenCalled(); expect(localStorage.length).toBe(0);
});
