import { describe, expect, it } from "vitest";
import { learnerLevels, maxLearnerTextChars, validateInput } from "@/server/ai/guardrails/input-validator";

const valid = { text: "Yesterday he go to school.", level: "B1", locale: "vi" };
const reason = (input: Record<string, unknown>) => { const result = validateInput({ ...valid, ...input }); return result.ok ? "accepted" : result.reason; };

describe("input validator", () => {
  it("accepts ordinary text, trims it and keeps tabs and line breaks", () => {
    expect(validateInput(valid)).toEqual({ ok: true, value: { text: "Yesterday he go to school.", level: "B1", locale: "vi" } });
    expect(validateInput({ ...valid, text: "  Line one.\n\tLine two.\r\n  " })).toMatchObject({ ok: true, value: { text: "Line one.\n\tLine two." } });
  });

  it("accepts every level, including unknown, and each interface language", () => {
    for (const level of learnerLevels) expect(reason({ level })).toBe("accepted");
    for (const locale of ["en", "vi", "es"]) expect(reason({ locale })).toBe("accepted");
  });

  it("rejects anything that is not text", () => {
    for (const text of [undefined, null, 5, {}, [], ["a"], true]) expect(reason({ text })).toBe("not_text");
  });

  it("rejects empty and whitespace-only text", () => {
    for (const text of ["", "   ", "\n\t \r\n"]) expect(reason({ text })).toBe("empty_text");
  });

  it("limits the length in characters, and the limit itself is allowed", () => {
    expect(reason({ text: "a".repeat(maxLearnerTextChars) })).toBe("accepted");
    expect(reason({ text: "a".repeat(maxLearnerTextChars + 1) })).toBe("text_too_long");
  });

  it("rejects control characters, bidirectional overrides and hidden tag characters", () => {
    for (const text of ["a\u0000b", "a\u0007b", "a\u001bb", "a\u007fb", "a\u202Eb", "a\u2066b", "a\u2069b", "hello\u{E0041}\u{E0042}", "\u{E007F}"]) {
      expect(reason({ text })).toBe("invalid_characters");
    }
  });

  it("allows other languages and emoji", () => {
    for (const text of ["Tôi thích tiếng Anh.", "Me gusta el inglés, ¿y a ti?", "I like 🙂 and 日本語.", "é (combining)", "a‍b"]) expect(reason({ text })).toBe("accepted");
  });

  it("rejects an unknown level or interface language, and is case-sensitive", () => {
    for (const level of ["b1", "A3", "C3", "", undefined, null, 1, "B1 "]) expect(reason({ level })).toBe("invalid_level");
    for (const locale of ["fr", "VI", "vi-VN", "", undefined, null, 1]) expect(reason({ locale })).toBe("invalid_locale");
  });

  it("never echoes the input in a rejection", () => {
    const secret = "sk-ant-SECRET\u0000";
    expect(JSON.stringify(validateInput({ ...valid, text: secret }))).not.toContain("SECRET");
  });
});

describe("V2 review findings on the input", () => {
  const check = (text: string) => validateInput({ text, level: "B1", locale: "en" });

  it("refuses C1 controls, supplementary variation selectors, format controls and runs of joiners", () => {
    for (const hidden of ["\u009F", "\u206A", "\uFFF9", "\u3164", "\u115F", "\u180B", "\u{1D173}", "\u{E0080}", "\u2800", "\uD800", "\u{E0101}", "\u200C\u200D\u200C"]) {
      expect(check(`hi${hidden}there`)).toEqual({ ok: false, reason: "invalid_characters" });
    }
  });

  it("removes stray zero-width characters and keeps what emoji need", () => {
    expect(check("I\u200B li\u00ADke\uFEFF tea\u2060.")).toMatchObject({ ok: true, value: { text: "I like tea." } });
    expect(check("\u200B\u2060")).toEqual({ ok: false, reason: "empty_text" });
    expect(check("My family 👨‍👩‍👧 ❤️")).toMatchObject({ ok: true, value: { text: "My family 👨‍👩‍👧 ❤️" } });
  });
});
