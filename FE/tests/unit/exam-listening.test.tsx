import { act, render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { dictationSets, formSets, photoSets, starterListeningSets } from "@/features/listening/exam-starter-sets";
import { listeningExamCopy } from "@/i18n/listening-exam";

const x = listeningExamCopy.vi;
let spoken: SpeechSynthesisUtterance[] = [];
let cancel = vi.fn();
beforeEach(() => {
  spoken = []; cancel = vi.fn();
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; pitch = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", { cancel, getVoices: () => [], speak: vi.fn((value: SpeechSynthesisUtterance) => { spoken.push(value); }) });
});
const finishCurrent = () => act(() => { const u = spoken.at(-1)!; u.onstart?.(new Event("start") as SpeechSynthesisEvent); u.onend?.(new Event("end") as SpeechSynthesisEvent); });
const goToStep = (user: ReturnType<typeof userEvent.setup>, n: number) => user.click(screen.getByRole("button", { name: new RegExp(`^Câu ${n}(,|$)`) }));
async function open(title: string) {
  const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: x.starter }));
  await user.click(screen.getByRole("button", { name: `Bắt đầu nghe: ${title}` }));
  return user;
}

it("lists every starter set under its own collection with a level filter", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: x.starter }));
  expect(screen.getByRole("heading", { name: listeningExamCopy.vi.starterTitle })).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /^Bắt đầu nghe:/ })).toHaveLength(starterListeningSets.length);
  await user.click(screen.getByRole("radio", { name: "A2+" }));
  expect(screen.getAllByRole("button", { name: /^Bắt đầu nghe:/ })).toHaveLength(starterListeningSets.filter(set => set.level === "A2+").length);
});

it("dictation: plays one sentence at a time, accepts digits or words, then shows what was said", async () => {
  const set = dictationSets[0]; const user = await open(set.title);
  expect(screen.getByText(x.dictationHint)).toBeInTheDocument();
  const play = screen.getByRole("button", { name: `${x.playItem} 1` });
  await user.click(play); expect(spoken.map(u => u.text)).toEqual([set.items[0].say]);
  await act(async () => { spoken[0].onstart?.(new Event("start") as SpeechSynthesisEvent); }); // one playback at a time: buttons are disabled while speaking
  expect(screen.getByRole("button", { name: `${x.playItem} 1` })).toBeDisabled();
  await finishCurrent();
  const answers = ["twelve", "15", "twenty five", "forty", "one hundred and five"];
  for (const [index, answer] of answers.entries()) {
    await goToStep(user, index + 1);
    await user.type(within(screen.getByRole("group", { name: new RegExp(`^${index + 1}\\.`) })).getByRole("textbox"), answer);
  }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: /5\/5$/ })).toHaveFocus();
  expect(screen.getByText(`“${set.items[0].say}”`, { exact: false })).toBeInTheDocument();
});

it("dictation: a wrong number is marked incorrect and the accepted answer is shown", async () => {
  const set = dictationSets[0]; const user = await open(set.title);
  for (const index of set.items.keys()) { await goToStep(user, index + 1); await user.type(within(screen.getByRole("group", { name: new RegExp(`^${index + 1}\\.`) })).getByRole("textbox"), index === 0 ? "13" : set.items[index].accepted[0]); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: /4\/5$/ })).toBeInTheDocument();
  expect(screen.getByText((_, element) => element?.tagName === "P" && element.textContent === `${x.accepted}: 12`)).toBeInTheDocument();
});

it("photographs: plays four lettered statements in order and hides their text until checking", async () => {
  const set = photoSets[0]; const item = set.items[0]; const user = await open(set.title);
  const first = screen.getByRole("group", { name: `1. ${x.photo}` });
  expect(within(first).getByRole("img", { name: `${x.sceneLabel} 1` })).toBeInTheDocument();
  expect(within(first).queryByText(item.statements[0], { exact: false })).toBeNull();
  await user.click(within(first).getByRole("button", { name: `${x.playStatements} 1` }));
  for (let i = 0; i < 4; i++) { expect(spoken.at(-1)!.text).toBe(`${"ABCD"[i]}. ${item.statements[i]}`); await finishCurrent(); }
  expect(spoken).toHaveLength(4);
  for (const [index, photo] of set.items.entries()) { await goToStep(user, index + 1); await user.click(within(screen.getByRole("group", { name: `${index + 1}. ${x.photo}` })).getAllByRole("radio")[photo.correctIndex]); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: /2\/2$/ })).toHaveFocus();
  expect(screen.getAllByText(item.statements[item.correctIndex], { exact: false }).length).toBeGreaterThan(0);
  expect(screen.getByText(item.description.vi, { exact: false })).toBeInTheDocument();
});

it("form completion: enforces the word limit, shows script evidence and the transcript", async () => {
  const set = formSets[0]; const user = await open(set.title);
  await user.click(screen.getByRole("button", { name: x.playRecording }));
  expect(spoken[0].text).toBe(set.lines[0].text);
  for (let i = 1; i < set.lines.length; i++) { await finishCurrent(); expect(spoken.at(-1)!.text).toBe(set.lines[i].text); }
  await finishCurrent();
  for (const [index, field] of set.fields.entries()) {
    await goToStep(user, index + 1);
    const input = within(screen.getByRole("group", { name: new RegExp(`^${index + 1}\\. ${field.label}`) })).getByRole("textbox");
    expect(input).toHaveAccessibleDescription(/NO MORE THAN|A NUMBER/);
    await user.type(input, index === 2 ? "monthly membership please" : field.accepted[0]);
  }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: /5\/6$/ })).toHaveFocus();
  expect(screen.getByText(x.overLimit, { exact: false })).toBeInTheDocument();
  expect(screen.getByText(`“${set.fields[2].evidence}”`)).toBeInTheDocument();
  await user.click(screen.getByText(listeningToeicTranscript())); expect(screen.getAllByText(set.lines[0].text).length).toBeGreaterThan(0);
});

it("keeps the form usable when speech is unsupported (transcript fallback) and stops speech on leaving", async () => {
  vi.stubGlobal("speechSynthesis", undefined); Reflect.deleteProperty(window, "speechSynthesis");
  const set = formSets[1]; const user = await open(set.title);
  await user.click(screen.getByRole("button", { name: x.playRecording })); expect(screen.getByRole("alert")).toBeInTheDocument();
  await user.type(within(screen.getByRole("group", { name: /^1\./ })).getByRole("textbox"), "Ahmed");
  await user.click(screen.getByRole("button", { name: "Về danh sách bài nghe" }));
  expect(screen.getByRole("heading", { name: x.starterTitle })).toBeInTheDocument();
});

it("cancels speech when the learner leaves a playing set", async () => {
  const set = dictationSets[1]; const user = await open(set.title);
  await user.click(screen.getByRole("button", { name: `${x.playItem} 1` }));
  cancel.mockClear(); await user.click(screen.getByRole("button", { name: "Về danh sách bài nghe" }));
  expect(cancel).toHaveBeenCalled();
});

function listeningToeicTranscript() { return "Lời thoại"; }
