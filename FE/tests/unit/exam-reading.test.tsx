import { render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { starterReadingSets as examReadingSets, part5Sets, part6Sets, tfngSets, noticeSets } from "@/features/reading/exam-reading-sets";
import { readingExamCopy } from "@/i18n/reading-exam";
import { optionLetter } from "@/i18n/reading-toeic";

const e = readingExamCopy.vi;
const goToStep = (user: ReturnType<typeof userEvent.setup>, n: number) => user.click(screen.getByRole("button", { name: new RegExp(`^Câu ${n}(,|$)`) }));
async function open(title: string) {
  const user = userEvent.setup(); render(<LocaleProvider><ReadingPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: e.starter }));
  await user.click(screen.getByRole("button", { name: `Bắt đầu đọc: ${title}` }));
  return user;
}
const choose = (user: ReturnType<typeof userEvent.setup>, index: number, optionIndex: number) =>
  user.click(within(screen.getByRole("group", { name: new RegExp(`^${index + 1}\\.`) })).getAllByRole("radio")[optionIndex]);

it("lists every starter set in its own collection and filters by level", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><ReadingPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: e.starter }));
  expect(screen.getByRole("heading", { name: e.starterTitle })).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /^Bắt đầu đọc:/ })).toHaveLength(examReadingSets.length);
  await user.click(screen.getByRole("radio", { name: "A2+" }));
  expect(screen.getAllByRole("button", { name: /^Bắt đầu đọc:/ })).toHaveLength(examReadingSets.filter(set => set.level === "A2+").length);
});

it("Part 5: single column, lettered options, names the tested point and the completed sentence", async () => {
  const set = part5Sets[0]; const user = await open(set.title);
  expect(screen.queryByRole("article")).toBeNull(); // no passage pane
  expect(screen.getByText(e.part5Hint)).toBeInTheDocument();
  for (const [index, item] of set.items.entries()) { await goToStep(user, index + 1); await choose(user, index, index === 0 ? (item.correctIndex + 1) % 4 : item.correctIndex); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: /9\/10$/ })).toHaveFocus();
  const first = set.items[0];
  const review = screen.getByRole("heading", { name: new RegExp(`^1\\.`) }).closest("article")!;
  expect(within(review).getByText(`${e.testedPoint}: ${e.points[first.point]}`)).toBeInTheDocument();
  expect(within(review).getByText(first.sentence.replace("____", first.options[first.correctIndex]), { exact: false })).toBeInTheDocument();
  expect(within(review).getByText(`${optionLetter(first.correctIndex)} ${first.options[first.correctIndex]}`)).toBeInTheDocument();
  for (const item of set.items) expect(screen.getAllByText(new RegExp(`${e.testedPoint}: ${e.points[item.point]}`)).length).toBeGreaterThan(0);
});

it("Part 6: shows numbered blanks, then the filled text with each blank's sentence highlighted", async () => {
  const set = part6Sets[0]; const user = await open(set.title);
  const passage = screen.getByRole("article");
  expect(within(passage).getByText(/\(1\) ____/)).toBeInTheDocument();
  expect(within(passage).queryAllByRole("mark")).toHaveLength(0);
  for (const [index, blank] of set.blanks.entries()) { await goToStep(user, index + 1); await choose(user, index, blank.correctIndex); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: /4\/4$/ })).toHaveFocus();
  const marks = Array.from(document.querySelectorAll("mark"));
  expect(marks).toHaveLength(4);
  expect(marks[0].textContent).toContain(`(1) ${set.blanks[0].options[set.blanks[0].correctIndex]}`);
  expect(document.querySelector("article")!.textContent).not.toContain("____");
});

it("T/F/NG: highlights evidence for True and False, none for Not Given, and links both ways", async () => {
  const set = tfngSets[0]; const user = await open(set.title);
  for (const [index, question] of set.questions.entries()) { await goToStep(user, index + 1); await choose(user, index, question.correctIndex); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  const withEvidence = set.questions.filter(question => question.evidence !== null);
  const notGiven = set.questions.filter(question => question.evidence === null);
  expect(document.querySelectorAll("mark")).toHaveLength(withEvidence.length);
  expect(screen.getAllByText(e.notGiven)).toHaveLength(notGiven.length);
  expect(screen.getAllByRole("button", { name: e.showEvidence })).toHaveLength(withEvidence.length);
  // Review → passage: the evidence mark is the active one and its link is focused.
  const firstIndex = set.questions.findIndex(question => question.evidence !== null);
  await user.click(screen.getAllByRole("button", { name: e.showEvidence })[0]);
  const mark = document.getElementById(`evidence-${firstIndex + 1}`)!;
  expect(mark).toHaveAttribute("data-active");
  expect(mark.textContent).toContain(set.questions[firstIndex].evidence);
  // Passage → review: the numbered link returns to that question's review.
  await user.click(screen.getByRole("button", { name: e.goToQuestion(firstIndex + 1) }));
  expect(document.getElementById(`exam-review-${firstIndex + 1}`)!.querySelector("h3")).toHaveFocus();
});

it("notices use True / False without letters and keep the session local", async () => {
  const set = noticeSets[0]; const user = await open(set.title);
  const first = screen.getByRole("group", { name: /^1\./ });
  expect(within(first).getAllByRole("radio")).toHaveLength(2);
  expect(within(first).queryByText(/^\(A\)/)).toBeNull();
  for (const [index, question] of set.questions.entries()) { await goToStep(user, index + 1); await choose(user, index, question.correctIndex); }
  await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
  expect(screen.getByRole("heading", { name: /4\/4$/ })).toHaveFocus();
});
