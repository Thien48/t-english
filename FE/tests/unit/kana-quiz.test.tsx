import { render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { buildRound, distractors, isTypedCorrect, kanaPool, ROUND_SIZE } from "@/features/japanese/kana-quiz";
import { JapaneseKana } from "@/features/japanese/japanese-kana";
import { LocaleProvider } from "@/i18n/locale-provider";
import { japaneseKanaCopy } from "@/i18n/japanese-kana";

const t = japaneseKanaCopy.vi;
const q = t.quiz;
const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const find = (hiragana: string) => kanaPool("all").find(kana => kana.hiragana === hiragana)!;

describe("kana quiz logic (JPN-010-AC1/AC2)", () => {
  it("builds 20 distinct questions with four distinct options and one right answer, for every group and script", () => {
    for (const group of ["basic", "voiced", "combo", "all"] as const) for (const script of ["hiragana", "katakana", "mixed"] as const) {
      const round = buildRound(script, group, [], ROUND_SIZE, seeded(7));
      expect(round).toHaveLength(Math.min(ROUND_SIZE, kanaPool(group).length));
      expect(new Set(round.map(question => question.kana.hiragana)).size).toBe(round.length);
      for (const question of round) {
        expect(new Set(question.options).size, question.shown).toBe(4);
        expect(question.options[question.answer]).toBe(question.kana.romaji);
        expect(question.shown).toBe(question.script === "katakana" ? question.kana.katakana : question.kana.hiragana);
        if (script !== "mixed") expect(question.script).toBe(script);
      }
    }
  });
  it("offers the look-alike partner as a distractor", () => {
    expect(distractors(find("し"), "シ", kanaPool("basic"), seeded(3))).toContain("tsu");
    expect(distractors(find("ぬ"), "ぬ", kanaPool("basic"), seeded(3))).toContain("me");
  });
  it("asks the kana missed earlier first", () => {
    const round = buildRound("hiragana", "basic", ["ぬ", "め"], ROUND_SIZE, seeded(5));
    expect(round.slice(0, 2).map(question => question.kana.hiragana).sort()).toEqual(["ぬ", "め"]);
  });
  it("accepts Hepburn and Kunrei spellings, ignoring case and spaces", () => {
    expect(isTypedCorrect(find("し"), "shi")).toBe(true);
    expect(isTypedCorrect(find("し"), " SI ")).toBe(true);
    expect(isTypedCorrect(find("つ"), "tu")).toBe(true);
    expect(isTypedCorrect(find("じ"), "zi")).toBe(true);
    expect(isTypedCorrect(find("ぢ"), "di")).toBe(true);
    expect(isTypedCorrect(find("しゃ"), "sya")).toBe(true);
    expect(isTypedCorrect(find("ん"), "n")).toBe(true);
    expect(isTypedCorrect(find("し"), "su")).toBe(false);
    expect(isTypedCorrect(find("し"), "")).toBe(false);
  });
});

describe("kana practice screen (JPN-010-AC2/AC3)", () => {
  it("runs a choice round with icon+text feedback, audio after answering, and lists the missed kana with a retry", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseKana /></LocaleProvider>);
    await user.click(screen.getByRole("button", { name: q.tab }));
    await user.click(screen.getByRole("button", { name: q.start }));
    expect(screen.getByText(q.progress(1, ROUND_SIZE))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: q.hear })).toBeNull();
    for (let n = 0; n < ROUND_SIZE; n++) {
      const options = within(screen.getByRole("group", { name: q.prompt })).getAllByRole("button");
      await user.click(options[0]);
      expect(screen.getByText(new RegExp(`^(${q.correct}|Chưa đúng — đáp án: .+)$`))).toBeInTheDocument();
      expect(screen.getByRole("button", { name: q.hear })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: n === ROUND_SIZE - 1 ? q.finish : q.next }));
    }
    expect(screen.getByRole("heading", { name: q.resultTitle })).toHaveFocus();
    expect(screen.getByText(/^Đúng \d+\/20 chữ$/)).toBeInTheDocument();
    const missed = screen.queryByRole("button", { name: /^Luyện lại \d+ chữ sai$/ });
    if (missed) { await user.click(missed); expect(screen.getByText(/^Câu 1\//)).toBeInTheDocument(); }
  });

  it("type mode checks romaji and shows the right answer when wrong", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseKana /></LocaleProvider>);
    await user.click(screen.getByRole("button", { name: q.tab }));
    await user.click(screen.getByText(q.modes.type));
    await user.click(screen.getByRole("button", { name: q.start }));
    const box = screen.getByRole("textbox", { name: q.typeLabel });
    expect(box).toHaveFocus();
    await user.type(box, "xx{Enter}");
    expect(screen.getByText(/^Chưa đúng — đáp án: /)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: q.next })).toHaveFocus();
  });
});
