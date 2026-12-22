import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { loadUnitSets, noteFor, type UnitSets } from "@/features/unit-words/data";
import { parseWord } from "@/server/words/word-data";
import tracks from "@/features/word-sets/data/tracks.json";

const saveWordNote = vi.fn();
vi.mock("@/features/vocabulary/word-notes-api", async original => ({ ...(await original<object>()), saveWordNote: (...args: unknown[]) => saveWordNote(...args) }));
const { UnitWords } = await import("@/features/unit-words/unit-words");

type Raw = { word: string; pos: string; ipa: string; level: string; en: string; vi: string; es?: string; collocation: string; example: string };
type RawSet = { unit: number; track: string; title: Record<"en" | "vi", string> & { es?: string }; words: Raw[] };
const raw = tracks.tracks as unknown as Record<"toeic" | "ielts", RawSet[]>;
const parts = ["noun", "verb", "adjective", "adverb", "preposition", "conjunction"];

// VOCAB-010-AC1: both tracks, every item complete, sizes and sources reported.
describe("Phase 2 track word sets", () => {
  for (const track of ["toeic", "ielts"] as const) {
    // VOCAB-020: IELTS has 39 sets (units 29–67): the first ten B1–B2, then 24 B2–C1 and five topic sets (units 63–67) for band 7.5 and below.
    it(`has complete ${track} sets of 25 words each`, () => {
      const sets = track === "ielts" ? 39 : 10;
      expect(raw[track].map(set => set.unit)).toEqual(Array.from({ length: sets }, (_, index) => 29 + index));
      const seen = new Set<string>();
      for (const set of raw[track]) {
        expect(set.words, `${track} ${set.unit}`).toHaveLength(25);
        for (const locale of ["en", "vi"] as const) expect(set.title[locale].trim()).not.toBe("");
        // Spanish exists for units 29–38 and both TOEIC and IELTS; the sets added in VOCAB-020 fall back to English.
        if (set.unit <= 38) expect(set.title.es?.trim(), `${track} ${set.unit} es`).toBeTruthy();
        for (const word of set.words) {
          for (const field of ["word", "pos", "ipa", "en", "vi", "collocation", "example"] as const) expect(word[field]?.trim(), `${word.word}.${field}`).toBeTruthy();
          if (set.unit <= 38) expect(word.es?.trim(), `${word.word}.es`).toBeTruthy();
          // CONTENT-010: each track word shows its CEFR level (exam words are kept, so the range is wide).
          expect(["A1", "A2", "B1", "B2", "C1", "C2"], word.word).toContain(word.level);
          expect(parts, word.word).toContain(word.pos);
          expect(word.example, word.word).toMatch(/^[A-Z].*[.?!]$/);
          expect(word.collocation.split(" ").length, word.word).toBeLessThanOrEqual(4);
          expect(seen.has(word.word), `duplicate ${word.word}`).toBe(false);
          seen.add(word.word);
        }
      }
    });
  }

  it("reports size and level split per track and per set, matching the data", () => {
    for (const track of ["toeic", "ielts"] as const) {
      const words = raw[track].flatMap(set => set.words);
      const summary = tracks.summary[track];
      const sets = track === "ielts" ? 39 : 10;
      expect(summary).toMatchObject({ sets, words: sets * 25, byLevel: { B1: words.filter(w => w.level === "B1").length, B2: words.filter(w => w.level === "B2").length } });
      expect(summary.perSet.map(entry => entry.words)).toEqual(raw[track].map(set => set.words.length));
    }
    // VOCAB-020: the added sets reach C1 for the higher IELTS bands.
    expect(raw.ielts.slice(10).flatMap(set => set.words).filter(word => ["B2", "C1", "C2"].includes(word.level)).length).toBeGreaterThan(400);
    expect(tracks.summary.ielts.byLevel.B1).toBeGreaterThan(0);
    expect(tracks.summary.ielts.byLevel.B2).toBeGreaterThan(0);
  });

  // VOCAB-017-AC3: a track word takes the meaning of its own part of speech and sense from the extended entry.
  it("gives track words the meaning of the sense they teach", () => {
    const byWord = new Map(raw.ielts.flatMap(set => set.words).map(word => [word.word, word as unknown as { pos: string; vi: string }]));
    expect(byWord.get("platform")).toMatchObject({ pos: "noun", vi: "nền tảng" });
    expect(byWord.get("adopt")).toMatchObject({ pos: "verb", vi: "áp dụng" });
    expect(byWord.get("anger")).toMatchObject({ pos: "noun", vi: "sự tức giận" });
    expect(byWord.get("ban")).toMatchObject({ pos: "noun", vi: "lệnh cấm" });
  });

  it("is reproducible from the authored lists and the TSL/NGSL data", () => {
    const out = execFileSync(process.execPath, ["scripts/build-track-word-sets.mjs", "--check"], { encoding: "utf8" });
    expect(JSON.parse(out)).toMatchObject({ toeic: { sets: 10, words: 250 }, ielts: { sets: 39, words: 975 } });
  });

  it("ships list-derived data with attribution and license and no Oxford or English Vocabulary Profile data", () => {
    const license = readFileSync("src/features/word-sets/data/LICENSE.md", "utf8");
    expect(license).toContain("tracks.json");
    expect(license).toContain("TOEIC Service List");
    expect(license).toContain("CC BY-SA 4.0");
    expect(JSON.stringify(tracks)).not.toMatch(/oxford|english vocabulary profile|englishprofile/i);
  });

  // VOCAB-010-AC2: a saved word is a normal notebook note, which the VOCAB-008 queue schedules for the learner's own today.
  it("turns every word into a note the notebook server accepts", () => {
    for (const track of ["toeic", "ielts"] as const) for (const set of raw[track]) for (const word of set.words) {
      const note = noteFor(word as never, track);
      expect(() => parseWord(note), word.word).not.toThrow();
      expect(note).toMatchObject({ term: word.word, sourceUrl: "", licenseName: "CC BY-SA 4.0" });
    }
    expect(noteFor(raw.toeic[0].words[0] as never, "toeic").sourceTitle).toContain("TSL");
  });

  it("loads each track in the shape the page uses", async () => {
    const toeic = await loadUnitSets("toeic");
    expect(toeic.units.map(unit => unit.key)).toEqual(Array.from({ length: 10 }, (_, index) => `toeic-${29 + index}`));
    for (const unit of [...toeic.units, ...(await loadUnitSets("ielts")).units]) {
      const levels = [...new Set(unit.words.map(word => word.level))].sort();
      expect(unit.cefr).toBe(levels.length > 1 ? `${levels[0]}–${levels.at(-1)}` : levels[0]);
    }
  });
});

describe("track word sets page", () => {
  beforeEach(() => { saveWordNote.mockReset(); window.history.replaceState(null, "", "/"); });

  it("opens a TOEIC set, shows the collocation and saves a word for a signed-in learner", async () => {
    const user = userEvent.setup();
    saveWordNote.mockResolvedValue({ id: "n1" });
    render(<LocaleProvider><UnitWords /></LocaleProvider>);
    await user.click(await screen.findByRole("radio", { name: "TOEIC (B1)" }));
    expect(await screen.findByText(/10 bộ · 250 từ/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Mở: Unit 29 – Văn phòng và giấy tờ" }));
    expect(screen.getByRole("heading", { level: 2, name: "memo" })).toBeVisible();
    expect(screen.getByText("Cụm từ thường đi cùng")).toBeVisible();
    expect(screen.getByText("send a memo")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Lưu vào sổ từ" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Đã lưu vào sổ từ" })).toBeDisabled());
    expect(saveWordNote).toHaveBeenCalledWith(expect.objectContaining({ term: "memo", meaningEs: "nota interna", sourceTitle: "TSL 1.2 – T-English TOEIC words" }));
  });

  it("lets guests study an IELTS set but not save", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><GuestProvider><UnitWords /></GuestProvider></LocaleProvider>);
    await user.click(await screen.findByRole("radio", { name: "IELTS (B1–C1)" }));
    await user.click(await screen.findByRole("button", { name: /^Mở: Unit 30 / }));
    expect(screen.queryByRole("button", { name: "Lưu vào sổ từ" })).toBeNull();
    expect(screen.getByRole("link", { name: "Đăng nhập" })).toHaveAttribute("href", "/login");
    expect(saveWordNote).not.toHaveBeenCalled();
  });

  it("opens a track set from a deep link", async () => {
    window.history.replaceState(null, "", "/guest/unit-words?unit=ielts-30");
    render(<LocaleProvider><UnitWords /></LocaleProvider>);
    expect(await screen.findByRole("heading", { level: 1, name: "Môi trường và thiên nhiên" })).toBeVisible();
    expect(window.location.search).toBe("");
  });

  it("keeps the Phase 1 units as the default path", async () => {
    render(<LocaleProvider><UnitWords /></LocaleProvider>);
    expect(await screen.findByRole("button", { name: "Mở: Unit 1 – Con người và giới thiệu" })).toBeVisible();
    expect(screen.getByRole("radio", { name: "Unit 1–28 (A1–A2)" })).toBeChecked();
    const data: UnitSets = await loadUnitSets();
    expect(data.units).toHaveLength(28);
  });
});

describe("IELTS words menu entry (VOCAB-022)", () => {
  it("opens the IELTS track directly", async () => {
    render(<LocaleProvider><UnitWords initialPath="ielts" /></LocaleProvider>);
    expect(await screen.findByRole("radio", { name: "IELTS (B1–C1)" })).toBeChecked();
    expect(await screen.findByText(/39 bộ · 975 từ/)).toBeVisible();
  });
});
