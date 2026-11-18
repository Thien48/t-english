import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { toeicListeningSets } from "@/features/listening/toeic-listening";
import { listeningToeicCopy } from "@/i18n/listening-toeic";

const x = listeningToeicCopy.vi;
let spoken: SpeechSynthesisUtterance[] = [];
beforeEach(() => {
  spoken = [];
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; pitch = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [], speak: vi.fn((value: SpeechSynthesisUtterance) => { spoken.push(value); }) });
});
const finishCurrent = () => act(() => { const u = spoken.at(-1)!; u.onstart?.(new Event("start") as SpeechSynthesisEvent); u.onend?.(new Event("end") as SpeechSynthesisEvent); });

const goToStep = (user: ReturnType<typeof userEvent.setup>, n: number) => user.click(screen.getByRole("button", { name: new RegExp(`^Câu ${n}(,|$)`) }));

it("keeps TOEIC listening content in exam shape", () => {
  expect(new Set(toeicListeningSets.map(s => s.part))).toEqual(new Set([2, 3, 4]));
  const positions = new Set<number>();
  for (const set of toeicListeningSets) {
    if (set.part === 2) for (const item of set.items) { expect(item.responses).toHaveLength(3); expect(new Set(item.responses).size).toBe(3); positions.add(item.correctIndex); }
    else {
      expect(set.questions).toHaveLength(3); expect(set.lines.length).toBeGreaterThan(2);
      for (const q of set.questions) { expect(q.options).toHaveLength(4); expect(new Set(q.options).size).toBe(4); positions.add(q.correctIndex); for (const e of Object.values(q.explanation)) expect(e.length).toBeGreaterThan(10); }
    }
  }
  expect(positions.size).toBeGreaterThanOrEqual(3);
});
it("plays a Part 2 question then its three responses in order, hiding response text until checked", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: x.toeic })); expect(screen.getByRole("heading", { name: x.title })).toBeInTheDocument();
  const set = toeicListeningSets[0]; if (set.part !== 2) throw new Error("fixture");
  await user.click(screen.getByRole("button", { name: `Bắt đầu nghe: ${set.title}` }));
  const first = screen.getByRole("group", { name: `${x.question} 1` });
  expect(within(first).queryByText(set.items[0].responses[0], { exact: false })).toBeNull();
  await user.click(within(first).getByRole("button", { name: `${x.playItem} 1` }));
  expect(spoken[0].text).toBe(set.items[0].prompt);
  for (let i = 0; i < 3; i++) { finishCurrent(); expect(spoken.at(-1)!.text).toBe(`${"ABC"[i]}. ${set.items[0].responses[i]}`); }
  finishCurrent(); expect(spoken).toHaveLength(4);
  for (const [index, item] of set.items.entries()) { await goToStep(user, index + 1); await user.click(within(screen.getByRole("group", { name: `${x.question} ${index + 1}` })).getAllByRole("radio")[item.correctIndex]); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: new RegExp(`${set.items.length}/${set.items.length}`) })).toHaveFocus();
  expect(screen.getAllByText(set.items[0].responses[0], { exact: false }).length).toBeGreaterThan(0);
});
it("shows the Part 3 transcript only after checking and reports unsupported speech", async () => {
  vi.stubGlobal("speechSynthesis", undefined); Reflect.deleteProperty(window, "speechSynthesis");
  const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: x.toeic }));
  const set = toeicListeningSets[1]; if (set.part === 2) throw new Error("fixture");
  await user.click(screen.getByRole("button", { name: `Bắt đầu nghe: ${set.title}` }));
  expect(screen.queryByText(x.transcriptAfter)).toBeNull();
  await user.click(screen.getByRole("button", { name: x.playScript })); expect(screen.getByRole("alert")).toBeInTheDocument();
  for (const [index, q] of set.questions.entries()) { await goToStep(user, index + 1); await user.click(within(screen.getByRole("group", { name: `${index + 1}. ${q.prompt}` })).getAllByRole("radio")[q.correctIndex]); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByText(x.transcriptAfter)).toBeInTheDocument();
});
