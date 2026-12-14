import { describe, expect, it } from "vitest";
import { splitExample, splitFormula, splitRow } from "@/features/japanese/conjugation-ending";
import { grammarSections } from "@/features/japanese/minna-content";

const endings = (forms: string[]) => splitRow(forms)?.map(parts => parts.map(part => part.ending).join(" / "));

describe("conjugation endings in grammar tables", () => {
  it("colours only what changes in plain forms", () => {
    expect(endings(["しずかだ", "しずかじゃない", "しずかだった", "しずかじゃなかった"])).toEqual(["だ", "じゃない", "だった", "じゃなかった"]);
    expect(endings(["あつい", "あつくない", "あつかった", "あつくなかった"])).toEqual(["い", "くない", "かった", "くなかった"]);
    expect(endings(["かく", "かかない", "かいた", "かかなかった"])).toEqual(["く", "かない", "いた", "かなかった"]);
  });
  it("keeps ます/ません/ました whole and compares variants one by one", () => {
    expect(endings(["かきます", "かきません", "かきました", "かきませんでした"])).toEqual(["ます", "ません", "ました", "ませんでした"]);
    expect(endings(["します / きます", "しません / きません"])).toEqual(["ます / ます", "ません / ません"]);
  });
  it("leaves irregular rows and non-Japanese tables alone", () => {
    expect(splitRow(["いいです", "よくないです"])?.[0][0]).toEqual({ stem: "", ending: "いいです" });
    expect(splitRow(["Chủ đề (Topic)", "Nêu chủ đề"])).toBeNull();
  });
  it("every Japanese conjugation table in the grammar sections gets a stem for its regular rows (horizontal check)", () => {
    const tables = grammarSections.filter(section => section.table && section.table.rows.every(row => splitRow(row.slice(1))));
    expect(tables.map(section => section.id).sort()).toEqual(["danh-tu", "the-masu", "the-thuong"]);
    for (const section of tables) for (const row of section.table!.rows) if (row[0] !== "いい (đặc biệt)") expect(splitRow(row.slice(1))![0][0].stem.length, `${section.id} ${row[0]}`).toBeGreaterThan(0);
  });
  it("polite ↔ plain comparison: formula cells keep V/A/N plain and colour the ending, in every row", () => {
    expect(splitFormula("Vませんでした")).toEqual({ stem: "V", ending: "ませんでした" });
    expect(splitFormula("Aな・Nだ")).toEqual({ stem: "Aな・N", ending: "だ" });
    expect(splitFormula("Aくないです")).toEqual({ stem: "A", ending: "くないです" });
    expect(splitFormula("Nouns")).toBeNull();
    const compares = grammarSections.find(section => section.id === "the-thuong")!.compares!;
    expect(compares.map(table => table.rows.length)).toEqual([4, 4, 4, 11]);
    expect(splitFormula("Vても|いいです")).toEqual({ stem: "Vても", ending: "いいです" });
    expect(splitFormula("V|ない？")).toEqual({ stem: "V", ending: "ない？" });
    // The special-pattern table colours only what changes, as in the lesson slide.
    expect(compares[3].rows.map(row => row.slice(1, 3).map(cell => splitFormula(cell)!.ending))).toEqual([
      ["ください", "て"], ["ください", "ないで"], ["いいです", "いい"], ["いいです", "いい"], ["います", "いる"], ["なりません", "ならない"],
      ["できます", "できる"], ["できません", "できない"], ["ませんか？", "ない？"], ["あります", "ある"], ["ありません", "ない"]]);
    expect(compares[0].rows.map(row => row.slice(1, 3))).toEqual([["Vます", "Vる"], ["Vません", "Vない"], ["Vました", "Vた"], ["Vませんでした", "Vなかった"]]);
    // Every comparison table has the same columns, and every row ends with a real polite → plain example.
    for (const table of compares) {
      expect(table.head).toEqual(["", "Thể lịch sự", "Thể thường", "Ví dụ"]);
      for (const row of table.rows) {
        for (const cell of row.slice(1, 3)) expect(splitFormula(cell), cell).not.toBeNull();
        expect(splitExample(row[3]), row[3]).not.toBeNull();
      }
    }
    expect(compares.slice(0, 3).map(table => table.rows.map(row => row[0]))).toEqual(Array(3).fill(["Khẳng định", "Phủ định", "Quá khứ", "Quá khứ phủ định"]));
    expect(splitExample("かきます → かく")).toEqual([{ stem: "か", ending: "きます" }, { stem: "か", ending: "く" }]);
    expect(splitExample("まってください → まって")).toEqual([{ stem: "まって", ending: "ください" }, { stem: "まって", ending: "" }]);
    expect(splitExample("Vます")).toBeNull();
  });
});
