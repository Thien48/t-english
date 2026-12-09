import { render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { kanaCount, kanaGroups, lookAlikes, toKatakana } from "@/features/japanese/kana";
import { romajiToHiragana } from "@/features/japanese/romaji";
import { JapaneseKana } from "@/features/japanese/japanese-kana";
import { LocaleProvider } from "@/i18n/locale-provider";
import { japaneseKanaCopy } from "@/i18n/japanese-kana";
import { learningSections } from "@/features/home/navigation";

const t = japaneseKanaCopy.vi;
const all = Object.values(kanaGroups).flatMap(rows => rows.flatMap(row => row.cells)).filter(cell => cell !== null);

describe("kana data (JPN-009-AC1)", () => {
  it("has 46 basic, 25 voiced and 33 combined sounds, all different", () => {
    expect([kanaCount("basic"), kanaCount("voiced"), kanaCount("combo")]).toEqual([46, 25, 33]);
    expect(new Set(all.map(kana => kana.hiragana)).size).toBe(104);
  });
  it("starts with the traditional order あいうえお and ends the basic set with ん", () => {
    expect(kanaGroups.basic[0].cells.map(cell => cell!.hiragana).join("")).toBe("あいうえお");
    expect(kanaGroups.basic.map(row => row.cells.find(Boolean)!.hiragana).join("")).toBe("あかさたなはまやらわん");
  });
  it("katakana is the exact counterpart and the romaji types back to the same kana", () => {
    expect(toKatakana("きゃ")).toBe("キャ");
    for (const kana of all) {
      expect(kana.katakana, kana.hiragana).toBe(toKatakana(kana.hiragana));
      expect(romajiToHiragana(kana.alt ?? kana.romaji), kana.hiragana).toBe(kana.hiragana);
    }
  });
  it("look-alike lists come in pairs", () => {
    for (const list of lookAlikes) expect(list.chars.length % 2).toBe(0);
  });
  it("is in the Japanese navigation, first", () => {
    const slugs = learningSections.map(section => section.slug).filter(slug => slug.startsWith("japanese"));
    expect(slugs[0]).toBe("japanese-kana");
  });
});

describe("kana chart screen (JPN-009-AC2)", () => {
  it("switches script and group, hides romaji and keeps every cell a 44px-class button with a label", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseKana /></LocaleProvider>);
    const chart = screen.getByRole("region", { name: `${t.scripts.hiragana} · ${t.groups.basic}` });
    expect(within(chart).getAllByRole("button")).toHaveLength(46);
    expect(within(chart).getByRole("button", { name: "し shi" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t.scripts.katakana }));
    expect(screen.getByRole("button", { name: "シ shi" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t.scripts.both }));
    await user.click(screen.getByRole("button", { name: new RegExp(t.groups.combo) }));
    const combo = screen.getByRole("region", { name: `${t.scripts.both} · ${t.groups.combo}` });
    expect(within(combo).getAllByRole("button")).toHaveLength(33);
    expect(within(combo).getByRole("button", { name: "きゃ キャ kya" })).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: t.hideRomaji }));
    expect(within(combo).getByRole("button", { name: "きゃ キャ" })).toBeInTheDocument();
    expect(within(combo).queryByText("kya")).toBeNull();
  });
  it("shows the notes and the look-alike pairs", () => {
    render(<LocaleProvider><JapaneseKana /></LocaleProvider>);
    expect(screen.getByRole("heading", { name: t.notesTitle })).toBeInTheDocument();
    for (const note of t.notes) expect(screen.getByText(note.title)).toBeInTheDocument();
    expect(screen.getByText("ツ")).toBeInTheDocument();
  });
});
