import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { noteFor, type UnitSets } from "@/features/unit-words/data";
import data from "@/features/word-sets/data/units.json";

const saveWordNote = vi.fn();
vi.mock("@/features/vocabulary/word-notes-api", async original => ({ ...(await original<object>()), saveWordNote: (...args: unknown[]) => saveWordNote(...args) }));
const { UnitWords } = await import("@/features/unit-words/unit-words");

const sets = data as unknown as UnitSets & { source: string };
const all = sets.units.flatMap(unit => unit.words);

// VOCAB-009-AC1/AC2: every unit set and the licensing rules.
describe("unit word sets", () => {
  it("covers units 1–28 with 25–40 complete entries each and reports size and level split", () => {
    expect(sets.units.map(unit => unit.unit)).toEqual(Array.from({ length: 28 }, (_, index) => index + 1));
    for (const unit of sets.units) {
      expect(unit.words.length, `unit ${unit.unit}`).toBeGreaterThanOrEqual(25);
      expect(unit.words.length, `unit ${unit.unit}`).toBeLessThanOrEqual(40);
      for (const locale of ["en", "vi", "es"] as const) expect(unit.title[locale]?.trim()).not.toBe("");
      for (const word of unit.words) {
        for (const field of ["word", "pos", "ipa", "en", "vi", "es", "example"] as const) expect(word[field]?.trim(), `${word.word}.${field}`).toBeTruthy();
        // CONTENT-010: units take A1–A2 words; B1 words stay as stretch words, nothing above B1.
        expect(["A1", "A2", "B1"]).toContain(word.level);
        expect(word.example, word.word).toMatch(/^[A-Z].*[.?!]$/);
      }
    }
    expect(new Set(all.map(word => word.word)).size).toBe(all.length);
    expect(sets.summary).toEqual({ units: 28, words: all.length, byLevel: { A1: all.filter(w => w.level === "A1").length, A2: all.filter(w => w.level === "A2").length, B1: all.filter(w => w.level === "B1").length } });
  });

  it("is reproducible from the authored lists and the NGSL data", () => {
    const out = execFileSync(process.execPath, ["scripts/build-unit-word-sets.mjs", "--check"], { encoding: "utf8" });
    expect(JSON.parse(out)).toEqual(sets.summary);
  });

  it("ships NGSL-derived data with its license and no Oxford or English Vocabulary Profile list data", () => {
    expect(sets).toMatchObject({ source: "ngsl", license: "CC BY-SA 4.0" });
    const license = readFileSync("src/features/word-sets/data/LICENSE.md", "utf8");
    expect(license).toContain("units.json");
    expect(license).toContain("CC BY-SA 4.0");
    expect(JSON.stringify(sets)).not.toMatch(/oxford|english vocabulary profile|englishprofile/i);
  });

  it("saves to the existing notebook with approved source fields only", () => {
    const note = noteFor(all[0]);
    expect(note).toMatchObject({ term: all[0].word, sourceUrl: "", licenseName: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" });
    expect(note.meaningEn && note.meaningVi && note.meaningEs).toBeTruthy();
  });
});

// VOCAB-009-AC3: cards, quiz and notebook saving (signed-in) or study-only (guest).
describe("unit words page", () => {
  beforeEach(() => { saveWordNote.mockReset(); });

  it("opens a unit, reveals meanings and saves a word for a signed-in learner", async () => {
    const user = userEvent.setup();
    saveWordNote.mockResolvedValue({ id: "n1" });
    render(<LocaleProvider><UnitWords /></LocaleProvider>);
    await user.click(await screen.findByRole("button", { name: "Mở: Unit 2 – Gia đình" }));
    expect(screen.getByRole("heading", { level: 1, name: "Gia đình" })).toHaveFocus();
    expect(screen.getByText("Thẻ 1/25")).toBeVisible();
    expect(screen.getByRole("heading", { level: 2, name: "family" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Hiện nghĩa" }));
    expect(screen.getByText("Định nghĩa tiếng Anh")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Lưu vào sổ từ" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Đã lưu vào sổ từ" })).toBeDisabled());
    expect(saveWordNote).toHaveBeenCalledWith(expect.objectContaining({ term: "family", meaningEs: "familia", licenseName: "CC BY-SA 4.0" }));
    await user.click(screen.getByRole("button", { name: /^Tiếp/ }));
    expect(screen.getByRole("heading", { level: 2, name: "mother" })).toBeVisible();
    // UI-016: the next card starts on its front.
    expect(screen.getByRole("button", { name: "Hiện nghĩa" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Ẩn nghĩa" })).toBeNull();
  });

  // UI-016-AC1/AC2: one flip action per face, focus follows the turn, only the visible face is exposed.
  it("turns the flashcard with the flip button, moves focus to the shown face and keeps audio separate", async () => {
    const user = userEvent.setup();
    const speech = { speak: vi.fn(), cancel: vi.fn(), getVoices: () => [] };
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
    render(<LocaleProvider><UnitWords /></LocaleProvider>);
    await user.click(await screen.findByRole("button", { name: "Mở: Unit 2 – Gia đình" }));
    const card = screen.getByRole("region", { name: "family" });
    expect(card.querySelector("[data-flipped]")).toBeNull();
    expect(screen.getByText("Định nghĩa tiếng Anh").closest("[aria-hidden=\"true\"]")).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Nghe: family" }));
    expect(speech.speak).toHaveBeenCalledTimes(1);
    expect(card.querySelector("[data-flipped]")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Hiện nghĩa" }));
    expect(card.querySelector("[data-flipped]")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Ẩn nghĩa" })).toHaveFocus();
    expect(screen.getByText("Định nghĩa tiếng Anh").closest("[aria-hidden]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Nghe: family" })).toBeNull();
    expect(screen.getByRole("button", { name: "Lưu vào sổ từ" })).toBeVisible();

    await user.keyboard(" ");
    expect(card.querySelector("[data-flipped]")).toBeNull();
    expect(screen.getByRole("button", { name: "Hiện nghĩa" })).toHaveFocus();
    expect(screen.getByText("Định nghĩa tiếng Anh").closest("[aria-hidden=\"true\"]")).not.toBeNull();
    vi.unstubAllGlobals();
  });

  it("shows a save failure and lets guests study without saving", async () => {
    const user = userEvent.setup();
    saveWordNote.mockRejectedValue(new Error("down"));
    const { unmount } = render(<LocaleProvider><UnitWords /></LocaleProvider>);
    await user.click(await screen.findByRole("button", { name: "Mở: Unit 1 – Con người và giới thiệu" }));
    await user.click(screen.getByRole("button", { name: "Lưu vào sổ từ" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Không lưu được. Hãy thử lại.");
    unmount();

    render(<LocaleProvider><GuestProvider><UnitWords /></GuestProvider></LocaleProvider>);
    await user.click(await screen.findByRole("button", { name: "Mở: Unit 1 – Con người và giới thiệu" }));
    expect(screen.queryByRole("button", { name: "Lưu vào sổ từ" })).toBeNull();
    expect(screen.getByRole("link", { name: "Đăng nhập" })).toHaveAttribute("href", "/login");
    expect(saveWordNote).toHaveBeenCalledTimes(1);
  });

  it("runs a ten-question meaning quiz with feedback and a score", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><UnitWords /></LocaleProvider>);
    await user.click(await screen.findByRole("radio", { name: "A2" }));
    expect(screen.queryByRole("button", { name: /^Mở: Unit 1 / })).toBeNull();
    await user.click(screen.getByRole("button", { name: /^Mở: Unit 15 / }));
    await user.click(screen.getByRole("button", { name: "Bài kiểm tra" }));
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
    for (let index = 1; index <= 10; index++) {
      expect(screen.getByText(`Câu ${index}/10`)).toBeVisible();
      const word = screen.getByRole("heading", { level: 2 }).textContent!.match(/“(.+)”/)![1];
      const meaning = sets.units[14].words.find(item => item.word === word)!.vi;
      await user.click(screen.getByRole("radio", { name: meaning }));
      await user.click(screen.getByRole("button", { name: "Kiểm tra" }));
      expect(screen.getByRole("heading", { name: "Chính xác" })).toBeVisible();
      await user.click(screen.getByRole("button", { name: index === 10 ? "Xem kết quả" : /^Tiếp/ }));
    }
    expect(screen.getByRole("heading", { name: "Đúng 10/10 câu" })).toHaveFocus();
  });
});
