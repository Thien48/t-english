import { render, screen } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { kanaKey, matchesRomaji, romajiToHiragana } from "@/features/japanese/romaji";
import { grammarEntries, searchGrammar } from "@/features/japanese/grammar-search";
import { LocaleProvider } from "@/i18n/locale-provider";
import { JapaneseVocabulary } from "@/features/japanese/japanese-vocabulary";
import { JapaneseCatalog } from "@/features/japanese/japanese-catalog";

describe("romaji to kana", () => {
  it("reads Hepburn and Kunrei spellings, double consonants, ん and long marks", () => {
    expect(romajiToHiragana("tabemasu")).toBe("たべます");
    expect(romajiToHiragana("shinbun")).toBe("しんぶん");
    expect(romajiToHiragana("sinbun")).toBe("しんぶん");
    expect(romajiToHiragana("kitte")).toBe("きって");
    expect(romajiToHiragana("matcha")).toBe("まっちゃ");
    expect(romajiToHiragana("kon'ya")).toBe("こんや");
    expect(romajiToHiragana("konya")).toBe("こにゃ");
    expect(romajiToHiragana("tsukue")).toBe(romajiToHiragana("tukue"));
    expect(romajiToHiragana("benkyou")).toBe("べんきょう");
    expect(romajiToHiragana("Tōkyō")).toBe("とうきょう");
    expect(romajiToHiragana("shimbun")).toBe("しんぶん");
    expect(romajiToHiragana("n")).toBe("ん");
  });
  it("returns null for text that is not romaji", () => {
    for (const text of ["nước", "123", "みず", "xyz"]) expect(romajiToHiragana(text), text).toBeNull();
  });
  it("compares katakana and long vowels in one kana key", () => {
    expect(kanaKey("コーヒー")).toBe("こおひい");
    expect(matchesRomaji("コーヒー", "koohii")).toBe(true);
    expect(matchesRomaji("テレビ", "terebi")).toBe(true);
    expect(matchesRomaji("みず", "nuoc")).toBe(false);
  });
});

// Every Japanese search box accepts romaji (horizontal rollout).
describe("romaji in the Japanese searches", () => {
  it("grammar search finds たら by 'tara' and still finds Vietnamese meanings", () => {
    const entries = grammarEntries();
    expect(searchGrammar(entries, { query: "tara", level: "all", sectionId: "all" }).some(entry => entry.item.pattern.includes("たら"))).toBe(true);
    expect(searchGrammar(entries, { query: "neu", level: "all", sectionId: "all" }).length).toBeGreaterThan(0);
  });
  it("vocabulary search finds a verb by romaji", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseVocabulary /></LocaleProvider>);
    await user.type(screen.getByRole("searchbox"), "tabemasu");
    expect((await screen.findAllByText(/たべます/)).length).toBeGreaterThan(0);
  });
  it("kanji search finds 水 by its reading 'mizu'", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><JapaneseCatalog /></LocaleProvider>);
    await user.type(screen.getByRole("searchbox"), "mizu");
    expect((await screen.findAllByText("水")).length).toBeGreaterThan(0);
  });
});
