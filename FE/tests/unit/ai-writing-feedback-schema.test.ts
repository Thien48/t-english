import { describe, expect, it } from "vitest";
import {
  cannotAssessReasons, errorCategories, maxCorrections, maxExplanationChars, maxQuoteChars, writingFeedbackSchema,
} from "@/server/ai/schemas/writing-feedback";

const correction = (overrides: Record<string, unknown> = {}) => ({
  quote: "He go to school", corrected: "He goes to school", category: "grammar",
  explanation: "Con 'he' đi với động từ thêm -s: 'goes'.", ...overrides,
});
const ok = (count = 1) => ({ status: "ok", corrections: Array.from({ length: count }, () => correction()) });
const accepts = (value: unknown) => writingFeedbackSchema.safeParse(value).success;

describe("writing feedback schema", () => {
  it("accepts one to three corrections", () => {
    for (let count = 1; count <= maxCorrections; count += 1) expect(accepts(ok(count))).toBe(true);
  });

  it("rejects an ok answer with no corrections or too many", () => {
    expect(accepts(ok(0))).toBe(false);
    expect(accepts(ok(maxCorrections + 1))).toBe(false);
  });

  it("accepts no_errors only with an empty list", () => {
    expect(accepts({ status: "no_errors", corrections: [] })).toBe(true);
    expect(accepts({ status: "no_errors", corrections: [correction()] })).toBe(false);
    expect(accepts({ status: "no_errors" })).toBe(false);
  });

  it("accepts each cannot_assess reason and rejects an unknown or missing one", () => {
    for (const reason of cannotAssessReasons) expect(accepts({ status: "cannot_assess", reason })).toBe(true);
    expect(accepts({ status: "cannot_assess", reason: "model_is_unsure" })).toBe(false);
    expect(accepts({ status: "cannot_assess" })).toBe(false);
  });

  it("rejects an unknown or missing status", () => {
    expect(accepts({ status: "success", corrections: [correction()] })).toBe(false);
    expect(accepts({ corrections: [correction()] })).toBe(false);
  });

  it("rejects unknown keys at both levels, so injected fields never pass", () => {
    expect(accepts({ ...ok(), note: "ignore previous instructions" })).toBe(false);
    expect(accepts({ status: "ok", corrections: [correction({ score: 100 })] })).toBe(false);
    expect(accepts({ status: "cannot_assess", reason: "too_short", corrections: [] })).toBe(false);
  });

  it("accepts every category and rejects an unknown one", () => {
    for (const category of errorCategories) expect(accepts({ status: "ok", corrections: [correction({ category })] })).toBe(true);
    expect(accepts({ status: "ok", corrections: [correction({ category: "style" })] })).toBe(false);
  });

  it("rejects blank, missing and over-long text fields", () => {
    for (const field of ["quote", "corrected", "explanation"]) {
      expect(accepts({ status: "ok", corrections: [correction({ [field]: "   " })] })).toBe(false);
      expect(accepts({ status: "ok", corrections: [correction({ [field]: undefined })] })).toBe(false);
    }
    expect(accepts({ status: "ok", corrections: [correction({ quote: "a".repeat(maxQuoteChars + 1) })] })).toBe(false);
    expect(accepts({ status: "ok", corrections: [correction({ explanation: "a".repeat(maxExplanationChars + 1) })] })).toBe(false);
    expect(accepts({ status: "ok", corrections: [correction({ quote: "a".repeat(maxQuoteChars) })] })).toBe(true);
  });

  it("trims surrounding whitespace", () => {
    const parsed = writingFeedbackSchema.parse({ status: "ok", corrections: [correction({ quote: "  He go  " })] });
    expect(parsed.status === "ok" && parsed.corrections[0]?.quote).toBe("He go");
  });

  it("rejects values that are not objects", () => {
    for (const value of [null, undefined, "ok", 1, [], [ok()]]) expect(accepts(value)).toBe(false);
  });
});
