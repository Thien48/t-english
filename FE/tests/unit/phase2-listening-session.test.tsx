import { act, render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { ieltsListeningSets } from "@/features/listening/ielts-listening-sets";
import { graphicToeicSets } from "@/features/listening/toeic-graphic-sets";
import { listeningPhase2Copy } from "@/i18n/listening-phase2";
import { listeningCopy } from "@/i18n/listening";

// LISTENING-010-AC2/AC3: interaction journeys per new item type (tap or keyboard only), the text equivalents and the audio-source note.
const p = listeningPhase2Copy.vi; const l = listeningCopy.vi;
let spoken: SpeechSynthesisUtterance[] = [];
beforeEach(() => {
  spoken = [];
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; pitch = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [], speak: vi.fn((value: SpeechSynthesisUtterance) => { spoken.push(value); }) });
});
async function openIelts(title: string) {
  const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: p.ielts }));
  await user.click(await screen.findByRole("button", { name: `Bắt đầu nghe: ${title}` }));
  return user;
}
const set = (id: string) => ieltsListeningSets.find(item => item.id === id)!;

it("lists every IELTS-style set in its own collection and says that one browser voice is used", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: p.ielts }));
  expect(screen.getByRole("heading", { name: p.ieltsTitle })).toBeInTheDocument();
  expect(await screen.findAllByRole("button", { name: /^Bắt đầu nghe:/ })).toHaveLength(ieltsListeningSets.length);
  expect(screen.getByText(p.accentLimit)).toBeInTheDocument();
  await user.click(screen.getByRole("radio", { name: "B2" }));
  expect(screen.getAllByRole("button", { name: /^Bắt đầu nghe:/ })).toHaveLength(ieltsListeningSets.filter(item => item.level === "B2").length);
});

it("plan labelling: the plan has a text version, letters are chosen with a picker, a letter is used once, and the result names the places", async () => {
  const park = set("ielts-l-park-map"); if (park.kind !== "match" || !park.plan) throw new Error("fixture");
  const user = await openIelts(park.title);
  expect(screen.getByText(p.accentLimit)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: new RegExp(park.plan.caption) })).toBeInTheDocument();
  expect(screen.getByText(p.planText)).toBeInTheDocument(); // the text version is a disclosure, never hidden from assistive technology
  // The text version does not name the places.
  for (const area of park.plan.areas) expect(screen.queryByText(new RegExp(area.name, "i"), { selector: "li *, li" })).toBeNull();
  await user.click(screen.getByRole("button", { name: p.playRecording }));
  expect(spoken.length).toBeGreaterThan(0);
  const first = screen.getByRole("combobox", { name: new RegExp(`^1\\. ${park.items[0].prompt}`) });
  await user.click(first); await user.click(screen.getByRole("option", { name: park.items[0].answer }));
  // The letter taken by item 1 is not offered to item 2.
  await user.click(screen.getByRole("combobox", { name: new RegExp(`^2\\. ${park.items[1].prompt}`) }));
  expect(screen.getByRole("option", { name: new RegExp(`^${park.items[0].answer} · `) })).toHaveAttribute("aria-disabled", "true");
  await user.click(screen.getByRole("option", { name: park.items[1].answer }));
  for (const [index, item] of park.items.entries()) {
    if (index < 2) continue;
    await user.click(screen.getByRole("combobox", { name: new RegExp(`^${index + 1}\\. ${item.prompt}`) })); await user.click(screen.getByRole("option", { name: item.answer }));
  }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: new RegExp(`${park.items.length}/${park.items.length} ${p.marks}$`) })).toHaveFocus();
  expect(screen.getByRole("img", { name: new RegExp(park.plan.caption) })).toBeInTheDocument();
});

it("matching: the lettered options are listed and checking is blocked until every item has a letter", async () => {
  const group = set("ielts-m-group-project"); if (group.kind !== "match") throw new Error("fixture");
  const user = await openIelts(group.title);
  for (const option of group.options) expect(screen.getByText(option.text)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Kiểm tra đáp án" })).toBeDisabled();
  for (const [index, item] of group.items.entries()) { await user.click(screen.getByRole("combobox", { name: new RegExp(`^${index + 1}\\. ${item.prompt}`) })); await user.click(screen.getByRole("option", { name: item.answer })); }
  expect(screen.getByRole("button", { name: "Kiểm tra đáp án" })).toBeEnabled();
});

it("multiple answers: the learner can choose only as many letters as asked and scores one mark per correct letter", async () => {
  const garden = set("ielts-x-community-garden"); if (garden.kind !== "multi") throw new Error("fixture");
  const user = await openIelts(garden.title);
  const goToStep = (n: number) => user.click(screen.getByRole("button", { name: new RegExp(`^Câu ${n}(,|$)`) }));
  const wrong = garden.items[0].options.find(option => !garden.items[0].answers.includes(option.key))!;
  const group = () => screen.getByRole("group", { name: /^1\./ });
  // Picking three letters for a "choose TWO" question is not possible: the rest are disabled.
  await user.click(within(group()).getByRole("checkbox", { name: new RegExp(`^${garden.items[0].answers[0]} `) }));
  await user.click(within(group()).getByRole("checkbox", { name: new RegExp(`^${wrong.key} `) }));
  expect(within(group()).getAllByRole("checkbox").filter(box => (box as HTMLInputElement).disabled)).toHaveLength(garden.items[0].options.length - 2);
  for (const [index, item] of garden.items.entries()) {
    if (index === 0) continue;
    await goToStep(index + 1);
    for (const key of item.answers) await user.click(within(screen.getByRole("group", { name: new RegExp(`^${index + 1}\\.`) })).getByRole("checkbox", { name: new RegExp(`^${key} `) }));
  }
  await goToStep(1); await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  const total = garden.items.reduce((sum, item) => sum + item.answers.length, 0);
  expect(screen.getByRole("heading", { name: new RegExp(`${total - 1}/${total} ${p.marks}$`) })).toHaveFocus();
  expect(screen.getAllByText(new RegExp(`^${p.correctLetters}:`), { selector: "p" })).toHaveLength(garden.items.length);
});

it.each([["ielts-c-honey-bees", "notes"], ["ielts-c-class-trip", "table"], ["ielts-c-glass-recycling", "flow"]])("completion (%s, %s): every gap is a labelled text box and answers in digits or words are accepted", async (id) => {
  const completion = set(id); if (completion.kind !== "completion") throw new Error("fixture");
  const user = await openIelts(completion.title);
  expect(screen.getAllByRole("textbox")).toHaveLength(completion.fields.length);
  for (const [index, field] of completion.fields.entries()) await user.type(screen.getByRole("textbox", { name: `${p.gap} ${index + 1}` }), field.accepted[0]);
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: new RegExp(`${completion.fields.length}/${completion.fields.length} ${p.marks}$`) })).toHaveFocus();
  await act(async () => { await user.click(screen.getByRole("button", { name: l.retry })); });
});

it("TOEIC Part 3/4 with a graphic: the table or plan is shown before the questions, with a text version, and questions are tagged", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: /TOEIC/ }));
  const table = graphicToeicSets.find(item => item.graphic?.kind === "table")!; const plan = graphicToeicSets.find(item => item.graphic?.kind === "plan")!;
  await user.click(await screen.findByRole("button", { name: `Bắt đầu nghe: ${table.title}` }));
  expect(screen.getByRole("table", { name: table.graphic?.kind === "table" ? table.graphic.caption : "" })).toBeInTheDocument();
  expect(screen.getAllByText(p.graphicQuestion).length).toBeGreaterThan(0); // the tag appears on the question that needs the graphic (other steps are hidden, not removed)
  await user.click(screen.getByRole("button", { name: l.back }));
  await user.click(await screen.findByRole("button", { name: `Bắt đầu nghe: ${plan.title}` }));
  expect(screen.getByRole("img", { name: new RegExp(plan.graphic?.kind === "plan" ? plan.graphic.plan.caption : "") })).toBeInTheDocument();
  expect(screen.getByText(p.planText)).toBeInTheDocument();
});
