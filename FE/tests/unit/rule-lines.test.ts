import { describe, expect, it } from "vitest";
import { ruleLines } from "@/lib/rule-lines";
import { allGrammarPoints } from "@/features/grammar/points";
import { grammarSections } from "@/features/japanese/minna-content";

const rebuild = (text: string) => ruleLines(text).map(line => `${line.label ? `${line.label}: ` : ""}${line.example ? line.text.replace(/([.!?。]?)$/, ` (${line.example})$1`) : line.text}`).join(" ");
const flat = (text: string) => text.replace(/\s+/g, " ").trim();

describe("ruleLines", () => {
  it("splits the first-conditional explanation into labelled lines with examples", () => {
    const lines = ruleLines("Điều kiện loại 0: If + hiện tại, hiện tại — cho sự thật luôn đúng (If you heat ice, it melts). Loại 1: If + hiện tại, will + động từ nguyên mẫu — cho khả năng có thật ở tương lai (If it rains, we'll stay home). Không dùng will sau if.");
    expect(lines.map(line => line.label)).toEqual(["Điều kiện loại 0", "Loại 1", undefined]);
    expect(lines[0].example).toBe("If you heat ice, it melts");
    expect(lines[1].example).toBe("If it rains, we'll stay home");
    expect(lines[2].text).toBe("Không dùng will sau if.");
  });

  it("keeps a single sentence as one line", () => {
    expect(ruleLines("Một câu thôi.")).toEqual([{ label: undefined, text: "Một câu thôi." }]);
  });

  it("loses no text on any English grammar rule or Japanese section introduction", () => {
    const texts = [...allGrammarPoints.flatMap(point => [point.rule.en, point.rule.vi, point.rule.es]), ...grammarSections.map(section => section.intro)];
    expect(texts.length).toBeGreaterThan(150);
    for (const text of texts) expect(flat(rebuild(text)), text).toBe(flat(text));
  });
});
