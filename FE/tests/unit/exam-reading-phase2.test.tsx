import { act, render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { b1b2Part6Sets, ieltsSets, multiSets, phase2ReadingSets } from "@/features/reading/exam-reading-sets";
import { groupOptions, paragraphLetter, romanNumeral, timedMinutes, type IeltsGroup, type TextItem } from "@/features/reading/exam-reading";
import { readingExamCopy } from "@/i18n/reading-exam";
import { readingPhase2Copy } from "@/i18n/reading-exam-phase2";

const e = readingExamCopy.vi; const p = readingPhase2Copy.vi;
type User = ReturnType<typeof userEvent.setup>;
const goToStep = (user: User, n: number) => user.click(screen.getByRole("button", { name: new RegExp(`^Câu ${n}(,|$)`) }));
async function openLibrary(user: User) {
  render(<LocaleProvider><ReadingPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: p.phase2 }));
}
async function open(title: string, timed = false, user = userEvent.setup()) {
  await openLibrary(user);
  const set = phase2ReadingSets.find(item => item.title === title)!;
  await user.click(screen.getByRole("button", { name: timed ? `${p.timed(timedMinutes(set))}: ${title}` : `Bắt đầu đọc: ${title}` }));
  return user;
}
const group = (n: number) => screen.getByRole("group", { name: new RegExp(`^${n}\\.`) });
const choose = (user: User, n: number, optionIndex: number) => user.click(within(group(n)).getAllByRole("radio")[optionIndex]);
afterEach(() => { vi.useRealTimers(); });

it("lists the B1–B2 sets in their own collection with a task-type filter and a timed start", async () => {
  const user = userEvent.setup(); await openLibrary(user);
  expect(screen.getByRole("heading", { name: p.phase2Title })).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /^Bắt đầu đọc:/ })).toHaveLength(phase2ReadingSets.length);
  expect(screen.getAllByRole("button", { name: /^Bấm giờ · \d+ phút:/ })).toHaveLength(phase2ReadingSets.length);
  await user.click(screen.getByRole("radio", { name: p.filters.ielts }));
  expect(screen.getAllByRole("button", { name: /^Bắt đầu đọc:/ })).toHaveLength(ieltsSets.length);
  await user.click(screen.getByRole("radio", { name: "B2" }));
  expect(screen.getAllByRole("button", { name: /^Bắt đầu đọc:/ })).toHaveLength(ieltsSets.filter(set => set.level === "B2").length);
  // The A1–A2+ collection keeps only its own sets.
  await user.click(screen.getByRole("radio", { name: e.starter }));
  expect(screen.queryByRole("button", { name: `Bắt đầu đọc: ${ieltsSets[0].title}` })).toBeNull();
});

it("Part 6: the inserted sentence is filled in and highlighted on its own after checking", async () => {
  const set = b1b2Part6Sets[0]; const user = await open(set.title);
  for (const [index, blank] of set.blanks.entries()) { await goToStep(user, index + 1); await choose(user, index + 1, blank.correctIndex); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: /4\/4$/ })).toHaveFocus();
  const n = set.blanks.findIndex(blank => blank.point === "sentence") + 1; const sentence = set.blanks[n - 1].options[set.blanks[n - 1].correctIndex];
  expect(document.getElementById(`evidence-${n}`)!.textContent).toContain(`(${n}) ${sentence}`);
  expect(screen.getAllByText(`${e.testedPoint}: ${e.points.sentence}`)).toHaveLength(1);
});

it("Part 7 multiple texts: labels each text and says which text proves each answer, both ways", async () => {
  const set = multiSets[1]; const user = await open(set.title);
  for (const [index] of set.passages.entries()) expect(screen.getByRole("heading", { name: new RegExp(`^Văn bản ${index + 1} ·`) })).toBeInTheDocument();
  for (const [index, question] of set.questions.entries()) { await goToStep(user, index + 1); await choose(user, index + 1, question.correctIndex); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  const linked = set.questions.findIndex(question => question.evidence.length === 2); const n = linked + 1;
  const review = document.getElementById(`exam-review-${n}`)!;
  for (const ref of set.questions[linked].evidence) expect(review.textContent).toContain(`${p.textSays(ref.passage + 1)}: “${ref.text}”`);
  await user.click(within(review).getByRole("button", { name: e.showEvidence }));
  expect(document.getElementById(`evidence-${n}`)).toHaveAttribute("data-active");
  expect(document.getElementById(`evidence-${n}-2`)).not.toBeNull();
  await user.click(screen.getAllByRole("button", { name: e.goToQuestion(n) })[0]);
  expect(review.querySelector("h3")).toHaveFocus();
});

it("IELTS: lettered paragraphs, headings by tap, typed gaps with a word limit and Not Given without evidence", async () => {
  const set = ieltsSets[0]; const user = await open(set.title);
  expect(screen.getByText(paragraphLetter(0), { selector: "strong" })).toBeInTheDocument();
  let n = 0;
  for (const item of set.groups) for (const [index, entry] of item.items.entries()) {
    n++; await goToStep(user, n);
    if (item.type === "completion") {
      const box = screen.getByRole("textbox", { name: p.typeAnswer });
      // The first gap is answered with too many words: it must be marked wrong with the limit message.
      await user.type(box, index === 0 ? `${(entry as TextItem).accepted[0]} and more words` : (entry as TextItem).accepted[0].toUpperCase());
    } else {
      if (item.type === "headings" && index === 0) expect(within(group(n)).getByText(`${romanNumeral(0)} ${item.headings[0]}`)).toBeInTheDocument();
      await choose(user, n, (entry as { answer: number }).answer);
    }
  }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: new RegExp(`${n - 1}/${n}$`) })).toHaveFocus();
  expect(screen.getAllByText(p.overLimit)).toHaveLength(1);
  const tfng = set.groups.find(item => item.type === "tfng") as Extract<IeltsGroup, { type: "tfng" | "ynng" }>;
  const notGiven = tfng.items.filter(item => groupOptions(set, tfng)[item.answer] === "Not Given");
  expect(screen.getAllByText(e.notGiven)).toHaveLength(notGiven.length);
});

it("IELTS completion shows the table with numbered gaps and the learner's answers in place", async () => {
  const set = ieltsSets.find(item => item.groups.some(entry => entry.type === "completion" && entry.context?.kind === "table"))!;
  const user = await open(set.title);
  let first = 1; for (const item of set.groups) { if (item.type === "completion" && item.context?.kind === "table") break; first += item.items.length; }
  await goToStep(user, first);
  const table = screen.getByRole("table");
  expect(within(table).getByText(`(${first}) ____`)).toBeInTheDocument();
  await user.type(screen.getByRole("textbox", { name: p.typeAnswer }), "hello");
  expect(within(table).getByText(`(${first}) hello`)).toBeInTheDocument();
});

it("timed mode counts down, warns and checks the answers when the time is up", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  const set = b1b2Part6Sets[1]; await open(set.title, true, user);
  const minutes = timedMinutes(set);
  expect(screen.getByText(`${minutes}:00`)).toBeInTheDocument();
  expect(screen.getByText(p.timedNote(minutes, 4, "toeic"))).toBeInTheDocument();
  // Timed mode may be submitted early with unanswered questions.
  expect(screen.getByRole("button", { name: p.submitNow })).toBeEnabled();
  await choose(user, 1, set.blanks[0].correctIndex);
  await act(async () => { vi.advanceTimersByTime(minutes * 30 * 1000); });
  expect(screen.getByText(p.warnings.half)).toBeInTheDocument();
  await act(async () => { vi.advanceTimersByTime(minutes * 30 * 1000 + 1000); });
  expect(screen.getByText(p.timeUp)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /1\/4$/ })).toBeInTheDocument();
  expect(screen.getAllByText(p.noAnswer)).toHaveLength(3);
});
