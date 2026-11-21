import { describe, expect, it } from "vitest";
import { isCorrect, prosodyDrills, prosodySections, scoreOf, wordsOf } from "@/features/ipa/prosody";

// IPA-009 content integrity: every item is answerable from what is on screen, in every locale.
describe("stress and linking drills", () => {
  it("cover at least 12 drills across word stress, sentence stress/weak forms and linking", () => {
    expect(prosodyDrills.length).toBeGreaterThanOrEqual(12);
    for (const section of prosodySections) expect(prosodyDrills.filter(drill => drill.section === section).length).toBeGreaterThanOrEqual(2);
    expect(new Set(prosodyDrills.map(drill => drill.id)).size).toBe(prosodyDrills.length);
    expect(prosodyDrills.some(drill => drill.question === "weakForm")).toBe(true);
  });

  it.each(prosodyDrills.map(drill => [drill.id, drill] as const))("%s is well formed and localized", (_, drill) => {
    for (const locale of ["en", "vi", "es", "ja"] as const) { expect(drill.title[locale].trim()).not.toBe(""); expect(drill.rule[locale].trim()).not.toBe(""); }
    expect(drill.items.length).toBeGreaterThanOrEqual(5);
    for (const item of drill.items) {
      expect(item.answer).toBeGreaterThanOrEqual(0);
      expect(item.answer).toBeLessThan(item.options.length);
      expect(new Set(item.options).size, item.text).toBe(item.options.length);
      expect(item.speak.trim()).not.toBe("");
      if (drill.question === "syllable") {
        expect(item.target, item.text).toBeTruthy();
        expect(item.options.join(""), item.text).toBe(item.target!.replace(/\s/g, "").toLowerCase());
        expect(wordsOf(item.text).map(word => word.toLowerCase()).join(" "), item.text).toContain(item.target!.toLowerCase());
        expect(item.ipa, item.text).toMatch(/^\/.*ˈ.*\/$/); // the stress mark is shown, not only color
        expect(item.reveal).toContain(item.options[item.answer].toUpperCase());
      }
      if (drill.question === "mainStress") {
        for (const option of item.options) expect(wordsOf(item.text), `${item.text} / ${option}`).toContain(option);
        expect(item.reveal).toContain(item.options[item.answer].toUpperCase());
      }
      if (drill.question === "weakForm") {
        expect(wordsOf(item.text), item.text).toContain(item.target);
        for (const option of item.options) expect(option).toMatch(/^\/.+\/$/);
      }
      if (drill.question === "linkPlace") {
        for (const option of item.options) { expect(option.replace(/‿/g, " "), item.text).toBe(item.text); expect(option).toContain("‿"); }
      }
      if (drill.question === "linkSound") expect(item.options).toEqual(["/j/", "/w/", "/r/"]);
    }
  });

  it("uses more than one answer position so the right answer is not always in the same place", () => {
    for (const question of ["syllable", "mainStress", "linkPlace", "linkSound"] as const) {
      const positions = new Set(prosodyDrills.filter(drill => drill.question === question).flatMap(drill => drill.items.map(item => item.answer)));
      expect(positions.size, question).toBeGreaterThan(1);
    }
  });

  it("scores only exact choices", () => {
    const items = prosodyDrills[0].items;
    expect(isCorrect(items[0], undefined)).toBe(false);
    expect(scoreOf(items, items.map(item => item.answer))).toBe(items.length);
    expect(scoreOf(items, [])).toBe(0);
  });
});
